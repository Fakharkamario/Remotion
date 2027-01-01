import bpy, bmesh, math, random, os
from mathutils import Vector, Matrix, Euler, noise
AS = os.environ["DESK_ASSETS"]; TMP = os.environ["DESK_TMP"]
D = bpy.data
R = math.radians

def hexc(h, a=1):
    c = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]
    return tuple((x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4) for x in c)+(a,)

def link(o):
    bpy.context.scene.collection.objects.link(o); return o

def mat(name, col="#cccccc", rough=.5, metal=0, coat=0, emit=0, trans=0, bump=0, bscale=200, sub=0, spec=.5):
    if name in D.materials: return D.materials[name]
    m = D.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    c = hexc(col) if isinstance(col, str) else col
    b.inputs["Base Color"].default_value = c
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Specular IOR Level"].default_value = spec
    b.inputs["Transmission Weight"].default_value = trans
    b.inputs["Subsurface Weight"].default_value = sub
    b.inputs["Subsurface Scale"].default_value = .01
    if emit:
        b.inputs["Emission Color"].default_value = c; b.inputs["Emission Strength"].default_value = emit
    if bump:
        t = m.node_tree; n = t.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = bscale
        tc = t.nodes.new("ShaderNodeTexCoord"); t.links.new(tc.outputs["Object"], n.inputs["Vector"])
        bp = t.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = .002
        t.links.new(n.outputs["Fac"], bp.inputs["Height"]); t.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m

def wood(name, tex, scale, rot=0, tint=(1, 1, 1), rough=None, gamma=1, coat=0, bump=.5):
    """Top-projected wood from object/world XY (walls of boxes stretch, which is fine at this scale)."""
    m = D.materials.new(name); m.use_nodes = True; t = m.node_tree; b = t.nodes["Principled BSDF"]
    tc = t.nodes.new("ShaderNodeTexCoord"); mp = t.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (1/scale,)*3; mp.inputs["Rotation"].default_value = (0, 0, rot)
    t.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    def im(kind, cs):
        n = t.nodes.new("ShaderNodeTexImage"); n.image = D.images.load(f"{AS}/tex/{tex}_{kind}.jpg", check_existing=True)
        n.image.colorspace_settings.name = cs; n.projection = 'BOX'; n.projection_blend = .1
        t.links.new(mp.outputs["Vector"], n.inputs["Vector"]); return n
    d = im("diff", "sRGB"); g = t.nodes.new("ShaderNodeGamma"); g.inputs[1].default_value = gamma
    x = t.nodes.new("ShaderNodeMix"); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1
    x.inputs[7].default_value = (*tint, 1); x.clamp_result = False
    t.links.new(d.outputs[0], g.inputs[0]); t.links.new(g.outputs[0], x.inputs[6]); t.links.new(x.outputs[2], b.inputs["Base Color"])
    r = im("rough", "Non-Color")
    if rough is None: t.links.new(r.outputs[0], b.inputs["Roughness"])
    else:
        mr = t.nodes.new("ShaderNodeMapRange"); mr.inputs[3].default_value = rough[0]; mr.inputs[4].default_value = rough[1]
        t.links.new(r.outputs[0], mr.inputs[0]); t.links.new(mr.outputs[0], b.inputs["Roughness"])
    bp = t.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = .001
    t.links.new(r.outputs[0], bp.inputs["Height"]); t.links.new(bp.outputs[0], b.inputs["Normal"])
    b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = .2
    return m

