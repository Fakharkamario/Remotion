"""make_spruce.py TREES_DIR : a full, conical spruce. Fronds are composed from the
scanned fir sprays (fir_cards.png); the far picture is rendered with its snow on.
Vertex colour: r flutter, g sway, b occlusion."""
import bpy, math, os, sys, numpy as np
from PIL import Image
from mathutils import Matrix, Vector
D = sys.argv[1]; rng = np.random.default_rng(4); H = 11.0
src = Image.open(f"{D}/fir_cards.png").convert("RGBA"); q = src.width // 2; cells = [src.crop((x * q, y * q, x * q + q, y * q + q)) for y in (0, 1) for x in (0, 1)]
def frond(seed):
    r = np.random.default_rng(seed); W, L = 512, 1024; im = Image.new("RGBA", (W, L), (0, 0, 0, 0))
    def put(c, x, y, size, turn, dark): # sprays grow from their lower edge
        s = c.resize((size, size), Image.LANCZOS); a = np.asarray(s).astype(float); a[..., :3] *= dark; b = Image.new("RGBA", (size * 2, size * 2)); b.paste(Image.fromarray(a.clip(0, 255).astype(np.uint8)), (size // 2, 0)); b = b.rotate(turn, Image.BICUBIC, center=(size, size)); im.alpha_composite(b.crop((max(0, size - x), max(0, size - y), size * 2, size * 2)), (max(0, x - size), max(0, y - size))) if x < W and y < L else None
    for pas, dark in ((0, .55), (1, .8), (2, 1.0)):
        for i in range(17):
            t = i / 16; y = int(L * (.985 - .80 * t)); reach = (1 - t * .72) * (.62 + .38 * min(1, t * 6)); size = int(330 * reach + 70)
            for sx in (-1, 1): put(cells[(3, 1, 3)[pas]], W // 2 + int(sx * 10 * pas), y + int(r.integers(-14, 15)), size, -sx * (62 - 26 * t + r.uniform(-9, 9) - 7 * pas), dark * r.uniform(.88, 1.1))
        put(cells[3], W // 2, int(L * .30), 300, r.uniform(-6, 6), dark)
    return im
atlas = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0)); atlas.paste(frond(1), (0, 0)); atlas.paste(frond(2), (512, 0))
a = np.asarray(atlas).astype(np.float32); from scipy.ndimage import distance_transform_edt
idx = distance_transform_edt(a[..., 3] < 120, return_indices=True)[1]; a[..., :3] = a[idx[0], idx[1], :3]; Image.fromarray(a.astype(np.uint8)).save(f"{D}/spruce_cards.png")
print("frond cover %.2f" % (a[..., 3] > 110).mean())
bpy.ops.wm.read_factory_settings(use_empty=True); col = bpy.context.scene.collection
def finish(name, V, N, U, K, F, mats, mi):
    m = bpy.data.meshes.new(name); m.from_pydata([tuple(v) for v in V], [], F)
    for x in mats: m.materials.append(bpy.data.materials.get(x) or bpy.data.materials.new(x))
    m.polygons.foreach_set("material_index", mi); L = np.array(F).ravel(); m.uv_layers.new().data.foreach_set("uv", np.array(U, np.float32)[L].ravel())
    c = m.color_attributes.new("Color", "FLOAT_COLOR", "POINT"); c.data.foreach_set("color", np.c_[np.array(K), np.ones(len(K))].ravel().astype(np.float32)); m.color_attributes.active_color = c
    m.polygons.foreach_set("use_smooth", [True] * len(F)); m.update(); m.normals_split_custom_set_from_vertices([tuple(n) for n in N]); o = bpy.data.objects.new(name, m); col.objects.link(o); return o
unit = lambda v: v / (np.linalg.norm(v) + 1e-9); sway = lambda z: max(z / H, 0) ** 1.7
def build(name, whorls, per, sides, seg):
    r = np.random.default_rng(9); V, N, U, K, F, M = [], [], [], [], [], []
    for k in range(2):
        for i in range(sides): q = 2 * math.pi * i / sides; R = .19 * (1 - k * .93) + (.05 if k == 0 else 0); V.append((math.cos(q) * R, math.sin(q) * R, k * H * .97 - .15)); N.append((math.cos(q), math.sin(q), .1)); U.append((i / sides * 1.0, k * 5)); K.append((0, sway(k * H), .5))
    for i in range(sides): j = (i + 1) % sides; F += [(i, j, sides + j), (i, sides + j, sides + i)]; M += [0, 0]
    for w in range(whorls):
        t = (w + .2) / whorls; z = .55 + (H - .72) * (1 - (1 - t) ** 1.32) + r.uniform(-.05, .05); reach = (2.75 * (1 - t) ** .82 + .22) * r.uniform(.9, 1.08); n = max(3, round(per * (1 - t * .45)))
        for i in range(n):
            q = 2 * math.pi * (i + r.uniform(-.22, .22)) / n + w * 2.4; out = np.array([math.cos(q), math.sin(q), 0]); side = np.array([-out[1], out[0], 0]); L = reach * r.uniform(.68, 1.16); wide = L * .34 + .20; lift = .30 * t + .05; droop = .56 - .22 * t + r.uniform(-.12, .16); b = len(V); u0 = .5 * r.integers(2); occb = .30 + .25 * t
            for s in range(seg + 1):
                f = s / seg; c = out * L * f + np.array([0, 0, z + r.uniform(-.0, .0) + L * (lift * f - droop * f * f)]); prof = wide * (1 if seg == 1 else (.75, 1.0, .72, .5)[min(3, int(f * 3.01))])
                for e in (-1, 0, 1):
                    p = c + side * e * prof + np.array([0, 0, -abs(e) * prof * .55]); V.append(p); N.append(unit(np.array([0, 0, 1.0]) + out * .45 + side * e * .55)); U.append((u0 + .25 + e * .245, .01 + .98 * f)); K.append((.25 + .75 * f, sway(p[2]), min(1, occb + .75 * f) * (1 if e == 0 or f > .5 else .85)))
            for s in range(seg):
                for e in (0, 1): o = b + s * 3 + e; F += [(o, o + 4, o + 1), (o, o + 3, o + 4)]; M += [1, 1]
    print(name, len(F)); return finish(name, V, N, U, K, F, ["wood", "cards"], M)
lod0 = build("LOD0", 21, 8, 7, 3); lod1 = build("LOD1", 12, 6, 4, 1)
# far picture, snow and shading included
sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.samples = 32; sc.cycles.max_bounces = 1; sc.cycles.transparent_max_bounces = 32; sc.render.film_transparent = True; sc.view_settings.view_transform = "Standard"; sc.render.image_settings.color_mode = "RGBA"
def mat(m, leaf):
    m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); n = nt.nodes.new; l = nt.links.new; o = n("ShaderNodeOutputMaterial"); em = n("ShaderNodeEmission"); geo = n("ShaderNodeNewGeometry"); sep = n("ShaderNodeSeparateXYZ"); l(geo.outputs["Position"], sep.inputs[0])
    if not leaf: em.inputs[0].default_value = (.045, .032, .025, 1); l(em.outputs[0], o.inputs[0]); return
    tx = n("ShaderNodeTexImage"); tx.image = bpy.data.images.load(os.path.abspath(f"{D}/spruce_cards.png")); vc = n("ShaderNodeVertexColor"); vc.layer_name = "Color"; sc3 = n("ShaderNodeSeparateColor"); l(vc.outputs[0], sc3.inputs[0])
    no = n("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = 3.2; l(geo.outputs["Position"], no.inputs["Vector"])
    ad = n("ShaderNodeMath"); ad.operation = "MULTIPLY_ADD"; ad.inputs[1].default_value = .55; l(sc3.outputs[2], ad.inputs[0]); l(no.outputs[0], ad.inputs[2]); mr = n("ShaderNodeMapRange"); mr.inputs[1].default_value = .80; mr.inputs[2].default_value = .98; l(ad.outputs[0], mr.inputs[0])
    bf = n("ShaderNodeMath"); bf.operation = "MULTIPLY_ADD"; bf.inputs[1].default_value = -.75; bf.inputs[2].default_value = 1; l(geo.outputs["Backfacing"], bf.inputs[0]); ms = n("ShaderNodeMath"); ms.operation = "MULTIPLY"; l(mr.outputs[0], ms.inputs[0]); l(bf.outputs[0], ms.inputs[1])
    mx = n("ShaderNodeMix"); mx.data_type = "RGBA"; l(ms.outputs[0], mx.inputs[0]); dk = n("ShaderNodeMix"); dk.data_type = "RGBA"; dk.blend_type = "MULTIPLY"; dk.inputs[0].default_value = 1; l(tx.outputs[0], dk.inputs[6]); l(sc3.outputs[2], dk.inputs[7]); l(dk.outputs[2], mx.inputs[6]); mx.inputs[7].default_value = (.50, .58, .70, 1)
    l(mx.outputs[2], em.inputs[0]); tr = n("ShaderNodeBsdfTransparent"); gt = n("ShaderNodeMath"); gt.operation = "GREATER_THAN"; gt.inputs[1].default_value = .42; l(tx.outputs[1], gt.inputs[0]); sh = n("ShaderNodeMixShader"); l(gt.outputs[0], sh.inputs[0]); l(tr.outputs[0], sh.inputs[1]); l(em.outputs[0], sh.inputs[2]); l(sh.outputs[0], o.inputs[0])
mat(bpy.data.materials["wood"], False); mat(bpy.data.materials["cards"], True); lod1.hide_render = True
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); cam.data.type = "ORTHO"; cam.data.ortho_scale = H * 1.02; col.objects.link(cam); sc.camera = cam; sc.render.resolution_x = sc.render.resolution_y = 512; far = Image.new("RGBA", (1024, 512))
for i, v in enumerate(((0, -1, .12), (1, 0, .12))):
    z = unit(np.array(v, float)); x = unit(np.cross([0, 0, 1], z)); M = Matrix((x, np.cross(z, x), z)).transposed().to_4x4(); M.translation = Vector(z * 40 + np.array([0, 0, H / 2])); cam.matrix_world = M; sc.render.filepath = f"{D}/_t.png"; bpy.ops.render.render(write_still=True); far.paste(Image.open(f"{D}/_t.png"), (i * 512, 0))
os.remove(f"{D}/_t.png"); a = np.asarray(far).astype(np.float32); idx = distance_transform_edt(a[..., 3] < 120, return_indices=True)[1]; a = a.copy(); a[..., :3] = a[idx[0], idx[1], :3]; Image.fromarray(a.astype(np.uint8)).save(f"{D}/spruce_far.png")
V, N, U, K, F = [], [], [], [], []
for i, x in enumerate(((1, 0, 0), (0, 1, 0))):
    b = len(V)
    for e, z in ((-.5, 0), (.5, 0), (.5, 1), (-.5, 1)): V.append(np.array(x) * e * H * 1.02 + np.array([0, 0, H * (z * 1.02 - .01)])); N.append(unit(np.array(x) * e + np.array([0, 0, .8]))); U.append(((i + e + .5) * .5, z)); K.append((0, 0, 1))
    F += [(b, b + 1, b + 2), (b, b + 2, b + 3)]
finish("LOD2", V, N, U, K, F, ["far"], [0] * 4); lod1.hide_render = False; bpy.data.objects.remove(cam)
for m in bpy.data.materials: m.use_nodes = False
bpy.ops.export_scene.gltf(filepath=f"{D}/spruce.glb", export_format="GLB", export_yup=True, export_vertex_color="ACTIVE", export_materials="PLACEHOLDER", export_normals=True)
