"""make_machines.py OUT_DIR [name] : WILDFRONT's machines, original designs built
from bevelled armour shells over a dark frame of pistons and cable muscle.

Every moving piece is its own mesh with its origin at its joint; NAME.json holds
the skeleton. Blender axes: x right, y forward, z up.
Vertex colour: r material (0 frame, .25 cable, .5 shell, .75 steel, 1 accent paint),
g edge wear, b glow (1 = lamp), a occlusion.
"""
import bpy, json, math, sys, numpy as np
from mathutils import Matrix, Vector
FRAME, CABLE, SHELL, STEEL, ACCENT = 0, .25, .5, .75, 1
V = lambda *a: np.array(a, float)
rng = np.random.default_rng(5)

class Part:
    """Collects geometry in the machine's own space and is re-centred on its joint."""
    def __init__(s, name, joint, parent): s.name, s.joint, s.parent, s.obs = name, V(*joint), parent, []
    def add(s, me, mat, glow=0, bevel=0.0, solid=0.0, seg=2, wear=1):
        o = bpy.data.objects.new("x", me); bpy.context.collection.objects.link(o)
        if solid: m = o.modifiers.new("s", "SOLIDIFY"); m.thickness = solid; m.offset = 0; m.use_even_offset = True
        if bevel: m = o.modifiers.new("b", "BEVEL"); m.width = bevel; m.segments = seg; m.limit_method = "ANGLE"; m.angle_limit = .7
        dg = bpy.context.evaluated_depsgraph_get(); e = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
        area = np.array([p.area for p in e.polygons]); big = area.max() if len(area) else 1
        c = e.color_attributes.new("Color", "FLOAT_COLOR", "CORNER"); col = np.zeros((len(e.loops), 4))
        for p in e.polygons: col[p.loop_start:p.loop_start + p.loop_total] = (mat, float(p.area < big * .06) * wear, glow, 1)
        c.data.foreach_set("color", col.ravel()); e.shade_smooth(); e.set_sharp_from_angle(angle=.75); s.obs.append(e)

def mesh(v, f): m = bpy.data.meshes.new("m"); m.from_pydata([tuple(x) for x in v], [], f); m.update(); return m
def basis(d, up=(0, 0, 1)):
    d = d / np.linalg.norm(d); u = V(*up)
    if abs(d @ u) > .97: u = V(0, 1, 0)
    x = np.cross(d, u); x /= np.linalg.norm(x); return x, np.cross(x, d), d
def lerp(p, t): p = list(p); return np.interp(t, np.linspace(0, 1, len(p)), p)

def plate(P, a, b, r, ang, half, mat=SHELL, th=.05, bow=0.0, n=9, m=7, flat=1.0, up=(0, 0, 1), bevel=.016, glow=0, lift=0.0):
    """Curved armour along a->b: radius profile r, centred at angle ang (degrees, 0 = up), half-width profile."""
    a, b = V(*a), V(*b); x, u, d = basis(b - a, up); v = []
    for i in range(n):
        t = i / (n - 1); R = lerp(r, t) + lift; h = math.radians(lerp(half, t)); c = a + (b - a) * t + u * bow * math.sin(math.pi * t)
        for j in range(m): q = math.radians(ang) + h * (2 * j / (m - 1) - 1); v.append(c + x * math.sin(q) * R * flat + u * math.cos(q) * R)
    P.add(mesh(v, [(i * m + j, i * m + j + 1, i * m + m + j + 1, i * m + m + j) for i in range(n - 1) for j in range(m - 1)]), mat, glow, bevel, th)
def tube(P, a, b, r, mat=FRAME, n=12, bevel=.008, glow=0, bow=(0, 0, 0), k=2):
    """Capped limb or cable with a radius profile and optional sag."""
    a, b = V(*a), V(*b); x, u, d = basis(b - a); r = r if isinstance(r, (list, tuple)) else [r, r]; k = max(k, len(r)); v = []
    for i in range(k):
        t = i / (k - 1); c = a + (b - a) * t + V(*bow) * math.sin(math.pi * t); R = lerp(r, t)
        v += [c + (x * math.cos(q) + u * math.sin(q)) * R for q in np.linspace(0, 2 * math.pi, n, endpoint=False)]
    f = [(i * n + j, i * n + (j + 1) % n, i * n + n + (j + 1) % n, i * n + n + j) for i in range(k - 1) for j in range(n)]
    P.add(mesh(v, f + [tuple(range(n))[::-1], tuple(range((k - 1) * n, k * n))]), mat, glow, bevel, seg=1)
