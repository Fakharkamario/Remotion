"""LAUNCH STUDIO - SHOWREEL 2026 intro. Blender 5 / Cycles, everything procedural.
python scene.py <cache> <outdir> <start> <end> [--step n] [--scale pct] [--spp n]"""
import bpy, sys, os, math, argparse, numpy as np
from mathutils import Vector, Quaternion, Euler, Matrix
from scipy.interpolate import CubicSpline
from assets import HULL
ap = argparse.ArgumentParser(); ap.add_argument('cache'); ap.add_argument('out'); ap.add_argument('start', type=int); ap.add_argument('end', type=int)
ap.add_argument('--step', type=int, default=1); ap.add_argument('--scale', type=int, default=100); ap.add_argument('--spp', type=int, default=48)
ap.add_argument('--thr', type=float, default=.04); ap.add_argument('--db', type=int, default=2); ap.add_argument('--frames'); A = ap.parse_args()
HERE = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.edit.keyframe_new_interpolation_type = 'LINEAR'
SC = bpy.context.scene; SC.render.fps = 30
SHOTS = {'AB': (0, 101), 'C': (102, 131), 'D': (132, 299)}
def shot_of(f): return next(k for k, (a, b) in SHOTS.items() if a <= f <= b)
SHOT = shot_of(A.start); F0, F1 = SHOTS[SHOT]; FR = range(F0-1, F1+2)

# ---------------------------------------------------------------- maths
def cl(x, a=0., b=1.): return max(a, min(b, x))
def ss(a, b, x): t = cl((x-a)/(b-a)); return t*t*(3-2*t)
def sss(a, b, x): t = cl((x-a)/(b-a)); return t**3*(t*(6*t-15)+10)
def mix(a, b, t): return a+(b-a)*t
def spring(t, w=.42, k=.16): return 0. if t <= 0 else 1-math.exp(-k*t)*math.cos(w*t)
def hit(t, k=.18, w=.9): return 0. if t < 0 else math.exp(-k*t)*math.sin(w*t+.6)
def R(*d): return Euler([math.radians(v) for v in d])

