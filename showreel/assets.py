"""Builds the custom meshes for the showreel intro: balloon letters, logo slab, clouds.
Run with the bpy venv:  python assets.py <cache_dir>"""
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
from skimage.measure import marching_cubes
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)

def sdf(mask_hi, ss):
    d = ndi.distance_transform_edt(mask_hi) - ndi.distance_transform_edt(~mask_hi)
    d = ndi.gaussian_filter(d, ss * .7)
    return d[ss//2::ss, ss//2::ss] / ss

def mc(vol, name, scale, origin):
    v, f, _, _ = marching_cubes(np.pad(vol, 1, constant_values=vol.min()), 0)
    v -= 1
    p = np.stack([(v[:,2]-origin[1])*scale, (v[:,1]-origin[0])*scale, (origin[2]-v[:,0])*scale], 1)  # x right, y depth, z up
    if np.einsum('ij,ij->', p[f[:,0]], np.cross(p[f[:,1]], p[f[:,2]])) < 0: f = f[:, ::-1]
    np.savez(f'{OUT}/{name}.npz', v=p.astype('f4'), f=f.astype('i4')); print(name, len(p))

def inflate(d, puff):
    """Solve -lap(u)=1 inside the glyph; height = sqrt(k*u) gives a real balloon profile."""
    ins = d > 0; idx = -np.ones(d.shape, int); idx[ins] = np.arange(ins.sum()); ys, xs = np.where(ins); n = len(ys)
    R=[np.arange(n)]; C=[np.arange(n)]; V=[np.full(n, 4.)]
    for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
        j = idx[ys+dy, xs+dx]; ok = j >= 0
        R.append(np.where(ok)[0]); C.append(j[ok]); V.append(np.full(ok.sum(), -1.))
    u = np.zeros(d.shape); u[ins] = spsolve(coo_matrix((np.concatenate(V),(np.concatenate(R),np.concatenate(C))),(n,n)).tocsc(), np.ones(n))
    edge = (d > .8) & (d < 2.5); g = np.median(u[edge]/d[edge])
    u = np.where(ins, u, g*d); return ndi.gaussian_filter(u, 1.0) * puff

def letters():
    font = ImageFont.truetype(f'{HERE}/fonts/BagelFatOne-Regular.ttf', 760)
    for ch in 'SHOWREL206':
        b = font.getbbox(ch); w, h = b[2]-b[0]+80, b[3]-b[1]+80
        im = Image.new('L', (w, h), 0); ImageDraw.Draw(im).text((40-b[0], 40-b[1]), ch, font=font, fill=255)
        d = sdf(np.array(im) > 127, 4); h2 = inflate(d + .3, 1.15)
        m = int(np.sqrt(h2.max())) + 3; z = np.arange(-m, m+1)[None, :, None]
        capt = font.getbbox('H'); cap = (capt[3]-capt[1])/4
        mc(h2[:, None, :] - z**2.0, 'L_'+ch, 1/cap, (m, d.shape[1]/2, d.shape[0]/2))

def extrude(d, half, r, name, scale, org):
    m = half + 3; z = np.arange(-m, m+1.)[None, :, None]
    a = r - d[:, None, :]; b = np.abs(z) - half + r
    vol = r - (np.hypot(np.maximum(a, 0), np.maximum(b, 0)) + np.minimum(np.maximum(a, b), 0))
    mc(vol, name, scale, (m, *org))

# rocket silhouette measured off the logo: (distance from the tip, radius) in logo px
HULL = np.array([(0,0),(3,3.2),(10,8.2),(20,14.6),(37,24),(57,31),(80,34),(109,30),(130,23.5),(150,15)])
TIP = np.array([768., 401.]); AX = np.array([.695, -.719])
def logo():
    im = np.array(Image.open(f'{HERE}/logo.jpg').convert('L').crop((430, 330, 830, 680)).resize((1600, 1400), 3)).astype(float)
    black = ndi.gaussian_filter(im, 3) < 128
    yy, xx = np.mgrid[0:1400, 0:1600]; X = xx/4+430-TIP[0]; Y = yy/4+330-TIP[1]
    s = -(X*AX[0]+Y*AX[1]); r = np.abs(X*AX[1]-Y*AX[0])
    hull = (s > -8) & (s < 111) & (r < np.interp(s, HULL[:,0], HULL[:,1]) + 4.0)
    m = black & ~hull; m = ndi.binary_opening(m, iterations=6)
    lab, n = ndi.label(m); sz = ndi.sum(m, lab, range(1, n+1)); m = np.isin(lab, [i+1 for i in range(n) if sz[i] > 5000])
    Image.fromarray((~m*255).astype('u1')).save(f'{OUT}/slab.png')
    d = sdf(m, 4)
    # 1 unit = 100 logo px, origin = centre of the mark (633,502)
    extrude(d, 24, 11, 'slab', .01, (633-430, 502-330))
    full = ndi.binary_opening(black, iterations=1); d2 = sdf(full, 4)
    extrude(d2, 5, 1.6, 'mark', .01, (633-430, 502-330))

def cursor():
    P = np.array([(0,0),(0,15.2),(3.9,11.9),(6.6,17.8),(9.4,16.5),(6.8,10.8),(11.6,10.4)])*50+100
    im = Image.new('L', (800, 1100), 0); ImageDraw.Draw(im).polygon([tuple(p) for p in P], fill=255)
    m = np.array(im) > 127; m = ndi.distance_transform_edt(~m) < 28
    d = sdf(m, 4); extrude(d, 20, 9, 'cursor', .01, (95, 130))
    extrude(d+7, 14, 7, 'cursor_rim', .01, (95, 130))

def clouds():
    import bpy
    def icos(sub):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1); o = bpy.context.object
        v = np.array([x.co[:] for x in o.data.vertices]); f = np.array([p.vertices[:] for p in o.data.polygons]); bpy.data.objects.remove(o); return v, f
    I = {2: icos(2), 3: icos(3)}
    def sph(rng, n):
        v = rng.normal(size=(n,3)); return v/np.linalg.norm(v, axis=1)[:,None]
    specs = {'c0': (1.25, .95, 11), 'c1': (2.2, .75, 14), 'c2': (1.7, 1.15, 13), 'c3': (.8, .55, 6), 'c4': (3.2, .7, 18)}
    for k, (name, (W, H, n)) in enumerate(specs.items()):
        rng = np.random.default_rng(20+k); C = []; R = []
        for i in range(n):
            x = rng.uniform(-1, 1); env = (1-abs(x)**1.7)
            r = (.26+.3*env*rng.uniform(.7,1.1))*H; z = rng.uniform(0, 1)*env*H*.95
            C.append((x*W, rng.uniform(-.5,.5)*H*.8, z+r*.35)); R.append(r)
        C = np.array(C); R = np.array(R); allC=[C]; allR=[R]
        for lvl, (cnt, lo, hi) in enumerate([(26,.22,.42),(15,.22,.42)]):
            nC=[]; nR=[]
            for c, r in zip(allC[-1], allR[-1]):
                dirs = sph(rng, cnt); dirs = dirs[dirs[:,2] > -.45]
                rr = r*rng.uniform(lo, hi, len(dirs)); nC.append(c+dirs*(r-rr*.15)[:,None]); nR.append(rr)
            allC.append(np.concatenate(nC)); allR.append(np.concatenate(nR))
        V=[];F=[];o=0
        for lv,(cs, rs) in enumerate(zip(allC, allR)):
            iv, fc = I[3 if lv==0 else 2]
            ok = cs[:,2] > -.05*H; cs=cs[ok]; rs=rs[ok]
            v = (iv[None]*rs[:,None,None]+cs[:,None]).reshape(-1,3); f = (fc[None]+(np.arange(len(cs))*len(iv))[:,None,None]).reshape(-1,3)
            V.append(v); F.append(f+o); o += len(v)
        V=np.concatenate(V); F=np.concatenate(F); V[:,2] = np.where(V[:,2]<0, V[:,2]*.35, V[:,2])
        me = bpy.data.meshes.new(name); me.from_pydata(V.tolist(), [], F.tolist()); ob = bpy.data.objects.new(name, me)
        bpy.context.collection.objects.link(ob)
        rm = ob.modifiers.new('r','REMESH'); rm.mode='VOXEL'; rm.voxel_size = {'c0':.0125,'c1':.0145,'c2':.0145,'c3':.01,'c4':.018}[name]
        sm = ob.modifiers.new('s','SMOOTH'); sm.iterations=2; sm.factor=.5
        e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles()
        v = np.empty(len(e.vertices)*3,'f4'); e.vertices.foreach_get('co', v); t = np.empty(len(e.loop_triangles)*3,'i4'); e.loop_triangles.foreach_get('vertices', t)
        np.savez(f'{OUT}/{name}.npz', v=v.reshape(-1,3), f=t.reshape(-1,3)); print(name, len(v)//3); bpy.data.objects.remove(ob)
if __name__ == '__main__':
    letters(); logo(); cursor(); clouds()
