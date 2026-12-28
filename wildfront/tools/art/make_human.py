"""Builds the survivor from MakeHuman's CC0 base mesh.
make_human.py MAKEHUMAN_DATA OUT.glb [PREVIEW.png]
Body shape comes from its morph targets; clothing is modelled here."""
import sys, json, glob, math, bpy, bmesh, numpy as np
from mathutils import Vector, Matrix, noise
data, out = sys.argv[1:3]; prev = sys.argv[3] if len(sys.argv) > 3 else None
V, T, F, G, g = [], [], [], {}, None
for l in open(data + "/3dobjs/base.obj"):
    p = l.split()
    if not p: continue
    if p[0] == "v": V.append([float(x) for x in p[1:4]])
    elif p[0] == "vt": T.append([float(x) for x in p[1:3]])
    elif p[0] == "g": g = p[1]
    elif p[0] == "f": G.setdefault(g, []).append([int(x.split("/")[0]) - 1 for x in p[1:]])
V = np.array(V)
def morph(path, k):
    for l in open(f"{data}/targets/{path}.target"):
        if l[0] == "#" or not l.strip(): continue
        i, x, y, z = l.split(); V[int(i)] += k * np.array([float(x), float(y), float(z)])
for race, k in (("caucasian", 0.4), ("african", 0.3), ("asian", 0.3)): morph(f"macrodetails/{race}-male-young", k)
morph("macrodetails/universal-male-young-averagemuscle-averageweight", 0.55); morph("macrodetails/universal-male-young-maxmuscle-averageweight", 0.45)
V = np.c_[V[:, 0], -V[:, 2], V[:, 1]] * 0.1 # metres, z up, facing -y
body = sorted({i for f in G["body"] for i in f}); base_z = V[body, 2].min(); V[:, 2] -= base_z; tall = V[body, 2].max(); V *= 1.80 / tall
print("height", V[body, 2].max(), "groups", {k: len(v) for k, v in G.items() if not k.startswith("joint")})
rig = json.load(open(data + "/rigs/default.mhskel")); W8 = json.load(open(data + "/rigs/default_weights.mhw"))["weights"]
def joint(b, end="head"): return V[rig["joints"][rig["bones"][b][end]]].mean(0)
# --- 24 game bones; every MakeHuman bone folds into its nearest kept ancestor ----
KEEP = {"root": "hips", "spine04": "spine", "spine02": "chest", "neck01": "neck", "head": "head"}
for s in "LR": KEEP |= {f"clavicle.{s}": f"clavicle.{s}", f"upperarm01.{s}": f"upperarm.{s}", f"lowerarm01.{s}": f"forearm.{s}", f"wrist.{s}": f"hand.{s}", f"finger2-1.{s}": f"fingers.{s}", f"finger1-1.{s}": f"thumb.{s}",
                        f"upperleg01.{s}": f"thigh.{s}", f"lowerleg01.{s}": f"shin.{s}", f"foot.{s}": f"foot.{s}", f"toe2-1.{s}": f"toe.{s}"}
def fold(b):
    for k in ("finger", "metacarpal"): # all fingers curl together
        if b.startswith(k) and not b.startswith("finger1-"): return ("fingers." if k == "finger" else "hand.") + b[-1]
    if b.startswith("toe"): return "toe." + b[-1]
    while b not in KEEP: b = rig["bones"][b]["parent"]
    return KEEP[b]
names = list(dict.fromkeys(KEEP.values())); wt = np.zeros((len(V), len(names)))
for b, l in W8.items():
    j = names.index(fold(b))
    for i, w in l: wt[i, j] += w