def ring(P, c, axis, r, w, mat=STEEL, glow=0): c = V(*c); d = V(*axis) / np.linalg.norm(axis); tube(P, c - d * w / 2, c + d * w / 2, r, mat, 20, min(.02, w * .2), glow)
def hub(P, c, axis, r, w):
    """Joint drum: dark drum, steel collars, lit slit."""
    ring(P, c, axis, r, w, FRAME); ring(P, c, axis, r * .78, w * 1.16, STEEL); ring(P, c, axis, r * .46, w * 1.28, ACCENT); ring(P, c, axis, r * 1.04, w * .22, STEEL); ring(P, c, axis, r * .2, w * 1.36, FRAME)
def piston(P, a, b, r=.045): a, b = V(*a), V(*b); m = a + (b - a) * .55; tube(P, a, m, r, FRAME); tube(P, m, b, r * .58, STEEL); ring(P, a, b - a, r * 1.35, r * 1.2, STEEL); ring(P, m, b - a, r * 1.2, r * .8, ACCENT)
def cables(P, a, b, count=5, spread=.12, sag=.08, r=.022, mat=CABLE, glow=0):
    a, b = V(*a), V(*b); x, u, d = basis(b - a)
    for i in range(count):
        q = 2 * math.pi * i / count; o = (x * math.cos(q) + u * math.sin(q)) * spread
        tube(P, a + o, b + o * .8, r * rng.uniform(.8, 1.25), mat, 6, 0, glow, tuple(o / max(spread, .01) * sag), 7)
def spike(P, a, b, r, mat=STEEL, bend=(0, 0, 0), flat=.45, tip=.06):
    a, b = V(*a), V(*b); x, u, d = basis(b - a); n = 8; v = []
    for i in range(7):
        t = i / 6; c = a + (b - a) * t + V(*bend) * t * (1 - t) * 4; R = r * (1 - t * (1 - tip)) ** .8
        v += [c + x * math.cos(q) * R * flat + u * math.sin(q) * R for q in np.linspace(0, 2 * math.pi, n, endpoint=False)]
    P.add(mesh(v, [(i * n + j, i * n + (j + 1) % n, i * n + n + (j + 1) % n, i * n + n + j) for i in range(6) for j in range(n)] + [tuple(range(n))[::-1], tuple(range(6 * n, 7 * n))]), mat, 0, .006, seg=1)
def vents(P, c, along, out, n=5, w=.3, gap=.075, glow=0.0):
    c, d, o = V(*c), V(*along) / np.linalg.norm(along), V(*out) / np.linalg.norm(out); s = np.cross(d, o)
    for i in range(n):
        p = c + d * (i - (n - 1) / 2) * gap; tube(P, p - s * w / 2, p + s * w / 2, gap * .26, ACCENT if glow else FRAME, 6, 0, glow)

def lighten(o, cap):
    o.data.calc_loop_triangles(); n = len(o.data.loop_triangles)
    if n > cap: m = o.modifiers.new("c", "DECIMATE"); m.ratio = cap / n; bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier="c")

