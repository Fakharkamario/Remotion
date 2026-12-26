# quick software turntable: turn.py name [closeup 0/1]  -> ps2/out/<name>_turn.jpg
import sys,json,numpy as np; from PIL import Image
n=sys.argv[1]; D=json.load(open(f"ps2/out/{n}.json")); V=np.array(D["pos"]).reshape(-1,3); T=np.array(D["idx"]).reshape(-1,3); U=np.array(D["uv"]).reshape(-1,2); NN=np.array(D["nor"]).reshape(-1,3); tex=np.asarray(Image.open(f"ps2/out/{n}_tex.png")).astype(float); R=tex.shape[0]
J={j["n"]:np.array(j["x"]) for j in D["joints"]}; rows=[]
for ctr,sz in((J["head"]+[0,.10,0],.42),(J["chest"]+[0,-.02,0],1.5)):
    W=440; row=[]
    for a in(0,40,85,135,180,-60):
        t=np.radians(a); M=np.array([[np.cos(t),0,np.sin(t)],[0,1,0],[-np.sin(t),0,np.cos(t)]]); p=(V-ctr)@M.T; q=NN@M.T; s=W/sz; x=p[:,0]*s+W/2; y=W/2-p[:,1]*s; Z=np.full((W,W),-9.); I=np.full((W,W,3),150.)
        A=np.c_[x,y][T]; ar=(A[:,1,0]-A[:,0,0])*(A[:,2,1]-A[:,0,1])-(A[:,2,0]-A[:,0,0])*(A[:,1,1]-A[:,0,1])
        for k in np.flatnonzero((ar<-1e-6)&(A.max(1)>0).all(1)&(A.min(1)<W).all(1)):
            B=A[k]; x0,y0=np.maximum(np.ceil(B.min(0)).astype(int),0); x1,y1=np.minimum(np.floor(B.max(0)).astype(int),W-1)
            if x1<x0 or y1<y0: continue
            X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); b=((X-B[0,0])*(B[2,1]-B[0,1])-(B[2,0]-B[0,0])*(Y-B[0,1]))/ar[k]; c=((B[1,0]-B[0,0])*(Y-B[0,1])-(X-B[0,0])*(B[1,1]-B[0,1]))/ar[k]; g=(b>=-1e-4)&(c>=-1e-4)&(b+c<=1.0001)
            if not g.any(): continue
            w=np.stack([1-b[g]-c[g],b[g],c[g]],1); z=w@p[T[k],2]; yy,xx=Y[g],X[g]; h=z>Z[yy,xx]; yy,xx,w=yy[h],xx[h],w[h]; Z[yy,xx]=z[h]; uv=w@U[T[k]]; nn=w@q[T[k]]; l=.62+.45*np.clip(nn@np.array([.35,.5,.79])/np.linalg.norm(nn,axis=1),0,1); I[yy,xx]=tex[np.clip((uv[:,1]*R).astype(int),0,R-1),np.clip((uv[:,0]*R).astype(int),0,R-1)]*l[:,None]
        row.append(I)
    rows.append(np.hstack(row))
Image.fromarray(np.vstack(rows).clip(0,255).astype(np.uint8)).save(f"ps2/out/{n}_turn.jpg",quality=92)