# ---------------------------------------------------------------- materials
def lin(h): c = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]; return tuple(((v+.055)/1.055)**2.4 if v > .04 else v/12.92 for v in c)+(1,)
def mat(name, col, rough=.3, metal=0., coat=0., em=0., **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = lin(col); p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal
    p.inputs['Coat Weight'].default_value = coat; p.inputs['Coat Roughness'].default_value = .03
    if em: p.inputs['Emission Color'].default_value = lin(col); p.inputs['Emission Strength'].default_value = em
    for k, v in kw.items(): p.inputs[k.replace('_', ' ')].default_value = v
    return m
BLACK = mat('black', '#0b0b0d', .16, coat=1); WHITE = mat('white', '#f4f4f6', .28, coat=.6); CHROME = mat('chrome', '#f2f3f8', .07, metal=1)
SATIN = mat('satin', '#17171a', .38); GREY = mat('grey', '#9a9ca6', .3, metal=.6); GLOW = mat('glow', '#ffffff', em=2.2); INK = mat('ink', '#ffffff', .5, em=.35)
GLASS = mat('glass', '#050507', .03, coat=1); PUFF = mat('puff', '#ffffff', .9)
CLOUD = mat('cloud', '#fbfaff', 1.); 
for m in (CLOUD, PUFF):
    p = m.node_tree.nodes['Principled BSDF']; p.inputs['Specular IOR Level'].default_value = 0; p.inputs['Emission Color'].default_value = lin('#dcd9f2'); p.inputs['Emission Strength'].default_value = .10
def flame_mat(name, stops, strength, base=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; n.clear()
    o = n.new('ShaderNodeOutputMaterial'); e = n.new('ShaderNodeEmission'); t = n.new('ShaderNodeBsdfTransparent'); x = n.new('ShaderNodeMixShader')
    g = n.new('ShaderNodeTexCoord'); s = n.new('ShaderNodeSeparateXYZ'); r = n.new('ShaderNodeValToRGB'); w = n.new('ShaderNodeLayerWeight'); w.inputs[0].default_value = .35
    l.new(g.outputs['Generated'], s.inputs[0]); l.new(s.outputs[2], r.inputs[0]); l.new(r.outputs[0], e.inputs[0]); e.inputs[1].default_value = strength
    r.color_ramp.elements[0].position = 0; r.color_ramp.elements[0].color = lin(stops[0]); r.color_ramp.elements[1].color = lin(stops[-1])
    k = r.color_ramp.elements.new(.55); k.color = lin(stops[1])
    k2 = n.new('ShaderNodeMapRange'); k2.inputs[3].default_value = base; l.new(w.outputs['Facing'], k2.inputs[0]); l.new(k2.outputs[0], x.inputs[0]); l.new(e.outputs[0], x.inputs[1]); l.new(t.outputs[0], x.inputs[2]); l.new(x.outputs[0], o.inputs[0]); return m
FL1 = flame_mat('fl1', ['#ff5a1f', '#ff8a2b', '#ffd08a'], 2.6, .45); FL2 = flame_mat('fl2', ['#ffc36b', '#fff0cf', '#ffffff'], 4.5)

# ---------------------------------------------------------------- mesh helpers
def link(ob, parent=None, m=None):
    bpy.context.collection.objects.link(ob)
    if parent: ob.parent = parent
    if m: ob.data.materials.clear(); ob.data.materials.append(m)
    return ob
def empty(name, parent=None): return link(bpy.data.objects.new(name, None), parent)
_M = {}
def load(name):
    if name not in _M:
        z = np.load(f'{A.cache}/{name}.npz'); v, f = z['v'], z['f']; me = bpy.data.meshes.new(name)
        me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel())
        me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, 3)); me.polygons.foreach_set('use_smooth', np.ones(len(f), bool)); me.update(calc_edges=True); _M[name] = me
    return _M[name]
def inst(mesh, m, parent=None, **t):
    me = load(mesh)
    if not me.materials: me.materials.append(m)
    ob = link(bpy.data.objects.new(mesh, me), parent); return place(ob, **t)
def place(ob, loc=(0,0,0), rot=(0,0,0), scale=1):
    ob.location = loc; ob.rotation_euler = R(*rot); ob.scale = (scale,)*3 if np.isscalar(scale) else scale; return ob
def pyd(name, v, f, m, parent=None, smooth=True, **t):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.polygons.foreach_set('use_smooth', [smooth]*len(f)); return place(link(bpy.data.objects.new(name, me), parent, m), **t)
def lathe(prof, m, parent=None, seg=64, **t):
    v=[]; f=[]; n=len(prof)
    for i in range(seg):
        a=2*math.pi*i/seg; v += [(r*math.cos(a), r*math.sin(a), z) for r, z in prof]
    for i in range(seg):
        j=(i+1)%seg; f += [(i*n+k, j*n+k, j*n+k+1, i*n+k+1) for k in range(n-1)]
    ob = pyd('lathe', v, f, m, parent, **t)
    e = ob.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = math.radians(50); return ob
def rprof(r, h, b, n=6):
    """rounded cylinder profile, z centred"""
    p=[(0,-h/2)]+[(r-b+b*math.sin(a), -h/2+b-b*math.cos(a)) for a in np.linspace(0, math.pi/2, n)]
    return p+[(x, -z) for x, z in reversed(p)]
def cyl(r, h, b, m, parent=None, **t): return lathe(rprof(r, h, b), m, parent, **t)
def box(x, y, z, b, m, parent=None, **t):
    v=[(sx*x/2, sy*y/2, sz*z/2) for sx in(-1,1) for sy in(-1,1) for sz in(-1,1)]; f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    ob = pyd('box', v, f, m, parent, **t); md = ob.modifiers.new('b','BEVEL'); md.width=b; md.segments=6; md.limit_method='NONE'; md.harden_normals=True; return ob
