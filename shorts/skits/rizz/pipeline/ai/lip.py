# lip sync on moving video: lip.py shot who [side l|r] [threads] ; vid/mNN/*.png -> vid/mNN_l/*.png
# Keeps the head/eye motion of every frame, replaces only the lip part of the expression.
import sys,os,json,glob,shutil,numpy as np,cv2,onnxruntime as o; from PIL import Image,ImageFilter
os.chdir(os.path.dirname(os.path.abspath(__file__))); sh,who=sys.argv[1:3]; side=sys.argv[3] if len(sys.argv)>3 else ""; so=o.SessionOptions(); so.intra_op_num_threads=int(sys.argv[4]) if len(sys.argv)>4 else 4
J=next(j for j in json.load(open("mj.json")) if j["id"]=="m"+sh); C=json.load(open("../cues.json")); L=lambda f:o.InferenceSession(f"../lp/{f}.onnx",so,providers=["CPUExecutionProvider"])
F,M,St,W=map(L,["appearance_feature_extractor","motion_extractor","stitching","warping_spade"])
fs=sorted(glob.glob(f"vid/m{sh}/*.png")); im=[np.asarray(Image.open(f).convert("RGB")) for f in fs]; H,Wd=im[0].shape[:2]; det=cv2.FaceDetectorYN.create("yunet.onnx","",(Wd,H),.5,.3,50)
bx=[]; last=None
for a in im:
    d=det.detect(a[:,:,::-1].copy())[1]; d=[] if d is None else [q for q in d]
    if d and last is None: d=sorted(d,key=lambda q:q[0]+q[2]/2 if side else -q[2]*q[3]); q=d[-1] if side=="r" else d[0]
    elif d: q=min(d,key=lambda q:abs(q[0]+q[2]/2-last[0])+abs(q[1]+q[3]/2-last[1])); q=q if abs(q[0]+q[2]/2-last[0])<last[2] else None
    else: q=None
    if q is not None: last=(q[0]+q[2]/2,q[1]+q[3]/2,max(q[2],q[3]))
    bx.append(last)
if last is None: sys.exit(f"{sh}: no face")
bx=np.array([b or next(x for x in bx if x) for b in bx],float); k=np.array([1,2,3,2,1.])/9; bx=np.stack([np.convolve(np.pad(bx[:,i],2,"edge"),k,"valid") for i in range(3)],1); size=np.median(bx[:,2])*2.0
def deg(v): v=np.exp(v-v.max()); v/=v.sum(); return float((v*np.arange(66)).sum()*3-97.5)
def R(p,y,r):
    p,y,r=np.radians([p,y,r]);c,n=np.cos,np.sin
    X=np.array([[1,0,0],[0,c(p),-n(p)],[0,n(p),c(p)]]);Y=np.array([[c(y),0,n(y)],[0,1,0],[-n(y),0,c(y)]]);Z=np.array([[c(r),-n(r),0],[n(r),c(r),0],[0,0,1]]); return (Z@Y@X).T
def mot(x): p,y,r,t,e,s,kp=M.run(None,{"img":x}); return deg(p),deg(y),deg(r),t,e.reshape(1,21,3),s,kp.reshape(1,21,3)
prep=lambda c:np.asarray(c.resize((256,256),Image.LANCZOS),np.float32).transpose(2,0,1)[None]/255
# closed-mouth lips of this character, from the sheet's front face
rf=Image.open(f"refs/{who}.png").crop((0,0,320,320)); E0=mot(prep(rf))[4]; LIP=[6,12,14,17,19,20]
V=dict(c=(0,0),b=(0,0),s=(22,0),m=(42,0),l=(68,0),x=(92,0),r=(30,34)); FC=C["face"][who]; EN=C["env"][who]
def tgt(t):
    q=t*15; i=int(q); w=q-i; a,b=(np.array(V.get(FC[min(len(FC)-1,j)][-1],(0,0)),float) for j in(i,i+1)); return a*(1-w)+b*w
T=[J["a"]+(i-J.get("off",0))/24+.02 for i in range(len(im))]; ln=[l for l in C["lines"] if l["who"]==who and l["s"]<J["b"] and l["e"]>J["a"]]
out=f"vid/m{sh}_l"; shutil.rmtree(out,ignore_errors=True); os.makedirs(out); only=os.environ.get("ONLY"); only=set(map(int,only.split(","))) if only else None
for i,a in enumerate(im):
    if only and i not in only: continue
    t=T[i]; w=max([np.clip(min((t-l["s"]+.15)/.12,(l["e"]+.2-t)/.15),0,1) for l in ln] or [0]); w=max(w,.55 if not ln else 0)
    if t>J["b"]+.1 : break
    if w<=0 and ln: w=.8   # not speaking: keep the lips shut
    cx,cy,_=bx[i]; cy-=size*.04; x0,y0=int(cx-size/2),int(cy-size/2); S=int(size); I=Image.fromarray(a); c=I.crop((x0,y0,x0+S,y0+S)); x=prep(c); p,y,r,tt,e,s,kp=mot(x)
    mo,wo=tgt(t); g=e.copy(); g[0,LIP]=E0[0,LIP]
    g[0,19,1]+=mo*.001; g[0,19,2]+=mo*.0001; g[0,17,1]-=mo*.0001; g[0,14,1]+=wo*.001; g[0,17,2]-=wo*.0005; g=e*(1-w)+g*w; Rm=R(p,y,r)
    def K(ex): q=s[0,0]*(kp@Rm+ex); q[...,:2]+=tt[:,None,:2]; return q.astype(np.float32)
    xs,xd=K(e),K(g); f=F.run(None,{"img":x})[0]; z=St.run(None,{"input":np.concatenate([xs.reshape(1,-1),xd.reshape(1,-1)],1)})[0]; xd=xd+z[:,:63].reshape(1,21,3); xd[...,:2]+=z[:,63:65].reshape(1,1,2)
    G=W.run(None,{"feature_3d":f,"kp_driving":xd.astype(np.float32),"kp_source":xs})[0]; G=Image.fromarray((G[0].transpose(1,2,0).clip(0,1)*255).astype(np.uint8)).resize((S,S),Image.LANCZOS)
    m=np.zeros((S,S),np.float32); cv2.ellipse(m,(S//2,int(S*.62)),(int(S*.24),int(S*.20)),0,0,360,1,-1); m=cv2.GaussianBlur(m,(0,0),S*.035); I.paste(G,(x0,y0),Image.fromarray((m*255).astype(np.uint8))); I.save(f"{out}/{i:03d}.png")
print(sh,who,len(os.listdir(out)),"frames")
