# meshes + sheet measurements -> rigged character json. build.py name [headmesh] [bodymesh]
import sys,json,numpy as np,trimesh; from PIL import Image; from scipy import ndimage as N
n=sys.argv[1]; hm=sys.argv[2] if len(sys.argv)>2 else f"gen/{n}_head.ply"; bm=sys.argv[3] if len(sys.argv)>3 else f"gen/{n}_body.ply"
C=json.load(open("chars.json"))[n]; ax=C["ax"]; crop=C["crop"]; hc=C["head"]
def inmask(p): a=np.asarray(Image.open(p).convert("RGB")).min(2)<235; l,_=N.label(a); a=l==np.bincount(l[l>0]).argmax(); ys,xs=np.where(a); return xs.min(),ys.min(),xs.max()+1,ys.max()+1
def fit(mesh,png):
    m=trimesh.load(mesh,process=False); 
    if m.volume<0: m.invert()
    x0,y0,x1,y1=inmask(png); lo,hi=m.bounds; v=m.vertices; u=x0+(v[:,0]-lo[0])/(hi[0]-lo[0])*(x1-x0); w=y1-(v[:,1]-lo[1])/(hi[1]-lo[1])*(y1-y0); s=(y1-y0)/(hi[1]-lo[1]); return m,u,w,v[:,2]*s