def torus(R0, r, m, parent=None, arc=2*math.pi, **t):
    v=[]; f=[]; N=72; K=20; full = arc > 6.2
    for i in range(N if full else N+1):
        a = arc*i/N
        for k in range(K): b=2*math.pi*k/K; v.append(((R0+r*math.cos(b))*math.cos(a), r*math.sin(b), (R0+r*math.cos(b))*math.sin(a)))
    for i in range(N):
        j=(i+1)%N if full else i+1
        f += [(i*K+k, i*K+(k+1)%K, j*K+(k+1)%K, j*K+k) for k in range(K)]
    return pyd('torus', v, f, m, parent, **t)
_F = {}
def text(s, size, m, parent=None, font='Geist-Bold', align='CENTER', ext=.004, **t):
    if font not in _F: _F[font] = bpy.data.fonts.load(f'{HERE}/fonts/{font}.ttf')
    c = bpy.data.curves.new('txt', 'FONT'); c.body = s; c.font = _F[font]; c.size = size; c.align_x = align; c.align_y = 'CENTER'; c.extrude = ext
    t.setdefault('rot', (90,0,0)); return place(link(bpy.data.objects.new('txt', c), parent, m), **t)
def shape(pts, ext, bev, m, parent=None, **t):
    """filled bevelled outline in local XY, extruded along Z"""
    c = bpy.data.curves.new('sh', 'CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=ext; c.bevel_depth=bev; c.bevel_resolution=4
    s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1); s.use_cyclic_u=True; s.use_smooth=False; s.resolution_u=10
    for b, q in zip(s.bezier_points, pts):
        b.co=(q[0],q[1],0); b.handle_left_type=b.handle_right_type = 'VECTOR' if len(q) > 2 else 'AUTO'
    return place(link(bpy.data.objects.new('sh', c), parent, m), **t)

# ---------------------------------------------------------------- animation helper
def key(ob, f, loc=None, rot=None, q=None, scale=None):
    if loc is not None: ob.location = loc; ob.keyframe_insert('location', frame=f)
    if rot is not None: ob.rotation_euler = rot if isinstance(rot, Euler) else R(*rot); ob.keyframe_insert('rotation_euler', frame=f)
    if q is not None:
        ob.rotation_mode='QUATERNION'
        if ob.rotation_quaternion.dot(q) < 0: q = -q
        ob.rotation_quaternion = q; ob.keyframe_insert('rotation_quaternion', frame=f)
    if scale is not None: ob.scale = (max(scale, 1e-4),)*3 if np.isscalar(scale) else [max(v, 1e-4) for v in scale]; ob.keyframe_insert('scale', frame=f)

