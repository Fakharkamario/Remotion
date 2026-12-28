"""Renders scanned grass clumps side-on into a far-grass card. bake_grass.py SRC OUT.png"""
import sys, math, random, bpy, numpy as np
from mathutils import Matrix, Vector
src, out = sys.argv[1:3]; random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
obs = [o for o in bpy.data.objects if o.type == "MESH" and ("tall" in o.name or "mid" in o.name)]; sc = bpy.context.scene
for o in list(bpy.data.objects):
    if o.type == "MESH": o.hide_render = True
for i in range(46):
    s = random.choice(obs); me = s.data; q = bpy.data.objects.new("g", me); k = random.uniform(1.2, 2.3) * (1.15 if "tall" in s.name else 0.9)
    q.matrix_world = Matrix.Translation((-.86 + 1.72 * i / 45 + random.uniform(-.04, .04), random.uniform(-.1, .1), -.02)) @ Matrix.Rotation(random.uniform(0, 6.28), 4, "Z") @ Matrix.Scale(k, 4) @ Matrix.Translation(-Vector(((s.bound_box[0][0] + s.bound_box[6][0]) / 2, (s.bound_box[0][1] + s.bound_box[6][1]) / 2, s.bound_box[0][2]))); sc.collection.objects.link(q)
for m in bpy.data.materials:
    if not m.node_tree: continue
    nt = m.node_tree; t = next((n for n in nt.nodes if n.type == "TEX_IMAGE" and "diff" in n.image.name), None)
    if t:
        e = nt.nodes.new("ShaderNodeEmission"); nt.links.new(t.outputs[0], e.inputs[0]); 
        hsv = nt.nodes.new("ShaderNodeSeparateColor"); hsv.mode = "HSV"; nt.links.new(t.outputs[0], hsv.inputs[0]) # black background = transparent
        cut = nt.nodes.new("ShaderNodeMath"); cut.operation = "GREATER_THAN"; cut.inputs[1].default_value = 0.008; nt.links.new(hsv.outputs[2], cut.inputs[0])
        mx = nt.nodes.new("ShaderNodeMixShader"); tr = nt.nodes.new("ShaderNodeBsdfTransparent"); nt.links.new(cut.outputs[0], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(e.outputs[0], mx.inputs[2])
        nt.links.new(mx.outputs[0], next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL").inputs[0])
sc.render.engine = "CYCLES"; sc.cycles.samples = 32; sc.cycles.transparent_max_bounces = 40; sc.cycles.use_denoising = False; sc.render.film_transparent = True; sc.view_settings.view_transform = "Standard"
sc.render.resolution_x, sc.render.resolution_y = 1024, 512; c = bpy.data.objects.new("c", bpy.data.cameras.new("c")); c.data.type = "ORTHO"; c.data.ortho_scale = 2; c.location = (0, -5, .5); c.rotation_euler = (math.pi / 2, 0, 0); sc.collection.objects.link(c); sc.camera = c
sc.render.filepath = out; bpy.ops.render.render(write_still=True)
from scipy.ndimage import distance_transform_edt
im = bpy.data.images.load(out); a = np.empty(1024 * 512 * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(512, 1024, 4); ix = distance_transform_edt(a[..., 3] < .5, return_indices=True)[1]; a[..., :3] = a[ix[0], ix[1], :3]
im.alpha_mode = "CHANNEL_PACKED"; im.pixels.foreach_set(a.ravel()); im.save()
