"""Designs the 1 km valley: height, ground cover, shading and plant placement.
Everything is seeded; the game only loads the results.   make_world.py OUT_DIR"""
import sys, json, numpy as np
from scipy import ndimage as nd
from PIL import Image
out = sys.argv[1]; N = 1025; SIZE = 1024.0; rng = np.random.default_rng(77)
ax = np.linspace(-SIZE / 2, SIZE / 2, N); X, Z = np.meshgrid(ax, ax)
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def noise(period, seed, warp=None):
    r = np.random.default_rng(seed); n = int(SIZE / period) + 6; g = r.uniform(-1, 1, (n, n))
    u, v = (X + SIZE / 2) / period + 2, (Z + SIZE / 2) / period + 2
    if warp is not None: u, v = u + warp[0] / period, v + warp[1] / period
    return nd.map_coordinates(g, [v, u], order=3, mode="reflect")
def fbm(p, s, o=5, w=None): return sum(noise(p / 2 ** i, s + i, w) * 0.5 ** i for i in range(o))
def ridged(p, s, o=5, w=None): return sum((1 - np.abs(noise(p / 2 ** i, s + i, w)) * 1.6) * 0.5 ** i for i in range(o))
warp = (fbm(170, 1, 3) * 34, fbm(170, 9, 3) * 34)

