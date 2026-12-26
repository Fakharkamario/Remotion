# paint the sealed mesh from the sheet's front / side / back pictures into one texture. usage: bake.py name [size]
import sys,json,time,numpy as np,xatlas; from PIL import Image; from scipy import ndimage as N; from scipy.spatial import cKDTree
n=sys.argv[1]; R=int(sys.argv[2]) if len(sys.argv)>2 else 2048; t0=time.time()
C=json.load(open("chars.json"))[n]; M=np.load(f"ps2/out/{n}_mesh.npz"); V,T,W,part=M["V"],M["T"],M["W"],M["part"]; cy,ytop=float(M["cy"]),float(M["ytop"])
import trimesh; tm=trimesh.Trimesh(V,T,process=False); NV=np.array(tm.vertex_normals)
G=json.load(open("ps2/panels.json"))[n]
tp=part[T]; ishead=(tp==1).sum(1)>=2
at=xatlas.Atlas(); groups=[T[ishead],T[~ishead]]; scl=[2.3,1.]; maps=[]
for g,s in zip(groups,scl): u,i=np.unique(g,return_inverse=True); at.add_mesh((V[u]*s).astype(np.float32),i.reshape(-1,3).astype(np.uint32)); maps.append(u)
co=xatlas.ChartOptions(); co.max_iterations=2; co.normal_deviation_weight=1.2; po=xatlas.PackOptions(); po.padding=3; po.resolution=R; po.bilinear=True; at.generate(co,po)
vm=[];ix=[];uv=[];o=0
for k in(0,1): a,b,c=at[k]; vm.append(maps[k][a]); ix.append(b+o); uv.append(c); o+=len(a)
vm=np.concatenate(vm); ix=np.concatenate(ix); uv=np.concatenate(uv); hv=np.r_[np.ones(len(at[0][0])),np.zeros(len(at[1][0]))]
print("atlas",at.width,at.height,"charts",at.chart_count,"util",round(float(at.utilization),2),round(time.time()-t0),flush=True)
# rasterise texels -> position / normal
tri=np.full((R,R),-1,np.int32); bc=np.zeros((R,R,2),np.float32); U=uv[ix]*R-.5
for k,A in enumerate(U):
    x0,y0=np.maximum(np.floor(A.min(0)).astype(int)-1,0); x1,y1=np.minimum(np.ceil(A.max(0)).astype(int)+1,R-1); d=(A[1,0]-A[0,0])*(A[2,1]-A[0,1])-(A[2,0]-A[0,0])*(A[1,1]-A[0,1])
    if abs(d)<1e-9 or x1<x0 or y1<y0: continue
    X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); a=((X-A[0,0])*(A[2,1]-A[0,1])-(A[2,0]-A[0,0])*(Y-A[0,1]))/d; b=((A[1,0]-A[0,0])*(Y-A[0,1])-(X-A[0,0])*(A[1,1]-A[0,1]))/d
    q=(a>=-.01)&(b>=-.01)&(a+b<=1.01); tri[Y[q],X[q]]=k; bc[Y[q],X[q],0]=a[q]; bc[Y[q],X[q],1]=b[q]
ty,tx=np.where(tri>=0); f=vm[ix[tri[ty,tx]]]; b=bc[ty,tx]; b=np.c_[1-b.sum(1),b]; P=(V[f]*b[...,None]).sum(1); Q=(NV[f]*b[...,None]).sum(1); Q/=np.linalg.norm(Q,axis=1,keepdims=True); pt=part[f].max(1); hd=(part[f]==1).sum(1)>=2; hand=(part[f]==2).any(1)
print("texels",len(P),round(time.time()-t0),flush=True)
# depth maps for occlusion: axis 2 (front/back), axis 0 (sides)
def zmap(ax,sgn,res=.002):
    oth=[k for k in range(3) if k!=ax]; lo=V.min(0)-.02; sh=np.ceil((V.max(0)+.02-lo)/res).astype(int); Z=np.full((sh[oth[0]],sh[oth[1]]),-9.); i=((P[:,oth]-lo[oth])/res).astype(int); np.maximum.at(Z,(i[:,0],i[:,1]),P[:,ax]*sgn); Z=N.maximum_filter(Z,3)
    return Z[i[:,0],i[:,1]]-P[:,ax]*sgn