wt /= np.maximum(wt.sum(1, keepdims=True), 1e-9)
J = {KEEP[k]: joint(k) for k in KEEP}
for s in "LR": J[f"tip.{s}"] = joint(f"toe2-3.{s}", "tail"); J[f"fend.{s}"] = joint(f"finger3-3.{s}", "tail")
PARENT = {"spine": "hips", "chest": "spine", "neck": "chest", "head": "neck"}
for s in "LR": PARENT |= {f"clavicle.{s}": "chest", f"upperarm.{s}": f"clavicle.{s}", f"forearm.{s}": f"upperarm.{s}", f"hand.{s}": f"forearm.{s}", f"fingers.{s}": f"hand.{s}", f"thumb.{s}": f"hand.{s}", f"thigh.{s}": "hips", f"shin.{s}": f"thigh.{s}", f"foot.{s}": f"shin.{s}", f"toe.{s}": f"foot.{s}"}
waist = J["spine"][2] + 0.02
COAT = {} # three two-link chains that swing behind the body
for n, a in (("coatL", 65), ("coatB", 180 - 0), ("coatR", -65)):
    a = math.radians(a); d = np.array([math.sin(a) * 0.17, -math.cos(a) * 0.13, 0]); top = J["hips"] * [0, 1, 0] + d + [0, 0, waist]; COAT[n] = (top, top + d * 0.25 - [0, 0, 0.27], top + d * 0.45 - [0, 0, 0.54])
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
arm = bpy.data.objects.new("Rig", bpy.data.armatures.new("Rig")); sc.collection.objects.link(arm); bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode="EDIT"); E = arm.data.edit_bones
TAIL = {"hips": "spine", "spine": "chest", "chest": "neck", "neck": "head"}
for s in "LR": TAIL |= {f"clavicle.{s}": f"upperarm.{s}", f"upperarm.{s}": f"forearm.{s}", f"forearm.{s}": f"hand.{s}", f"hand.{s}": f"fingers.{s}", f"fingers.{s}": f"fend.{s}", f"thigh.{s}": f"shin.{s}", f"shin.{s}": f"foot.{s}", f"foot.{s}": f"toe.{s}", f"toe.{s}": f"tip.{s}"}
for n in names:
    b = E.new(n); b.head = J[n]; b.tail = J[TAIL[n]] if n in TAIL else J[n] + [0, -0.03 if n[0] == "t" else 0, 0.12 if n == "head" else -0.03]
    if n in PARENT: b.parent = E[PARENT[n]]
for n, (a, b_, c) in COAT.items():
    x = E.new(n + "1"); x.head, x.tail, x.parent = a, b_, E["hips"]; y = E.new(n + "2"); y.head, y.tail, y.parent = b_, c, x
bpy.ops.object.mode_set(mode="OBJECT")
bones = names + [n + k for n in COAT for k in "12"]
# --- helpers -------------------------------------------------------------------
class Part:
    def __init__(s, v, f, w, mat, tile=1.0, col=None): s.v, s.f, s.w, s.mat, s.tile, s.col = np.array(v, float), [list(x) for x in f], w, mat, tile, col
