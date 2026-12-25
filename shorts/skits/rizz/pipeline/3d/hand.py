# jointed low-poly right hand: smooth-union capsules -> mesh + exact skin weights. Hand points along +X, palm faces -Y, thumb toward +Z. length ~1
import numpy as np,json,trimesh,fast_simplification as fs; from skimage import measure
F={"index":((.50,.0,.155),(.20,.125,.095),.052),"middle":((.52,.012,.05),(.225,.14,.10),.054),"ring":((.50,.006,-.055),(.205,.13,.098),.051),"pinky":((.455,-.006,-.15),(.155,.10,.08),.044)}
J=[("wrist",-1,(0,0,0))]; C=[]
def cap(a,b,r0,r1,j): C.append((np.array(a,float),np.array(b,float),r0,r1,j))
for n,(b,L,r) in F.items():
    d=np.array([1,-.02,{"index":.06,"middle":.01,"ring":-.05,"pinky":-.13}[n]]); d/=np.linalg.norm(d); p=np.array(b,float); par=0
    for k in range(3):
        J.append((f"{n}{k}",par,tuple(p))); par=len(J)-1; q=p+d*L[k]; cap(p,q,r*(1-.08*k),r*(1-.08*(k+1)),par); p=q
p=np.array([.13,-.03,.13]); par=0
for k,(d,L,r) in enumerate((((.66,-.22,.62),.20,.075),((.86,-.12,.42),.15,.058),((.94,-.06,.28),.12,.05))):
    d=np.array(d)/np.linalg.norm(d); J.append((f"thumb{k}",par,tuple(p))); par=len(J)-1; q=p+d*L; cap(p,q,r,r*.88,par); p=q
# palm: fan of capsules from the wrist to each knuckle
for n,(b,L,r) in F.items(): cap((.08,0,b[2]*.62),b,.082,.066,0)
cap((-.16,0,.03),(.12,0,.05),.085,.09,0); cap((-.16,0,-.03),(.12,0,-.05),.085,.09,0)
def dist(P):
    D=[]
    for a,b,r0,r1,j in C:
        ab=b-a; t=np.clip((P-a)@ab/(ab@ab),0,1); D.append(np.linalg.norm(P-a-t[:,None]*ab,axis=1)-(r0+(r1-r0)*t))
    return np.array(D)
xs=np.arange(-.3,1.12,.0125); ys=np.arange(-.3,.3,.0125); zs=np.arange(-.36,.5,.0125); G=np.stack(np.meshgrid(xs,ys,zs,indexing="ij"),-1); D=dist(G.reshape(-1,3)); js=np.array([c[4] for c in C]); k=70
def grp(j): i=js==j; return D[i].min(0)
# chain groups: smooth inside one finger + palm, hard-ish between neighbouring fingers
f=[D[[i for i,c in enumerate(C) if J[c[4]][0].startswith(n)]].min(0) for n in list(F)+["thumb"]]; palm=-np.log(np.exp(-k*D[js==0]).sum(0))/k
u=palm
for g in f: h=np.clip(.5+.5*(u-g)/.035,0,1); u=u*(1-h)+g*h-.035*h*(1-h)
V,T,_,_=measure.marching_cubes(u.reshape(G.shape[:3]),0); V=V*.0125+[xs[0],ys[0],zs[0]]; V,T=fs.simplify(V.astype(np.float32),T.astype(np.int32),target_count=2600)
m=trimesh.Trimesh(V,T); 
if m.volume<0: m.invert()
d=dist(m.vertices); B=np.array([d[js==j].min(0) for j in range(len(J))]); W=np.exp(-np.clip(B-B.min(0),0,None)/.016); 
top=np.argsort(-W,0)[:4]; w=np.take_along_axis(W,top,0); w/=w.sum(0)
# nails + knuckle shade stored as a per-vertex tint
tint=np.ones(len(m.vertices)); 
for a,b,r0,r1,j in C:
    if J[j][0][-1]=="2": q=np.linalg.norm(m.vertices-(b+np.array([-.005,r1*.8,0])),axis=1); tint=np.where(q<r1*.85,1.14,tint)
s=m.vertices; cre=np.min([np.linalg.norm(s-np.array(j[2]),axis=1) for j in J[1:]],0); tint*=1-.10*np.exp(-(cre/.05)**2)
json.dump(dict(joints=[dict(n=a,p=b,x=list(map(float,c))) for a,b,c in J],pos=m.vertices.round(4).ravel().tolist(),nor=m.vertex_normals.round(3).ravel().tolist(),idx=m.faces.ravel().tolist(),si=top.T.ravel().tolist(),sw=w.T.round(3).ravel().tolist(),tint=tint.round(3).tolist()),open("rig/hand.json","w"))
m.export("gen/hand.ply"); print(len(m.vertices),len(m.faces),m.is_watertight,[j[0] for j in J])
