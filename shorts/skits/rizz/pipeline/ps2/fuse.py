# head + body + hands -> ONE sealed mesh with skin weights. usage: fuse.py name [faces]
import sys,json,time,numpy as np,trimesh,igl,fast_simplification as fs; from scipy import ndimage as N; from skimage import measure
t0=time.time(); src=open("build.py").read(); i=src.index("cm=C.get("); 
FC=int(sys.argv[2]) if len(sys.argv)>2 else 11000; sys.argv=sys.argv[:2]
exec(src[:i])           # gives P (body verts, metres), mb, joints J, weights(), helpers
F=np.array(mb.faces)
if C.get("flat"):
    b_=(P[:,2]>pos("chest")[2])&(np.abs(P[:,0])<abs(pos("shL")[0])*1.05); e_=ss(pos("spine")[1],pos("chest")[1],P[:,1])*(1-ss(pos("shL")[1]-.02,pos("neck")[1],P[:,1])); P[:,2]-=np.where(b_,(P[:,2]-pos("chest")[2])*C["flat"]*e_,0)
sc=(C["chin"]-C["top"])*bs/((C["hchin"]-C["htop"])*hs)*C.get("hs",1.0); hx0,hy=h_im(C["hax"],C["hchin"]); cy=S(ax,C["chin"])[1]
PH=np.c_[(hu-hx0)*sc*K,cy+(hy-hw)*sc*K,hz*sc*K]; Fh=np.array(mh.faces); PH[:,2]+=tb-throat(PH,yt)+C.get("hz",0.)
zn=pos("neck")[2]; hw_=C["headw"]*bs*K
H=json.load(open("rig/hand.json")); hp=np.array(H["pos"]).reshape(-1,3); hf_=np.array(H["idx"]).reshape(-1,3); hj=np.array([j["x"] for j in H["joints"]]); hW=np.zeros((len(hp),len(hj))); np.put_along_axis(hW,np.array(H["si"]).reshape(-1,4),np.array(H["sw"]).reshape(-1,4),1)
hands={}
for s,q in(("L",1),("R",-1)):
    b,c=pos("el"+s),pos("wr"+s); d=(c-b)/np.linalg.norm(c-b)
    # centre of the forearm just before the wrist
    t=(P-c)@d; m=(t>-.05)&(t<-.01)&(np.linalg.norm(P-c,axis=1)<.12); cen=P[m].mean(0) if m.sum()>8 else c; cen=cen-d*((cen-c)@d); J["wr"+s][1][:]=cen
    r=np.linalg.norm(P[m]-cen-((P[m]-cen)@d)[:,None]*d,axis=1); 
    up=np.array([0,1.,0]); up-=d*(up@d); up/=np.linalg.norm(up); z=np.array([0,0,1.]); z-=d*(z@d); z-=up*(z@up); z/=np.linalg.norm(z)
    M=np.stack([d,up,z]); T_=lambda v:cen+(v*C["hand"])@M; f=hf_ if q>0 else hf_[:,::-1]; hands[s]=(T_(hp),f,T_(hj),d,cen,r.mean()); print("wrist",s,"arm radius %.3f"%r.mean(),"hand stub",round(.088*C["hand"],3))
if C.get("sleeve")==2:   # bare arm: slim the forearm down to a real wrist
    for s in"LR":
        d,cen=hands[s][3],hands[s][4]; g=C["hand"]*C.get("wrist",.16); z=np.flatnonzero((np.linalg.norm(P-cen,axis=1)<.24)&((P-cen)@d>-.2)); v=P[z]-cen; al=(v@d)[:,None]*d; rad=v-al; L_=np.linalg.norm(rad,axis=1); k=ss(-.2,-.012,v@d); P[z]=cen+al+rad*(1-k+k*np.minimum(1,g/np.maximum(L_,1e-4)))[:,None]
