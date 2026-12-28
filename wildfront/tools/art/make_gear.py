"""make_gear.py OUT_DIR : the hunter's bow, arrow and spear, original designs from
scavenged machine parts. Blender y is forward; the bow stands along z."""
import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_machines import *
out = sys.argv[1]
def save(name, parts):
    made = []
    for p in parts:
        obs = []
        for e in p.obs: o = bpy.data.objects.new("p", e); bpy.context.collection.objects.link(o); obs.append(o)
        bpy.ops.object.select_all(action="DESELECT")
        for o in obs: o.select_set(True)
        bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); o = bpy.context.view_layer.objects.active
        o.data.transform(Matrix.Translation(-Vector(p.joint))); o.name = o.data.name = p.name; made.append(o)
    for o in made: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=f"{out}/{name}.glb", export_format="GLB", export_yup=True, export_vertex_color="ACTIVE", export_materials="PLACEHOLDER", export_normals=True)
    print(name, sum(len(p.data.polygons) for p in made)); bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
r = Part("riser", (0, 0, 0), None)
tube(r, (0, 0, -.10), (0, 0, .10), [.016, .021, .016], CABLE, 10, .004, k=5)
for z in (-.075, -.04, 0, .04, .075): ring(r, (0, 0, z), (0, 0, 1), .0205, .012, FRAME)
for sz in (-1, 1):
    tube(r, (0, .0, sz * .09), (0, .055, sz * .24), [.017, .015], FRAME, 8, .004); plate(r, (0, .0, sz * .10), (0, .062, sz * .25), [.026, .032, .022], 0, [60, 95, 40], SHELL, .008, 0, 7, 7, bevel=.002, up=(0, 1, 0))
    hub(r, (0, .055, sz * .24), (1, 0, 0), .026, .034); ring(r, (0, .03, sz * .165), (1, 0, 0), .009, .052, ACCENT, 1)
    cables(r, (0, -.012, sz * .09), (0, .035, sz * .235), 3, .010, .004, .003, ACCENT)
spike(r, (0, .02, .02), (0, .16, .035), .012, STEEL, flat=.5)
limbs = []
for sz, n in ((1, "limb_top"), (-1, "limb_low")):
    l = Part(n, (0, .055, sz * .24), None); a = V(0, .055, sz * .24); pts = [a, a + V(0, .045, sz * .14), a + V(0, .010, sz * .29), a + V(0, -.075, sz * .42), a + V(0, -.085, sz * .47)]
    for i in range(4):
        w = .021 - .0035 * i; tube(l, pts[i], pts[i + 1], [w * .62, w * .55], FRAME, 8, .002)
        plate(l, pts[i] - (pts[i + 1] - pts[i]) * .06, pts[i + 1], [w * 1.05, w * 1.25, w * .9], 0, [70, 100, 55], SHELL if i % 2 else ACCENT, .006, 0, 6, 7, bevel=.0015, up=(0, 1, 0))
    for i in (1, 2): spike(l, pts[i] + V(0, .012, 0), pts[i] + V(0, .055, sz * .055), .010, STEEL, flat=.4)
    ring(l, pts[3], (1, 0, 0), .024, .014, STEEL); ring(l, pts[3], (1, 0, 0), .011, .020, ACCENT, 1); limbs.append(l)
save("bow", [r] + limbs)
a = Part("arrow", (0, 0, 0), None); tube(a, (0, -.0, 0), (0, .70, 0), .0042, FRAME, 6, 0); spike(a, (0, .69, 0), (0, .79, 0), .014, STEEL, flat=.35); ring(a, (0, .665, 0), (0, 1, 0), .0095, .05, ACCENT, 1)
for q in range(3): an = q * 2 * math.pi / 3; spike(a, (math.cos(an) * .004, .10, math.sin(an) * .004), (math.cos(an) * .034, .01, math.sin(an) * .034), .012, SHELL, flat=.12)
save("arrow", [a])
s = Part("spear", (0, 0, 0), None)  # grip centre at the origin, blade forward
tube(s, (0, -.92, 0), (0, .72, 0), .0150, FRAME, 10, .002)
for y in (-.80, -.62, -.28, -.20, -.12, -.04, .04, .12, .30, .52): ring(s, (0, y, 0), (0, 1, 0), .0205, .030, CABLE if -.3 < y < .2 else STEEL)
ring(s, (0, -.93, 0), (0, 1, 0), .028, .07, ACCENT); spike(s, (0, -.96, 0), (0, -1.08, 0), .022, STEEL)
for q in range(3): an = q * 2 * math.pi / 3 + .5; plate(s, (0, .54, 0), (0, .78, 0), [.028, .038, .024], math.degrees(an), [24, 40, 16], SHELL, .006, 0, 6, 5, bevel=.0015)
ring(s, (0, .76, 0), (0, 1, 0), .024, .05, ACCENT, 1)
spike(s, (0, .76, 0), (0, 1.22, 0), .062, STEEL, (0, 0, .015), .16, .02)
for sz in (-1, 1): spike(s, (0, .80, sz * .03), (0, 1.02, sz * .135), .030, STEEL, (0, -.02, sz * .02), .22)
cables(s, (0, .32, 0), (0, .56, 0), 4, .020, .008, .0035, ACCENT)
save("spear", [s])
