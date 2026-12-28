"""Shared landscape tools: noise, trails and slumping on the 1 m design grid."""
import numpy as np
from scipy import ndimage as nd
N = 1025; SIZE = 1024.0
ax = np.linspace(-SIZE / 2, SIZE / 2, N); X, Z = np.meshgrid(ax, ax)
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def noise(period, seed, warp=None):
    r = np.random.default_rng(seed); n = int(SIZE / period) + 6; g = r.uniform(-1, 1, (n, n))
    u, v = (X + SIZE / 2) / period + 2, (Z + SIZE / 2) / period + 2
    if warp is not None: u, v = u + warp[0] / period, v + warp[1] / period
    return nd.map_coordinates(g, [v, u], order=3, mode="reflect")
def fbm(p, s, o=5, w=None): return sum(noise(p / 2 ** i, s + i, w) * 0.5 ** i for i in range(o))
def ridged(p, s, o=5, w=None): return sum((1 - np.abs(noise(p / 2 ** i, s + i, w)) * 1.6) * 0.5 ** i for i in range(o))
def curve(points, step=2.0):
    p = np.array(points, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    from scipy.interpolate import PchipInterpolator
    t = np.arange(0, d[-1], step); return np.c_[PchipInterpolator(d, p[:, 0])(t), PchipInterpolator(d, p[:, 1])(t)]
def distance(line):
    m = np.ones((N, N), bool); q = np.round((line + SIZE / 2)).astype(int); q = q[((q >= 0) & (q < N)).all(1)]; m[q[:, 1], q[:, 0]] = False
    return nd.gaussian_filter(nd.distance_transform_edt(m), 1.5)

def erode(h, n):  # thermal slumping plus light flow carving
    for _ in range(n):
        for a, s in ((0, 1), (0, -1), (1, 1), (1, -1)):
            d = h - np.roll(h, s, a); m = np.clip(d - 1.15, 0, None) * 0.18; h = h - m + np.roll(m, -s, a)
    return h
