"""Designs the snow map: a summit to leap from, grey cliffs, a pine-ringed
clearing, ravines and a frozen lake.   make_snow.py OUT_DIR [preview.png]
cover.png: forest, trail, ice, occlusion.  normal.png: slope xy, cliff, bare golden grass."""
import sys, json, numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from PIL import Image
from land import *
out = sys.argv[1]; rng = np.random.default_rng(41)
warp = (fbm(170, 301, 3) * 36, fbm(170, 309, 3) * 36)
SPAWN = np.array([-150.0, -196.0]); LAKE = np.array([205.0, 150.0]); CLEAR = np.array([10.0, 30.0])
POI = {"summit": (-150, -196, 26), "clearing": (10, 30, 95), "lake": (205, 150, 78), "ravine": (-250, 130, 44), "terrace": (230, -170, 48), "hollow": (30, 330, 52)}
h = 15 + fbm(230, 320, 5, warp) * 9
rim = sm(320, 500, np.maximum(np.abs(X), np.abs(Z)) + fbm(150, 333, 3) * 45); peaks = np.clip(ridged(290, 340, 6, warp) - .5, 0, 3); h = h + rim * (36 + peaks * 120)
# Northern massif, broken into ledges; its southern edge is the leap.
def massif(cx, cz, rx, rz, top, seed, step=17.0):
    d = np.hypot((X - cx) / rx, (Z - cz) / rz) + fbm(105, seed, 4, warp) * .30; m = sm(1.12, .80, d); q = m * top / step; f = np.floor(q); return (f + sm(.50, .97, q - f)) * step + m * fbm(60, seed + 9, 3) * 3
h = np.maximum(h, 14 + massif(-150, -270, 165, 105, 72, 350)); h = np.maximum(h, 13 + massif(265, -290, 150, 90, 54, 360)); h = np.maximum(h, 12 + massif(-340, 20, 78, 150, 56, 370)); h = np.maximum(h, 11 + massif(-120, 260, 82, 58, 38, 380)); h = np.maximum(h, 11 + massif(330, 20, 62, 95, 44, 390))
for x, z, r, t, s in ((95, -95, 17, 34, 401), (128, -72, 11, 25, 404), (-92, 118, 14, 28, 407), (150, 268, 15, 30, 410)): # lone stacks
    d = np.hypot(X - x, Z - z) / r + fbm(26, s, 3) * .22; h = np.maximum(h, 12 + sm(1.15, .72, d) * t)