def pick(faces, test): return [f for f in faces if test(f)]
def compact(faces, v, w): ids = sorted({i for f in faces for i in f}); m = {a: b for b, a in enumerate(ids)}; return v[ids], [[m[i] for i in f] for f in faces], w[ids]
def mesh_of(v, f): m = bpy.data.meshes.new("t"); m.from_pydata([tuple(x) for x in v], [], f); m.update(); return m
def normals(v, f): m = mesh_of(v, f); n = np.array([x.normal[:] for x in m.vertices]); bpy.data.meshes.remove(m); return n
def modified(v, f, *mods):
    o = bpy.data.objects.new("t", mesh_of(v, f)); sc.collection.objects.link(o)
    for kind, kw in mods:
        m = o.modifiers.new("m", kind)
        for k, x in kw.items(): setattr(m, k, x)
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = e.to_mesh(); r = np.array([x.co[:] for x in m.vertices]), [list(p.vertices) for p in m.polygons]; e.to_mesh_clear(); bpy.data.objects.remove(o); return r
from scipy.spatial import cKDTree
btree = cKDTree(V[body]); bw = wt[body]
def near_weights(v, k=6): d, i = btree.query(v, k); q = 1 / (d + 0.004) ** 2; q /= q.sum(1, keepdims=True); return (bw[i] * q[..., None]).sum(1)
def one(v, bone): w = np.zeros((len(v), len(names))); w[:, names.index(bone)] = 1; return w
def folds(v, n, amp, sx=9, sz=26): return v + n * np.array([noise.noise(Vector((p[0] * sx, p[1] * sx, p[2] * sz))) + 0.5 * noise.noise(Vector((p[0] * 31, p[1] * 31, p[2] * 47))) for p in v])[:, None] * amp
dom = wt.argmax(1); D = lambda i: names[dom[i]]
parts = []
# Face and neck
headz = J["head"][2]
face = pick(G["body"], lambda f: all(D(i) in ("head", "neck") for i in f)); v, f, w = compact(face, V, wt); parts.append(Part(v, f, w, "skin", 1))
for e in ("helper-l-eye", "helper-r-eye"): v, f, w = compact(G[e], V, wt); parts.append(Part(v, f, one(v, "head"), "eye", 1))
# Trousers and jacket from the tights helper
tight = G["helper-tights"]; leg = {"hips", "thigh.L", "thigh.R", "shin.L", "shin.R", "foot.L", "foot.R"}
tw = near_weights(V[sorted({i for f in tight for i in f})]); tid = {a: b for b, a in enumerate(sorted({i for f in tight for i in f}))}; tdom = tw.argmax(1); TD = lambda i: names[tdom[tid[i]]]
allv, allf, _ = compact(tight, V, wt); allw = tw
def garment(test, off, amp, mat, tile, sub=1):
    keep = [f for f in allf if test(f)]; ids = sorted({i for f in keep for i in f}); m = {a: b for b, a in enumerate(ids)}; v = allv[ids]; f = [[m[i] for i in x] for x in keep]
    if sub: v, f = modified(v, f, ("SUBSURF", {"levels": 1, "render_levels": 1}))
    n = normals(v, f); o = np.array([off(p) for p in v])[:, None]; v = folds(v + n * o, n, amp); return Part(v, f, near_weights(v), mat, tile)
z = lambda f: np.mean([allv[i][2] for i in f]); knee, ank = J["shin.L"][2], J["foot.L"][2]
parts.append(garment(lambda f: names[tdom[f[0]]] in leg and z(f) > ank + 0.17 and z(f) < waist + 0.05, lambda p: 0.012 + 0.012 * math.exp(-((p[2] - knee * 0.75) / 0.12) ** 2), 0.007, "trousers", 3.0))
parts.append(garment(lambda f: (names[tdom[f[0]]] not in leg or z(f) > waist - 0.10) and "hand" not in names[tdom[f[0]]] and z(f) > waist - 0.12 and names[tdom[f[0]]] != "head", lambda p: 0.024 if abs(p[0]) < 0.2 else 0.017, 0.007, "jacket", 2.6))
# Gloves
for s in "LR":
    hand = pick(G["body"], lambda f: all(D(i) in (f"hand.{s}", f"fingers.{s}", f"thumb.{s}") for i in f)); v, f, w = compact(hand, V, wt); v = v + normals(v, f) * 0.003; parts.append(Part(v, f, w, "leather", 3.0))
    ax = J[f"hand.{s}"] - J[f"forearm.{s}"]; ax /= np.linalg.norm(ax); c = J[f"hand.{s}"] - ax * 0.015; a = np.cross(ax, [0, 1, 0]); a /= np.linalg.norm(a); b = np.cross(ax, a); R = [(-0.055, .047), (-0.05, .051), (0.0, .044), (0.012, .038)]
    v = [c + ax * h + (a * math.cos(t) + b * math.sin(t)) * r for h, r in R for t in np.linspace(0, math.tau, 18, endpoint=False)]; parts.append(Part(v, [[r * 18 + i, r * 18 + (i + 1) % 18, r * 18 + 18 + (i + 1) % 18, r * 18 + 18 + i] for r in range(3) for i in range(18)], near_weights(np.array(v)), "leather", 3.0))