h=.0035; lo=np.minimum(P.min(0),PH.min(0))-.03; hi=np.maximum(P.max(0),PH.max(0))+.03
for s in"LR": lo=np.minimum(lo,hands[s][0].min(0)-.02); hi=np.maximum(hi,hands[s][0].max(0)+.02)
lo[1]=pos("hips")[1]-.62; n3=np.ceil((hi-lo)/h).astype(int); print("grid",n3,flush=True)
def sdf(V,Fc,far=6):
    a=np.maximum(((V.min(0)-lo)/h).astype(int)-far-1,0); b=np.minimum(((V.max(0)-lo)/h).astype(int)+far+2,n3); sh=b-a; occ=np.zeros(sh+[0,0,1],np.int16)
    g=(V-lo)/h-a; g=g+[.00137,.00213,0]; T=g[Fc]
    for A in T:
        x0,y0=np.ceil(A[:,:2].min(0)).astype(int); x1,y1=np.floor(A[:,:2].max(0)).astype(int); x0=max(x0,0);y0=max(y0,0);x1=min(x1,sh[0]-1);y1=min(y1,sh[1]-1)
        if x1<x0 or y1<y0: continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1),indexing="ij"); d_=(A[1,0]-A[0,0])*(A[2,1]-A[0,1])-(A[2,0]-A[0,0])*(A[1,1]-A[0,1])
        if abs(d_)<1e-12: continue
        u=((X-A[0,0])*(A[2,1]-A[0,1])-(A[2,0]-A[0,0])*(Y-A[0,1]))/d_; v=((A[1,0]-A[0,0])*(Y-A[0,1])-(X-A[0,0])*(A[1,1]-A[0,1]))/d_; k=(u>=0)&(v>=0)&(u+v<=1)
        if k.any(): z=np.clip(np.ceil(A[0,2]+u[k]*(A[1,2]-A[0,2])+v[k]*(A[2,2]-A[0,2])),0,sh[2]).astype(int); occ[X[k],Y[k],z]+=1 if d_>0 else -1
    ins=np.cumsum(occ,2)[...,:-1]!=0
    D=np.where(ins,-N.distance_transform_edt(ins),N.distance_transform_edt(~ins))*h; bd=np.argwhere(np.abs(D)<2.6*h); p=(bd+a)*h+lo; q=igl.point_mesh_squared_distance(p,V.astype(float),Fc.astype(np.int64))[0]; D[tuple(bd.T)]=np.sqrt(q)*np.where(ins[tuple(bd.T)],-1,1)
    O=np.full(n3,.2,np.float32); O[a[0]:b[0],a[1]:b[1],a[2]:b[2]]=D; return O
gx,gy,gz=[lo[k]+np.arange(n3[k])*h for k in range(3)]; Y=gy[None,:,None]; R=np.hypot(gx[:,None],gz[None,:]-zn)[:,None,:]; X=np.abs(gx)[:,None,None]; Z=gz[None,None,:]
smin=lambda a,b,k:(lambda q:b*(1-q)+a*q-k*q*(1-q))(np.clip(.5+.5*(b-a)/k,0,1))
Db=sdf(P,F); print("body",round(time.time()-t0),flush=True); Dh=sdf(PH,Fh); print("head",round(time.time()-t0),flush=True)
yj=cy-C.get('yj',.034); NR=C["neckw"]*bs*K
if C.get("long"): low=S(ax,C["hcut"])[1]; iy=int((low+.04-lo[1])/h); rim=np.clip(Dh[:,iy:iy+1,:],0,.045); cutB=Y-(low+.035-rim); cutH=(low-.03)-Y
else:
    colr=C.get("collr",.09); inside=colr-R; top=cy+C.get("collar",0)+.012
    smax=lambda a,b,k:-smin(-a,-b,k); cutB=np.minimum(Y-(yj+.012),inside)                      # collar stays, small head goes
    fr=np.maximum(np.maximum((zn+.03)-Z,(cy-C.get("uc",.022))-Y),X-NR*C.get('jx',2.2))       # jaw
    nk=np.maximum((yj-.03)-Y,R-NR*C.get('nk2',1.3)); ab=(cy+.026)-Y; bk=np.maximum((cy-.004)-Y,R-C.get("hr",.13)); cutH=np.minimum(np.minimum(np.minimum(fr,nk),ab),bk)
op=N.binary_opening(Db<0,iterations=2); Db=np.where((Db<0)&~op,.003,Db); A=np.maximum(Db,cutB)
if not C.get('long'): A=(lambda a,b,k:-smin(-a,-b,k))(A,Y-top,.045)
Bm=np.maximum(Dh,cutH); neck=np.maximum(np.hypot(gx[:,None],(gz[None,:]-(zn+.0))/1.0)[:,None,:]-NR*.93,np.maximum(yj-.05-Y,Y-(cy+.035)))
for s in"LR":
    V,f,_,d,c,_r=hands[s]; along=(gx[:,None,None]-c[0])*d[0]+(Y-c[1])*d[1]+(Z-c[2])*d[2]; near=np.sqrt((gx[:,None,None]-c[0])**2+(Y-c[1])**2+(Z-c[2])**2)-.3; A=np.maximum(A,-np.maximum(-(along-(.002 if C.get("sleeve")==1 else -.012)),near))