def sheet(b,k): w,h=b[2]-b[0],b[3]-b[1]; s=int(max(w,h)*k); return lambda X,Y:((np.asarray(X)-b[0]+(s-w)//2)*1024/s,(np.asarray(Y)-b[1]+(s-h)//2)*1024/s),1024/s
b_im,bs=sheet(crop,1.1); h_im,hs=sheet(hc,1.12)
mb,bu,bw,bz=fit(bm,f"gen/in/{n}_body.png"); mh,hu,hw,hz=fit(hm,f"gen/in/{n}_head.png")
top=C["top"]; foot=C["foot"]; K=C["height"]/((foot-top)*bs); X0,_=b_im(ax,0); _,Yf=b_im(0,foot)
wx=lambda u:(u-X0)*K; wy=lambda v:(Yf-v)*K
P=np.c_[wx(bu),wy(bw),bz*K]; Nb=np.array(mb.vertex_normals)
S=lambda x,y:np.array([(x-ax)*bs*K,(foot-y)*bs*K])
J={}; 
def zat(p,r=.05): d=np.hypot(P[:,0]-p[0],P[:,1]-p[1]); q=P[d<r][:,2]; return float((q.min()+q.max())/2) if len(q) else 0.
def add(k,par,xy,z=None): J[k]=(par,np.array([xy[0],xy[1],zat(xy) if z is None else z]))
hip=S(ax,C["hip"]); add("hips",None,hip); add("spine","hips",S(ax,C["hip"]-(C["hip"]-C["neck"])*.32)); add("chest","spine",S(ax,C["hip"]-(C["hip"]-C["neck"])*.62)); add("neck","chest",S(ax,C["neck"])); add("head","neck",S(ax,C["chin"]+1)); J["head"][1][2]=J["neck"][1][2]+.012
for s,q in(("L",1),("R",-1)):
    for k,par,c in(("sh","chest","sh"),("el","sh"+s,"el"),("wr","el"+s,"wr")): x,y=S(*C[c]); add(k+s,par,(x*q,y))
    for k,par,o,y in(("hip","hips",C["hipx"],C["hip"]+8),("kn","hip"+s,C["hipx"]*1.35,(C["hip"]+C["foot"])/2-6),("an","kn"+s,C["hipx"]*1.7,C["foot"]-38)): x,yy=S(ax+o,y); add(k+s,par,(x*q,yy))
NR=C["neckw"]*bs*K; chy=S(ax,C["chin"])[1]
def throat(Q,y):
    # frontmost point on the centre line at height y; widen the window until something is there
    for w in(1,1.5,2.2,3.2,4.5):
        q=Q[(np.abs(Q[:,0])<.016*w)&(np.abs(Q[:,1]-y)<.012*w)]
        if len(q): return float(q[:,2].max())
    raise SystemExit(f"no throat near y={y:.3f}, mesh y range {Q[:,1].min():.3f}..{Q[:,1].max():.3f}")
yt=chy-C.get("ty",.034); tb=throat(P,yt); zn0=tb-NR*1.04; J["neck"][1][2]=zn0; J["head"][1][2]=zn0+.004
names=list(J); I={k:i for i,k in enumerate(names)}; pos=lambda k:J[k][1]; ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def weights(P,head=False):
    W=np.zeros((len(P),len(names))); y=P[:,1]; h=C["height"]
    def lad(ks,wd):
        w=np.ones(len(P)); 
        for k,d in zip(ks,wd): t=ss(pos(k)[1]-d,pos(k)[1]+d,y); yield k,w*t; w=w*1
    up={k:ss(pos(k)[1]-d,pos(k)[1]+d,y) for k,d in(("spine",.07),("chest",.07),("neck",.028),("head",.034))}
    W[:,I["hips"]]=1-up["spine"]; W[:,I["spine"]]=up["spine"]*(1-up["chest"]); W[:,I["chest"]]=up["chest"]*(1-up["neck"]); W[:,I["neck"]]=up["neck"]*(1-up["head"]); W[:,I["head"]]=up["head"]*up["neck"]
    # clothes / hair beside the neck follow the chest, not the neck
    far=ss(C["neckw"]*bs*K*1.0,C["neckw"]*bs*K*1.5,np.hypot(P[:,0],P[:,2]-pos("neck")[2])) if not head else np.zeros(len(P))
    for k in("neck","head"): m=W[:,I[k]]*far; W[:,I[k]]-=m; W[:,I["chest"]]+=m
    if head:
        fr=ss(.045,.085,P[:,2]-pos("neck")[2])*ss(pos("head")[1]-.05,pos("head")[1]-.02,y); W*=(1-fr)[:,None]; W[:,I["head"]]+=fr; return W
    leg=1-ss(pos("hipL")[1]-.09,pos("hipL")[1]+.05,y); W*=(1-leg)[:,None]; r=ss(-.025,.025,P[:,0])
    for s,w in(("L",r),("R",1-r)): kn=1-ss(pos("kn"+s)[1]-.06,pos("kn"+s)[1]+.06,y); an=1-ss(pos("an"+s)[1]-.02,pos("an"+s)[1]+.03,y); W[:,I["hip"+s]]+=leg*w*(1-kn); W[:,I["kn"+s]]+=leg*w*kn*(1-an); W[:,I["an"+s]]+=leg*w*an
    for s in"LR":
        a,b,c=pos("sh"+s),pos("el"+s),pos("wr"+s); d1=(b-a)/np.linalg.norm(b-a); d2=(c-b)/np.linalg.norm(c-b); t=(P-a)@d1; L=np.linalg.norm(b-a); tc=np.clip(t,-.02,L); q=np.linalg.norm(P-a-tc[:,None]*d1,axis=1); q2=np.linalg.norm(P-b-np.clip((P-b)@d2,0,1)[:,None]*d2,axis=1); q=np.minimum(q,q2)
        w=ss(-.045,.055,t)*(1-ss(C["armr"],C["armr"]*1.35,q)); el=ss(-.045,.045,(P-b)@((d1+d2)/np.linalg.norm(d1+d2))); W*=(1-w)[:,None]; W[:,I["sh"+s]]+=w*(1-el); W[:,I["el"+s]]+=w*el
    return W
Wb=weights(P); F=np.array(mb.faces); ctr=P[F].mean(1); keep=np.ones(len(F),bool)
hx=C["headw"]*bs*K; NR=C["neckw"]*bs*K; cr=np.hypot(ctr[:,0],ctr[:,2]-pos("neck")[2]); chy=S(ax,C["chin"])[1]
_t=np.asarray(Image.open(f"tex/{n}_bf.png").convert("RGB")).astype(int); _q=lambda A:np.clip((A[F].mean(1)/1024*_t.shape[0]).astype(int),0,_t.shape[0]-1); col=_t[_q(bw),_q(bu)]; lum=col.mean(1); warm=col[:,0]-col[:,2]
cm=C.get("collarmode"); coll=np.zeros(len(F),bool)
if cm=="light": coll=(lum>165)&(warm<62)&(cr>.055)
if cm=="dark": coll=(lum<62)&(cr>.078)
top_=chy+C.get("collar",0.); inn=np.abs(ctr[:,0])<hx
keep&=~(inn&((ctr[:,1]>top_)|((ctr[:,1]>chy-C.get("ncut",.042))&~coll)))
for s in"LR": b,c=pos("el"+s),pos("wr"+s); d=(c-b)/np.linalg.norm(c-b); cu=C.get("cuff",0.); keep&=~(((ctr-c)@d>(cu-.045 if C.get("sleeve") else cu))&(np.linalg.norm(ctr-c,axis=1)<.35))
F=F[keep]
def smooth_n(Nn,F,it):
    from scipy.sparse import coo_matrix
    e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); A_=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(len(Nn),)*2).tocsr()
    for _ in range(it): Nn=Nn+A_@Nn; Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)+1e-9
    return Nn