# ---------------------------------------------------------------- objects
def rocket():
    root = empty('rocket'); C0 = 79; P = CubicSpline(HULL[1:,0], HULL[1:,1])
    z = lambda s: (C0-s)/100
    nose = [(0, z(0))]+[(float(P(s))/100 if s >= 3 else .032*math.sqrt(s/3), z(s)) for s in list(np.linspace(.2, 3, 6))+list(np.linspace(4, 57, 26))]
    lathe(nose, BLACK, root)
    lathe([(float(P(s))/100, z(s)) for s in np.linspace(57, 150, 40)]+[(.13, z(151.5)), (0, z(151.5))], WHITE, root)
    lathe([(float(P(s))/100+.012*math.sin(math.pi*(s-54)/6), z(s)) for s in np.linspace(54, 60, 9)], CHROME, root)
    lathe([(.10, z(150)), (.115, z(152)), (.15, z(163)), (.142, z(163)), (.10, z(153)), (0, z(152))], SATIN, root)
    for a in (0, 180):   # portholes front and back
        ph = empty('ph', root); ph.rotation_euler = R(0, 0, a)
        torus(.128, .026, CHROME, ph, loc=(0, -.325, 0)); lathe([(.128*math.cos(b), .05*math.sin(b)) for b in np.linspace(0, math.pi/2, 10)], GLASS, ph, loc=(0, -.32, 0), rot=(90, 0, 0))
    fin = [(107,24),(122,38),(138,46),(157,49),(175,47),(163,36),(152,26),(143,14)]
    for a in (0, 180, 90):
        h = empty('fin', root); h.rotation_euler = R(0, 0, a)
        shape([(r/100, z(s))+((1,) if s == 175 else ()) for s, r in fin], .012, .022, WHITE if a in (0, 180) else BLACK, h, rot=(90, 0, 0))
    fl = empty('flame', root); fl.location = (0, 0, z(160))
    tear = lambda r, L: [(r*(math.sin(math.pi*min(1, t**.62)))**.8 if 0 < t < 1 else (0 if t else .6*r), -L*t) for t in np.linspace(0, 1, 28)]
    lathe(tear(.17, 1.05), FL1, fl); lathe(tear(.115, .7), FL2, fl)
    L = bpy.data.lights.new('fl', 'POINT'); L.color=(1,.55,.25); L.energy=18; L.shadow_soft_size=.15; o=link(bpy.data.objects.new('fl', L), fl); o.location=(0,0,-.35)
    return root, fl
AXV = Vector((.695, 0, .719)); Q_LOGO = Vector((0,0,1)).rotation_difference(AXV)
def heading(d, roll=0): return Vector((0,0,1)).rotation_difference(Vector(d).normalized()) @ Quaternion((0,0,1), roll)
def flame_key(fl, f, amt):
    j = .16*math.sin(f*2.9)+.1*math.sin(f*5.3+1); w = .93+.07*math.sin(f*4.1)
    key(fl, f, scale=(amt*w, amt*w, amt*(1+j)))
def puff_mesh():
    z = np.load(f'{A.cache}/c3.npz'); v = z['v'].copy(); v -= (v.max(0)+v.min(0))/2; v /= np.abs(v).max(0); v *= .5
    np.savez(f'{A.cache}/puff.npz', v=v, f=z['f'])
def trail(pos, frames, life=26, size=.24, spread=.05, seed=1, drift=(0,0,0), rate=1.):
    rng = np.random.default_rng(seed)
    for te in np.arange(frames[0], frames[1], 1/rate):
        o = inst('puff', PUFF); p = Vector(pos(te))+Vector(rng.normal(size=3)*spread); s = size*rng.uniform(.75, 1.3); L = life*rng.uniform(.8, 1.2)
        ax = Euler(rng.uniform(0, 6.28, 3)); o.rotation_euler = ax
        for f in FR:
            t = f-te
            if t < -1.5: continue
            u = t/L; k = 0 if t < 0 else (1-math.exp(-t*.35))*(1+.5*u)*(1-ss(.35, 1, u))
            key(o, f, loc=p+Vector(drift)*max(t, 0), scale=s*k)
            if u > 1.05: break
def clock():
    root = empty('clock'); box(3.5, 1.05, 1.5, .24, BLACK, root); box(3.02, .06, 1.04, .03, GLASS, root, loc=(0, -.515, 0)); 
    box(.5,.35,.12,.05, WHITE, root, loc=(-.75,.05,.78)); box(.3,.35,.12,.05, GREY, root, loc=(-.2,.05,.78))
    dg = {k: text('T-'+k, .98, GLOW, root, 'GeistMono-Bold', loc=(0, -.555, 0)) for k in ('03','02','01','00','26')}
    for o in dg.values(): o.scale = (0,0,0)
    return root, dg
def coin():
    r = empty('coin'); cyl(1, .24, .09, BLACK, r, rot=(90,0,0)); torus(.93, .035, CHROME, r, loc=(0,-.115,0)); inst('mark', WHITE, r, loc=(0,-.12,0), scale=.36); return r