# Boots: the foot thickened, fused and smoothed, on a real sole
for s in "LR":
    fid = sorted({i for f in G["body"] for i in f if D(i) in (f"foot.{s}", f"toe.{s}")}); P = V[fid]; lo, hi = P.min(0), P.max(0)
    ring = []; steps = np.linspace(0, 1, 15); half = (hi[0] - lo[0]) / 2; heel, toe = hi[1] + 0.012, lo[1] - 0.012; cx0 = P[P[:, 1] > hi[1] - .06, 0].mean(); cx1 = P[P[:, 1] < lo[1] + .08, 0].mean()
    wid = np.interp(steps, [0, .04, .15, .4, .68, .86, .95, 1], [.0, .024, .037, .038, .052, .047, .032, .0]); top = np.interp(steps, [0, .05, .2, .36, .55, .75, .92, 1], [.05, .10, .125, .125, .092, .066, .052, .03])
    vs, fs = [], []; K = 20
    for t, wd, tp in zip(steps, wid, top):
        cx, y = cx0 + (cx1 - cx0) * t, heel + (toe - heel) * t
        for q in range(K):
            a = q / K * math.tau; c, sn = math.cos(a), math.sin(a); vs.append([cx + math.copysign(abs(c) ** .7, c) * wd, y, 0.018 + (tp - 0.018) * (0.5 + 0.5 * math.copysign(abs(sn) ** .62, sn))])
    fs = [[r * K + i, r * K + (i + 1) % K, r * K + K + (i + 1) % K, r * K + K + i] for r in range(14) for i in range(K)]; vs = np.array(vs); parts.append(Part(vs, fs, near_weights(vs), "leather", 3.0))
    sv = [[cx0 + (cx1 - cx0) * t + sd * (wd * 1.08 + .003) * (1 if wd > 0 else 0), heel + .004 + (toe - heel - .008) * t, zz] for zz in (0.0, 0.026) for t, wd in zip(steps, wid) for sd in (-1, 1)]; n2 = 30
    sf = [[r * 2, r * 2 + 1, r * 2 + 3, r * 2 + 2] for r in range(14)]; sf = [x[::-1] for x in sf] + [[i + n2 for i in x] for x in sf] + [[r * 2 + d, r * 2 + 2 + d, r * 2 + 2 + d + n2, r * 2 + d + n2][::1 if d == 0 else -1] for r in range(14) for d in (0, 1)]; sv = np.array(sv); parts.append(Part(sv, sf, near_weights(sv), "rubber", 3.0))
    A, B = J[f"foot.{s}"], J[f"shin.{s}"]; vs = []; H = [(-.052, .046, .058), (-.02, .054, .064), (.05, .055, .060), (.12, .058, .060), (.19, .068, .072), (.255, .076, .080), (.27, .074, .078), (.26, .062, .066)]
    for h, rx, ry in H:
        c = A + (B - A) * h / (B[2] - A[2]) + [0, .012 - h * .02, 0]
        for q in range(K): a = q / K * math.tau; vs.append([c[0] + math.cos(a) * rx, c[1] + math.sin(a) * ry, A[2] + h])
    vs = np.array(vs); vs = folds(vs, (vs - [A[0], A[1], 0]) * [1, 1, 0] * 14, .003); parts.append(Part(vs, [[r * K + i, r * K + (i + 1) % K, r * K + K + (i + 1) % K, r * K + K + i] for r in range(7) for i in range(K)], near_weights(vs), "leather", 3.0))
    for h in (.06, .13, .20): # straps
        c = A + (B - A) * h / (B[2] - A[2]) + [0, .012 - h * .02, 0]; r = np.interp(h, [x[0] for x in H], [x[2] for x in H]) + .004; vs = np.array([[c[0] + math.cos(q / K * math.tau) * (r - .001 * (k in (0, 3)) * 3), c[1] + math.sin(q / K * math.tau) * (r - .003 * (k in (0, 3))), A[2] + h + zz] for k, zz in enumerate((-.012, -.010, .010, .012)) for q in range(K)]); parts.append(Part(vs, [[r_ * K + i, r_ * K + (i + 1) % K, r_ * K + K + (i + 1) % K, r_ * K + K + i] for r_ in range(3) for i in range(K)], near_weights(vs), "strap", 4.0))