def curve(points, step=2.0):
    p = np.array(points, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    from scipy.interpolate import PchipInterpolator
    t = np.arange(0, d[-1], step); return np.c_[PchipInterpolator(d, p[:, 0])(t), PchipInterpolator(d, p[:, 1])(t)]
def distance(line):
    m = np.ones((N, N), bool); q = np.round((line + SIZE / 2)).astype(int); q = q[((q >= 0) & (q < N)).all(1)]; m[q[:, 1], q[:, 0]] = False
    return nd.gaussian_filter(nd.distance_transform_edt(m), 1.5)

FALL = np.array([30.0, -300.0]); LAKE = np.array([110.0, 205.0]); SPAWN = np.array([-64.0, -66.0])
POI = {"city": (-215, 120, 92, 9.0), "outpost": (238, -92, 44, 24.0), "lab": (-262, -216, 50, 31.0), "temple": (28, 392, 34, 16.0), "camp": (120, 20, 22, 7.0)}
river = curve([FALL + [0, 6], (22, -262), (-6, -214), (-46, -140), (-38, -70), (6, -6), (48, 62), (72, 130), LAKE])
outflow = curve([LAKE, (190, 290), (236, 370), (228, 450), (262, 540)])
upper = curve([(30, -540), (70, -450), (44, -370), FALL])

base = 9 + fbm(210, 20, 5, warp) * 8.5
rim = sm(330, 505, np.maximum(np.abs(X), np.abs(Z)) + fbm(150, 33, 3) * 45)
peaks = np.clip(ridged(300, 40, 6, warp) - 0.55, 0, 3)
h = base + rim * (22 + peaks * 92)
# Red mesas in the east: terraced, so the strata read as cliffs.
mesa = sm(165, 330, X + fbm(120, 50, 4) * 70) * sm(430, 260, np.abs(Z + 40)); bulk = mesa * (34 + fbm(130, 55, 4, warp) * 26)
st = 11.0; q = bulk / st; bulk = (np.floor(q) + sm(0.62, 0.98, q - np.floor(q))) * st; h = np.maximum(h, base + bulk)
# The northern plateau that feeds the waterfall.
edge = FALL[1] + fbm(110, 60, 4) * 24 * sm(18, 90, np.abs(X - FALL[0])) - sm(60, 260, np.abs(X - FALL[0])) * 26
plate = sm(5, -5, Z - edge) * sm(300, 200, np.abs(X - FALL[0])); h = np.maximum(h, plate * (47 + fbm(120, 66, 4) * 5) + (1 - plate) * -50)

def erode(h, n):  # thermal slumping plus light flow carving
    for _ in range(n):
        for a, s in ((0, 1), (0, -1), (1, 1), (1, -1)):
            d = h - np.roll(h, s, a); m = np.clip(d - 1.15, 0, None) * 0.18; h = h - m + np.roll(m, -s, a)
    return h
keep = h.copy(); h = erode(h, 45); steep = np.maximum(mesa, plate) ; h = h * (1 - 0.75 * np.clip(steep, 0, 1)) + keep * 0.75 * np.clip(steep, 0, 1)

dr = np.minimum(distance(river), distance(outflow)); wide = 8 + 3 * noise(60, 70)
valley = sm(95, wide, dr); h = h * (1 - 0.72 * valley) + 1.7 * 0.72 * valley
bed = sm(wide + 9, wide - 3, dr); low = ~(plate > 0.5); h = np.where(low, h * (1 - bed) + -2.2 * bed, h)
dl = np.hypot((X - LAKE[0]) * 0.82, Z - LAKE[1]) + fbm(70, 80, 4) * 22; h = h * (1 - sm(98, 60, dl)) + -7.5 * sm(98, 60, dl)
pool = np.hypot(X - FALL[0], Z - FALL[1] - 24); h = h * (1 - sm(34, 16, pool) * low) + -4.0 * sm(34, 16, pool) * low
du = distance(upper); cut = sm(13, 6, du) * (plate > 0.4); h = h * (1 - cut) + 44.4 * cut

pads = np.zeros((N, N))
for x, z, r, y in POI.values():
    d = np.hypot(X - x, Z - z) + fbm(60, int(abs(x)), 3) * 8; k = sm(r * 1.55, r, d); h = h * (1 - k) + (y + fbm(40, 91, 3) * 0.35) * k; pads = np.maximum(pads, sm(r * 1.15, r * 0.7, d))
k = sm(17, 6, np.hypot(X - SPAWN[0], Z - SPAWN[1])); sy = 6.4; h = h * (1 - k) + sy * k
P = [POI[k][:2] for k in ("city", "outpost", "lab", "temple", "camp")]
roads = [curve([SPAWN, (-110, -10), (-160, 60), P[0]]), curve([SPAWN, (-120, -110), (-200, -160), P[2]]), curve([SPAWN + [10, 8], (-14, -40), (40, -30), (90, 0), P[4], (180, -30), (205, -70), P[1]]),
         curve([P[0], (-170, 220), (-80, 300), (-20, 350), P[3]]), curve([SPAWN, (-70, -150), (-30, -220), (2, -262)])]
from scipy.spatial import cKDTree
fine = np.concatenate([np.c_[np.interp(np.linspace(0, 1, len(r) * 20), np.linspace(0, 1, len(r)), r[:, 0]), np.interp(np.linspace(0, 1, len(r) * 20), np.linspace(0, 1, len(r)), r[:, 1])] for r in roads])
dp = cKDTree(fine).query(np.c_[X.ravel(), Z.ravel()])[0].reshape(N, N)
path = np.clip(1 - dp / 6, 0, 1) * (dr > wide + 4) # distance to the trail, so the shader can place wheel tracks
smooth = nd.gaussian_filter(h, 7); k = sm(9, 2.5, dp) * (h > 0.8) * 0.9; h = h * (1 - k) + smooth * k
h += fbm(9, 100, 2) * 0.13 * (1 - sm(8, 3, dp)) * (1 - pads)
h = np.where(low & (dr < wide - 1), np.minimum(h, -0.9), h)

gz, gx = np.gradient(h); nrm = np.stack([-gx, np.ones_like(h), -gz], -1); nrm /= np.linalg.norm(nrm, axis=-1, keepdims=True); slope = 1 - nrm[..., 1]
ao = np.clip(1 + (h - nd.gaussian_filter(h, 9)) * 0.055, 0.45, 1) * np.clip(1 + (h - nd.gaussian_filter(h, 30)) * 0.012, 0.6, 1)
cliff = sm(0.17, 0.33, slope)
moist = np.clip(0.62 + fbm(140, 120, 4) * 0.5 - sm(120, 330, X) * 0.55 + sm(70, 12, dr) * 0.3 + sm(120, -200, X) * 0.2, 0, 1)
forest = sm(0.42, 0.66, moist + fbm(46, 130, 3) * 0.3) * (1 - cliff) * (1 - sm(52, 72, h)) * (1 - pads) * sm(3, 9, dp) * sm(0.9, 2.2, h) * sm(9, 26, np.hypot(X - SPAWN[0], Z - SPAWN[1]))
view = sm(16, 34, np.abs((X - SPAWN[0]) - (Z - SPAWN[1]) * (FALL[0] - SPAWN[0]) / (FALL[1] - SPAWN[1])) + 40 * (Z > SPAWN[1] - 4)); forest *= np.maximum(view, sm(-190, -240, Z) * 0 + 0.0)
shore = sm(1.6, 0.4, h) * (1 - cliff)
red = np.clip(sm(90, 230, X + fbm(120, 50, 4) * 50) + plate * 0.35, 0, 1)

hs = h[::2, ::2].astype(np.float32); hs.tofile(f"{out}/height.bin")
Image.fromarray((np.stack([forest, path, red, ao], -1) * 255).astype(np.uint8)[:1024, :1024]).save(f"{out}/cover.png")
nm = np.stack([nrm[..., 0] * .5 + .5, nrm[..., 2] * .5 + .5, cliff, moist], -1); Image.fromarray((nm * 255).astype(np.uint8)[:1024, :1024]).save(f"{out}/normal.png")

def at(f, x, z): return nd.map_coordinates(f, [np.clip(z + SIZE / 2, 0, N - 1), np.clip(x + SIZE / 2, 0, N - 1)], order=1)
kinds = {}
def scatter(name, spacing, prob, smin, smax, sink=0.0, gap=None, tilt=0.05):
    n = int(SIZE / spacing); g = np.stack(np.meshgrid(np.arange(n), np.arange(n)), -1).reshape(-1, 2) + rng.uniform(0.08, 0.92, (n * n, 2)); p = g * spacing - SIZE / 2
    p = p[(np.abs(p) < SIZE / 2 - 12).all(1)]; p = p[rng.random(len(p)) < at(prob, p[:, 0], p[:, 1])]
    if gap is not None and len(p):
        from scipy.spatial import cKDTree
        for r, q in gap:
            if len(q): p = p[cKDTree(q[:, [0, 2]]).query(p)[0] > r]
    a = np.c_[p[:, 0], at(h, p[:, 0], p[:, 1]) - sink, p[:, 1], rng.uniform(0, 6.283, len(p)), rng.uniform(smin, smax, len(p)), rng.normal(0, tilt, len(p)), rng.normal(0, tilt, len(p))]
    kinds[name] = a.astype(np.float32); return kinds[name]
high = sm(16, 34, h); dry = sm(0.55, 0.3, moist); open_ = (1 - cliff) * (h > 1.2) * (1 - pads) * sm(2.5, 6, dp)
near = sm(16, 4, dp) # the trail edge is the richest place
# Big trees: six models, one shared rule. No two stand closer than 4.5 m and
# none within 3 m of the trail. Sizes run 0.75 to 1.35 of each model's norm.
G = 3.2; n = int(SIZE / G); g = np.stack(np.meshgrid(np.arange(n), np.arange(n)), -1).reshape(-1, 2) + rng.uniform(0, 1, (n * n, 2)); c = g * G - SIZE / 2
wood = np.clip(forest * (0.75 + 0.5 * near) + open_ * 0.012 + sm(26, 10, dr) * open_ * 0.10, 0, 1) * (h < 74)
c = c[(np.abs(c) < SIZE / 2 - 12).all(1)]; c = c[rng.random(len(c)) < at(wood, c[:, 0], c[:, 1])]; c = c[at(dp, c[:, 0], c[:, 1]) > 3.4]; rng.shuffle(c)
grid = {}; kept = []
for x, z in c:
    k = (int(x // 4.5), int(z // 4.5))
    if all((x - q[0]) ** 2 + (z - q[1]) ** 2 > 4.5 ** 2 for i in (-1, 0, 1) for j in (-1, 0, 1) for q in grid.get((k[0] + i, k[1] + j), ())): grid.setdefault(k, []).append((x, z)); kept.append((x, z))
kept = np.array(kept); up_ = at(high, kept[:, 0], kept[:, 1]); wetness = at(moist, kept[:, 0], kept[:, 1]); inside = at(forest, kept[:, 0], kept[:, 1])
#            norm  weight by place
MODELS = {"broadleaf": (0.95, lambda: 0.22 * (1 - up_) * inside * (at(near, kept[:, 0], kept[:, 1]) < 0.05)), "pine": (0.85, lambda: 0.75 * inside + 0.8 * up_), "fir": (1.15, lambda: 0.35 * inside + 1.3 * up_),
          "olive": (2.0, lambda: 0.35 * (1 - up_) + 0.4 * (1 - inside)), "island": (1.7, lambda: 0.75 * (1 - up_) + 0.3 * (1 - inside)), "thicket": (1.6, lambda: 0.12 + 0.5 * (1 - wetness))}
w = np.stack([f() for _, f in MODELS.values()], 1) + 1e-6; pick = (rng.random((len(kept), 1)) > np.cumsum(w / w.sum(1, keepdims=True), 1)).sum(1).clip(0, 5); big = kept
for i, (name, (norm, _)) in enumerate(MODELS.items()):
    p = kept[pick == i]; kinds[name] = np.c_[p[:, 0], at(h, p[:, 0], p[:, 1]) - 0.2, p[:, 1], rng.uniform(0, 6.283, len(p)), norm * rng.uniform(0.75, 1.35, len(p)), rng.normal(0, 0.03, (len(p), 2))].astype(np.float32)
T = np.c_[big[:, 0], big[:, 0] * 0, big[:, 1]]
off = sm(1.5, 2.3, dp) # undergrowth starts right at the trail edge
scatter("fern", 1.5, np.clip(forest * (0.30 + 0.75 * near), 0, 1) * off, 0.9, 1.9, 0.03, None, 0.1)
scatter("flowers", 2.4, open_ * sm(0.15, 0.7, fbm(34, 150, 2)) * (1 - forest) * (0.4 + 0.6 * near), 1.0, 1.9, 0.02)
scatter("shrub", 3.0, open_ * (0.10 + 0.22 * dry + 0.35 * near), 1.6, 3.4, 0.03)
scatter("nettle", 2.2, forest * (0.08 + 0.5 * near) * off, 0.9, 1.7, 0.03)
scatter("rocks", 6, np.clip(0.03 + sm(0.05, 0.16, slope) * 0.22 + sm(22, 9, dr) * 0.24 + near * 0.3, 0, 1) * (h > -1.2) * (1 - pads) * sm(2.3, 3.4, dp) * (1 - cliff * 0.7), 0.25, 1.15, 0.18)
scatter("branches", 2.6, forest * (0.12 + 0.6 * near) * sm(1.0, 2.0, dp), 0.8, 1.7, -0.02)
scatter("logs", 20, forest * (0.25 + 0.5 * near) * sm(3, 5, dp), 1.2, 2.2, 0.05, [(2.2, T)])
# Scanned cliff pieces dress the steep faces, turned to face downhill.
fx, fz = at(nrm[..., 0], *(ax * 0,) * 2), None
cl = scatter("cliffs", 15, sm(0.30, 0.46, nd.gaussian_filter(slope, 3)) * 0.9 * (np.maximum(np.abs(X), np.abs(Z)) < 440), 0.8, 1.5, 3.2)
g1 = nd.gaussian_filter(gx, 6); g2 = nd.gaussian_filter(gz, 6); cl[:, 3] = np.arctan2(-at(g1, cl[:, 0], cl[:, 2]), -at(g2, cl[:, 0], cl[:, 2]))
order = list(kinds); np.concatenate([kinds[k] for k in order]).tofile(f"{out}/instances.bin")
json.dump({"counts": {k: len(kinds[k]) for k in order}, "poi": {k: [v[0], v[1], v[2], float(at(h, np.array([v[0]]), np.array([v[1]]))[0])] for k, v in POI.items()},
           "trails": [[[round(float(q), 2) for q in p] for p in r[::2]] for r in roads], "spawn": SPAWN.tolist(), "fall": FALL.tolist(), "lake": LAKE.tolist()}, open(f"{out}/world.json", "w"))
print({k: len(v) for k, v in kinds.items()}, "h", h.min().round(1), h.max().round(1), "spawn", at(h, SPAWN[:1], SPAWN[1:])[0])
L = np.array([-0.55, 0.62, -0.55]); L /= np.linalg.norm(L); lit = np.clip((nrm * L).sum(-1), 0, 1)[..., None] * 0.9 + 0.25
col = np.where(cliff[..., None] > 0.5, np.array([.55, .5, .45]) * (1 - red[..., None]) + np.array([.68, .4, .25]) * red[..., None], np.array([.45, .5, .25]))
col = col * (1 - forest[..., None] * .55) * lit; tr = (path[..., None] > .7); col = np.where(tr, np.array([.7, .62, .48]), col); col[(h < 0)] = [.12, .3, .34]
im = (np.clip(col, 0, 1) * 255).astype(np.uint8)
for k, c in (("broadleaf", (20, 60, 20)), ("fir", (10, 50, 40)), ("pine", (10, 70, 50)), ("cliffs", (255, 80, 80))):
    q = np.round(kinds[k][:, [0, 2]] + SIZE / 2).astype(int)
    for d in (0, 1): im[q[:, 1] + d, q[:, 0]] = c
Image.fromarray(im).save("/tmp/claude-0/s/486616689291/scratchpad/ph/map.png") if len(sys.argv) > 2 else None