def playkey():
    r = empty('key'); box(1.9, .5, 1.9, .24, GREY, r, loc=(0,.32,0)); box(1.75, .6, 1.75, .28, WHITE, r)
    shape([(-.3,.42,1),(.46,0,1),(-.3,-.42,1)], .04, .07, BLACK, r, loc=(.02,-.31,0), rot=(90,0,0)); return r
def clapper():
    r = empty('clap'); box(2.7, .2, 1.75, .07, SATIN, r, loc=(0,0,-.55)); 
    for z in (-.38, -.85): box(2.4, .012, .02, .003, INK, r, loc=(0,-.104,z))
    box(.02,.012,.45,.003, INK, r, loc=(.05,-.104,-.62))
    T = lambda s, z, sz, x: text(s, sz, INK, r, align='LEFT', loc=(x,-.106,z))
    T('LAUNCH STUDIO', -.17, .29, -1.18); T('SCENE', -.48, .1, -1.18); T('20', -.68, .25, -1.18); T('TAKE', -.48, .1, .16); T('26', -.68, .25, .16); T('ROLL', -.95, .1, -1.18); T('SHOWREEL', -1.17, .25, -1.18)
    def stick(par, sgn):
        box(2.7, .22, .34, .04, SATIN, par, loc=(1.35,0,0))
        for i in range(6):
            x=.2+i*.44; d=.13*sgn; h=.165
            v=[(x-d,-.114,-h),(x+.21-d,-.114,-h),(x+.21+d,-.114,h),(x+d,-.114,h)]; pyd('st', v, [(0,1,2,3)], WHITE, par, smooth=False)
    a=empty('low', r); a.location=(-1.35,0,.42); stick(a, 1); b=empty('arm', r); b.location=(-1.35,0,.62); 
    c=empty('armi', b); c.location=(0,0,.14); stick(c, -1); cyl(.09,.27,.02,CHROME,b,rot=(90,0,0),loc=(.09,0,0)); return r, b
def cine():
    r = empty('cine'); box(1.9,.85,1.1,.18,BLACK,r); 
    for x, s, k in ((-.48,.52,1),(.5,.42,1)):
        cyl(s,.36,.08,WHITE,r,loc=(x,.0,.5+s*.95),rot=(90,0,0))
        cyl(s*.2,.40,.03,BLACK,r,loc=(x,0,.5+s*.95),rot=(90,0,0))
        for a in range(5): b=a*2*math.pi/5+.3; cyl(s*.17,.37,.02,SATIN,r,loc=(x+s*.58*math.cos(b),-.008,.5+s*.95+s*.58*math.sin(b)),rot=(90,0,0))
    cyl(.4,.35,.06,GREY,r,loc=(1.05,0,-.02),rot=(0,90,0)); lathe([(.3,0),(.34,.05),(.5,.42),(.46,.42),(.3,.1),(0,.1)],BLACK,r,loc=(1.2,0,-.02),rot=(0,90,0)); lathe([(.36*math.cos(b),.12*math.sin(b)) for b in np.linspace(0,math.pi/2,10)],GLASS,r,loc=(1.42,0,-.02),rot=(0,90,0))
    cyl(.09,.04,.01,CHROME,r,loc=(-.6,-.43,-.2),rot=(90,0,0)); box(.7,.02,.09,.008,WHITE,r,loc=(.15,-.43,-.3)); return r
def phones():
    r = empty('phones'); torus(.95,.1,BLACK,r,arc=math.pi); torus(.95,.13,WHITE,r,arc=math.pi*.5,rot=(0,-45,0))
    for x in (-1,1):
        cyl(.42,.24,.1,BLACK,r,loc=(x*.98,0,-.15),rot=(0,90,0)); cyl(.4,.24,.11,SATIN,r,loc=(x*.8,0,-.15),rot=(0,90,0)); cyl(.26,.06,.02,CHROME,r,loc=(x*1.11,0,-.15),rot=(0,90,0))
    return r
