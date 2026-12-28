"""Turns a multi-million-triangle Poly Haven tree into a mobile tree.

bake_tree.py SRC.gltf OUT_DIR NAME --index N --clusters K --trunk TRIS

LOD0/LOD1: decimated wood plus cards textured with renders of the scan's own
foliage clusters. LOD2: crossed billboards rendered from the whole scan.
Vertex colour: r flutter, g sway, b occlusion.
"""
import argparse, math, os, bpy, numpy as np
from mathutils import Matrix, Vector
from scipy.cluster.vq import kmeans2
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

ap = argparse.ArgumentParser()
for a in ("src", "out", "name"): ap.add_argument(a)
ap.add_argument("--index", type=int, default=0); ap.add_argument("--clusters", type=int, default=300)
ap.add_argument("--trunk", type=int, default=2600); ap.add_argument("--spread", type=float, default=1.25)
ap.add_argument("--density", type=float, default=0.8)
A = ap.parse_args(); rng = np.random.default_rng(5)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=A.src)
objs = sorted((o for o in bpy.data.objects if o.type == "MESH"), key=lambda o: o.name)
src = objs[A.index]
for o in objs:
    if o is not src: bpy.data.objects.remove(o)
bpy.context.view_layer.update()
src.data.transform(src.matrix_world); src.matrix_world = Matrix()
me = src.data; nv, np_ = len(me.vertices), len(me.polygons)
co = np.empty(nv * 3, np.float32); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
mi = np.empty(np_, np.int32); me.polygons.foreach_get("material_index", mi)
tri = np.empty(np_ * 3, np.int32); me.loops.foreach_get("vertex_index", tri); tri = tri.reshape(-1, 3)
names = [m.name for m in me.materials]
is_leaf = np.isin(mi, [i for i, n in enumerate(names) if "leaves" in n or "twig" in n])
lo, hi = co.min(0), co.max(0); H = hi[2]
print(A.name, "tris", np_, "leaf", is_leaf.sum(), "height", H, names)

def islands(t):
    g = coo_matrix((np.ones(len(t) * 2), (np.r_[t[:, 0], t[:, 1]], np.r_[t[:, 1], t[:, 2]])), shape=(nv, nv))
    return connected_components(g, directed=False)[1][t[:, 0]]

lt = tri[is_leaf]; lab = np.unique(islands(lt), return_inverse=True)[1]
fc = co[lt].mean(1); cnt = np.bincount(lab)
cen = np.stack([np.bincount(lab, fc[:, k]) / cnt for k in range(3)], 1)
sub = cen[rng.choice(len(cen), min(len(cen), 30000), replace=False)]
C, assign = kmeans2(sub, A.clusters, minit="++", seed=3, iter=12)
used = np.bincount(assign, minlength=len(C)) > 2
rad = np.array([np.percentile(np.linalg.norm(sub[assign == k] - C[k], axis=1), 85) if used[k] else 0 for k in range(len(C))])
crown = np.array([np.median(sub[:, 0]), np.median(sub[:, 1]), 0])
zlo, zhi = np.percentile(sub[:, 2], [2, 98])
half = np.percentile(np.linalg.norm(sub[:, :2] - crown[:2], axis=1), 95)

def outward(p):
    d = p - np.array([crown[0], crown[1], zlo + (zhi - zlo) * 0.35]); d = d / np.array([half, half, (zhi - zlo) * 0.65])
    return d
def unit(v): return v / (np.linalg.norm(v) + 1e-9)

