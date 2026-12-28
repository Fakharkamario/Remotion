"""Generates the original foliage textures and app icon. Deterministic."""
import math, random, pathlib
from PIL import Image, ImageDraw, ImageFilter
out = pathlib.Path(__file__).resolve().parent.parent / "assets"
S = 1024

def leaf(d, x, y, a, l, w, col):
    pts = []
    for i in range(9):
        t = i / 8; pts.append((t * l, math.sin(math.pi * t ** 0.8) * w))
    pts += [(px, -py) for px, py in reversed(pts)]
    ca, sa = math.cos(a), math.sin(a)
    P = [(x + px * ca - py * sa, y + px * sa + py * ca) for px, py in pts]
    d.polygon(P, fill=col)
    half = P[:9] + [P[0]]
    d.polygon(half, fill=tuple(int(c * 0.82) for c in col[:3]) + (255,))
    d.line([(x, y), (x + l * ca, y + l * sa)], fill=tuple(min(255, int(c * 1.25)) for c in col[:3]) + (255,), width=2)

def bleed(im):
    """Fill transparent texels with nearby leaf colour so mips do not go dark."""
    base = im.copy()
    for r in (4, 16, 64, 200):
        b = im.filter(ImageFilter.GaussianBlur(r)); px = Image.new("RGBA", im.size)
        a = b.split()[3]; rgb = [Image.eval(c, lambda v: v) for c in b.split()[:3]]
        # PIL blurs unpremultiplied, so blend towards the mean leaf colour instead
        px = Image.merge("RGBA", (*rgb, a)); base = Image.alpha_composite(px, base)
    mean = Image.new("RGB", im.size, (62, 84, 34)); mean.paste(im.convert("RGB"), mask=im.split()[3])
    return Image.merge("RGBA", (*mean.split(), im.split()[3]))

def branch(name, seed, n, llen, lw, cols):
    r = random.Random(seed); im = Image.new("RGBA", (S, S)); d = ImageDraw.Draw(im)
    twigs = [((S / 2, S * .98), (S / 2 + r.uniform(-40, 40), S * .12))]
    for i in range(9):
        t = .12 + i * .085; side = -1 if i % 2 else 1
        bx, by = S / 2, S * (.98 - .86 * t); a = -math.pi / 2 + side * r.uniform(.7, 1.1); L = S * .42 * (1.1 - t * .7)
        twigs.append(((bx, by), (bx + L * math.cos(a), by + L * math.sin(a))))
    for p, q in twigs: d.line([p, q], fill=(70, 52, 34, 255), width=7)
    for k in range(n):
        p, q = r.choice(twigs); t = r.uniform(.15, 1.0); x = p[0] + (q[0] - p[0]) * t; y = p[1] + (q[1] - p[1]) * t
        a = math.atan2(q[1] - p[1], q[0] - p[0]) + r.uniform(-1.3, 1.3); c = r.choice(cols); s = (.55 + .45 * k / n) * r.uniform(.9, 1.15)
        L = llen * r.uniform(.7, 1.15)
        if not (30 < x + L * math.cos(a) < S - 30 and 30 < y + L * math.sin(a) < S - 30): continue
        leaf(d, x, y, a, L, lw, tuple(min(255, int(v * s)) for v in c) + (255,))
    bleed(im).resize((512, 512), Image.LANCZOS).save(out / "textures" / name)

branch("leaves.png", 7, 260, 105, 25, [(92, 124, 48), (74, 108, 40), (112, 136, 58), (62, 92, 38)])

# fern frond: paired tapering leaflets along a curved spine
im = Image.new("RGBA", (S, S)); d = ImageDraw.Draw(im); r = random.Random(3)
for i in range(46):
    t = i / 45; y = S * (.97 - .92 * t); L = S * .43 * math.sin(math.pi * min(1, .12 + .88 * (1 - t) ** .8)) ** .8 + 12
    for side in (-1, 1):
        s = r.uniform(.8, 1.15); leaf(d, S / 2, y, -math.pi / 2 + side * 1.12, L, 13, (int(80 * s), int(118 * s), int(42 * s), 255))
d.line([(S / 2, S), (S / 2, S * .05)], fill=(86, 92, 40, 255), width=8)
bleed(im).resize((512, 512), Image.LANCZOS).save(out / "textures" / "fern.png")

ic = Image.new("RGB", (512, 512), (12, 20, 20)); d = ImageDraw.Draw(ic)
for y in range(512): d.line([(0, y), (512, y)], fill=(int(20 + y * .30), int(38 + y * .16), int(44 + y * .04)))
d.polygon([(0, 400), (150, 190), (230, 300), (340, 130), (512, 380), (512, 512), (0, 512)], fill=(14, 24, 24))
d.line([(96, 150), (176, 370), (256, 210), (336, 370), (416, 150)], fill=(255, 176, 84), width=34, joint="curve")
ic.save(out / "icon.png")