def mega():
    r = empty('mega'); lathe([(0,-1),(.2,-1),(.26,-.95),(.27,-.55),(.25,-.5)],BLACK,r); lathe([(.25,-.5),(.33,-.1),(.5,.4),(.82,.85),(.9,.93),(.88,.98),(.8,.93),(.45,.4),(.2,0),(0,0)],WHITE,r)
    torus(.875,.055,BLACK,r,loc=(0,0,.93),rot=(90,0,0)); box(.17,.17,.62,.07,BLACK,r,loc=(0,.42,-.45),rot=(75,0,0)); return r
def curs(): r=empty('curs'); inst('cursor',BLACK,r); inst('cursor_rim',WHITE,r,scale=(1.0,1.25,1.0)); return r
def diamond(s=.2):
    r=empty('dia'); box(s,s*.6,s,s*.12,CHROME,r,rot=(0,45,0)); return r
def clouds(spec):
    return [inst(n, CLOUD, None, loc=loc, rot=(0,0,rz), scale=s) for n, loc, s, rz in spec]

# ---------------------------------------------------------------- camera, sky, light
cam = bpy.data.cameras.new('cam'); CAM = link(bpy.data.objects.new('cam', cam)); SC.camera = CAM; CAM.rotation_mode='QUATERNION'
def look(f, pos, tgt, roll=0, lens=None, focus=None):
    d = Vector(tgt)-Vector(pos); q = d.to_track_quat('-Z', 'Y') @ Quaternion((0,0,1), math.radians(roll)); key(CAM, f, loc=pos, q=q)
    if lens: cam.lens = lens; cam.keyframe_insert('lens', frame=f)
    cam.dof.focus_distance = focus or d.length; cam.dof.keyframe_insert('focus_distance', frame=f)
def world(sun=(48, 0, -38)):
    w = bpy.data.worlds.new('w'); SC.world = w; w.use_nodes = True; n = w.node_tree.nodes; l = w.node_tree.links; n.clear()
    out = n.new('ShaderNodeOutputWorld')
    def ramp(st):
        r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[0].color = st[0][0], lin(st[0][1]); e[1].position, e[1].color = st[-1][0], lin(st[-1][1])
        for p, c in st[1:-1]: k = e.new(p); k.color = lin(c)
        r.color_ramp.interpolation='EASE'; return r
    tc = n.new('ShaderNodeTexCoord'); s1 = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Window'], s1.inputs[0])
    # painted backdrop: silver-periwinkle down to a warm pearl horizon, with thin streaks
    nz = n.new('ShaderNodeTexNoise'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.1, 7, 1); mp.inputs['Rotation'].default_value=(0,0,.10); l.new(tc.outputs['Window'], mp.inputs[0]); l.new(mp.outputs[0], nz.inputs[0]); nz.inputs['Scale'].default_value=1.6; nz.inputs['Detail'].default_value=3
    ma = n.new('ShaderNodeMath'); ma.operation='MULTIPLY_ADD'; l.new(nz.outputs[0], ma.inputs[0]); ma.inputs[1].default_value=.22; ma.inputs[2].default_value=-.11
    ad = n.new('ShaderNodeMath'); l.new(ma.outputs[0], ad.inputs[0]); l.new(s1.outputs[1], ad.inputs[1])
    r1 = ramp(SKY); l.new(ad.outputs[0], r1.inputs[0]); b1 = n.new('ShaderNodeBackground'); l.new(r1.outputs[0], b1.inputs[0])
    s2 = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Generated'], s2.inputs[0]); mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value=-1; l.new(s2.outputs[2], mr.inputs[0])
    r2 = ramp([(0,'#8f8ba6'),(.42,'#c9c5d6'),(.5,'#f4eef0'),(.58,'#c3c6e2'),(.8,'#8d95bd'),(1,'#b9bfe0')]); l.new(mr.outputs[0], r2.inputs[0]); b2 = n.new('ShaderNodeBackground'); l.new(r2.outputs[0], b2.inputs[0]); b2.inputs[1].default_value=.95
    lp = n.new('ShaderNodeLightPath'); 
    # glossy rays see a high-contrast studio (dark floor, hard horizon) so black vinyl and chrome get shape
    r3 = ramp([(0,'#20222e'),(.40,'#4a4e66'),(.485,'#8b90ac'),(.505,'#ffffff'),(.57,'#e6e9fa'),(.74,'#7680b4'),(.9,'#aab2dc'),(1,'#ffffff')]); l.new(mr.outputs[0], r3.inputs[0]); b3 = n.new('ShaderNodeBackground'); l.new(r3.outputs[0], b3.inputs[0]); b3.inputs[1].default_value=1.15
    mg = n.new('ShaderNodeMixShader'); l.new(lp.outputs['Is Glossy Ray'], mg.inputs[0]); l.new(b2.outputs[0], mg.inputs[1]); l.new(b3.outputs[0], mg.inputs[2]); b2 = mg
    mx = n.new('ShaderNodeMixShader'); l.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); l.new(b2.outputs[0], mx.inputs[1]); l.new(b1.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0])
    L = bpy.data.lights.new('sun','SUN'); L.energy=2.5; L.angle=math.radians(9); L.color=(1,.94,.88); o=link(bpy.data.objects.new('sun',L)); o.rotation_euler=R(*sun)