# Hood: hull of the head, opened at the face
hp = V[sorted({i for f in face for i in f if V[i][2] > headz - 0.02})]; c = hp.mean(0); bm = bmesh.new(); [bm.verts.new(p) for p in hp]; bmesh.ops.convex_hull(bm, input=bm.verts); bm.verts.ensure_lookup_table(); m = bpy.data.meshes.new("h"); bm.to_mesh(m); used = sorted({i for p in m.polygons for i in p.vertices}); mm = {a: b for b, a in enumerate(used)}
v = np.array([m.vertices[i].co[:] for i in used]); f = [[mm[i] for i in p.vertices] for p in m.polygons]; v, f = modified(v, f, ("REMESH", {"mode": "VOXEL", "voxel_size": 0.014}), ("SMOOTH", {"iterations": 14, "factor": 0.6}))
n = normals(v, f); v = v + n * 0.036; front = hp[:, 1].min(); chin = headz + 0.0; back = v[:, 1] > c[1]; v[back] += np.array([0, 0.030, 0.0]); low_ = np.clip((headz + .07 - v[:, 2]) / .1, 0, 1)[:, None]; v += (v - c) * [1, 1, 0] * low_ * .22 - [0, 0, .05] * low_; v[:, 2] += np.where(v[:, 2] > c[2] + .06, .014, 0)
fc = np.array([v[x].mean(0) for x in f]); openf = (fc[:, 1] < front + 0.050 + 0.10 * np.clip((c[2] - 0.02 - fc[:, 2]) / 0.1, 0, 1)) & (fc[:, 2] < c[2] + 0.085); f = [x for x, o in zip(f, openf) if not o and v[x].mean(0)[2] > headz - 0.075]
ids = sorted({i for x in f for i in x}); mm = {a: b for b, a in enumerate(ids)}; v, f = modified(v[ids], [[mm[i] for i in x] for x in f], ("SMOOTH", {"iterations": 3, "factor": 0.5}), ("SOLIDIFY", {"thickness": 0.010, "offset": -1}), ("DECIMATE", {"ratio": 0.55})); v = folds(v, normals(v, f), .008); w = one(v, "head"); k = np.clip((v[:, 2] - headz + .01) / .09, 0, 1)[:, None]; parts.append(Part(v, f, w * k + one(v, "neck") * (1 - k), "jacket", 2.6))
# Cowl around the neck
N0, K = J["neck"], 28; vs = []
for h, rx, ry, dy in ((-.055, .150, .125, .012), (-.035, .148, .124, .012), (-.005, .118, .112, .008), (.035, .102, .112, .002), (.080, .100, .112, -.002), (.100, .094, .106, -.004), (.088, .082, .094, -.004)):
    for q in range(K): a = q / K * math.tau; fr = .02 * max(0, -math.sin(a)); vs.append([N0[0] + math.cos(a) * rx, N0[1] + dy + math.sin(a) * ry, N0[2] + h - fr * 1.6 + .012 * math.sin(a * 3 + h * 40)])
