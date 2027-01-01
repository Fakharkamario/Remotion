"""Garden set. Reuses modelling helpers and the laptop from ../desk-dash."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../desk-dash"))
from lib import *
from scenes import laptop, sheet, paper_img
T = .74
SUN = Vector((math.cos(R(118))*math.cos(R(27)), math.sin(R(118))*math.cos(R(27)), math.sin(R(27))))

def leafy(obs, t=.45, alpha=None, tint=None):
    """Let low sun glow through imported foliage."""
    for m in {s.material for o in obs if o.type == 'MESH' for s in o.material_slots if s.material}:
        if m.get("leafy"): continue
        m["leafy"] = 1; n = m.node_tree; b = next((x for x in n.nodes if x.type == 'BSDF_PRINCIPLED'), None)
        if not b: continue
        out = next(x for x in n.nodes if x.type == 'OUTPUT_MATERIAL' and x.is_active_output); tr = n.nodes.new("ShaderNodeBsdfTranslucent")
        if tint and b.inputs["Base Color"].links:
            tm = n.nodes.new("ShaderNodeMix"); tm.data_type = 'RGBA'; tm.blend_type = 'MULTIPLY'; tm.inputs[0].default_value = 1; tm.clamp_result = False; tm.inputs[7].default_value = (*tint, 1)
            n.links.new(b.inputs["Base Color"].links[0].from_socket, tm.inputs[6]); n.links.new(tm.outputs[2], b.inputs["Base Color"])
        if b.inputs["Base Color"].links: n.links.new(b.inputs["Base Color"].links[0].from_socket, tr.inputs[0])
        mx = n.nodes.new("ShaderNodeMixShader"); mx.inputs[0].default_value = t; n.links.new(b.outputs[0], mx.inputs[1]); n.links.new(tr.outputs[0], mx.inputs[2]); last = mx
        if alpha:
            ai = n.nodes.new("ShaderNodeTexImage"); ai.image = D.images.load(alpha, check_existing=True); ai.image.colorspace_settings.name = "Non-Color"
            for k in list(b.inputs["Alpha"].links): n.links.remove(k)
            n.links.new(ai.outputs[0], b.inputs["Alpha"])
        if b.inputs["Alpha"].links:
            a = b.inputs["Alpha"].links[0].from_socket; n.links.remove(b.inputs["Alpha"].links[0]); b.inputs["Alpha"].default_value = 1
            tp = n.nodes.new("ShaderNodeBsdfTransparent"); m2 = n.nodes.new("ShaderNodeMixShader"); n.links.new(a, m2.inputs[0]); n.links.new(tp.outputs[0], m2.inputs[1]); n.links.new(mx.outputs[0], m2.inputs[2]); last = m2
        n.links.new(last.outputs[0], out.inputs[0])

def protos(name, pick=None, t=.45, tint=None):
    """Import once, park off-stage, return mesh data blocks for instancing."""
    bpy.ops.import_scene.gltf(filepath=f"{AS}/mod/{name}/{name}.gltf"); obs = [o for o in bpy.context.selected_objects if o.type == 'MESH']
    al = f"{AS}/mod/{name}/alpha.png"; leafy(obs, t, al if os.path.exists(al) else None, tint); P = [o for o in obs if not pick or any(p in o.name for p in pick)]; bpy.context.view_layer.update()
    for o in P: o.data.transform(Matrix.LocRotScale(None, *o.matrix_world.decompose()[1:]))
    d = [o.data for o in P]
    for o in list(bpy.context.selected_objects): D.objects.remove(o)
    return d

def inst(data, x, y, s, rnd, z=0, tilt=.12):
    o = link(D.objects.new("i", data)); o.location = (x, y, z); o.scale = (s, s, s*rnd.uniform(.85, 1.2)); o.rotation_euler = (rnd.uniform(-tilt, tilt), rnd.uniform(-tilt, tilt), rnd.uniform(0, 6.28)); return o

def glass(name, col="#ffffff", rough=.02):
    m = mat(name, col, rough, trans=1, spec=.5); n = m.node_tree; b = n.nodes["Principled BSDF"]; b.inputs["IOR"].default_value = 1.45
    lp = n.nodes.new("ShaderNodeLightPath"); tp = n.nodes.new("ShaderNodeBsdfTransparent"); tp.inputs[0].default_value = [.92*c+.04 for c in hexc(col)[:3]]+[1]; mx = n.nodes.new("ShaderNodeMixShader")
    n.links.new(lp.outputs["Is Shadow Ray"], mx.inputs[0]); n.links.new(b.outputs[0], mx.inputs[1]); n.links.new(tp.outputs[0], mx.inputs[2]); n.links.new(mx.outputs[0], n.nodes["Material Output"].inputs[0]); return m

def gingham():
    from PIL import Image
    import numpy as np
    n = 16; g = np.zeros((n*64, n*64, 3)); c = np.array([196, 58, 48.]); w = np.array([246, 238, 222.])
    for i in range(n):
        for j in range(n): g[i*64:i*64+64, j*64:j*64+64] = w+(c-w)*((i % 2)+(j % 2))/2
    yy, xx = np.mgrid[0:n*64, 0:n*64]; g *= (1-.05*((xx//2+yy//2) % 2))[..., None]
    p = f"{TMP}/gingham.png"; Image.fromarray(g.clip(0, 255).astype("uint8")).save(p); return p

def butterfly(seed, cols):
    from PIL import Image, ImageDraw
    import numpy as np
    S = 512; im = Image.new("RGBA", (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); base, dark, dot = cols
    up = [(8, 250), (60, 130), (190, 40), (360, 14), (480, 40), (500, 100), (450, 190), (380, 250), (250, 285), (100, 280)]; lo = [(8, 262), (110, 275), (270, 295), (350, 340), (370, 410), (310, 480), (220, 496), (130, 440), (60, 350)]
    def sm(p):
        q = []
        for i in range(len(p)):
            a, b, c, e = (np.array(p[(i+k) % len(p)], float) for k in (-1, 0, 1, 2))
            for t in np.linspace(0, 1, 10, endpoint=False): q.append(tuple(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-e)*t*t+(3*b-a-3*c+e)*t**3)))
        return q
    for p in (sm(lo), sm(up)):
        d.polygon(p, fill=dark); cx, cy = np.mean(p, 0); d.polygon([(cx+(x-cx)*.80-10, cy+(y-cy)*.80) for x, y in p], fill=base)
        for k in range(5): a, b = p[int(len(p)*(.12+.15*k))]; d.line([(10, 256), (a, b)], fill=dark, width=6)
        for k in range(9): a, b = p[int(len(p)*(.25+.055*k))]; d.ellipse((cx+(a-cx)*.90-7, cy+(b-cy)*.90-7, cx+(a-cx)*.90+7, cy+(b-cy)*.90+7), fill=dot)
    p = f"{TMP}/bf{seed}.png"; im.save(p); m = imgmat(f"bf{seed}", p, .6, alpha=True); g = empty(); L = .034; W = []
    for s in (-1, 1):
        o = mesh("wing", [(0, -L, 0), (s*2*L, -L, 0), (s*2*L, L, 0), (0, L, 0)], [(0, 1, 2, 3)], m, uv=[(0, 0), (1, 0), (1, 1), (0, 1)]); o.parent = g; W.append(o)
    leafy(W, .4); bk = mat("bbody", "#17120e", .6)
    b = tube([(0, -.022, 0), (0, -.005, .001), (0, .012, .002), (0, .018, .002)], .0024, bk, g, radii=[.5, 1, 1.3, .8])
    for s in (-1, 1): tube([(0, .018, .003), (s*.006, .027, .008), (s*.011, .034, .010)], .00035, bk, g)
    g.scale = (.68,)*3
    return g, W

def build(shot, uidir):
    rnd = random.Random(11)
    # ---- meadow
    soil = D.materials.new("ground"); soil.use_nodes = True; n = soil.node_tree; b = n.nodes["Principled BSDF"]; tc = n.nodes.new("ShaderNodeTexCoord"); mp = n.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (.55,)*3
    im = n.nodes.new("ShaderNodeTexImage"); im.image = D.images.load(f"{AS}/tex/leafy_grass_diff.jpg"); n.links.new(tc.outputs["Object"], mp.inputs[0]); n.links.new(mp.outputs[0], im.inputs[0]); gm_ = n.nodes.new("ShaderNodeMix"); gm_.data_type = 'RGBA'; gm_.blend_type = 'MULTIPLY'; gm_.inputs[0].default_value = 1; gm_.inputs[7].default_value = (.42, .72, .22, 1); n.links.new(im.outputs[0], gm_.inputs[6]); n.links.new(gm_.outputs[2], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = .95
    lathe([(0, 0), (7.5, 0)], soil, (0, 1.5, 0))
    g1 = protos("grass_medium_01", ("large", "mid", "small"), tint=(.80, 1.55, .55)); g2 = protos("grass_medium_02", tint=(.80, 1.55, .55)); tall = protos("grass_medium_01", ("tall",), tint=(.80, 1.55, .55))
    blanket = lambda x, y: abs((x-.98)*math.cos(.3)+(y+.70)*math.sin(.3)) < .50 and abs(-(x-.98)*math.sin(.3)+(y+.70)*math.cos(.3)) < .50
    stool = lambda x, y: math.hypot(x-.02, y+.72) < .05
    R0 = 2.6 if shot == 1 else 7.5; cnt = 5200 if shot == 1 else 9500
    for i in range(cnt):
        if shot == 1: x, y = rnd.uniform(-2.3, 2.3), rnd.uniform(-1.5, 1.6)
        else:
            y = -1.9+rnd.random()**1.7*9.5; x = rnd.uniform(-1, 1)*(1.2+max(0, y+2.2)*.62)
        if blanket(x, y) or stool(x, y): continue
        under = abs(x) < .5 and abs(y) < .25; k = rnd.random(); far = 1+max(0, y-.5)*.16
        inst(rnd.choice(g1 if k < .72 else g2), x, y, rnd.uniform(.40, .72)*far*(.7 if under else 1)*(1 if k < .72 else .62), rnd)
    fl = {k: protos(k, t=.35) for k in ("dandelion_01", "flower_gazania", "flower_empodium", "celandine_01", "periwinkle_plant")}
    def clump(kind, cx, cy, r, c, s):
        for _ in range(c):
            a, q = rnd.uniform(0, 6.28), r*math.sqrt(rnd.random()); x, y = cx+math.cos(a)*q, cy+math.sin(a)*q
            if not blanket(x, y) and not (abs(x) < .6 and abs(y) < .36): inst(rnd.choice(fl[kind]), x, y, s*rnd.uniform(.8, 1.25), rnd, .02)
    for a in [("flower_gazania", -1.05, .62, .34, 16, 1.0), ("flower_empodium", -1.35, -.15, .34, 16, 1.05), ("dandelion_01", -.78, -.72, .36, 13, .95), ("flower_empodium", .55, .78, .36, 15, 1.0), ("flower_gazania", 1.28, .30, .34, 15, 1.05), ("dandelion_01", .15, .62, .3, 7, .9), ("periwinkle_plant", -1.6, .55, .3, 10, .8), ("periwinkle_plant", 1.55, .85, .3, 10, .8), ("flower_gazania", -.35, -1.05, .3, 8, .95), ("celandine_01", -.4, .8, .4, 9, .9)]: clump(*a)
    if shot > 1:
        for _ in range(150):
            y = 1+rnd.random()*5; inst(rnd.choice(fl[rnd.choice(["flower_gazania", "flower_empodium", "periwinkle_plant"])]), rnd.uniform(-1, 1)*(1.3+y*.6), y, rnd.uniform(1.2, 2.0), rnd, .05)
        for _ in range(160): y = .7+rnd.random()*5; inst(rnd.choice(tall), rnd.uniform(-1, 1)*(1.2+y*.6), y, rnd.uniform(1.3, 2.2), rnd)
    # ---- desk: weathered planks on a simple frame
    wd = wood("planks", "brown_planks_05", 1.9, R(90), (1.05, .92, .78), (.45, .8), 1.0, bump=.8); pw = mat("legw", "#6f563c", .75, bump=.5, bscale=60)
    for i in range(5): slab(1.16, .1236, .030, .004, wd, .003, (rnd.uniform(-.006, .006), (i-2)*.1256, T-.030))
    for y in (-.27, .27): slab(1.02, .03, .07, .003, pw, .002, (0, y, T-.10))
    for x in (-.50, .50):
        slab(.03, .52, .07, .003, pw, .002, (x, 0, T-.10))
        for y in (-.26, .26): slab(.055, .055, T-.03, .005, pw, .003, (x, y, 0))
    lap, sm = laptop((0, .02, T), f"{uidir}/sales_000.png")
    nd = sm.node_tree.nodes; next(x for x in nd if x.type == 'GAMMA').inputs[1].default_value = 1.5; nd["Principled BSDF"].inputs["Emission Strength"].default_value = 1.75
    # jar of cut flowers
    jx, jy = -.405, .115; gl = glass("jar", "#eef6f2"); wat = glass("water", "#dfeee4")
    lathe([(0, .001), (.036, .001), (.041, .006), (.041, .085), (.036, .098), (.036, .112), (.0385, .113), (.0385, .117), (.0345, .117), (.0335, .098), (.0385, .083), (.0385, .008), (0, .006)], gl, (jx, jy, T)); lathe([(0, .007), (.038, .009), (.038, .062), (0, .062)], wat, (jx, jy, T))
    for k, (kind, s, dx, dy) in enumerate([("periwinkle_plant", .62, .012, 0), ("periwinkle_plant", .55, -.014, .01), ("flower_empodium", .95, .01, .014), ("flower_empodium", .9, -.012, -.012), ("flower_gazania", .85, .014, -.012), ("flower_gazania", .9, -.004, .012), ("celandine_01", .6, 0, 0)]):
        d = fl[kind]; inst(d[-1] if kind == "flower_gazania" else d[k % 3], jx+dx, jy+dy, s, rnd, T+.035, .22)
    # lemonade with straw and a lemon wheel
    lx, ly = .40, .10; lem = mat("lemonade", "#ffcb4a", .15, coat=.3); ice = mat("ice", "#fbf3d6", .1, coat=.5); lathe([(0, .001), (.030, .001), (.036, .125), (.0345, .125), (.0285, .009), (0, .009)], gl, (lx, ly, T)); lathe([(0, .010), (.0283, .010), (.0335, .098), (0, .098)], lem, (lx, ly, T)); leafy([D.objects[-1]] if False else [o for o in D.objects if o.type == "MESH" and o.data.materials and o.data.materials[0] == lem], .6)
    for k in range(4): slab(.019, .019, .019, .004, ice, .003, (lx+.012*math.cos(k*1.7), ly+.012*math.sin(k*1.7), T+.078+.004*k), (k, k*.7, k*.4))
    tube([(lx-.012, ly-.01, T+.012), (lx+.03, ly+.022, T+.19)], .0032, mat("straw", "#c4453a", .5), smooth=False); tube([(lx+.03, ly+.022, T+.19), (lx+.055, ly+.036, T+.198)], .0032, mat("straw", "#c4453a"), smooth=False)
    w_ = empty((lx-.033, ly-.006, T+.122), (R(80), R(10), R(35))); lathe([(0, 0), (.021, 0), (.023, .0015), (.021, .003), (0, .003)], mat("peel", "#f0c22e", .5), parent=w_)
    for k in range(8):
        a = k*math.pi/4; mesh("seg", [(.0185*math.cos(a+u), .0185*math.sin(a+u), .0033) for u in (.06, .25, .4, .55, .72)]+[(.003*math.cos(a+.39), .003*math.sin(a+.39), .0033)], [(0, 1, 2, 3, 4, 5)], mat("pulp", "#fbe27a", .3)).parent = w_
    # headphones
    hp = empty((.37, -.135, T), (0, 0, R(28))); cr = mat("hpc", "#e7e0d3", .45); pad = mat("hpp", "#3a332c", .8); al = mat("alu")
    for s in (-1, 1):
        o = empty((s*.062, 0, .024), (R(90-90), R(s*9), 0), hp); slab(.066, .078, .022, .032, cr, .009, (0, 0, -.006), parent=o, n=12, seg=5); slab(.062, .074, .016, .030, pad, .0075, (0, 0, -.022), parent=o, n=12, seg=5); slab(.030, .036, .0015, .015, al, .0005, (0, 0, .016), parent=o, n=12)
    tube([(-.064, .036, .022), (-.072, .085, .02), (-.045, .128, .018), (0, .142, .018), (.045, .128, .018), (.072, .085, .02), (.064, .036, .022)], .0062, cr, hp, radii=[.7, .8, 1.3, 1.5, 1.3, .8, .7])
    # notebook, pencil, loose sheets
    nb = empty((-.345, -.145, T), (0, 0, R(14))); cv = mat("ncov", "#2f5a47", .6, bump=.4, bscale=300); slab(.15, .21, .003, .006, cv, .001, parent=nb); slab(.144, .204, .012, .003, mat("npg", "#efe8d6", .8), .001, (.002, 0, .003), parent=nb); slab(.15, .21, .003, .006, cv, .001, (0, 0, .015), parent=nb); panel(.07, .045, .002, mat("nlab", "#efe2c4", .8), (0, .045, .0182), parent=nb)
    pc = empty((-.33, -.175, T+.0225), (0, 0, R(52)), None); tube([(-.07, 0, 0), (.06, 0, 0)], .0036, mat("penc", "#e0a021", .4), pc, smooth=False); lathe([(.0036, 0), (.0009, .012), (0, .014)], mat("penw", "#d9b98a", .7), (.06, 0, 0), (0, R(90), 0), pc)
    sheets = []
    for i, (x, y, rz) in enumerate([(.03, -.222, 7), (.145, -.235, -9)]):
        sheets.append((sheet(.148, .105, paper_img(f"gp{i}", 1000, 710, (246, 241, 229), (120, 116, 106), 20+i, "Spring planting list" if i == 0 else "Delivery notes"), (x, y, T+.001+.002*i), (0, 0, R(rz)), curl=.004, seed=50+i), Vector((x, y, T+.001+.002*i)), R(rz), i))
    gltf("food_apple_01", (.205, .135, T), .78, .6); gltf("food_apple_01", (.265, .175, T), .72, 2.4)
    # ---- on the grass: blanket, basket, apples, watering can, stool
    gm = imgmat("ging", gingham(), .9); nn = 60; V = []; F = []; U = []
    for j in range(nn+1):
        for i in range(nn+1):
            x, y = (i/nn-.5)*.98, (j/nn-.5)*.98; V.append((x, y, .055+.022*noise.noise(Vector((x*4, y*4, 3)))+.012*noise.noise(Vector((x*11, y*11, 8))))); U.append((i/nn, j/nn))
    for j in range(nn):
        for i in range(nn): a = j*(nn+1)+i; F.append((a, a+1, a+nn+2, a+nn+1))
    place(mesh("blk", V, F, gm, True, U), (.98, -.70, 0), (0, 0, .3))
    gltf("wicker_basket_01", (1.02, -.62, .065), .95, R(25))
    for x, y, z, s, r in ((.95, -.60, .085, .8, 0), (1.03, -.57, .085, .8, 2), (1.10, -.60, .085, .78, 4), (1.00, -.68, .085, .8, 1), (1.08, -.67, .09, .8, 5), (.72, -.80, .062, .8, 3)): gltf("food_apple_01", (x, y, z), s, r)
    slab(.13, .19, .022, .004, mat("bk1", "#c98b3a", .6), .0015, (.90, -.98, .062), (R(2), 0, R(48)))
    gltf("watering_can_metal_01", (-1.02, -.28, .01), .9, R(-50))
    if shot == 1: gltf("folding_wooden_stool", (.02, -.74, 0), .95, R(4))
    # ---- light: real sky plus a warm low sun from behind the desk
    w = D.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True; n = w.node_tree; bg = n.nodes["Background"]; en = n.nodes.new("ShaderNodeTexEnvironment"); en.image = D.images.load(f"{AS}/hdri/meadow_2.hdr")
    tc = n.nodes.new("ShaderNodeTexCoord"); mp = n.nodes.new("ShaderNodeMapping"); mp.inputs["Rotation"].default_value = (0, 0, R(20)); n.links.new(tc.outputs["Generated"], mp.inputs[0]); n.links.new(mp.outputs[0], en.inputs[0])
    mx = n.nodes.new("ShaderNodeMix"); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.clamp_result = False; mx.inputs[7].default_value = (1.25, .95, .68, 1); n.links.new(en.outputs[0], mx.inputs[6]); n.links.new(mx.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = 1.0
    l = D.lights.new("sun", "SUN"); l.energy = 5.5; l.color = hexc("#ffcf94")[:3]; l.angle = R(1.6); o = link(D.objects.new("sun", l)); o.rotation_euler = SUN.to_track_quat('Z', 'Y').to_euler()
    a = area((.5, -2.6, 2.3), (0, 0, .8), 1.8, 22, "#ffe9cf"); a.visible_glossy = False
    # ---- things on the breeze
    pm = []
    for k, c in enumerate(("#f3b7c6", "#fbe9ea", "#f6cf6a")): m = mat(f"petal{k}", c, .6); pm.append(m)
    petals = []
    for i in range(46):
        V = []; s = rnd.uniform(.009, .016)
        for j in range(5):
            v = j/4; ww = s*.62*math.sin(math.pi*min(.97, v*.86+.10))
            for k in (-1, 0, 1): V.append((k*ww, (v-.5)*2*s, .35*s*(k*k)+.5*s*(v-.5)**2))
        o = mesh("petal", V, [(3*j+k, 3*j+k+1, 3*j+k+4, 3*j+k+3) for j in range(4) for k in (0, 1)], pm[i % 3], True); petals.append((o, [rnd.random() for _ in range(8)]))
    leafy([p[0] for p in petals], .5)
    flies = [(butterfly(0, ((240, 140, 34, 255), (34, 22, 16, 255), (252, 240, 220, 255))), 0), (butterfly(1, ((120, 170, 225, 255), (30, 40, 70, 255), (240, 246, 252, 255))), 1)]
    return {"screen": sm, "petals": petals, "sheets": sheets, "flies": flies}

def animate(ctx, shot, f):
    """Everything wind-driven, as a pure function of time. g = film frame."""
    g = f+{1: 0, 2: 42, 3: 114}[shot]; t = g/30
    for o, r in ctx["petals"]:
        u = (r[0]+t*(.16+.12*r[1])) % 1; x = -1.9+3.8*u; y = -.75+1.7*r[2]+.10*math.sin(t*1.7+r[3]*6); z = .74+.10+.62*r[4]+.05*math.sin(t*3+r[5]*6)-.14*(u-.5)
        if shot == 1: z = .25+1.0*r[4]
        elif shot == 3 and y < .5: y = .5+(y+.75)*1.1
        elif y < -.35: y += .5
        o.location = (x, y, z); o.rotation_euler = (r[5]*6+t*(4+5*r[6]), r[6]*6+t*3, r[7]*6+t*(2+4*r[3])); yield o
    for o, a, rz, i in ctx["sheets"]:
        s = (f-(14+13*i))/30 if shot == 2 else (0 if shot == 1 else 3); s = max(0, s)
        if s == 0: o.location = a; o.rotation_euler = (0, 0, rz)
        else:
            k = 1-math.exp(-s*3); o.location = a+Vector((.95*s*s+.35*s, -.05*s+.10*s*s, .42*k*s**.35*.8+.05*math.sin(s*7)*k)); o.rotation_euler = (R(-50)*k+.45*math.sin(s*6.2), R(38)*k*math.cos(s*4.4), rz-1.6*s)
        o.hide_render = shot == 3; yield o
    for (e, W), i in ctx["flies"]:
        if i == 0:  # flutters in and settles on the laptop's top corner in the last shot
            P = Vector((.128, .2045, .74+.0145+.2355)); s = (g-150)/30
            if s < 0: q = -s; e.location = P+Vector((.50*q+.06*math.sin(q*5), .06*q+.05*math.sin(q*3.3), .10*q+.05*math.sin(q*6.1)+.03*min(1, q*3))); flap = R(20)+R(58)*(.5+.5*math.sin(t*2*math.pi*6.2)); e.rotation_euler = (R(18), R(8)*math.sin(q*6), R(68)+.4*math.sin(q*3))
            else: k = math.exp(-s*3); e.location = P; flap = R(30)+R(34)*(.5+.5*math.sin(s*2*math.pi*(1.1+3*k))); e.rotation_euler = (R(16)*k, 0, R(40)+R(28)*k)
        else:
            e.location = Vector((-.85+.34*t, .32+.12*math.sin(t*1.4), 1.02+.07*math.sin(t*3.9)+.05*math.sin(t*7))); flap = R(15)+R(60)*(.5+.5*math.sin(t*2*math.pi*6.8+1)); e.rotation_euler = (R(12), 0, R(-80)+.4*math.sin(t*2.3))
        for s_, o in zip((-1, 1), W): o.rotation_euler = (0, -s_*flap, 0); yield o
        yield e