Nb=smooth_n(Nb,F,1)
def cuffs(P,Nb,F,Wb,bu,bw):
    # a clean rolled band that finishes each sleeve where the hand comes out
    for s in"LR":
        b,c=pos("el"+s),pos("wr"+s); d=(c-b)/np.linalg.norm(c-b); o=c+d*C.get("cuff",0.); u_=np.unique(F); Q=P[u_]; t=(Q-o)@d; m=(t>-.085)&(t<-.045)&(np.linalg.norm(Q-o,axis=1)<.12); q=Q[m]
        if len(q)<8: continue
        cen=q.mean(0); cen=cen-d*((cen-o)@d); e1=np.cross(d,[0,0,1.]); e1/=np.linalg.norm(e1); e2=np.cross(d,e1); r1=np.percentile(np.abs((q-cen)@e1),88); r2=np.percentile(np.abs((q-cen)@e2),88)
        J["wr"+s][1][:]=cen-d*C.get("cuff",0.)
        m2=(t>-.13)&(t<-.075)&(np.linalg.norm(Q-o,axis=1)<.16); i=u_[m2][np.argsort(-Q[m2][:,2])[:40]]; uu,vv=np.median(bu[i]),np.median(bw[i]); g1=C["hand"]*.215/((r1+r2)/2); g1=min(g1,1.); prof=[(-.075,.85),(-.055,1.08),(-.04,1.07),(-.032,.45*1.05+.55*g1),(-.016,g1*1.06),(.004,g1*1.03),(.008,g1*.93),(-.012,g1*.86),(-.016,.02)]; k=len(P); mm=24; pt=[];nr=[]
        for j,(a,g) in enumerate(prof):
            for x in np.linspace(0,2*np.pi,mm,endpoint=False): v=e1*np.cos(x)*r1+e2*np.sin(x)*r2; pt.append(cen+d*a+v*g); z=e1*np.cos(x)+e2*np.sin(x); nr.append(z*(1 if j<6 else -.6)+d*(-.4 if j==0 else .7 if j==6 else 0))
        f=[]
        for j in range(len(prof)-1):
            for x in range(mm): a,b_=k+j*mm+x,k+j*mm+(x+1)%mm; f+=[(a,a+mm,b_),(b_,a+mm,b_+mm)]
        nr=np.array(nr); nr/=np.linalg.norm(nr,axis=1,keepdims=True); w=np.zeros((len(pt),len(names))); w[:,I["el"+s]]=1
        f=np.array(f); pa=np.array(pt); g=np.cross(pa[f[0,1]-k]-pa[f[0,0]-k],pa[f[0,2]-k]-pa[f[0,0]-k])@nr[f[0,0]-k]; f=f if g>0 else f[:,::-1]
        P=np.vstack([P,pa]); Nb=np.vstack([Nb,nr]); F=np.vstack([F,f]); Wb=np.vstack([Wb,w]); bu=np.r_[bu,np.full(len(pt),uu)]; bw=np.r_[bw,np.full(len(pt),vv)]
    return P,Nb,F,Wb,bu,bw