vs = np.array(vs); parts.append(Part(vs, [[r * K + i, r * K + (i + 1) % K, r * K + K + (i + 1) % K, r * K + K + i] for r in range(6) for i in range(K)], near_weights(vs) * .4 + one(vs, "chest") * .4 + one(vs, "neck") * .2, "scarf", 3.0))
# Coat tails, open at the front
H0 = J["hips"]; NA, NZ = 40, 9; vs, cw = [], []; L = 0.56
hipr = lambda a, t: ((.196 + .075 * t), (.158 + .085 * t))
for r in range(NZ):
    t = r / (NZ - 1)
    for q in range(NA + 1):
        a = math.radians(24 + (360 - 48) * q / NA); rx, ry = hipr(a, t); wave = 1 + .055 * t * math.sin(a * 7.0) + .02 * t * math.sin(a * 13)
        vs.append([math.sin(a) * rx * wave, H0[1] - math.cos(a) * ry * wave + .01, waist + .015 - L * t])
        ang = {"coatL": 65, "coatB": 180, "coatR": 295}; dg = math.degrees(a); ww = {k: max(0, 1 - abs(dg - x) / 115) ** 1.5 for k, x in ang.items()}; tot = sum(ww.values()); row = np.zeros(len(bones)); hang = min(1, t * 5)
        row[0] = 1 - hang; s2 = np.clip((t - .38) / .28, 0, 1)
        for k, x in ww.items(): row[bones.index(k + "1")] += hang * x / tot * (1 - s2); row[bones.index(k + "2")] += hang * x / tot * s2
        cw.append(row)
parts.append(Part(vs, [[r * (NA + 1) + q, r * (NA + 1) + NA + 1 + q, r * (NA + 1) + NA + 2 + q, r * (NA + 1) + q + 1] for r in range(NZ - 1) for q in range(NA)], np.array(cw), "coat", 2.6))
# Belt, pack, bedroll, straps, pouches
def tube(path, rx, ry, mat, bone, tile=4.0, K=10, closed=False, w=None):
    path = np.array(path, float); n = len(path); tan = np.gradient(path, axis=0) if not closed else np.roll(path, -1, 0) - np.roll(path, 1, 0); vs = []
    for p, t in zip(path, tan):
        t = t / np.linalg.norm(t); o = p - np.array([0, J["chest"][1], p[2]]); o = o - t * o.dot(t); o /= np.linalg.norm(o) + 1e-9; s_ = np.cross(t, o)
        for q in range(K): a = q / K * math.tau; c_, sn = math.cos(a), math.sin(a); vs.append(p + s_ * math.copysign(abs(c_) ** .5, c_) * rx + o * math.copysign(abs(sn) ** .5, sn) * ry)
    vs = np.array(vs); rng = range(n if closed else n - 1); parts.append(Part(vs, [[(r * K + i), (r * K + (i + 1) % K), ((r + 1) % n * K + (i + 1) % K), ((r + 1) % n * K + i)] for r in rng for i in range(K)], one(vs, bone) if bone else near_weights(vs), mat, tile))
def pad(c, size, mat, bone, tile=3.0, lv=2, amp=.004):
    x = np.array([[a, b, d] for a in (-1, 1) for b in (-1, 1) for d in (-1, 1)]) * np.array(size) / 2; f = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]
    v, f = modified(x, f, ("BEVEL", {"width": min(size) * .3, "segments": 3}), ("SUBSURF", {"levels": 1, "render_levels": 1})); v = v + np.array(c); v = folds(v, normals(v, f), amp); parts.append(Part(v, f, one(v, bone), mat, tile))