# --- unlit renders of the scan -------------------------------------------------
sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.samples = 24; sc.cycles.use_denoising = False
sc.cycles.max_bounces = 1; sc.cycles.transparent_max_bounces = 24; sc.render.film_transparent = True
sc.view_settings.view_transform = "Standard"; sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
for m in me.materials:
    nt = m.node_tree; tex = next(n for n in nt.nodes if n.type == "TEX_IMAGE" and "diff" in n.image.name)
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    ao = nt.nodes.new("ShaderNodeAmbientOcclusion"); ao.samples = 4; ao.inputs["Distance"].default_value = H * 0.035
    mul = nt.nodes.new("ShaderNodeMix"); mul.data_type = "RGBA"; mul.inputs[0].default_value = 0.3
    em = nt.nodes.new("ShaderNodeEmission"); tr = nt.nodes.new("ShaderNodeBsdfTransparent"); mx = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(tex.outputs["Color"], ao.inputs["Color"])
    nt.links.new(tex.outputs["Color"], mul.inputs[6]); nt.links.new(ao.outputs["Color"], mul.inputs[7])
    nt.links.new(mul.outputs[2], em.inputs["Color"])
    if "leaves" in m.name or "twig" in m.name: 
        cut = nt.nodes.new("ShaderNodeMath"); cut.operation = "GREATER_THAN"; cut.inputs[1].default_value = 0.72 # trims the black fringe
        
        if tex.image.filepath.lower().endswith(".jpg"): # no alpha channel: key the black background
            hsv = nt.nodes.new("ShaderNodeSeparateColor"); hsv.mode = "HSV"; cut.inputs[1].default_value = 0.012
            nt.links.new(tex.outputs["Color"], hsv.inputs[0]); nt.links.new(hsv.outputs[2], cut.inputs[0])
        else: nt.links.new(tex.outputs["Alpha"], cut.inputs[0])
        nt.links.new(cut.outputs[0], mx.inputs[0])
    else: mx.inputs[0].default_value = 1.0
    nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs["Surface"])
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); cam.data.type = "ORTHO"; sc.collection.objects.link(cam); sc.camera = cam

def shoot(obj, centre, up, view, w, h, px, path):
    z = unit(np.array(view, float)); u = np.array(up, float); u = unit(u - z * u.dot(z)); x = np.cross(u, z)
    M = Matrix((x, u, z)).transposed().to_4x4(); M.translation = Vector(centre + z * H * 3); cam.matrix_world = M
    cam.data.ortho_scale = max(w, h); cam.data.clip_end = H * 8
    sc.render.resolution_x, sc.render.resolution_y = px
    for o in bpy.data.objects:
        if o.type == "MESH": o.hide_render = o is not obj
    sc.render.filepath = path; bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(path, check_existing=False); a = np.empty(px[0] * px[1] * 4, np.float32); im.pixels.foreach_get(a)
    bpy.data.images.remove(im); return a.reshape(px[1], px[0], 4)

uvs = np.empty(np_ * 6, np.float32); me.uv_layers[0].data.foreach_get("uv", uvs); uvs = uvs.reshape(-1, 3, 2)
def submesh(mask, name):
    t = tri[mask]; ids, inv = np.unique(t, return_inverse=True); inv = inv.reshape(-1, 3)
    m = bpy.data.meshes.new(name); m.from_pydata(co[ids], [], inv.tolist()); m.uv_layers.new().data.foreach_set("uv", uvs[mask].ravel())
    for x in me.materials: m.materials.append(x)
    m.polygons.foreach_set("material_index", mi[mask]); m.update()
    o = bpy.data.objects.new(name, m); sc.collection.objects.link(o); return o

tmp = os.path.join(A.out, "_tmp.png"); os.makedirs(A.out, exist_ok=True)
score = np.bincount(assign, minlength=len(C)) * np.array([np.linalg.norm(outward(c)) > 0.75 for c in C])
order = np.argsort(-score); picks = []
for k in order:
    if all(np.linalg.norm(C[k] - C[j]) > half * 0.6 for j in picks): picks.append(k)
    if len(picks) == 4: break
while len(picks) < 4: picks.append(order[len(picks)])

allc = co[tri].mean(1); leafid = np.where(is_leaf)[0]
def spray(k, R):
    """Whole leaves, thinning towards the edge, so the outline stays ragged."""
    d = np.linalg.norm(cen - C[k], axis=1) / R; keep = rng.random(len(cen)) < np.clip(1.5 - 1.5 * d ** 1.5, 0, 1) * A.density
    m = np.zeros(np_, bool); m[leafid[keep[lab]]] = True
    m |= ~is_leaf & (np.linalg.norm(allc - C[k], axis=1) < R * 0.75); return m