keep = h.copy(); h = erode(h, 26); h = h * .4 + keep * .6
def pad(h, x, z, r, y, soft=1.7, rough=.5): d = np.hypot(X - x, Z - z) + fbm(60, int(abs(x) + 3), 3) * 9; k = sm(r * soft, r, d); return h * (1 - k) + (y + fbm(46, 91, 3) * rough) * k
h = pad(h, *CLEAR, 88, 12.0, 1.55, 1.1); h = pad(h, *POI["terrace"], 23.0); h = pad(h, *POI["ravine"], 13.0); h = pad(h, *POI["hollow"], 14.0)
dl = np.hypot((X - LAKE[0]) * .85, Z - LAKE[1]) + fbm(70, 380, 4) * 18; k = sm(104, 74, dl); h = h * (1 - k) + 9.0 * k; ice = sm(76, 70, dl)
sy = float(h[int(SPAWN[1] + 512), int(SPAWN[0] + 512)]); h = pad(h, *SPAWN, 17, sy, 1.5, .2)
roads = [curve([SPAWN, (-196, -158), (-222, -110), (-190, -58), (-128, -22), (-60, 10), CLEAR]), curve([CLEAR, (80, 60), (130, 110), (150, 140)]), curve([CLEAR, (90, -20), (170, -70), (205, -130), POI["terrace"][:2]]), curve([CLEAR, (-80, 60), (-170, 110), POI["ravine"][:2]]), curve([CLEAR, (20, 150), (0, 240), POI["hollow"][:2]])]
fine = np.concatenate([np.c_[np.interp(np.linspace(0, 1, len(r) * 20), np.linspace(0, 1, len(r)), r[:, 0]), np.interp(np.linspace(0, 1, len(r) * 20), np.linspace(0, 1, len(r)), r[:, 1])] for r in roads])
dp = cKDTree(fine).query(np.c_[X.ravel(), Z.ravel()])[0].reshape(N, N); path = np.clip(1 - dp / 6, 0, 1) * (ice < .1)
for w, g in ((9, 9), (6, 5)): smooth = nd.gaussian_filter(h, g); k = sm(w, 2.5, dp) * .9; h = h * (1 - k) + smooth * k
h += (fbm(26, 420, 3) * .38 + fbm(8, 100, 2) * .07) * (1 - sm(8, 3, dp)) * (1 - ice) # wind drifts
h = np.maximum(h, 3)
gz, gx = np.gradient(h); nrm = np.stack([-gx, np.ones_like(h), -gz], -1); nrm /= np.linalg.norm(nrm, axis=-1, keepdims=True); slope = 1 - nrm[..., 1]
ao = np.clip(1 + (h - nd.gaussian_filter(h, 9)) * .045, .5, 1) * np.clip(1 + (h - nd.gaussian_filter(h, 30)) * .010, .62, 1); cliff = sm(.20, .34, slope)
hc = np.hypot(X - CLEAR[0], Z - CLEAR[1]); far = lambda r, *n: np.min([np.hypot(X - POI[k][0], Z - POI[k][1]) - POI[k][2] * r for k in (n or POI)], 0)
wild = sm(-4, 14, far(.92)) # keeps the fighting grounds open
forest = sm(.40, .66, .60 + fbm(120, 430, 4) * .5 + fbm(40, 440, 3) * .26 + sm(170, 105, hc) * .3) * (1 - cliff) * sm(76, 58, h) * wild * sm(3, 9, dp) * (1 - ice) * sm(14, 30, np.hypot(X - SPAWN[0], Z - SPAWN[1]))
view = np.clip(1 - np.abs((X - SPAWN[0]) - (Z - SPAWN[1]) * .72) / 26, 0, 1) * (Z > SPAWN[1] - 4) * (h > 34); forest *= 1 - view
gold = sm(.34, .60, fbm(58, 450, 4) * .6 + fbm(17, 460, 3) * .3 + .24 + sm(.03, .15, slope) * .14) * (1 - cliff) * (1 - ice) * sm(62, 40, h) * (1 - forest * .5)
h[::2, ::2].astype(np.float32).tofile(f"{out}/height.bin")
Image.fromarray((np.stack([forest, path, ice, ao], -1) * 255).astype(np.uint8)[:1024, :1024]).save(f"{out}/cover.png")
Image.fromarray((np.stack([nrm[..., 0] * .5 + .5, nrm[..., 2] * .5 + .5, cliff, gold], -1) * 255).astype(np.uint8)[:1024, :1024]).save(f"{out}/normal.png")
at = lambda f, x, z: nd.map_coordinates(f, [np.clip(z + SIZE / 2, 0, N - 1), np.clip(x + SIZE / 2, 0, N - 1)], order=1)
kinds = {}
def scatter(name, spacing, prob, smin, smax, sink=0.0, gap=None, tilt=.05, limit=0.0):
    n = int(SIZE / spacing); g = np.stack(np.meshgrid(np.arange(n), np.arange(n)), -1).reshape(-1, 2) + rng.uniform(.08, .92, (n * n, 2)); p = g * spacing - SIZE / 2
    p = p[(np.abs(p) < SIZE / 2 - 12).all(1)]; p = p[rng.random(len(p)) < at(prob, p[:, 0], p[:, 1])]
    for r, q in gap or (): p = p[cKDTree(q[:, [0, 2]]).query(p)[0] > r]
    a = np.c_[p[:, 0], at(h, p[:, 0], p[:, 1]) - sink, p[:, 1], rng.uniform(0, 6.283, len(p)), rng.uniform(smin, smax, len(p)), rng.normal(0, tilt, len(p)), rng.normal(0, tilt, len(p))]; kinds[name] = a.astype(np.float32); return kinds[name]