tube([[math.sin(a) * .176, H0[1] - math.cos(a) * .140 + .008, waist + .012] for a in np.linspace(0, math.tau, 28, endpoint=False)], .024, .006, "strap", "hips", closed=True)
CB = J["chest"][1]; bk = CB + .115; cz = J["chest"][2]
pad([0, bk + .085, cz + .055], [.30, .17, .40], "pack", "chest", 2.6, amp=.010); pad([0, bk + .165, cz - .010], [.22, .07, .20], "pack", "chest", 2.6, amp=.006); pad([0, bk + .09, cz + .245], [.31, .19, .07], "pack", "chest", 2.6, amp=.008)
for s_ in (-1, 1): pad([s_ * .165, bk + .07, cz - .01], [.075, .12, .20], "pack", "chest", 2.6, amp=.006); pad([s_ * .165, H0[1] - .03, waist - .035], [.055, .10, .12], "leather", "hips", 3.0)
tube([[x, bk + .10, cz - .185] for x in np.linspace(-.21, .21, 12)], .062, .062, "scarf", "chest", 3.0, 16)
for x in (-.10, .10): tube([[x, bk + .10 + math.cos(a) * .068, cz - .185 + math.sin(a) * .068] for a in np.linspace(0, math.tau, 14, endpoint=False)], .010, .004, "strap", "chest", closed=True); tube([[x, bk + .17, z_] for z_ in np.linspace(cz - .10, cz + .27, 8)], .011, .005, "strap", "chest")
surf = cKDTree(np.concatenate([p.v for p in parts if p.mat == "jacket"])); js = np.concatenate([p.v for p in parts if p.mat == "jacket"])
for s_ in (-1, 1):
    pts = []
    for t in np.linspace(0, 1, 18): # over the shoulder and down the chest, on the cloth
        a = math.pi * 1.06 * t; q = np.array([s_ * (.105 + .02 * math.sin(a)), CB + math.cos(a) * .19, cz + .02 + math.sin(a) * .30 - .10 * t]); axis = np.array([s_ * .06, CB, cz - .02]); u = q - axis; u /= np.linalg.norm(u); rel = js - axis; h_ = rel @ u; ok = np.linalg.norm(rel - h_[:, None] * u, axis=1) < .03; pts.append(axis + u * (h_[ok].max() + .012))
    pts = np.array(pts)
    for _ in range(3): pts[1:-1] = (pts[:-2] + pts[1:-1] * 2 + pts[2:]) / 4
    tube(pts, .021, .007, "strap", "chest")
# --- assemble ------------------------------------------------------------------
mats = list(dict.fromkeys(p.mat for p in parts)); vs, fs, ws, mi, uv, off = [], [], [], [], [], 0
for p in parts:
    w = p.w if p.w.shape[1] == len(bones) else np.c_[p.w, np.zeros((len(p.w), len(bones) - len(names)))]
    vs.append(p.v); ws.append(w); fs += [[i + off for i in f] for f in p.f]; mi += [mats.index(p.mat)] * len(p.f); off += len(p.v)
    fn = [Vector(np.cross(p.v[f[1]] - p.v[f[0]], p.v[f[-1]] - p.v[f[0]])) for f in p.f]
    for f, n in zip(p.f, fn): # box projection in the bind pose, in metres
        a = np.abs(n).argmax(); k = [(1, 2), (0, 2), (0, 1)][a]; uv += [(p.v[i][k[0]] * p.tile, p.v[i][k[1]] * p.tile) for i in f]
vs = np.concatenate(vs); ws = np.concatenate(ws); me = bpy.data.meshes.new("Survivor"); me.from_pydata([tuple(x) for x in vs], [], fs)
for m in mats: me.materials.append(bpy.data.materials.new(m))
me.polygons.foreach_set("material_index", mi); me.polygons.foreach_set("use_smooth", [True] * len(fs)); me.uv_layers.new().data.foreach_set("uv", np.array(uv, np.float32).ravel()); me.update()
# Vertex colour: skin tone zones, elsewhere wear and trapped dirt.
from scipy.spatial import cKDTree as KD
cloud = np.concatenate([p.v for p in parts]); kd = KD(cloud); nn = np.array([x.normal[:] for x in me.vertices]); occ = np.array([len(x) for x in kd.query_ball_point(vs + nn * .035, .032)], float); occ = 1 - np.clip(occ / np.percentile(occ, 97), 0, 1) * .65
col = np.ones((len(vs), 4), np.float32); col[:, 0] = occ; col[:, 1] = [0.5 + 0.5 * noise.noise(Vector(p * 9)) for p in vs]; o0 = 0
mouth, eyeL = joint("oris01", "tail") if "oris01" in rig["bones"] else c, joint("eye.L"); eyeR = joint("eye.R")
for p in parts:
    if p.mat == "skin":
        q = p.v; b = np.zeros(len(q))
        for e in (eyeL, eyeR): b = np.maximum(b, np.exp(-(((q[:, 0] - e[0]) / .020) ** 2 + ((q[:, 2] - e[2] - .021) / .0050) ** 2) ** 1.0)) # brows
        lips = np.exp(-(((q[:, 0]) / .024) ** 2 + ((q[:, 2] - mouth[2]) / .010) ** 2) ** 2); beard = np.clip((eyeL[2] - .035 - q[:, 2]) / .03, 0, 1) * (q[:, 2] > headz - .03) * .5
        col[o0:o0 + len(q), 1] = np.clip(b * (q[:, 1] < c[1]), 0, 1); col[o0:o0 + len(q), 2] = np.clip(lips * (q[:, 1] < c[1]), 0, 1); col[o0:o0 + len(q), 3] = 1 - beard * .8 * (q[:, 1] < c[1] + .02)
    o0 += len(p.v)