def beast(name, K):
    """A quadruped described by its proportions; heavy or lean depending on K."""
    parts, armor = {}, []
    def part(n, j, parent=None): parts[n] = Part(n, j, parent); return parts[n]
    def shed(n, parent, at, r, hp, kind="plate"): p = Part(n, at, parent); parts[n] = p; armor.append({"name": n, "radius": r, "hp": hp, "kind": kind}); return p
    s = K["s"]; H = K["height"]; L = K["length"]; w = K["width"]; g = K["girth"]
    zc, zr = H, H * K["rump"]; yc, yr = L * .5, -L * .5
    chest = part("chest", (0, 0, (zc + zr) / 2 + .05 * s)); rump = part("rump", (0, -.02, (zc + zr) / 2 + .05 * s), "chest")
    spine = lambda y: zr + (zc - zr) * (y - yr) / L
    # torso: ribbed dark core, cable muscle, layered shells
    tube(chest, (0, -.15 * s, spine(0)), (0, yc + .28 * s, zc), [g * .62, g * .92, g * .98, g * .70], FRAME, 16, .02)
    tube(rump, (0, .10 * s, spine(0)), (0, yr - .22 * s, zr), [g * .60, g * .66, g * .80, g * .52], FRAME, 16, .02)
    for i in range(5):
        y = -.1 * s + i * (yc + .2 * s) / 5; ring(chest, (0, y, spine(y) - .02), (0, 1, .05), g * (.70 + .30 * math.sin(math.pi * (i + 1) / 6)), .07 * s, STEEL)
    for i in range(4): y = .05 * s + i * (yr) / 4.4; ring(rump, (0, y, spine(y)), (0, 1, 0), g * .72, .06 * s, STEEL)
    for sx in (-1, 1):
        cables(chest, (sx * g * .72, -.1 * s, spine(0) - g * .3), (sx * g * .78, yc * .8, zc - g * .55), 6, .09 * s, .05 * s, .030 * s)
        cables(rump, (sx * g * .62, .15 * s, spine(0) - g * .28), (sx * g * .55, yr * .8, zr - g * .4), 6, .08 * s, .05 * s, .026 * s)
        cables(chest, (sx * g * .3, -.1 * s, spine(0) + g * .62), (sx * g * .45, yc, zc + g * .55), 3, .05 * s, .02 * s, .02 * s, ACCENT)
        piston(chest, (sx * g * .55, yc * .1, spine(0) - g * .62), (sx * g * .5, yc * .85, zc - g * .80), .05 * s)
        vents(chest, (sx * g * .93, yc * .22, spine(yc * .2) + .05 * s), (0, 1, 0), (sx, 0, 0), 5, .30 * s, .075 * s, K["vent"])
        for k, (y0, y1, aa) in enumerate(((yc * .10, yc * 1.12, 52), (-.12 * s, yc * .55, 74))):
            plate(chest, (0, y0, spine(y0)), (0, y1, spine(y1) + .02), [g * .92, g * 1.10, g * .98], sx * aa, [10, 24, 15], SHELL, .055 * s, .03 * s, lift=.03 * s * (k + 1))
        plate(chest, (0, yc * .55, zc - .05 * s), (0, yc + .42 * s, zc - .12 * s), [g * 1.0, g * .96, g * .72], sx * 118, [18, 26, 8], ACCENT, .05 * s)
        plate(rump, (0, .02 * s, spine(0)), (0, yr * .75, zr), [g * .74, g * .92, g * .86], sx * 62, [12, 26, 14], SHELL, .05 * s, .02 * s, lift=.03 * s)
        plate(rump, (0, yr * .55, zr + .02), (0, yr - .36 * s, zr - .06 * s), [g * .92, g * .92, g * .56], sx * 88, [16, 30, 10], SHELL, .05 * s, lift=.05 * s)
        plate(rump, (0, yr * .1, zr + .02), (0, yr * .7, zr), [g * .80, g * .9, g * .84], sx * 108, [6, 13, 5], ACCENT, .045 * s, lift=.04 * s)
    # core: the glowing heart, only reachable once the belly guard is gone
    core = part("core", (0, yc * .25, spine(yc * .25) - g * .80), "chest"); c = core.joint
    ring(core, c, (0, 0, 1), .27 * s, .22 * s, STEEL); ring(core, c - V(0, 0, .10 * s), (0, 0, 1), .20 * s, .10 * s, ACCENT, 1); ring(core, c - V(0, 0, .15 * s), (0, 0, 1), .11 * s, .06 * s, STEEL)
    p = shed("guard_belly", "chest", c - V(0, 0, .12 * s), .45 * s, K["hp"] * .9); plate(p, c + V(0, -.62 * s, .62 * s), c + V(0, .60 * s, .62 * s), [.72 * s, .80 * s, .70 * s], 180, [14, 34, 16], SHELL, .06 * s); vents(p, c + V(0, 0, -.20 * s), (0, 1, 0), (0, 0, -1), 4, .26 * s, .10 * s)
    # shoulder and hip shields tear away
    for sx, S in ((-1, "L"), (1, "R")):
        at = V(sx * (g * .95 + .08 * s), yc * .84, zc + .06 * s)
        p = shed("shield_" + S, "chest", at, .62 * s, K["hp"])
        plate(p, at + V(-sx * .60 * s, -.62 * s, .02), at + V(-sx * .50 * s, .58 * s, -.10 * s), [.62 * s, .78 * s, .66 * s, .48 * s], sx * 74, [16, 44, 40, 8], SHELL, .07 * s, .05 * s, 11, 9)
        plate(p, at + V(-sx * .60 * s, -.34 * s, .06), at + V(-sx * .54 * s, .40 * s, -.04 * s), [.72 * s, .88 * s, .72 * s], sx * 62, [5, 20, 4], ACCENT, .05 * s, .04 * s)
        for q in range(3): spike(p, at + V(sx * .10 * s, (-.30 + .22 * q) * s, .32 * s), at + V(sx * (.24 + .05 * q) * s, (-.72 + .16 * q) * s, (.86 - .10 * q) * s) * 1, .085 * s, STEEL, (0, 0, .05 * s))
        at = V(sx * (g * .80 + .06 * s), yr * .82, zr + .04 * s)
        p = shed("hip_" + S, "rump", at, .52 * s, K["hp"] * .8)
        plate(p, at + V(-sx * .50 * s, .50 * s, 0), at + V(-sx * .46 * s, -.56 * s, -.04 * s), [.50 * s, .66 * s, .60 * s, .36 * s], -sx * 76, [14, 42, 36, 7], SHELL, .06 * s, .04 * s, 11, 9)
    # canisters: burst when shot
    for sx, S in ((-1, "L"), (1, "R")):
        at = V(sx * g * .52, yr * .28, spine(yr * .3) + g * .78)
        p = shed("tank_" + S, "rump", at, .27 * s, K["hp"] * .45, "tank")
        tube(p, at + V(0, -.34 * s, 0), at + V(0, .34 * s, .04 * s), [.10 * s, .155 * s, .155 * s, .10 * s], ACCENT, 14, .012, 1)
        for q in (-.30, -.10, .10, .30): ring(p, at + V(0, q * s, .02 * s), (0, 1, .06), .172 * s, .045 * s, STEEL)
        cables(p, at + V(0, .32 * s, 0), at + V(-sx * .15 * s, .62 * s, -.16 * s), 3, .03 * s, .03 * s, .018 * s)
    # dorsal ridge: overlapping swept blades, tallest at the shoulder
    for i in range(K["blades"]):
        t = i / max(K["blades"] - 1, 1); y = yc * 1.0 - t * L * .98; P = chest if y > -.05 * s else rump; h = K["ridge"] * (math.sin(math.pi * min(t * .8 + .22, 1)) ** .8)
        for sx in ((0,) if K["blades"] < 6 else (-1, 1)): spike(P, (sx * .14 * s, y, spine(y) + g * .72), (sx * (.14 + .22 * h) * s, y - .55 * h * s, spine(y) + g * .80 + h * s), .15 * s, SHELL if i % 3 else ACCENT, (0, -.06 * s, .08 * s), .30)
        ring(P, (0, y, spine(y) + g * .74), (0, 1, 0), .13 * s, .08 * s, STEEL)
    # neck and head
    n0 = V(0, yc + .22 * s, zc + .06 * s); n1 = n0 + V(0, *K["neck"]) * .5 * s; n2 = n0 + V(0, *K["neck"]) * s
    for nm, a, b, par in (("neck1", n0, n1, "chest"), ("neck2", n1, n2, "neck1")):
        P = part(nm, a, par); r = g * (.60 if nm == "neck1" else .46)
        tube(P, a - (b - a) * .1, b, [r, r * .82], FRAME, 14, .015); cables(P, a, b, 9, r * .88, .03 * s, .034 * s)
        for q in (.2, .55, .9): ring(P, a + (b - a) * q, b - a, r * (1.02 - .14 * q), .05 * s, STEEL)
        for an in (0, 72, -72): plate(P, a - (b - a) * .10, b + (b - a) * .04, [r * 1.06, r * 1.24, r * .95], an, [18, 30, 12], SHELL if an else ACCENT, .045 * s)
        spike(P, a + (b - a) * .4 + V(0, 0, r * .9), a + (b - a) * .1 + V(0, -.12 * s, r * .9 + .42 * K["ridge"] * s), .11 * s, SHELL, flat=.3)
    h = part("head", n2, "neck2"); hl, hw, hh = K["head"][0] * s, K["head"][1] * s, K["head"][2] * s
    P = h; o = n2; tube(P, o + V(0, -.08 * s, 0), o + V(0, hl * .62, -.02 * s), [hw * .78, hw * .95, hw * .66], FRAME, 14, .015)
    tube(P, o + V(0, hl * .5, -.02 * s), o + V(0, hl * 1.0, -hh * .16), [hw * .62, hw * .5, hw * .34], FRAME, 12, .012)
    plate(P, o + V(0, -.12 * s, -.04 * s), o + V(0, hl * 1.06, -hh * .20), [hw * 1.0, hw * 1.16, hw * .84, hw * .42], 0, [34, 40, 34, 26], SHELL, .05 * s, hh * .10, 12, 9)
    plate(P, o + V(0, hl * .10, .03 * s), o + V(0, hl * .82, -hh * .06), [hw * 1.05, hw * 1.2, hw * .66], 0, [5, 15, 4], ACCENT, .045 * s, hh * .14)
    for sx, S in ((-1, "L"), (1, "R")):
        plate(P, o + V(0, -.10 * s, -.02 * s), o + V(0, hl * .72, -hh * .10), [hw * .98, hw * 1.12, hw * .66], sx * 82, [16, 24, 8], SHELL, .045 * s)
        e = o + V(sx * hw * .86, hl * .46, hh * .22); ring(P, e, (sx, .55, .12), .115 * s * K["eye"], .10 * s, STEEL); ring(P, e + V(sx * .035, .02, 0) * s, (sx, .55, .12), .082 * s * K["eye"], .07 * s, ACCENT, 1)
        for q in range(K["horns"]): spike(P, o + V(sx * hw * .7, hl * (.10 - .10 * q), hh * (.42 - .12 * q)), o + V(sx * hw * (1.25 + .35 * q), -hl * (.62 + .08 * q), hh * (.95 - .42 * q)), .10 * s, STEEL if q else ACCENT, (sx * .12 * s, 0, .05 * s))
        for q in range(6): spike(P, o + V(sx * hw * (.50 - .035 * q), hl * (.46 + .09 * q), -hh * .22), o + V(sx * hw * (.50 - .035 * q), hl * (.49 + .09 * q), -hh * (.52 + .10 * (q % 2))), .036 * s, STEEL, flat=.8)
        tube(P, o + V(sx * hw * .7, -.05 * s, -.10 * s), o + V(sx * hw * .60, hl * .5, -hh * .26), .032 * s, ACCENT, 6, 0, K["vent"])
    j = part("jaw", o + V(0, hl * .08, -hh * .34), "head"); a = j.joint; tube(j, a, a + V(0, hl * .80, -hh * .12), [hw * .52, hw * .46, hw * .26], FRAME, 12, .012)
    plate(j, a + V(0, -.04 * s, .06 * s), a + V(0, hl * .92, -.02 * s), [hw * .82, hw * .86, hw * .40], 180, [46, 50, 34], SHELL, .045 * s, 0, 10, 9)
    for sx in (-1, 1):
        hub(j, a + V(sx * hw * .62, 0, .02 * s), (1, 0, 0), .12 * s, .10 * s)
        for q in range(5): spike(j, a + V(sx * hw * (.44 - .03 * q), hl * (.38 + .10 * q), 0), a + V(sx * hw * (.46 - .03 * q), hl * (.40 + .10 * q), hh * (.26 + .07 * (q % 2))), .032 * s, STEEL, flat=.8)
        if K["plow"]: spike(j, a + V(sx * hw * .55, hl * .55, -hh * .15), a + V(sx * hw * .95, hl * 1.45, hh * .35), .13 * s, STEEL, (sx * .15 * s, 0, -.22 * s), .6)
    # tail
    t0 = V(0, yr - .18 * s, zr + .02 * s); step = K["tail"] * s / 5; par = "rump"
    for i in range(5):
        a = t0 + V(0, -step * i, -.045 * s * i * i * .5); b = t0 + V(0, -step * (i + 1), -.045 * s * (i + 1) ** 2 * .5); r = g * (.40 - .062 * i); P = part(f"tail{i + 1}", a, par); par = P.name
        tube(P, a, b, [r, r * .84], FRAME, 12, .012); ring(P, a, b - a, r * 1.12, .09 * s, STEEL); cables(P, a, b, 6, r * .92, .02 * s, .022 * s)
        for an in (0, 100, -100): plate(P, a, b + (b - a) * .12, [r * 1.06, r * 1.34, r * .9], an, [22, 34, 8], SHELL if an or i % 2 else ACCENT, .035 * s, 0, 7, 5)
        if i == 4:
            for q in range(K["club"]): an = math.pi * (q + .5) / K["club"] * 2; spike(P, b, b + V(math.cos(an) * .62 * s, -.58 * s, math.sin(an) * .50 * s), .14 * s, STEEL, (0, .1 * s, 0), .35)
    # legs
    legs = {}
    for nm, sx, y, z, front in (("FL", -1, yc * .80, zc, 1), ("FR", 1, yc * .80, zc, 1), ("BL", -1, yr * .84, zr, 0), ("BR", 1, yr * .84, zr, 0)):
        k = K["leg"] * (1 if front else .92) * s; x = sx * (w * (1 if front else .92)); foot = V(x * 1.10, y + (.10 if front else -.05) * s, 0)
        hip = V(x * .92, y, z - .10 * s); ankle = foot + V(0, (-.16 if front else -.40) * s, (.52 if front else .80) * s * K["hock"])
        mid = (hip + ankle) / 2 + V(0, (-.34 if front else .50) * s, .06 * s)
        U = part("upper_" + nm, hip, "chest" if front else "rump"); Lw = part("lower_" + nm, mid, U.name); M = part("hock_" + nm, ankle, Lw.name); F = part("foot_" + nm, foot + V(0, 0, .16 * s), M.name)
        hub(U, hip, (1, 0, 0), .33 * k, .34 * k); hub(Lw, mid, (1, 0, 0), .22 * k, .28 * k); hub(M, ankle, (1, 0, 0), .16 * k, .24 * k)
        tube(U, hip, mid, [.24 * k, .20 * k, .13 * k], FRAME, 12, .012); tube(Lw, mid, ankle, [.15 * k, .14 * k, .09 * k], FRAME, 12, .012); tube(M, ankle, F.joint, [.11 * k, .09 * k], FRAME, 10, .01)
        cables(U, hip + V(0, .06 * s, -.1 * s), mid + V(0, .05 * s, 0), 6, .19 * k, .05 * s, .030 * k); cables(Lw, mid, ankle, 5, .13 * k, .03 * s, .022 * k)
        side = V(sx, 0, 0); up = (0, 1, 0)
        d = mid - hip; plate(U, hip - d * .12, mid + d * .02, [.34 * k, .42 * k, .36 * k, .20 * k], sx * 90, [30, 52, 44, 10], SHELL, .055 * s, 0, 11, 9, up=up); plate(U, hip + d * .05, mid - d * .1, [.40 * k, .47 * k, .34 * k], sx * 90, [4, 18, 4], ACCENT, .05 * s, up=up)
        plate(U, hip + d * .15, mid + d * .1, [.27 * k, .33 * k, .20 * k], 0, [20, 44, 14], SHELL, .045 * s, up=up)
        d = ankle - mid; plate(Lw, mid - d * .12, ankle + d * .02, [.19 * k, .28 * k, .23 * k, .12 * k], 0 if front else 180, [30, 62, 52, 14], SHELL, .045 * s, 0, 11, 9, up=up)
        piston(Lw, mid + side * .06 * s - V(0, .15 * s * (1 if front else -1), .02 * s), ankle - V(0, .10 * s * (1 if front else -1), 0) + side * .04 * s, .040 * k)
        plate(M, ankle, F.joint, [.17 * k, .20 * k, .12 * k], 0, [30, 58, 20], ACCENT if front else SHELL, .035 * s, up=up)
        f = F.joint; ring(F, f, (1, 0, 0), .13 * k, .22 * k, STEEL); tube(F, f + V(0, 0, -.02 * s), f + V(0, .10 * s, -.10 * s), [.14 * k, .17 * k], FRAME, 10, .01)
        for q in (-1, 0, 1):
            a = f + V(q * .11 * k, .08 * s, -.06 * s); b = f + V(q * .22 * k, .40 * k, -.10 * s); tube(F, a, b, [.080 * k, .070 * k], FRAME, 8, .008); plate(F, a, b + V(0, .03, 0), [.10 * k, .115 * k, .08 * k], 0, [50, 70, 40], SHELL, .03 * s, 0, 5, 5); spike(F, b, b + V(q * .05 * k, .24 * k, -.055 * s), .065 * k, STEEL, (0, 0, .05 * s))
        legs[nm] = {"hip": hip.tolist(), "knee": mid.tolist(), "ankle": ankle.tolist(), "foot": F.joint.tolist(), "ground": .16 * s, "bend": -1 if front else 1}
    out = {"parts": {}, "armor": armor, "legs": {}, "scale": s, "height": H}
    G = lambda p: [round(float(p[0]), 4), round(float(p[2]), 4), round(-float(p[1]), 4)]; total = 0; made = []
    for P in parts.values():
        obs = [];
        for e in P.obs: o = bpy.data.objects.new("p", e); bpy.context.collection.objects.link(o); obs.append(o)
        bpy.ops.object.select_all(action="DESELECT")
        for o in obs: o.select_set(True)
        bpy.context.view_layer.objects.active = obs[0]
        if len(obs) > 1: bpy.ops.object.join()
        o = bpy.context.view_layer.objects.active; o.data.transform(Matrix.Translation(-Vector(P.joint))); o.name = o.data.name = P.name; lighten(o, max(int(len(o.data.polygons) * K["detail"] * 2), 60)); o.data.calc_loop_triangles(); total += len(o.data.loop_triangles)
        lo = o.copy(); lo.data = o.data.copy(); lo.name = lo.data.name = P.name + "_far"; bpy.context.collection.objects.link(lo); m = lo.modifiers.new("d", "DECIMATE"); m.ratio = .16; made += [o, lo]
        rel = P.joint - (parts[P.parent].joint if P.parent else 0); out["parts"][P.name] = {"parent": P.parent or "", "at": G(rel), "joint": G(P.joint)}
    for n, l in legs.items(): out["legs"][n] = {k: (G(v) if isinstance(v, list) else v) for k, v in l.items()}
    out["muzzle"] = G(n2 + V(0, hl * .95, -hh * .2)); out["eyes"] = [G(n2 + V(sx * hw * .9, hl * .5, hh * .22)) for sx in (-1, 1)]; out["length"] = L; out["girth"] = g
    bpy.ops.object.select_all(action="DESELECT")
    for o in made: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=f"{OUT}/{name}.glb", export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_vertex_color="ACTIVE", export_materials="PLACEHOLDER", export_normals=True)
    json.dump(out, open(f"{OUT}/{name}.json", "w")); print(name, "tris", total, "parts", len(parts))