O=smin(smin(A,Bm,.010),neck,.012)
DHd=np.full(n3,.2,np.float32)
for s in"LR": q_=sdf(hands[s][0],hands[s][1]); DHd=np.minimum(DHd,q_); O=smin(O,q_,.004 if C.get("sleeve")==1 else .014)
O[:,0]=.1; O=N.gaussian_filter(O,.6)
V,T,_,_=measure.marching_cubes(O,0,spacing=(h,)*3); V=V+lo; L,cc=(lambda g:(g,np.bincount(g)))(igl.connected_components(igl.adjacency_matrix(T.astype(np.int64)))[1] if 0 else trimesh.graph.connected_component_labels(trimesh.Trimesh(V,T,process=False).edges_unique,node_count=len(V))); print("parts",sorted(cc)[-5:]); T=T[(L==cc.argmax())[T].all(1)]
m=trimesh.Trimesh(V,T); m.fix_normals(); trimesh.smoothing.filter_taubin(m,lamb=.5,nu=.53,iterations=6)
# enlarge the hands while simplifying, so the fingers keep their shape, then shrink them back
Vb=np.array(m.vertices); tt=np.linspace(-.1,.4,501); gg=1+C.get("hk",2.2)*ss(-.03,.05,tt); Ft=np.r_[0,np.cumsum((gg[1:]+gg[:-1])/2*(tt[1]-tt[0]))]; Ft-=np.interp(0,tt,Ft)
def warp(X,inv=False):
    X=X.copy()
    for s in"LR":
        d,c=hands[s][3],hands[s][4]; r=X-c; t=r@d; sd=X[:,0]*np.sign(c[0])>abs(c[0])-.12; k=np.flatnonzero((t>-.1)&sd&(np.linalg.norm(r,axis=1)<(1.6 if inv else .4))); t=t[k]; lat=r[k]-t[:,None]*d
        if inv: t0=np.interp(t,Ft,tt); lat=lat/np.interp(t0,tt,gg)[:,None]; t1=t0
        else: t1=np.interp(t,tt,Ft); lat=lat*np.interp(t,tt,gg)[:,None]
        X[k]=c+t1[:,None]*d+lat
    return X
m.vertices=warp(Vb)
v,f=fs.simplify(m.vertices.astype(np.float32),m.faces.astype(np.int32),target_count=FC); v=warp(np.array(v,float),True); m=trimesh.Trimesh(v,f); m.fix_normals(); V=np.array(m.vertices); T=np.array(m.faces)
# --- weights
ix=lambda D:N.map_coordinates(D,((V-lo)/h).T,order=1,mode="nearest"); hd=ix(np.minimum(Bm,neck))<ix(A); W=np.where(hd[:,None],weights(V,True),weights(V))
nb=len(names); jn=names+[f"{s}_{j['n']}" for s in"LR" for j in H["joints"]]; jp=[I[J[k][0]] if J[k][0] else -1 for k in names]; jx=[J[k][1] for k in names]
from scipy.spatial import cKDTree
W=np.c_[W,np.zeros((len(V),2*len(hj)))]
for k,s in enumerate("LR"):
    HV,_,hjw,d,c,_r=hands[s]; o=nb+k*len(hj); jx+=list(hjw); jp+=[(I["el"+s] if j["p"]<0 else o+j["p"]) for j in H["joints"]]
    dd,ii=cKDTree(HV).query(V); al=(V-c)@d; w=ss(-.028,.02,al)*(np.linalg.norm(V-c,axis=1)<.3)*(W[:,I["el"+s]]>.2); w=np.where((al>.02)&(dd<.03),1,w); W[:,:nb]*=(1-w)[:,None]; W[:,o:o+len(hj)]+=w[:,None]*hW[ii]
from scipy.sparse import coo_matrix
e=m.edges_unique; Ad=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(len(V),)*2).tocsr(); dg=np.asarray(Ad.sum(1)); fing=W[:,nb:].sum(1)>.5
for _ in range(3): W=np.where(fing[:,None],W,.5*W+.5*(Ad@W)/dg)
part=np.where((ix(DHd)<ix(A))&(ix(DHd)<.03),2,np.where(hd,1,0))
if C.get("sleeve")==1:
    for s in"LR":
        d,c=hands[s][3],hands[s][4]; r=V-c; t=r@d; rad=np.linalg.norm(r-t[:,None]*d,axis=1); part[(np.abs(t)<.03)&(rad>.034)&(np.linalg.norm(r,axis=1)<.2)&(part==2)]=0
np.savez_compressed(f"ps2/out/{n}_mesh.npz",V=V,T=T,W=W.astype(np.float32),part=part,jn=jn,jp=jp,jx=np.array(jx),cy=cy,ytop=PH[:,1].max(),zn=zn,NR=NR,hb=np.array([PH.min(0),PH.max(0)]),
 mapF=np.array([X0,Yf,K]),mapH=np.array([hx0,hy,cy,sc*K]),pb=np.array([P.min(0),P.max(0)]))
m.export(f"ps2/out/{n}.ply"); print(n,len(V),len(T),"watertight",m.is_watertight,round(time.time()-t0),"s")