vis={"F":zmap(2,1),"B":zmap(2,-1),"L":zmap(0,1),"R":zmap(0,-1)}
def load(im,er,holes=1e9):
    a=np.asarray(im.convert("RGB")).astype(np.float32); w=a.min(2)>236; l,_=N.label(w); e=set(np.r_[l[0],l[-1],l[:,0],l[:,-1]])-{0}; cnt=np.bincount(l.ravel()); big=np.flatnonzero(cnt>holes); e|=set(big)-{0}; fg=~np.isin(l,list(e)); return a,N.binary_erosion(fg,iterations=er,border_value=1),fg
def samp(pic,x,y):
    a,ok,_=pic; h,w=ok.shape; inb=(x>=0)&(y>=0)&(x<w-1)&(y<h-1); c=np.stack([N.map_coordinates(a[...,k],[y,x],order=1,mode="nearest") for k in range(3)],1); xi,yi=np.clip(x.round().astype(int),0,w-1),np.clip(y.round().astype(int),0,h-1); return c,ok[yi,xi]&inb
art=Image.open(f"art/{n}.png").convert("RGB"); 
hF=load(Image.open(f"gen/in/{n}_head.png"),C.get("erh",9),C.get("holes",60)); bF=load(Image.open(f"gen/in/{n}_body.png"),C.get("erb",6)); hS=load(art.crop(G["hs"]),2); hB=load(art.crop(G["hb"]),2); bB=load(art.crop(G["bb"]),3)
hx0,hy,_,k_=M["mapH"]; X0,Yf,K=M["mapF"]; col=np.zeros((len(P),3)); wt=np.zeros(len(P))
ang=lambda s,a,b:(lambda t:t*t*(3-2*t))(np.clip((s-a)/(b-a),0,1))
def add(c,ok,w):
    w=np.where(ok,w,0); col[:]+=c*w[:,None]; wt[:]+=w
occ=lambda k,e=.012:vis[k]<e
# --- head
zn_=float(M["zn"]); H0,H1=M["hb"]; g=hd|((P[:,1]>cy-.10)&(pt==1)); zc=(H0[2]+H1[2])/2
c,ok=samp(hF,hx0+P[:,0]/k_,hy-(P[:,1]-cy)/k_); fz=(P[:,2]-zc)/(H1[2]-zc)
wF=ang(Q[:,2],*C.get("fr",[.28,.5])); cap=C.get('fcap'); wF=wF*(1-ang(np.abs(P[:,0])/k_*480/1024,*cap)*(P[:,1]>cy+.03)) if cap else wF; add(c,ok&g&occ("F"),wF*4)
def ext(pic,chin):
    fg=pic[2]; h,w=fg.shape; r=fg[:int(chin*h)]; yy,_=np.where(r); t=yy.min(); _,xx=np.where(r[:int(t+(chin*h-t)*.78)]); return xx.min(),xx.max(),t,chin*h