def imgmat(name, path, rough=.6, emit=0, alpha=False, coat=0, base=True, gamma=1):
    m = D.materials.new(name); m.use_nodes = True; t = m.node_tree; b = t.nodes["Principled BSDF"]
    n = t.nodes.new("ShaderNodeTexImage"); n.image = D.images.load(path); n.extension = 'EXTEND'; n.name = "IMG"; n.interpolation = 'Cubic'
    b.inputs["Roughness"].default_value = rough; b.inputs["Coat Weight"].default_value = coat
    if base: t.links.new(n.outputs[0], b.inputs["Base Color"])
    else: b.inputs["Base Color"].default_value = (.004, .004, .005, 1)
    if emit:
        g = t.nodes.new("ShaderNodeGamma"); g.inputs[1].default_value = gamma; t.links.new(n.outputs[0], g.inputs[0])
        t.links.new(g.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = emit
    if alpha: t.links.new(n.outputs[1], b.inputs["Alpha"])
    return m

def mesh(name, v, f, m=None, smooth=False, uv=None):
    me = D.meshes.new(name); me.from_pydata([tuple(p) for p in v], [], f)
    if uv:
        l = me.uv_layers.new()
        for lp in me.loops: l.data[lp.index].uv = uv[lp.vertex_index]
    if smooth:
        for p in me.polygons: p.use_smooth = True
    me.update(); o = D.objects.new(name, me)
    if m: me.materials.append(m)
    return link(o)

def place(o, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    o.location = loc; o.rotation_euler = rot
    if parent: o.parent = parent
    return o

def empty(loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    return place(link(D.objects.new("e", None)), loc, rot, parent)

def outline(w, d, r, n=8):
    r = min(r, w/2-1e-5, d/2-1e-5); p = []
    for cx, cy, a0 in ((w/2-r, d/2-r, 0), (-w/2+r, d/2-r, 90), (-w/2+r, -d/2+r, 180), (w/2-r, -d/2+r, 270)):
        for i in range(n+1):
            a = R(a0+90*i/n); p.append((cx+r*math.cos(a), cy+r*math.sin(a)))
    return p

def slab(w, d, h, r, m, bev=.001, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, n=8, seg=3, top=None):
    """Rounded slab, base at z=0. top scales the upper outline (taper)."""
    p = outline(w, d, r, n); k = len(p); s = top or 1
    v = [(x, y, 0) for x, y in p]+[(x*s, y*s, h) for x, y in p]
    f = [tuple(range(k-1, -1, -1)), tuple(range(k, 2*k))]+[(i, (i+1) % k, (i+1) % k+k, i+k) for i in range(k)]
    o = mesh("slab", v, f, m, True)
    if bev:
        b = o.modifiers.new("b", "BEVEL"); b.width = bev; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = R(50); b.harden_normals = False
    w_ = o.modifiers.new("w", "WEIGHTED_NORMAL"); w_.keep_sharp = False
    return place(o, loc, rot, parent)

def panel(w, h, r, m, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, n=10):
    """Flat rounded rect in XY with 0..1 UV."""
    p = outline(w, h, r, n) if r else [(w/2, h/2), (-w/2, h/2), (-w/2, -h/2), (w/2, -h/2)]
    return place(mesh("panel", [(x, y, 0) for x, y in p], [tuple(range(len(p)))], m, uv=[(x/w+.5, y/h+.5) for x, y in p]), loc, rot, parent)

def lathe(prof, m, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, n=64, sub=0):
    v = [(r*math.cos(2*math.pi*i/n), r*math.sin(2*math.pi*i/n), z) for r, z in prof for i in range(n)]
    f = [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(len(prof)-1) for i in range(n)]
    o = mesh("lathe", v, f, m, True)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for e in bm.edges:
        if len(e.link_faces) == 2 and e.calc_face_angle(0) > R(35): e.smooth = False
    bm.to_mesh(o.data); bm.free()
    return place(o, loc, rot, parent)

def tube(pts, r, m, parent=None, cyclic=False, smooth=True, radii=None):
    c = D.curves.new("t", "CURVE"); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 4; c.resolution_u = 10; c.use_fill_caps = True
    if smooth:
        s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
        for i, (b, p) in enumerate(zip(s.bezier_points, pts)):
            b.co = p; b.handle_left_type = b.handle_right_type = 'AUTO'; b.radius = radii[i] if radii else 1
    else:
        s = c.splines.new('POLY'); s.points.add(len(pts)-1)
        for b, p in zip(s.points, pts): b.co = (*p, 1)
    s.use_cyclic_u = cyclic; c.materials.append(m); o = link(D.objects.new("tube", c))
    if parent: o.parent = parent
    return o

def area(loc, target, size, power, col, sy=None, spread=180):
    l = D.lights.new("a", "AREA"); l.energy = power; l.color = hexc(col)[:3]; l.size = size; l.spread = R(spread)
    if sy: l.shape = 'RECTANGLE'; l.size_y = sy
    o = link(D.objects.new("a", l)); o.location = loc
    o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False
    return o

def gltf(name, loc, size, rot=0, parent=None):
    bpy.ops.import_scene.gltf(filepath=f"{AS}/mod/{name}/{name}.gltf")
    e = empty(loc, (0, 0, rot), parent); e.scale = (size,)*3
    obs = list(bpy.context.selected_objects)
    for o in obs:
        if not o.parent: o.parent = e
    return e, obs

def crumple(r, m, loc, seed=0, parent=None):
    """Crushed paper ball: faceted creases from ridged cell noise."""
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1); off = Vector((seed*7.3, seed*3.1, 1))
    for v in bm.verts:
        p = v.co.normalized(); d, _ = noise.voronoi(p*2.1+off); d2, _ = noise.voronoi(p*4.6+off*2)
        v.co = p*r*(.80+.38*(d[1]-d[0])+.13*(d2[1]-d2[0]))
    me = D.meshes.new("cr"); bm.to_mesh(me); bm.free(); me.materials.append(m)
    o = link(D.objects.new("cr", me)); return place(o, loc, (seed, seed*2, 0), parent)

def monstera(L, m, rib, loc, rot, parent=None, n=7):
    """Split leaf: each side is fingers that merge near the midrib. Tip along +Y."""
    V = []; F = []
    def w(v): return .52*math.sin(math.pi*min(1, (v*.93+.07))**.75)**.75
    def P(s, v, u):
        # finger sweeps toward the tip as it leaves the rib; heart lobes fall behind the stem
        x = s*w(v)*u; y = v-.16*(1-v)**3*u*2.2+.17*u*u*(v**.6)*(1-v*.55)-.05*u
        z = -.30*x*x-.30*(y-.25)**2+.035*math.sin(u*3.1)
        return Vector((x, y, z))*L
    for s in (-1, 1):
        for i in range(n):
            a, b = i/n, (i+1)/n; base = len(V); U = 14; W = 6
            for j in range(U+1):
                u = j/U; g = 0 if u < .42 else .17*((u-.42)/.58)**.55
                tip = .0 if u < .86 else .33*((u-.86)/.14)**2
                for k in range(W+1):
                    t = k/W; t = .5+(t-.5)*(1-2*g)*(1-tip); V.append(P(s, a+(b-a)*t, u))
            for j in range(U):
                for k in range(W):
                    q = (base+j*(W+1)+k, base+j*(W+1)+k+1, base+(j+1)*(W+1)+k+1, base+(j+1)*(W+1)+k)
                    F.append(q if s < 0 else q[::-1])
    o = mesh("leaf", V, F, m, True); place(o, loc, rot, parent)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=L*.002); bm.to_mesh(o.data); bm.free()
    so = o.modifiers.new("s", "SOLIDIFY"); so.thickness = L*.004
    tube([P(1, v/8, 0)+Vector((0, 0, L*.004)) for v in range(9)], L*.008, rib, o)
    return o

def leafmat(name, a, b):
    m = mat(name, a, .38, coat=.2); t = m.node_tree; p = t.nodes["Principled BSDF"]
    n = t.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 14; r = t.nodes.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].color = hexc(a); r.color_ramp.elements[1].color = hexc(b); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .7
    tc = t.nodes.new("ShaderNodeTexCoord"); t.links.new(tc.outputs["Object"], n.inputs["Vector"])
    t.links.new(n.outputs["Fac"], r.inputs[0]); t.links.new(r.outputs[0], p.inputs["Base Color"])
    tr = t.nodes.new("ShaderNodeBsdfTranslucent"); tr.inputs[0].default_value = hexc("#7fae2c"); mx = t.nodes.new("ShaderNodeMixShader"); mx.inputs[0].default_value = .22
    o = t.nodes["Material Output"]; t.links.new(p.outputs[0], mx.inputs[1]); t.links.new(tr.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], o.inputs[0])
    return m