if C.get("sleeve"): P,Nb,F,Wb,bu,bw=cuffs(P,Nb,F,Wb,bu,bw)
# head placement: same scale + position as the small head on the full-body picture
sc=(C["chin"]-C["top"])*bs/((C["hchin"]-C["htop"])*hs)*C.get("hs",1.0); hx0,hy=h_im(C["hax"],C["hchin"]); cy=S(ax,C["chin"])[1]
PH=np.c_[(hu-hx0)*sc*K,cy+(hy-hw)*sc*K,hz*sc*K]; Fh=np.array(mh.faces); q=np.abs(PH[:,0])<hx*.6; 
PH[:,2]+=tb-throat(PH,yt)+C.get("hz",0.)
c=PH[Fh].mean(1); low=S(ax,C["hcut"])[1]; zn=pos("neck")[2]; r_=np.hypot(c[:,0],c[:,2]-zn); front=c[:,2]>zn+.03
k=(c[:,1]>cy+.028)|(front&(c[:,1]>cy-.022)&(np.abs(c[:,0])<NR*2.2))|((c[:,1]>cy-.004)&(r_<C.get("hr",.13)))
_h=np.asarray(Image.open(f"tex/{n}_hf.png").convert("RGB")).astype(int); _r=lambda A:np.clip((A[Fh].mean(1)/1024*_h.shape[0]).astype(int),0,_h.shape[0]-1); hc_=_h[_r(hw),_r(hu)]; hl=hc_.mean(1); hwm=hc_[:,0]-hc_[:,2]
if cm=="light": k&=~((c[:,1]<cy+.03)&((r_>NR*1.12)&~front&(hl>95)|(hl>165)&(hwm<70)))
if cm=="dark": k&=~((c[:,1]<cy+.0)&(hl<55))
if C.get("long"): k=c[:,1]>low
Fh=Fh[k]; Wh=weights(PH,True); Nh=smooth_n(np.array(mh.vertex_normals),np.array(mh.faces),C.get("sn",2))
def neck_tube():
    # clean elliptical neck between collar and jaw, textured from the front panel's own neck
    zb=pos("neck")[2]; ys=np.linspace(low-.05,cy+.03,12); A=np.linspace(0,2*np.pi,29)[:-1]; pts=[];nr=[]
    for y in ys:
        q=(y-ys[0])/(ys[-1]-ys[0]); rx=NR*(1.05-.09*q)*C.get("nk",1.); rz=rx*1.02; z0=zb-.004+.006*q
        for a in A: pts.append((rx*np.sin(a),y,z0+rz*np.cos(a))); nr.append((np.sin(a),0,np.cos(a)))
    f=[]; m=len(A)
    for i in range(len(ys)-1):
        for j in range(m): a,b=i*m+j,i*m+(j+1)%m; f+=[(a,b,a+m),(b,b+m,a+m)]
    return np.array(pts),np.array(nr),np.array(f)
def pack(P,Nn,F,W,uvs,extra={}):
    u=np.unique(F); r=np.full(len(P),-1); r[u]=np.arange(len(u)); t=np.argsort(-W[u],1)[:,:4]; w=np.take_along_axis(W[u],t,1); w/=w.sum(1,keepdims=True)
    return dict(pos=P[u].round(4).ravel().tolist(),nor=Nn[u].round(3).ravel().tolist(),idx=r[F].ravel().tolist(),si=t.ravel().tolist(),sw=w.round(3).ravel().tolist(),**{a:np.c_[b[0][u],b[1][u]].round(4).ravel().tolist() for a,b in uvs.items()},**extra)