sk=(P[:,1]>cy+.22*(ytop-cy))&g
pw=(G["hs"][2]-G["hs"][0])/500; py_=(hy-(P[:,1]-cy)/k_)*480/1024; px_=250-(P[:,2]-zc)*500/.36
def pl(v,a,b_): r=np.interp(v,a,b_); r=np.where(v<a[0],b_[0]+(v-a[0])*(b_[1]-b_[0])/(a[1]-a[0]),r); return np.where(v>a[-1],b_[-1]+(v-a[-1])*(b_[-1]-b_[-2])/(a[-1]-a[-2]),r)
sx=pl(px_,G["mx"],G["sx"]); sy=pl(py_,G["fy"],G["sy"]); c,ok=samp(hS,sx*pw,sy*pw); ok&=sx>G["smin"]
s_=ang(np.abs(Q[:,0]),.3,.65)*(1-wF)*ang(sx,G["smin"],G["smin"]+25); add(c,ok&g&np.where(P[:,0]>0,occ("L"),occ("R")),s_*3)
x0,x1,y0,y1=ext(hB,C["bchin"]); bx=x1-(P[:,0]-H0[0])/(H1[0]-H0[0])*(x1-x0); by=y0+(ytop-P[:,1])/(ytop-cy)*(y1-y0); c,ok=samp(hB,bx,by); add(c,ok&g&occ("B"),ang(-Q[:,2],.4,.8)*3)
good=wt>.25; lumi=lambda c:c.mean(1); cc=np.where(good[:,None],col/np.maximum(wt,1e-6)[:,None],0); bad=np.zeros(len(P),bool)
skinpx=np.asarray(Image.open(f"gen/in/{n}_head.png").convert("RGB")).astype(float); chy=int(hy); fw=.030/k_; SK=np.median(np.r_[skinpx[int(hy-.075/k_):int(hy-.055/k_),int(hx0-fw*1.5):int(hx0-fw)].reshape(-1,3),skinpx[int(hy-.075/k_):int(hy-.055/k_),int(hx0+fw):int(hx0+fw*1.5)].reshape(-1,3)],0); print("skin",SK.round())
isskin=(cc[:,0]-cc[:,2]>38)&(lumi(cc)>85)
brow=float(M["brow"]) if "brow" in M else cy+.125; zb=P[g&good&(np.abs(P[:,0])<.012)&(np.abs(P[:,1]-(cy+.092))<.006)][:,2].mean(); 
if C.get("curls"): bad|=g&good&(cc[:,0]-cc[:,2]>24)&(lumi(cc)>62)&(P[:,1]>cy+.103)&(P[:,2]>zb+C['curls'])            # skin pixels landing on curls that hang in front of the forehead
if not C.get("long"): bad|=g&good&(lumi(cc)<C.get("jawdark",78))&(P[:,1]<cy+.055)&(P[:,2]>zn_-.012)&~((np.abs(P[:,0])<.034)&(P[:,1]>cy+.02))   # hair pixels landing on the jaw and neck
hairfill=bad&(P[:,1]>cy+.1); wt[bad]=0; col[bad]=0
# --- body
bd=~hd&~hand; c,ok=samp(bF,X0+P[:,0]/K,Yf-P[:,1]/K); add(c,ok&bd&occ("F",.02),ang(Q[:,2],.1,.4)*4)
arm=np.abs(P[:,0])>C["torso"]/100*.42; m=bB[2]; yy,xx=np.where(m); pbh=C["height"]; s=(yy.max()-yy.min())/pbh; ub=(xx.min()+xx.max())/2-P[:,0]*s; vb=yy.min()+(pbh-P[:,1])*s; cB,okB=samp(bB,ub,vb); aw=(W[:,[i for i,x in enumerate(M['jn']) if str(x)[:2] in('sh','el')]].sum(1))[f].mean(1); xl=np.percentile(np.abs(P[bd&(aw<.1)&(P[:,1]>cy-.55)&(P[:,1]<cy-.3),0]),99)*C.get('bx',.8); okB&=(np.abs(P[:,0])<xl)|(P[:,1]>cy-.2); okB&=~((cB[:,0]-cB[:,2]>40)&(P[:,1]<cy-C.get('bskin',.12))); add(cB,okB&bd&~arm&occ("B",.02),ang(-Q[:,2],.1,.4)*4)
add(c,ok&bd&arm,ang(-Q[:,2],.1,.5)*1.2)   # back of the arms: same cloth as the front of the arms
if "fixskin" in C or C.get("sleeve")==2: pass
NR_=float(M['NR']); rr=np.hypot(P[:,0],P[:,2]-zn_); 
if C.get("collarpatch"):
    x0,y0,x1,y1=C["collarpatch"]; pt_=np.asarray(Image.open(f"art/{n}.png").convert("RGB")).astype(float)[y0:y1,x0:x1]; hh,ww=pt_.shape[:2]; tri_=lambda a,m:np.abs((a%(2*m))-m).astype(int).clip(0,m-1)
    z=bd&(P[:,1]>cy-C.get("cpy",.085))&(P[:,2]<zn_+C.get("cpz",.03))&(np.abs(P[:,0])<C.get("cpx",.13))&((Q[:,2]<.35)|(rr<C.get("collr",.09)*1.1)); mm=700; col[z]=pt_[tri_(P[z,1]*mm+P[z,2]*mm*.6,hh),tri_((P[z,0]+P[z,2]*.7)*mm,ww)]; wt[z]=1