ROWS = [["esc"]+[f"F{i}" for i in range(1, 13)]+[""], list("`1234567890-=")+["delete"], ["tab"]+list("QWERTYUIOP[]\\"),
        ["caps"]+list("ASDFGHJKL;'")+["return"], ["shift"]+list("ZXCVBNM,./")+["shift "], ["fn", "ctrl", "opt", "cmd", " ", "cmd", "opt", "<", "v", ">"]]
WID = {"esc": 1.5, "delete": 1.5, "tab": 1.5, "caps": 1.8, "return": 1.8, "shift": 2.35, "shift ": 2.35, " ": 5.2, "cmd": 1.25}

def keys(w, d, h, m, parent, z, gap=.0025, top=1, legend=None, accents=None, loc=(0, 0), r=.0018, bev=.0006, rows=None):
    """Individually modelled keys plus a transparent legend sheet printed at the same layout."""
    from PIL import Image, ImageDraw, ImageFont
    rows = rows or ROWS; rh = d/len(rows); S = 6000
    im = Image.new("RGBA", (int(w*S), int(d*S)), (255, 255, 255, 0)); dr = ImageDraw.Draw(im); cache = {}
    for j, row in enumerate(rows):
        tot = sum(WID.get(k, 1) for k in row); x = -w/2
        for k in row:
            kw = w*WID.get(k, 1)/tot; cx = x+kw/2; cy = d/2-rh*(j+.5); mm = (accents or {}).get(k, m)
            sz = (round(kw-gap, 5), mm.name)
            if sz in cache: o = link(D.objects.new("k", cache[sz].data)); [o.modifiers.new("b", "BEVEL")]; b = o.modifiers[0]; b.width = bev; b.segments = 3; b.limit_method = 'ANGLE'; b.angle_limit = R(50)
            else: o = slab(kw-gap, rh-gap, h, r, mm, bev, n=3, top=top); cache[sz] = o
            place(o, (loc[0]+cx, loc[1]+cy, z), (0, 0, 0), parent)
            if legend and k.strip():
                f = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Medium.otf", int(S*(.0062 if len(k) == 1 else .0031)))
                px, py = (cx+w/2)*S, (d/2-cy)*S
                if len(k) > 2: dr.text((px, py+S*.003), k.strip(), font=f, fill=legend, anchor="mm")
                else: dr.text((px, py), k, font=f, fill=legend, anchor="mm")
            x += kw
    if legend:
        p = f"{TMP}/legend_{m.name}.png"; im.save(p)
        panel(w, d, 0, imgmat("lg"+m.name, p, alpha=True, emit=.25), (loc[0], loc[1], z+h+.00015), parent=parent)

def textimg(name, w, h, bg, lines, grad=None):
    """lines: (x,y,size,weight,color,text)"""
    from PIL import Image, ImageDraw, ImageFont
    im = Image.new("RGB", (w, h), bg); d = ImageDraw.Draw(im)
    if grad:
        for y in range(h):
            t = y/h*(len(grad)-1); i = min(int(t), len(grad)-2); u = t-i
            d.line([(0, y), (w, y)], fill=tuple(int(a+(b-a)*u) for a, b in zip(grad[i], grad[i+1])))
    for l in lines:
        if l[0] == "rect": d.rounded_rectangle(l[1], l[2], fill=l[3]); continue
        x, y, s, wt, c, t = l
        d.text((x, y), t, font=ImageFont.truetype(f"/usr/share/fonts/opentype/inter/Inter-{wt}.otf", s), fill=c, anchor="mm")
    p = f"{TMP}/{name}.png"; im.save(p); return p