atlas = np.zeros((1024, 1024, 4), np.float32)
for i, k in enumerate(picks):
    R = rad[k] * 1.35; near = spray(k, R)
    o = submesh(near, "cluster%d" % i); up = unit(outward(C[k]) + np.array([0, 0, 0.25]))
    side = unit(np.cross(up, [0.3, 0.2, 1.0])); img = shoot(o, C[k], up, np.cross(side, up), 2 * R, 2 * R, (512, 512), tmp)
    atlas[(i // 2) * 512:(i // 2) * 512 + 512, (i % 2) * 512:(i % 2) * 512 + 512] = img
    print("cluster", i, "tris", near.sum(), "coverage %.2f" % (img[..., 3] > 0.4).mean())
W2 = max(half * 2.5, (hi - lo)[:2].max()); mid = np.array([crown[0], crown[1], H / 2])
span = max(W2, H) * 1.02; bill = np.zeros((512, 1024, 4), np.float32)
for i, v in enumerate(([0, -1, 0.0], [1, 0, 0.0])): bill[:, i * 512:i * 512 + 512] = shoot(src, mid, [0, 0, 1], v, span, span, (512, 512), tmp)
os.remove(tmp)

def save(a, path):
    """Pushes edge colour outwards so mipmaps and compression do not fringe."""
    from scipy.ndimage import distance_transform_edt
    solid = a[..., 3] > 0.5; idx = distance_transform_edt(~solid, return_indices=True)[1]; b = a.copy(); b[..., :3] = a[idx[0], idx[1], :3]
    im = bpy.data.images.new("x", a.shape[1], a.shape[0], alpha=True); im.alpha_mode = "CHANNEL_PACKED"; im.pixels.foreach_set(b.ravel()); im.file_format = "PNG"; im.filepath_raw = path; im.save()
save(atlas, f"{A.out}/{A.name}_cards.png"); save(bill, f"{A.out}/{A.name}_far.png")

# --- game meshes ---------------------------------------------------------------
def sway(z): return np.clip(z / H, 0, 1) ** 1.7
def finish(name, V, N, UV, COL, F, mats, matidx):
    m = bpy.data.meshes.new(name); m.from_pydata(V.tolist(), [], F.tolist())
    for x in mats: m.materials.append(bpy.data.materials.get(x) or bpy.data.materials.new(x))
    m.polygons.foreach_set("material_index", matidx); L = np.array(F).ravel()
    m.uv_layers.new().data.foreach_set("uv", UV[L].ravel().astype(np.float32))
    c = m.color_attributes.new("Color", "FLOAT_COLOR", "POINT"); c.data.foreach_set("color", np.c_[COL, np.ones(len(COL))].ravel().astype(np.float32))
    m.color_attributes.active_color = c; m.polygons.foreach_set("use_smooth", [True] * len(F)); m.update()
    m.normals_split_custom_set_from_vertices(N.tolist()); o = bpy.data.objects.new(name, m); sc.collection.objects.link(o); return o

wood_all = submesh(~is_leaf, "wood")
wl = islands(tri[~is_leaf]); wa = co[tri[~is_leaf]]; ext = {}
u, inv = np.unique(wl, return_inverse=True); mn = np.full((len(u), 3), 1e9); mx_ = -mn
for k in range(3): np.minimum.at(mn, inv, wa[:, k]); np.maximum.at(mx_, inv, wa[:, k])
size = np.linalg.norm(mx_ - mn, axis=1); big = np.argsort(-size)[:max(1, min(len(u), 90))]; keep = np.isin(inv, big)
bpy.data.objects.remove(wood_all); sel = np.zeros(np_, bool); sel[np.where(~is_leaf)[0][keep]] = True
def wood(target):
    o = submesh(sel, "w"); d = o.modifiers.new("d", "DECIMATE"); d.ratio = min(1.0, target / max(1, sel.sum())); d.use_collapse_triangulate = True
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = e.to_mesh(); m.calc_loop_triangles(); P = len(m.loop_triangles)
    vi = np.array([t.vertices[:] for t in m.loop_triangles]); li = np.array([t.loops[:] for t in m.loop_triangles]).ravel()
    v = np.array([x.co[:] for x in m.vertices]); n = np.array([x.normal[:] for x in m.vertices]); uv = np.empty(len(m.loops) * 2, np.float32); m.uv_layers[0].data.foreach_get("uv", uv); uv = uv.reshape(-1, 2)
    V, N, U = v[vi.ravel()], n[vi.ravel()], uv[li]; e.to_mesh_clear(); bpy.data.objects.remove(o)
    ao = np.clip(0.45 + 0.55 * np.array([np.linalg.norm(outward(p)) for p in V]), 0.45, 1); ao[V[:, 2] < zlo] = 0.9
    return V, N, U, np.c_[np.zeros(len(V)), sway(V[:, 2]), ao], np.arange(P * 3).reshape(-1, 3)
def cards(step, grow, per):
    V, N, U, K, F = [], [], [], [], []
    for k in np.where(used)[0][::step]:
        d = outward(C[k]); up0 = unit(d + np.array([0, 0, 0.25])); R = max(rad[k], np.median(rad[used]) * 0.7) * A.spread * grow
        for j in range(per):
            up = unit(up0 + rng.normal(0, 0.22, 3)); s = unit(np.cross(up, rng.normal(0, 1, 3))); cell = int(rng.integers(4)); flip = rng.random() < 0.5
            u0, v0 = (cell % 2) * 0.5, (cell // 2) * 0.5; b = len(V); c = C[k] + rng.normal(0, 0.12, 3) * R
            for a_, b_ in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                p = c + s * a_ * R + up * b_ * R; V.append(p); N.append(unit(unit(outward(p)) + np.array([0, 0, 0.35])))
                U.append((u0 + 0.004 + 0.492 * ((1 - a_ if flip else a_ + 1) / 2), v0 + 0.004 + 0.492 * (b_ + 1) / 2))
                K.append((0.35 if b_ < 0 else 1.0, sway(p[2]), np.clip(np.linalg.norm(outward(p)), 0.28, 1.0) * np.clip(0.72 + 0.3 * (p[2] - zlo) / (zhi - zlo), 0.6, 1)))
            F += [(b, b + 1, b + 2), (b, b + 2, b + 3)]
    return map(np.array, (V, N, U, K, F))
for lod, (tt, step, grow, per) in enumerate(((A.trunk, 1, 1.0, 2), (A.trunk // 6, 2, 1.32, 1))):
    w = wood(tt); c = tuple(cards(step, grow, per)); off = len(w[0])
    finish(f"LOD{lod}", *(np.concatenate((w[i], c[i])) for i in range(4)), np.concatenate((w[4], c[4] + off)), ["wood", "cards"], [0] * len(w[4]) + [1] * len(c[4]))
    print("LOD", lod, "wood", len(w[4]), "cards", len(c[4]))
V, N, U, K, F = [], [], [], [], []
for i, x in enumerate(((1, 0, 0), (0, 1, 0))):
    b = len(V)
    for a_, z in ((-.5, 0), (.5, 0), (.5, 1), (-.5, 1)):
        p = mid + np.array(x) * a_ * span; p[2] = H / 2 + (z - .5) * span; V.append(p); N.append(unit(np.array(x) * a_ * 1.2 + np.array([0, 0, .8]))); U.append(((i + a_ + .5) * .5, z)); K.append((0, 0, 1))
    F += [(b, b + 1, b + 2), (b, b + 2, b + 3)]
finish("LOD2", *map(np.array, (V, N, U, K, F)), ["far"], [0, 0, 0, 0])
bpy.data.objects.remove(src)
for o in list(bpy.data.objects):
    if o.name.startswith("cluster") or o.type == "CAMERA": bpy.data.objects.remove(o)
bpy.ops.export_scene.gltf(filepath=f"{A.out}/{A.name}.glb", export_format="GLB", export_yup=True, export_vertex_color="ACTIVE", export_materials="PLACEHOLDER", export_normals=True, export_tangents=False)
print("done", A.name, os.path.getsize(f"{A.out}/{A.name}.glb") // 1024, "KB")
import subprocess, sys
subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "centre_tree.py"), f"{A.out}/{A.name}.glb"], check=True)