jn_=[str(x) for x in M["jn"]]; JX=dict(zip(jn_,M["jx"])); aw_=(W[:,[jn_.index(k+s) for k in("sh","el") for s in"LR"]].sum(1))[f].mean(1); aw_=np.maximum(aw_,(W[:,[i for i,x in enumerate(jn_) if x[1:2]=="_"]].sum(1))[f].mean(1))
cx=np.where(wt[:,None]>0,col/np.maximum(wt,1e-6)[:,None],0); skn=(cx[:,0]-cx[:,2]>.72*(SK[0]-SK[2]))&(cx.mean(1)>.45*SK.mean()); cuffz=np.zeros(len(P),bool)
if C.get("sleeve")==1:
    for s in"LR":
        d_=JX["wr"+s]-JX["el"+s]; d_/=np.linalg.norm(d_); al_=(P-JX["wr"+s])@d_; sd=np.sign(JX["wr"+s][0])*P[:,0]>0; cuffz|=bd&sd&(aw_>.3)&((al_>-.022)|(skn&(al_>-.09)))
    if n=="marlon": cuffz|=bd&skn&(P[:,1]>cy-.13)&(np.abs(P[:,0])<.2)&((P[:,2]<zn_+.0)&(rr>NR_*1.12)|(np.abs(P[:,0])>.055))
if n=="andrew": cuffz|=bd&skn&(P[:,1]>cy-.2)&(aw_<.6)&(np.abs(P[:,0])<.3)&((np.abs(P[:,0])>.088)|((P[:,2]<zn_-.01)&(rr>NR_*1.08)))
wt[cuffz]=0; col[cuffz]=0
good=wt>.25; col[good]/=wt[good,None]
if cuffz.any(): a=np.flatnonzero(good&bd&~skn&((aw_>.3)|(P[:,1]>cy-.2))&(col.mean(1)<(90 if n=="andrew" else 999)))[::2]; z=np.flatnonzero(cuffz); dd,i=cKDTree(P[a]).query(P[z],k=4); col[z]=col[a[i]].mean(1)*np.where(Q[z]@np.array([0,0,1.])>-2,.8 if C.get('sleeve')==1 else 1,1)[:,None]; good[z]=True
if n=="andrew": q_=cuffz; col[q_]=np.median(col[bd&good&~skn&(aw_<.1)&(P[:,1]>cy-.35)&(P[:,1]<cy-.2)&(Q[:,2]>.5)],0)*(1+.04*np.random.default_rng(2).normal(0,1,4096)[((P[q_]/.008).astype(int)*[73856093,19349663,83492791]).sum(1)%4096])[:,None]
if n=="marlon":
    ax_=np.abs(P[:,0]); lowr=(pt!=2)&(P[:,1]>cy-.16)&(ax_<.2)
    q_=lowr&(P[:,2]<zn_+.16)&(((ax_>.077)&(P[:,1]<cy-.008)&((col[:,0]-col[:,2]>14)|(pt==1)))|((ax_>.088)&(P[:,1]<cy+.022)&(rr>.085)&(col[:,0]-col[:,2]>14)&(P[:,2]>zn_-.05))); col[q_]=[34,33,33]; good|=q_
    q_=lowr&(ax_<=.077)&(P[:,1]<cy-.012)&(P[:,1]>cy-.135)&(P[:,2]>zn_-.03)&((pt==1)|(col[:,0]-col[:,2]>22)); u=np.clip((cy-.012-P[q_,1])/.11,0,1); side_=1-.22*np.clip(ax_[q_]/.077,0,1)**2; blk=np.random.default_rng(3).normal(0,1,4096)[((P[q_]/.009).astype(int)*[73856093,19349663,83492791]).sum(1)%4096]; col[q_]=SK*((.66+.24*u)*side_*(1+.015*blk))[:,None]; good|=q_
print("direct",round(good[~hand].mean(),3),round(time.time()-t0),flush=True)
# hands: skin colour + the sheet's own block noise
sk=SK*C.get("handk",.97); rng=np.random.default_rng(1); sk=(np.median(col[good&bd&(W[:,[i for i,x in enumerate(M['jn']) if str(x)[:2]=='el']].sum(1)[f].mean(1)>.6)],0)*1.03 if C.get('sleeve')==2 else sk); cell=(P/.006).astype(int); key=(cell*[73856093,19349663,83492791]).sum(1)%4096; nz=rng.normal(0,1,4096)[key]
col[hand]=sk*(1+.012*nz[hand,None]); good|=hand
# everything unseen: average of the nearest painted texels of the same part, same facing
ccc=col.copy(); isk=(ccc[:,0]-ccc[:,2]>38)&(ccc.mean(1)>85)
if hairfill.any():
    a=np.flatnonzero(hd&good&~isk&(P[:,1]>cy+.12)&(ccc.mean(1)<62)); h_=np.flatnonzero(hairfill); col[h_]=col[a[cKDTree(P[a]).query(P[h_])[1]]]; good|=hairfill
