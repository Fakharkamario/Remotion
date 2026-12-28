"""reduce.py SRC.gltf OUT.glb LODS [--index i | --all | --join] [--match substr] [--height m]
Decimated LODs of a scan ("LOD0", "LOD1"...), origin at the base centre."""
import argparse, bpy
from mathutils import Matrix, Vector
ap = argparse.ArgumentParser(); ap.add_argument("src"); ap.add_argument("out"); ap.add_argument("lods")
ap.add_argument("--index", type=int, default=0); ap.add_argument("--all", action="store_true"); ap.add_argument("--join", action="store_true")
ap.add_argument("--match", default=""); ap.add_argument("--skip", default="\0"); ap.add_argument("--center", action="store_true"); A = ap.parse_args()
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=A.src)
obs = sorted((o for o in bpy.data.objects if o.type == "MESH" and any(m in o.name for m in A.match.split(",")) and A.skip not in o.name), key=lambda o: o.name)
if A.join:
    bpy.ops.object.select_all(action="DESELECT")
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1: bpy.ops.object.join()
    obs = [bpy.context.view_layer.objects.active]
elif not A.all: obs = [obs[A.index]]
made = []
for n, o in enumerate(obs):
    w = o.matrix_world.copy(); me = o.data.copy(); me.transform(w)
    p = [v.co for v in me.vertices]; lo = Vector(map(min, zip(*p))); hi = Vector(map(max, zip(*p)))
    c = (lo + hi) / 2
    if not A.center: c.z = lo.z
    me.transform(Matrix.Translation(-c)); tris = sum(len(f.vertices) - 2 for f in me.polygons)
    for l, t in enumerate(map(int, A.lods.split(","))):
        q = bpy.data.objects.new(f"LOD{l}" if len(obs) == 1 else f"P{n}_LOD{l}", me); bpy.context.scene.collection.objects.link(q)
        if t < tris:
            d = q.modifiers.new("d", "DECIMATE"); d.ratio = t / tris
        made.append(q)
    print(A.out.split("/")[-1], o.name, "tris", tris, "size", [round(x, 2) for x in hi - lo])
for o in list(bpy.data.objects):
    if o not in made: bpy.data.objects.remove(o)
bpy.ops.export_scene.gltf(filepath=A.out, export_format="GLB", export_apply=True, export_materials="PLACEHOLDER", export_yup=True)