if __name__ == "__main__": OUT = sys.argv[1]; ONLY = sys.argv[2:]
MACHINES = {
    # Ravager: the boss. High shoulders, plough jaws, twin coolant tanks.
    "ravager": dict(s=1.45, height=3.5, rump=.80, length=4.3, width=1.35, girth=1.02, leg=1.35, hock=1.0, neck=(1.0, .10), head=(1.25, .42, .62), eye=1.25, horns=2, plow=1, blades=9, ridge=1.05, tail=3.6, club=6, vent=1.0, hp=170, detail=.8),
    # Bulwark: a stocky charger behind heavy shoulder plates, short neck, broad horned head.
    "bulwark": dict(s=.95, height=1.95, rump=.76, length=2.5, width=.82, girth=.70, leg=.92, hock=.9, neck=(.72, -.10), head=(1.05, .52, .66), eye=1.0, horns=3, plow=1, blades=6, ridge=.55, tail=2.0, club=4, vent=1.0, hp=95, detail=.55),
    # Stalker: the pack hunter. Lean and low, long legs.
    "stalker": dict(s=.62, height=1.35, rump=.96, length=1.75, width=.44, girth=.36, leg=1.05, hock=1.0, neck=(.95, .38), head=(1.12, .34, .50), eye=1.2, horns=1, plow=0, blades=5, ridge=.7, tail=3.2, club=0, vent=1.0, hp=32, detail=.36),
}
if __name__ == "__main__":
    for n, k in MACHINES.items():
        if ONLY and n not in ONLY: continue
        bpy.ops.wm.read_factory_settings(use_empty=True); beast(n, k)