jf=bad&~hairfill
if jf.any():
    a=np.flatnonzero(hd&good&isk&(P[:,1]<cy+.08)); h_=np.flatnonzero(jf); dd,i=cKDTree(P[a]).query(P[h_],k=8); col[h_]=col[a[i]].mean(1); good|=jf
for grp in(hd,~hd&~hand):
    a=np.flatnonzero(grp&good); bb=np.flatnonzero(grp&~good)
    if grp is hd or len(a)==0: pass
    if len(bb) and len(a): a=a[::3]; d,i=cKDTree(np.c_[P[a],Q[a]*.02]).query(np.c_[P[bb],Q[bb]*.02],k=24); w=1/(d+1e-3); col[bb]=(col[a[i]]*w[...,None]).sum(1)/w.sum(1,keepdims=True)
if C.get("sleeve")==2:   # bare arms: even out the baked-in dark undersides
    jw=[i for i,x in enumerate(M["jn"]) if str(x)[:2]=="el"]; fa=np.clip((W[:,jw].sum(1)[f].mean(1)-.25)/.4,0,1)*(bd|hand); L_=col.mean(1); tgt=SK.mean()*.93; warm=(col[:,0]-col[:,2]>18)
    fix=fa*np.clip((tgt*.88-L_)/(tgt*.3),0,1)*(warm|(fa>.8)); col=col*(1-fix[:,None])+SK*.9*(.9+.1*np.clip(L_/tgt,0,1))[:,None]*fix[:,None]
fm=json.load(open("facebox.json"))[n]; fx,fy=(hx0+P[:,0]/k_)/2,(hy-(P[:,1]-cy)/k_)/2; d=np.sqrt(((fx-fm[0])/fm[2])**2+((fy-fm[1])/fm[3])**2); al=np.clip((C.get('fm',1.0)-d)/.12,0,1)*ang(Q[:,2],.12,.4)*hd*occ("F",.01)*~bad
out=np.zeros((R,R,4),np.float32); out[ty,tx,:3]=col.clip(0,255); out[ty,tx,3]=al*255; i=N.distance_transform_edt(tri<0,return_distances=False,return_indices=True); out=out[i[0],i[1]]
Image.fromarray(out[...,:3].astype(np.uint8)).save(f"ps2/out/{n}_tex.png"); Image.fromarray(out[...,3].astype(np.uint8)).save(f"ps2/out/{n}_face.png")
e=tm.edges_unique; NS=NV.copy()
for _ in range(5): A_=NS*1.; np.add.at(A_,e[:,0],NS[e[:,1]]); np.add.at(A_,e[:,1],NS[e[:,0]]); NS=A_/np.linalg.norm(A_,axis=1,keepdims=True)
NV=np.where((part==1)[:,None],NS,NV)
w=W[vm]; top=np.argsort(-w,1)[:,:4]; tw=np.take_along_axis(w,top,1); tw/=tw.sum(1,keepdims=True)
json.dump(dict(name=n,joints=[dict(n=str(a),p=int(b_),x=x.round(4).tolist()) for a,b_,x in zip(M["jn"],M["jp"],M["jx"])],pos=V[vm].round(4).ravel().tolist(),nor=NV[vm].round(3).ravel().tolist(),uv=uv.round(5).ravel().tolist(),uvF=np.c_[(hx0+V[vm,0]/k_)/1024,(hy-(V[vm,1]-cy)/k_)/1024].round(4).ravel().tolist(),idx=ix.ravel().tolist(),si=top.ravel().tolist(),sw=tw.round(3).ravel().tolist(),hand=C["hand"],height=C["height"]),open(f"ps2/out/{n}.json","w")); print(n,"done",round(time.time()-t0),"s")
