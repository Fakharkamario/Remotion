from lib import *

def paper_img(name, w, h, bg, ink, seed, title=None):
    from PIL import Image, ImageDraw
    rnd = random.Random(seed); L = []
    if title: L.append((w//2, int(h*.07), int(w*.045), "SemiBold", ink, title))
    y = int(h*.13)
    while y < h*.92:
        if rnd.random() < .1: y += int(h*.02)
        x = int(w*.1)
        end = w*(.9 if rnd.random() > .2 else rnd.uniform(.4, .8))
        while x < end-20:
            ww = int(rnd.uniform(.02, .075)*w); L.append(("rect", (x, y, min(x+ww, int(end)), y+int(h*.0065)), 1, ink)); x += ww+int(w*.012)
        y += int(h*.017)
    return textimg(name, w, h, bg, L)

def sheet(w, h, path, loc, rot, parent=None, curl=.004, seed=0, n=14):
    V = []; F = []; U = []
    for j in range(n+1):
        for i in range(n+1):
            x = (i/n-.5)*w; y = (j/n-.5)*h
            V.append((x, y, .0008+curl*abs(noise.noise(Vector((x*9, y*9, seed*3.3))))+curl*2*(abs(x/w*2)**6+abs(y/h*2)**6))); U.append((i/n, j/n))
    for j in range(n):
        for i in range(n): a = j*(n+1)+i; F.append((a, a+1, a+n+2, a+n+1))
    return place(mesh("sheet", V, F, imgmat(f"sh{seed}", path, .75), True, U), loc, rot, parent)

def laptop(loc, screen0, lean=17):
    g = empty(loc); al = mat("alu", "#b5b0a6", .36, .85); bk = mat("blackglass", "#050505", .18); key = mat("lkey", "#17171a", .5)
    slab(.36, .25, .0125, .014, al, .003, parent=g, n=12)
    slab(.312, .122, .0004, .004, mat("well", "#0a0a0b", .6), 0, (0, .046, .0124), parent=g)
    keys(.308, .118, .0014, key, g, .0128, legend=(235, 235, 235, 255), loc=(0, .046))
    slab(.135, .078, .0003, .005, mat("pad", "#aba69c", .3, .8), 0, (0, -.066, .0124), parent=g)
    for s in (-1, 1): panel(.014, .118, .002, mat("grille", "#8f8a82", .6, .7, bump=1, bscale=900), (s*.1665, .046, .0127), parent=g)
    tube([(-.15, .122, .013), (.15, .122, .013)], .0042, mat("hinge", "#222222", .4, .6), g, smooth=False)
    lid = empty((0, .121, .0145), (R(90-lean), 0, 0), g)   # local y runs up the lid, local z faces the user
    slab(.36, .238, .005, .013, al, .0015, (0, .121, -.006), parent=lid, n=12)
    slab(.3585, .2365, .0008, .0125, bk, .0003, (0, .121, -.0012), parent=lid, n=12)
    sm = imgmat("screenL", screen0, .22, emit=1.12, base=False, gamma=1.45)
    panel(.346, .21625, .009, sm, (0, .1235, .0001), parent=lid)
    slab(.013, .0066, .0004, .0033, bk, 0, (0, .2245, .0001), parent=lid, n=10)
    return g, sm

def day(shot, uidir):
    """Warm daylight desk. shot 1 = overhead, shot 2 = at the screen with curtains behind."""
    oak = wood("oak", "oak_veneer_01", .9, R(90), (1.12, .80, .66), (.38, .62), 1.0)
    fl = wood("floor", "laminate_floor_02", 1.35, R(90), (1.0, .74, .56), (.34, .62), 1.05)
    white = mat("white", "#e9e6df", .45); gray = mat("bagc", "#8d8a80", .85, bump=.6, bscale=400); dark = mat("char", "#3b382f", .8, bump=.5, bscale=500)
    panel(9, 9, 0, fl)
    T = .74
    desk = slab(1.12, .62, .034, .002, oak, .0015, (0, 0, T-.034))
    for x in (-.5, .5):
        for y in (-.25, .25): slab(.05, .05, T-.034, .004, oak, .001, (x, y, 0))
    lap, sm = laptop((0, .02, T), f"{uidir}/light_000.png")
    # monstera in a ribbed pot
    px, py = -.385, .085
    prof = [(0, 0), (.05, 0), (.058, .004), (.064, .10), (.0655, .105), (.061, .105), (.057, .092), (0, .09)]
    lathe(prof, mat("pot", "#2b2c29", .55, bump=.4, bscale=90), (px, py, T)); lathe([(0, 0), (.058, 0)], mat("soil", "#1c130c", 1, bump=1, bscale=150), (px, py, T+.094))
    lm = leafmat("leaf", "#17521b", "#2f7d27"); rib = mat("rib", "#4f7d35", .5)
    for (lx, ly, lz, L, rz, rx, ry) in [(-.60, .165, 1.0, .185, 100, 10, 4), (-.318, .175, 1.0, .185, -75, 6, -8)]:
        # Leaf origin sits at the stem joint; the blade hangs outward and down
        d = Matrix.Rotation(R(rz), 3, 'Z')@Vector((0, 1, 0)); o = Vector((lx, ly, lz))-d*L*.45
        monstera(L, lm, rib, o, (R(rx), R(ry), R(rz)))
        tube([(px, py, T+.09), (px+(o.x-px)*.25, py+(o.y-py)*.2, T+.2), tuple(o)], .0032, rib, radii=[1.3, 1, .8])
    for i, (dx, dy, h) in enumerate([(-.09, -.11, .05), (.07, -.13, .03), (.05, -.06, .09), (-.10, .02, .12), (.02, .05, .16)]):
        tube([(px, py, T+.09), (px+dx*.5, py+dy*.5, T+.13+h), (px+dx, py+dy, T+.03+h)], .0028, rib, radii=[1.2, .9, .3])
    # papers
    p1 = paper_img("p1", 850, 1200, (240, 236, 226), (96, 92, 84), 1, "Q1 inventory plan"); p2 = paper_img("p2", 850, 1200, (236, 231, 219), (110, 105, 96), 2)
    sheet(.15, .212, p2, (-.315, -.155, T), (0, 0, R(33)), seed=1); sheet(.15, .212, p1, (-.300, -.145, T+.002), (0, 0, R(22)), seed=2)
    # keyboard + mouse
    k = empty((0, -.205, T), (0, 0, R(5))); slab(.30, .115, .007, .008, mat("kb", "#d9d6cf", .4, .3), .002, parent=k)
    keys(.29, .105, .002, white, k, .0068, legend=(150, 148, 142, 255))
    mo = slab(.05, .102, .019, .024, white, .009, (.302, -.20, T), n=12, seg=6); panel(.0008, .03, 0, mat("ml", "#aaaaaa", .5), (.302, -.172, T+.0192))
    # tipped mug + coffee
    mug = mat("mug", "#cfc9bd", .5, bump=.8, bscale=60); g = empty((.385, .085, T+.038), (R(90), R(0), R(-28)))
    lathe([(0, -.045), (.034, -.045), (.038, -.041), (.038, .045), (.0365, .0465), (.035, .045), (.035, -.038), (0, -.038)], mug, parent=g)
    lathe([(0, -.0375), (.0348, -.0375)], mat("coffeein", "#3a1706", .2), parent=g)
    tube([(-.036, 0, .026), (-.064, 0, .022), (-.064, 0, -.018), (-.036, 0, -.024)], .0052, mug, g)
    cof = mat("coffee", "#d9803a", .08, coat=.6, trans=.6)
    V = []; N = 120
    for i in range(N):
        a = 2*math.pi*i/N; q = Vector((math.cos(a), math.sin(a), 0)); rr = .062*(1+.55*noise.noise(q*1.6+Vector((3, 1, 0)))+.22*noise.noise(q*4.2))*(1+.35*max(0, -q.y))
        V.append((.43+q.x*rr*1.05, .005+q.y*rr*1.15))
    o = mesh("cof", [(x, y, T+.0002) for x, y in V]+[(x, y, T+.0016) for x, y in V], [tuple(range(N, 2*N))]+[(i, (i+1) % N, (i+1) % N+N, i+N) for i in range(N)], cof, True)
    b = o.modifiers.new("b", "BEVEL"); b.width = .0012; b.segments = 3; b.limit_method = 'ANGLE'
    for x, y, r in ((.375, -.085, .006), (.398, -.105, .004), (.455, -.1, .005)): lathe([(r, 0), (r*.8, .0011), (0, .0014)], cof, (x, y, T+.0002))
    # cables
    wc = mat("cable", "#e6e0d4", .5)
    tube([(-.18, .10, T+.006), (-.215, .14, T+.02), (-.25, .215, T+.004), (-.285, .29, T+.005), (-.32, .33, T-.05), (-.34, .36, .4), (-.40, .43, .07), (-.55, .58, .02), (-.85, .70, .012), (-1.12, .48, .006), (-1.205, .22, .02)], .0035, wc)
    lathe([(0, 0), (.0042, 0), (.0042, .014), (.003, .016), (0, .016)], white, (-.18, .10, T+.006), (0, R(-90), 0))
    # power strip
    ps = empty((-1.13, .05, 0), (0, 0, R(17))); slab(.075, .31, .035, .012, white, .005, parent=ps)
    slab(.03, .017, .004, .003, mat("red", "#c8352b", .3, emit=.15), .001, (0, .125, .034), parent=ps)
    for i in range(5):
        y = .085-i*.049; lathe([(.021, .0005), (.0195, .0015), (.019, -.003+.004), (0, .001)], mat("sock", "#c9c5ba", .5), (0, y, .0349), parent=ps)
        for s in (-1, 1): lathe([(0, 0), (.0026, 0)], mat("hole", "#111111", .9), (s*.0085, y, .0362), parent=ps)
    tube([(-1.18, .22, .02), (-1.25, .42, .006), (-1.35, .40, .006), (-1.37, .22, .006), (-1.26, -.05, .006), (-1.15, -.2, .006), (-1.06, -.15, .006), (-1.10, .0, .05)][:6]+[(-1.19, -.19, .006), (-1.29, -.12, .006), (-1.325, .07, .012)], .004, wc)
    pl = empty((-1.33, .095, .012), (0, 0, R(5))); slab(.032, .036, .02, .008, white, .003, parent=pl)
    for s in (-1, 1): tube([(s*.009, .016, .01), (s*.009, .045, .01)], .0024, mat("pin", "#8a877f", .3, .9), pl, smooth=False)
    # receipts
    def receipt(n, col, loc, rz, s=1):
        ink = (92, 84, 74); L = [(150, 60, 34, "Bold", ink, n), (150, 100, 16, "Medium", ink, "Order receipt")]
        rnd = random.Random(loc[0])
        for i in range(9): L += [("rect", (30, 140+i*30, 30+rnd.randint(70, 150), 148+i*30), 1, ink), ("rect", (230, 140+i*30, 272, 148+i*30), 1, ink)]
        x = 50
        while x < 250: w = rnd.randint(2, 7); L.append(("rect", (x, 450, x+w, 520), 0, ink)); x += w+rnd.randint(2, 6)
        sheet(.085*s, .175*s, textimg("rc"+n, 300, 620, col, L), loc, (0, 0, R(rz)), curl=.012, seed=int(abs(loc[0])*1000))
    receipt("Halden", (222, 214, 196), (-.40, .75, .002), 32, 1.15); receipt("Mercer", (226, 190, 160), (-.20, .70, .002), 62, .95)
    receipt("Lowry", (226, 190, 160), (-.32, .92, .002), 8, .9); receipt("Alder", (222, 214, 196), (1.03, -.27, .002), 27, 1.15)
    crumple(.085, mat("crp", "#ddd8cc", .8), (1.17, .60, .065), 1)
    # slotted bin
    bx, by = .80, -.06; H = .27; r0, r1 = .105, .150; N = 44; wb = mat("bin", "#ece7dc", .45)
    lathe([(0, .002), (r0, .002), (r0+.004, .03), (r0+.001, .03), (r0-.003, .006), (0, .006)], wb, (bx, by, 0)); tr = []
    tube([(bx+r1*math.cos(a*math.pi/16), by+r1*math.sin(a*math.pi/16), H) for a in range(32)], .0055, wb, cyclic=True)
    for j, z in enumerate((.075, .125, .175, .225)):
        r = r0+(r1-r0)*z/H; tube([(bx+r*math.cos(a*math.pi/16), by+r*math.sin(a*math.pi/16), z) for a in range(32)], .0038, wb, cyclic=True)
    for i in range(N):
        a = 2*math.pi*i/N; c, s = math.cos(a), math.sin(a); tube([(bx+c*(r0+.002), by+s*(r0+.002), .02), (bx+c*r1, by+s*r1, H)], .0036, wb, smooth=False)
    crumple(.075, mat("crp2", "#8c8675", .9), (bx-.03, by-.02, .10), 3); crumple(.055, mat("crp", "#ddd8cc"), (bx-.035, by+.05, .17), 5); crumple(.05, mat("crp", "#ddd8cc"), (bx+.05, by-.03, .12), 8)
    # canvas bag half under the desk
    bg = empty((-.63, -.40, 0), (0, 0, R(-24))); s = slab(.27, .15, .30, .06, gray, .045, parent=bg, seg=6, n=12, top=.92)
    slab(.20, .04, .17, .02, gray, .018, (0, -.085, .03), parent=bg, seg=5); tube([(-.05, .03, .29), (-.045, .035, .345), (.045, .035, .345), (.05, .03, .29)], .007, dark, bg)
    tube([(-.12, -.055, .285), (0, -.072, .297), (.12, -.055, .285)], .0025, mat("zip", "#4d4a42", .5), bg)
    if shot == 1:
        ch = empty((.10, -.74, 0), (0, 0, R(-14))); f = mat("chair", "#4b473a", .9, bump=.7, bscale=420); leg = mat("cleg", "#2c2a25", .5)
        slab(.44, .42, .07, .12, f, .03, (0, .02, .44), parent=ch, seg=6, n=14)
        V = []; F = []; n = 24   # curved shell back
        for j in range(n+1):
            for i in range(n+1):
                u = i/n*2-1; v = j/n; hw = .22*(1-.25*v**3); V.append((u*hw, -.20-.05*v+.11*u*u, .50+v*.38))
        for j in range(n):
            for i in range(n): a = j*(n+1)+i; F.append((a, a+1, a+n+2, a+n+1))
        o = mesh("back", V, F, f, True); o.parent = ch; so = o.modifiers.new("s", "SOLIDIFY"); so.thickness = .05; b = o.modifiers.new("b", "BEVEL"); b.width = .02; b.segments = 4; b.limit_method = 'ANGLE'
        for sx in (-1, 1):
            tube([(sx*.235, -.12, .47), (sx*.265, -.08, .66), (sx*.265, .02, .685), (sx*.262, .17, .68)], .017, leg, ch)
            for sy in (-1, 1): tube([(sx*.17, sy*.16, .44), (sx*.22, sy*.21, 0)], .014, leg, ch, smooth=False)
        # long soft warm sun + fill; the desk throws its shadow up-frame as in the reference
        area((1.5, -3.4, 4.1), (0, 0, .4), 1.5, 600, "#ffdcb0"); area((0, -.4, 5), (0, 0, 0), 4.5, 34, "#ffe2c2")
        w = (1.0, .84, .68, .26)
    else:
        cur = mat("curtain", "#b3a07c", .9, bump=.5, bscale=700); t = cur.node_tree
        V = []; F = []; nx = 900; W = 3.4; z0, z1, nz = .0, 2.3, 10
        for j in range(nz+1):
            v = j/nz
            for i in range(nx+1):
                x = (i/nx-.5)*W; ph = x*82+5*noise.noise(Vector((x*2.6, 0, 2)))+2.2*noise.noise(Vector((x*8, 0, 4)))+.5*noise.noise(Vector((x*2, v*2, 5))); amp = .034*(1+.9*noise.noise(Vector((x*5, v*.8, 1))))
                V.append((x+.012*math.sin(2*ph), .60+amp*math.sin(ph)+.018*noise.noise(Vector((x*7, v*1.5, 9))), z0+(z1-z0)*v))
        for j in range(nz):
            for i in range(nx): a = j*(nx+1)+i; F.append((a, a+1, a+nx+2, a+nx+1))
        mesh("cur", V, F, cur, True)
        area((-1.9, -.5, 1.9), (.1, .5, 1.0), .5, 46, "#ffe8cc"); area((1.0, -1.6, 2.2), (0, 0, .8), 1.6, 30, "#ffeedd").visible_glossy = False
        w = (1.0, .9, .78, .34)
    return {"screen": sm, "world": w, "ui": "light"}

def note_mesh(path, i):
    s = .062; n = 10; V = []; F = []; U = []
    for j in range(n+1):
        for k in range(n+1):
            x = (k/n-.5)*s; v = j/n; V.append((x, (v-1)*s, .0005+.016*(1-v)**2.2+.003*(x/s)*(1-v))); U.append((k/n, v))
    for j in range(n):
        for k in range(n): a = j*(n+1)+k; F.append((a, a+1, a+n+2, a+n+1))
    m = imgmat(f"note{i}", path, .8); return mesh(f"note{i}", V, F, m, True, U)

def night(uidir):
    """Neon night desk."""
    T = .74; X = -.02
    dw = wood("dark", "dark_wood", .8, 0, (1.0, .62, .55), (.16, .42), 1.0, coat=.25)
    wall = mat("wall", "#8d8796", .62, bump=.12, bscale=350); al = mat("alu2", "#c9c8cc", .27, .95); blk = mat("blk", "#0b0b0d", .4); wh = mat("wh", "#dedbe0", .38)
    xs = [-3.1, -1.37, -.02, 1.33, 3.0]; zs = [-.1, 1.055, 2.4]; gp = .006
    for a, b in zip(xs, xs[1:]):
        for c, d in zip(zs, zs[1:]): slab(b-a-gp, d-c-gp, .02, .002, wall, .002, ((a+b)/2, .50, (c+d)/2), (R(90), 0, 0))
    panel(6.5, 3, 0, mat("gap", "#08070a", .9), (0, .505, 1.1), (R(90), 0, 0)); panel(7, 7, 0, mat("nfloor", "#0b0a10", .7))
    slab(2.7, .84, .04, .004, dw, .003, (.1, .04, T-.04)); slab(2.6, .02, .10, .002, dw, .001, (.1, -.34, T-.14))
    # monitor
    g = empty((X, .17, T+.395)); sw, sh = .655, .3684
    slab(sw+.026, sh+.026, .018, .014, al, .003, (0, .012, 0), (R(90), 0, 0), parent=g, n=12); g2 = empty(parent=g)
    slab(sw+.018, sh+.018, .0012, .0115, mat("bz", "#040405", .15), .0003, (0, -.0055, 0), (R(90), 0, 0), parent=g, n=12)
    sm = imgmat("screenD", f"{uidir}/dark_000.png", .25, emit=1.55, base=False); panel(sw, sh, .006, sm, (0, -.0070, 0), (R(90), 0, 0), parent=g)
    # bent sheet stand with cable hole
    pts = [(.125, .40), (.118, .25), (.092, .06), (.082, .024), (.056, .007), (.01, .004), (-.125, .004)]; P = []
    for i in range(len(pts)-1):
        for k in range(6): P.append(Vector(pts[i]).lerp(Vector(pts[i+1]), k/6))
    P.append(Vector(pts[-1])); W = .092; V = [(s*W, p.x+.11, T+p.y+.001) for p in P for s in (-1, 1)]
    o = mesh("stand", V, [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(len(P)-1)], al, True); so = o.modifiers.new("s", "SOLIDIFY"); so.thickness = .006; b = o.modifiers.new("b", "BEVEL"); b.width = .0015; b.segments = 2; b.limit_method = 'ANGLE'; o.location.x = X
    lathe([(.0185, 0), (.0205, .001), (.0205, -.001)], al, (X, .2005, T+.128), (R(98), 0, 0)); panel(.037, .037, .0185, mat("hol", "#3a1420", .5), (X, .2, T+.128), (R(98), 0, 0), n=16)
    # light bar
    b = T+.395+sh/2+.034; lb = mat("lb", "#141416", .3, .6)
    tube([(X-.18, .135, b), (X+.18, .135, b)], .0095, lb, smooth=False); slab(.34, .006, .002, .002, mat("lbe", "#ffe9da", emit=14), 0, (X, .126, b-.0066), (R(28), 0, 0)); slab(.055, .04, .016, .004, lb, .002, (X, .155, b-.02))
    area((X, .30, 1.20), (X, .5, 1.52), .5, 6.5, "#ffc9c4", .2); area((X, .12, b-.012), (X, -.1, T), .32, 1.6, "#ffe6d8", .01)
    # lamp
    lx, ly = -.56, .16; lathe([(0, 0), (.066, 0), (.068, .004), (.066, .012), (.02, .016), (0, .016)], blk, (lx, ly, T)); tube([(lx, ly, T), (lx, ly, T+.60)], .0065, blk, smooth=False)
    for z in (.20, .38): lathe([(0, 0), (.011, 0), (.011, .03), (0, .03)], blk, (lx, ly, T+z)); tube([(lx-.02, ly, T+z+.015), (lx, ly, T+z+.015)], .006, blk, smooth=False)
    shd = mat("shade", "#2a241f", .5, .3); z = T+.525; lathe([(.083, 0), (.030, .120), (.022, .132), (0, .136), (0, .133), (.021, .129), (.028, .118), (.081, 0), (.083, 0)], shd, (lx, ly, z), (R(-13), 0, 0))
    lathe([(.0, .012), (.066, .012), (.076, .004)], mat("bulb", "#ffd9a6", emit=16), (lx, ly, z), (R(-13), 0, 0)); l = area((lx, ly, z-.004), (lx, ly, 0), .14, 9, "#ff9a4a"); l.data.shape = 'DISK'
    area((lx+.03, .30, z-.06), (lx-.1, .5, .95), .15, 1.6, "#ff9650")
    # speakers
    def speaker(x, y, rz):
        s = empty((x, y, T), (0, 0, R(rz))); slab(.165, .18, .27, .012, wh, .004, parent=s); f = -.0905
        for z, r in ((.095, .060), (.205, .030)):
            lathe([(r+.006, 0), (r+.005, .003), (r, .003), (r*.93, .001), (r*.88, .005), (r*.8, .004), (r*.72, .0), (r*.4, -.005), (r*.34, -.004), (r*.2, .0), (0, .002)], mat("cone", "#101013", .5), (0, f-.006, z), (R(90), 0, 0), s)
        lathe([(0, .001), (.005, .001)], mat("led", "#eaf4ff", emit=12), (0, f, .016), (R(90), 0, 0), s)
    speaker(-.80, .17, 14); speaker(.86, .16, -14)
    # plant
    e, _ = gltf("potted_plant_04", (.60, .12, T+.006), 1.05, R(40)); lathe([(0, 0), (.06, 0), (.078, .006), (.076, .0075), (0, .004)], wh, (.60, .12, T))
    lm = leafmat("blade", "#1b3a22", "#3d6b3a"); rnd = random.Random(4)   # long arching blades around the succulent
    for i in range(46):
        a = rnd.uniform(0, 6.28); L = rnd.uniform(.10, .165); up = rnd.uniform(.35, 1.1); V = []; n = 9
        for j in range(n+1):
            t = j/n; rr = .012+L*t*math.cos(up*(1-.55*t)); zz = .195+L*(math.sin(up)*t-.55*t*t*(1.25-up*.5)); w = .0065*(1-t)**.6*(.5+min(1, t*4)*.5)
            c = Vector((.60+math.cos(a)*rr, .12+math.sin(a)*rr, T+zz)); q = Vector((-math.sin(a), math.cos(a), 0))*w; V += [c-q+Vector((0, 0, w*.5)), c, c+q+Vector((0, 0, w*.5))]
        mesh("bl", V, [f for j in range(n) for f in ((3*j, 3*j+1, 3*j+4, 3*j+3), (3*j+1, 3*j+2, 3*j+5, 3*j+4))], lm, True)
    # phone on a puck stand
    w_ = (255, 255, 255); ph = textimg("phone", 600, 1280, (0, 0, 0), [(300, 190, 40, "SemiBold", w_, "Friday, January 1"), (300, 300, 168, "Bold", w_, "9:41"), ("rect", (36, 870, 564, 990), 36, (150, 130, 235)), ("rect", (36, 1010, 564, 1130), 36, (190, 125, 225)), ("rect", (60, 894, 132, 966), 18, (60, 140, 255)), ("rect", (60, 1034, 132, 1106), 18, (255, 110, 90)), (330, 912, 28, "Bold", w_, "Revenue up 12.4%"), (300, 952, 24, "Medium", w_, "Studio overview"), (318, 1052, 28, "Bold", w_, "Invoice paid: $3,320"), (262, 1092, 24, "Medium", w_, "Harrow Legal"), ("rect", (210, 1240, 390, 1250), 5, w_), ("rect", (215, 34, 385, 82), 24, (0, 0, 0))], [(22, 20, 74), (84, 60, 190), (150, 80, 200), (240, 130, 200)])
    f = empty((.365, .03, T+.022), (R(80), 0, R(-6))); slab(.076, .158, .008, .012, mat("phb", "#15151a", .25, .7), .002, (0, .079, -.009), parent=f, n=10); panel(.071, .153, .0095, imgmat("ph", ph, .2, emit=1.3, base=False), (0, .079, -.0008), parent=f)
    lathe([(0, 0), (.038, 0), (.038, .005), (.036, .007), (0, .007)], al, (.365, .035, T)); tube([(.365, .05, T+.005), (.365, .052, T+.08)], .006, al, smooth=False)
    tube([(.37, .055, T+.03), (.45, .10, T+.01), (.38, .22, T+.004), (.25, .30, T+.004)], .0022, wh)
    # mat, keyboard, mouse, case, notebook, pen, mug
    slab(.78, .27, .003, .008, mat("dmat", "#4a4454", .75, bump=.4, bscale=500), .001, (-.03, -.215, T))
    k = empty((-.20, -.165, T+.003), (0, 0, R(2))); slab(.335, .128, .016, .009, wh, .003, parent=k); cream = mat("cap", "#e6e1e6", .5); lil = mat("capl", "#a99ad8", .5)
    keys(.318, .112, .009, cream, k, .0155, top=.86, gap=.0016, r=.003, bev=.0012, accents={"return": lil, "esc": mat("capo", "#e08a5a", .5), "shift ": lil, "delete": lil})
    slab(.062, .104, .027, .030, wh, .0125, (.155, -.19, T+.003), (0, 0, R(-6)), n=14, seg=7); tube([(.155, -.155, T+.029), (.1565, -.142, T+.026)], .003, blk, smooth=False)
    slab(.056, .047, .021, .0215, wh, .009, (.275, -.07, T), (0, 0, R(8)), n=12, seg=6)
    nb = empty((.42, -.19, T), (0, 0, R(-7))); slab(.165, .20, .016, .005, mat("pgs", "#c9c2c9", .8), .001, (.002, 0, .002), parent=nb); cv = mat("cov", "#1d1b27", .55, bump=.5, bscale=300)
    slab(.17, .206, .002, .006, cv, .0008, parent=nb); slab(.17, .206, .002, .006, cv, .0008, (0, 0, .018), parent=nb); panel(.005, .205, 0, mat("rbn", "#d8234f", .5), (.055, 0, .0203), parent=nb)
    tube([(-.03, .05, .025), (.035, -.055, .025)], .0045, mat("pen", "#111116", .25, .5), nb, smooth=False); tube([(.0355, -.0558, .025), (.041, -.0645, .025)], .002, al, nb, smooth=False)
    mk = mat("mugk", "#17171b", .32); lathe([(0, 0), (.034, 0), (.039, .004), (.041, .085), (.0395, .087), (.038, .085), (.036, .01), (0, .01)], mk, (-.60, -.06, T+.006)); tube([(-.636, -.075, T+.075), (-.667, -.088, T+.07), (-.665, -.087, T+.03), (-.634, -.074, T+.024)], .005, mk)
    lathe([(0, 0), (.055, 0), (.055, .006), (0, .006)], mat("cork", "#3d3038", .8), (-.60, -.06, T))
    tube([(-.50, .17, T+.005), (-.36, .24, T+.004), (-.22, .20, T+.004), (-.30, .08, T+.004), (-.24, .02, T+.004), (-.12, .1, T+.004)], .0032, blk)
    # mesh office chair, soft foreground
    from PIL import Image, ImageDraw
    im = Image.new("RGBA", (1400, 1600), (28, 24, 44, 255)); d = ImageDraw.Draw(im)
    for r in range(26):
        for c in range(23): x = 60+c*58+(r % 2)*29; y = 60+r*60; d.ellipse((x-17, y-17, x+17, y+17), fill=(28, 24, 44, 0))
    im.save(f"{TMP}/mesh.png"); cm = imgmat("cmesh", f"{TMP}/mesh.png", .6, alpha=True); fr = mat("cfr", "#1a1728", .4)
    c = empty((-.56, -.72, .44), (0, 0, R(24))); n = 16; V = []; F = []; U = []
    pos = lambda u, v: Vector((u*.24*(1-.12*v**4), .09*u*u+.05*math.sin(v*3)-.05*v, v*.56))
    for j in range(n+1):
        for i in range(n+1): V.append(pos(i/n*2-1, j/n)); U.append((i/n, j/n))
    for j in range(n):
        for i in range(n): a = j*(n+1)+i; F.append((a, a+1, a+n+2, a+n+1))
    mesh("cb", V, F, cm, True, U).parent = c
    ring = [(-.86, .0), (-1, .15), (-1, .5), (-1, .85), (-.84, 1), (0, 1.03), (.84, 1), (1, .85), (1, .5), (1, .15), (.86, 0), (0, -.02)]
    tube([pos(a, b) for a, b in ring], .017, fr, c, cyclic=True)
    # moonlight through blinds, magenta from the right
    for i in range(34): slab(1.5, .034, .002, .001, blk, 0, (-1.85, -1.10, .75+i*.050), (R(18), 0, R(-52)))
    sp = D.lights.new("moon", "SPOT"); sp.energy = 1150; sp.color = hexc("#4a62ff")[:3]; sp.spot_size = R(46); sp.shadow_soft_size = .035; o = link(D.objects.new("moon", sp)); o.location = (-3.5, -2.55, 2.55)
    o.rotation_euler = (Vector((-.35, .5, 1.25))-o.location).to_track_quat('-Z', 'Y').to_euler()
    area((2.3, -.9, 1.7), (.8, .2, .95), .7, 40, "#f02c92"); area((.3, -2.0, 2.6), (0, .3, 1.0), 1.6, 9, "#7a50ff")
    # sticky notes: (text, colour, top-edge anchor on the bezel, roll, release frame, drift)
    notes = []
    for i, (a, b_, col, x, z, rz, f0, dr) in enumerate([("call", "Juniper", (236, 224, 196), -.335, .085, 6, 7, (-.16, -.14)), ("fix funnel", "by Friday", (205, 150, 232), .262, .190, -6, 15, (.20, -.20)),
                                                       ("send", "invoices", (240, 205, 214), .322, .040, 4, 24, (.17, -.16)), ("ship v2", "today!", (250, 214, 120), -.215, .197, -4, 32, (-.22, -.24))]):
        p = textimg(f"note{i}", 400, 400, col, [(200, 165, 62, "SemiBoldItalic", (52, 42, 60), a), (200, 245, 62, "SemiBoldItalic", (52, 42, 60), b_)])
        notes.append((note_mesh(p, i), Vector((X+x, .1605, T+.395+z)), R(rz), f0, dr, i))
    return {"screen": sm, "world": (.16, .12, .34, .10), "ui": "dark", "notes": notes, "T": T}

def note_pose(anchor, rz, f0, dr, i, f, T):
    """Peel from the top edge, then fall with drag and flutter until it lies on the desk."""
    t = (f-f0)/30; base = Euler((R(90), rz, 0)).to_quaternion()
    if t < 0:
        q = max(0, 1+t/.16); return anchor, base@Euler((-R(16)*q*q, 0, 0)).to_quaternion()
    land = T+.004; vz = .62; fall = vz*(t-.10*(1-math.exp(-t/.10)))
    k = 1-math.exp(-t*2.3); s = 1 if dr[0] > 0 else -1
    p = anchor+Vector((dr[0]*k+.022*math.sin(t*9+i)*k, dr[1]*k*1.5-.05*min(1, t*8), -fall)); z = p.z
    spin = Euler((R(74)+t*R(330), s*t*R(95)+R(25)*math.sin(t*10), s*t*R(150))).to_quaternion()
    flat = Euler((0, 0, s*R(35+20*i))).to_quaternion()
    w = min(1, t/.12); q = base@Euler((-R(16)*(1-w), 0, 0)).to_quaternion(); q = q.slerp(spin, w)
    h = (z-land)/.16
    if h < 1: h = max(0, h); q = q.slerp(flat, 1-h*h*(3-2*h)); 
    p.z = max(land, z); return p, q