G = 3.3; n = int(SIZE / G); g = np.stack(np.meshgrid(np.arange(n), np.arange(n)), -1).reshape(-1, 2) + rng.uniform(0, 1, (n * n, 2)); c = g * G - SIZE / 2
wood = np.clip(forest * .85 + (1 - cliff) * wild * (h < 96) * (1 - ice) * .035, 0, 1); c = c[(np.abs(c) < SIZE / 2 - 12).all(1)]; c = c[rng.random(len(c)) < at(wood, c[:, 0], c[:, 1])]; c = c[at(dp, c[:, 0], c[:, 1]) > 3.4]; rng.shuffle(c); grid = {}; kept = []
for x, z in c:
    k = (int(x // 4.6), int(z // 4.6))
    if all((x - q[0]) ** 2 + (z - q[1]) ** 2 > 4.6 ** 2 for i in (-1, 0, 1) for j in (-1, 0, 1) for q in grid.get((k[0] + i, k[1] + j), ())): grid.setdefault(k, []).append((x, z)); kept.append((x, z))
kept = np.array(kept); pick = rng.random(len(kept)) < .86
for name, mask, norm in (("spruce", pick, 1.0), ("pine", ~pick, .85)):
    p = kept[mask]; kinds[name] = np.c_[p[:, 0], at(h, p[:, 0], p[:, 1]) - .25, p[:, 1], rng.uniform(0, 6.283, len(p)), norm * rng.uniform(.60, 1.45, len(p)), rng.normal(0, .03, (len(p), 2))].astype(np.float32)
T = np.c_[kept[:, 0], kept[:, 0] * 0, kept[:, 1]]; open_ = (1 - cliff) * (1 - ice) * sm(2.2, 5, dp)
scatter("shrub", 3.4, open_ * (.05 + .55 * gold) * (.35 + .65 * wild), 1.3, 3.0, .05)
scatter("rocks", 6.5, np.clip(.02 + sm(.05, .16, slope) * .22 + sm(.4, .8, cliff) * .15, 0, 1) * (1 - ice) * sm(2.6, 4, dp) * (.25 + .75 * wild), .35, 1.5, .22)
scatter("branches", 3.6, forest * .10, .8, 1.6, .02); scatter("logs", 24, forest * .25 * sm(3, 5, dp), 1.2, 2.2, .12, [(2.2, T)])
cl = scatter("cliffs", 14, sm(.30, .46, nd.gaussian_filter(slope, 3)) * .85 * (np.maximum(np.abs(X), np.abs(Z)) < 440), .8, 1.6, 3.2); g1 = nd.gaussian_filter(gx, 6); g2 = nd.gaussian_filter(gz, 6); cl[:, 3] = np.arctan2(-at(g1, cl[:, 0], cl[:, 2]), -at(g2, cl[:, 0], cl[:, 2]))
order = list(kinds); np.concatenate([kinds[k] for k in order]).tofile(f"{out}/instances.bin")
json.dump({"counts": {k: len(kinds[k]) for k in order}, "poi": {k: [v[0], v[1], v[2], float(at(h, np.array([v[0]]), np.array([v[1]]))[0])] for k, v in POI.items()}, "trails": [[[round(float(q), 2) for q in p] for p in r[::2]] for r in roads], "spawn": SPAWN.tolist(), "fall": [0, 0], "lake": LAKE.tolist(), "spawn_yaw": -2.52}, open(f"{out}/world.json", "w"))
print({k: len(v) for k, v in kinds.items()}, "h", h.min().round(1), h.max().round(1), "spawn", at(h, SPAWN[:1], SPAWN[1:])[0], "gold %.2f forest %.2f cliff %.2f" % (gold.mean(), forest.mean(), cliff.mean()))
L = np.array([-.55, .55, -.62]); L /= np.linalg.norm(L); lit = np.clip((nrm * L).sum(-1), 0, 1)[..., None] * .75 + .3
col = np.full((N, N, 3), .95) * [.93, .96, 1]; col = col * (1 - gold[..., None] * .6) + np.array([.75, .58, .3]) * gold[..., None] * .6; col = np.where(cliff[..., None] > .5, [.42, .41, .42], col); col = col * (1 - ice[..., None]) + np.array([.55, .75, .85]) * ice[..., None]; col *= lit; col = np.where(path[..., None] > .7, np.array([.62, .60, .60]) * lit, col)
im = (np.clip(col, 0, 1) * 255).astype(np.uint8)
for k in ("spruce", "pine"):
    q = np.round(kinds[k][:, [0, 2]] + SIZE / 2).astype(int)
    for d in (0, 1, 2): im[q[:, 1] + d, q[:, 0]] = im[q[:, 1], np.clip(q[:, 0] + d, 0, N - 1)] = (30, 62, 48)
if len(sys.argv) > 2: Image.fromarray(im).save(sys.argv[2])
Image.fromarray(im).resize((512, 512), Image.LANCZOS).save(f"{out}/map.png")