# side + back head projections: match skull extent above the chin
def ext(k,chin,bk=False):
    m=np.asarray(Image.open(f"tex/{n}_{k}_m.png"))>0; H,W=m.shape; r=m[:int(chin*H)]; ys,_=np.where(r); t_=ys.min(); ys,xs=np.where(r[:int(t_+(chin*H-t_)*.78)]); return xs.min()/W,xs.max()/W,ys.min()/H,chin
hd=PH[:,1]>cy+.22*(PH[:,1].max()-cy); zmin,zmax=PH[hd][:,2].min(),PH[hd][:,2].max(); xmin,xmax=PH[hd][:,0].min(),PH[hd][:,0].max(); ytop=PH[:,1].max()
a0,a1,t0,c0=ext("hs",C["schin"]); us=a0+(zmax-PH[:,2])/(zmax-zmin)*(a1-a0); vs=t0+(ytop-PH[:,1])/(ytop-cy)*(c0-t0)
a0,a1,t0,c0=ext("hb",C["bchin"]); ub=a1-(PH[:,0]-xmin)/(xmax-xmin)*(a1-a0); vb=t0+(ytop-PH[:,1])/(ytop-cy)*(c0-t0)
zc2=(zmin+zmax)/2
bm_=np.asarray(Image.open(f"tex/{n}_bb_m.png"))>0; ys,xs=np.where(bm_); H,Wd=bm_.shape; h=C["height"]; bx=xs.min()/Wd,xs.max()/Wd; vb2=1-(1-ys.min()/H)*0-0; by0,by1=ys.min()/H,ys.max()/H
bsx=(ys.max()-ys.min())/h/Wd; ub2=(xs.min()+xs.max())/2/Wd-P[:,0]*bsx; vbb=by0+(h-P[:,1])/h*(by1-by0)
tw=C["torso"]*bs*K; aw=Wb[:,[I[k+s] for k in("sh","el") for s in"LR"]].sum(1); useB=(1-np.clip(aw*1.6,0,1))
if not C.get("long"):
    pt,nr,nf=neck_tube(); k0=len(PH); PH=np.vstack([PH,pt]); Nh=np.vstack([Nh,nr]); Fh=np.vstack([Fh,nf+k0]); Wh=np.vstack([Wh,weights(pt,True)])
    nu=hx0+np.clip(pt[:,0],-NR*.75,NR*.75)/(sc*K); nv=np.clip(hy-(pt[:,1]-cy)/(sc*K),hy+.030/(sc*K),hy+.055/(sc*K)); hu=np.r_[hu,nu]; hw=np.r_[hw,nv]; ub,vb,us,vs=[np.r_[q,np.zeros(len(pt))] for q in(ub,vb,us,vs)]; hz=np.zeros(len(PH))
out=dict(name=n,joints=[dict(n=k,p=I[J[k][0]] if J[k][0] else -1,x=J[k][1].round(4).tolist()) for k in names],
 body=pack(P,Nb,F,Wb,dict(uvF=(bu/1024,bw/1024),uvB=(ub2,vbb),aux=(useB,useB*0))),
 head=pack(PH,Nh,Fh,Wh,dict(uvF=(hu/1024,hw/1024),uvB=(ub,vb),uvS=(us,vs),aux=((PH[:,2]-zc2)/(zmax-zc2),np.where(np.arange(len(PH))>=len(mh.vertices),-1.,(PH[:,1]-cy)/(ytop-cy))))),height=h,skin=C["skin"],hand=C["hand"])
json.dump(out,open(f"rig/{n}.json","w")); print(n,"body",len(F),"head",len(Fh),{k:J[k][1].round(2).tolist() for k in("hips","neck","head","shL","elL","wrL")},"sc",round(sc,3))