at = me.color_attributes.new("Color", "FLOAT_COLOR", "POINT"); at.data.foreach_set("color", col.ravel()); me.color_attributes.active_color = at
ob = bpy.data.objects.new("Survivor", me); sc.collection.objects.link(ob); ob.parent = arm; ob.modifiers.new("a", "ARMATURE").object = arm
top4 = np.argsort(-ws, 1)[:, :4]
for j, n in enumerate(bones):
    grp = ob.vertex_groups.new(name=n); hit = np.where((top4 == j).any(1) & (ws[:, j] > .01))[0]
    for i in hit: grp.add([int(i)], float(ws[i, j]), "REPLACE")
print("verts", len(vs), "tris", sum(len(f) - 2 for f in fs), "mats", mats)
low = ob.copy(); low.data = ob.data.copy(); low.name = "SurvivorFar"; sc.collection.objects.link(low); d = low.modifiers.new("d", "DECIMATE"); d.ratio = 0.16; low.modifiers.move(1, 0); bpy.context.view_layer.objects.active = low; low.select_set(True); bpy.ops.object.modifier_apply(modifier="d"); print("far", len(low.data.polygons))
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_yup=True, export_materials="PLACEHOLDER", export_vertex_color="ACTIVE", export_all_influences=False, export_animations=False)
if prev:
    C = {"skin": (.45, .28, .2), "eye": (.8, .8, .8), "jacket": (.13, .17, .15), "coat": (.12, .15, .14), "trousers": (.12, .11, .09), "leather": (.13, .07, .04), "rubber": (.02, .02, .02), "strap": (.2, .12, .06), "pack": (.20, .15, .09), "scarf": (.40, .13, .05)}
    for m in me.materials: nt = m.node_tree if m.node_tree else (setattr(m, "use_nodes", True), m.node_tree)[1]; b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"); b.inputs["Base Color"].default_value = (*C[m.name], 1); b.inputs["Roughness"].default_value = .7; m.use_backface_culling = False
    low.hide_render = True; sc.render.engine = "CYCLES"; sc.cycles.samples = 10; sc.cycles.use_denoising = False; sc.render.resolution_x, sc.render.resolution_y = 1500, 760; sc.view_settings.view_transform = "Standard"; wd = bpy.data.worlds.new("w"); sc.world = wd; wd.color = (.5, .55, .6)
    l = bpy.data.objects.new("l", bpy.data.lights.new("l", "SUN")); l.data.energy = 2.5; l.rotation_euler = (.8, .3, .6); sc.collection.objects.link(l)
    for i, a in enumerate((90, 180, 35)): o = bpy.data.objects.new("c", me); o.location = ((i - 1) * 1.15 - 1.15 * .0 + 1.15, 0, 0); o.rotation_euler = (0, 0, math.radians(a)); sc.collection.objects.link(o)
    ob.location = (-1.15, 0, 0); ca = bpy.data.objects.new("c", bpy.data.cameras.new("c")); ca.data.type = "ORTHO"; ca.data.ortho_scale = 4.6 * .92; ca.location = (.55, -9, .95); ca.rotation_euler = (math.pi / 2, 0, 0); sc.collection.objects.link(ca); sc.camera = ca; sc.render.filepath = prev; bpy.ops.render.render(write_still=True)