SKY = [(0,'#ffe9e4'),(.16,'#f8e2ea'),(.36,'#d3d2ea'),(.62,'#aab2e2'),(1,'#858fcb')]
def softbox(c, size, loc, energy, tgt=(0,0,0)):
    L = bpy.data.lights.new('sb','AREA'); L.shape='RECTANGLE'; L.size, L.size_y = size; L.energy=energy; o=link(bpy.data.objects.new('sb',L)); o.location=Vector(c)+Vector(loc); o.rotation_euler=(Vector(c)+Vector(tgt)-o.location).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o

puff_mesh(); world()
exec(open(f'{HERE}/shots.py').read()); {'AB': shot_ab, 'C': shot_c, 'D': shot_d}[SHOT]()

# ---------------------------------------------------------------- render
SC.render.engine='CYCLES'; c=SC.cycles; c.device='CPU'; c.samples=A.spp; c.use_adaptive_sampling=True; c.adaptive_threshold=A.thr; c.adaptive_min_samples=16
c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_input_passes='RGB_ALBEDO_NORMAL'; c.max_bounces=5; c.diffuse_bounces=A.db; c.glossy_bounces=4; c.transparent_max_bounces=12; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=6
c.use_light_tree=False; SC.world.cycles.sampling_method='NONE'; c.denoising_prefilter='ACCURATE'; c.denoising_quality='BALANCED'; c.tile_size=4096
SC.render.use_motion_blur=True; SC.render.motion_blur_shutter=.55; SC.render.motion_blur_position='CENTER'
SC.render.resolution_x=1920; SC.render.resolution_y=1080; SC.render.resolution_percentage=A.scale; SC.render.use_persistent_data=True
SC.view_settings.view_transform='Khronos PBR Neutral'; SC.view_settings.look='None'; SC.render.image_settings.file_format='PNG'
os.makedirs(A.out, exist_ok=True); import time
for f in ([int(x) for x in A.frames.split(',')] if A.frames else range(A.start, A.end+1, A.step)):
    p=f'{A.out}/{f:04d}.png'
    if os.path.exists(p) and not A.frames: continue
    t=time.time(); SC.frame_set(f); SC.render.filepath=p; bpy.ops.render.render(write_still=True); print('FRAME', f, round(time.time()-t, 1), flush=True)
