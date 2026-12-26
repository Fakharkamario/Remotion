# side panel (left) beside the mesh's own side shape (right), both with a 0..1 grid
import json,numpy as np,trimesh; from PIL import Image,ImageDraw
G=json.load(open("ps2/panels.json")); rows=[]
for n in("felax","marlon","andrew","sophia","mia"):
    p=Image.open(f"art/{n}.png").convert("RGB").crop(G[n]["hs"]); w0,h0=p.size; p=p.resize((500,int(500*h0/w0)),Image.LANCZOS).crop((0,0,500,500)); d=ImageDraw.Draw(p)
    for i in range(1,10): d.line((i*50,0,i*50,500),fill=(255,0,0) if i==5 else (90,160,255)); d.line((0,i*h0*500/w0/10,500,i*h0*500/w0/10),fill=(255,0,0) if i==5 else (90,160,255))
    M=np.load(f"ps2/out/{n}_mesh.npz"); V,T=M["V"],M["T"]; cy=float(M["cy"]); H0,H1=M["hb"]; N=trimesh.Trimesh(V,T,process=False).face_normals
    I=np.full((500,500,3),255.); Z=np.full((500,500),-9.); s=500/.36; zc=(H0[2]+H1[2])/2; px=250-(V[:,2]-zc)*s; py=430-(V[:,1]-cy)*s; A=np.c_[px,py][T]
    for k in np.flatnonzero((N[:,0]>0)&(A.min(1)<500).all(1)&(A.max(1)>0).all(1)):
        B=A[k]; x0,y0=np.maximum(np.ceil(B.min(0)).astype(int),0); x1,y1=np.minimum(np.floor(B.max(0)).astype(int),499)
        if x1<x0 or y1<y0: continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); a=(B[1,0]-B[0,0])*(B[2,1]-B[0,1])-(B[2,0]-B[0,0])*(B[1,1]-B[0,1])
        if abs(a)<1e-9: continue
        b=((X-B[0,0])*(B[2,1]-B[0,1])-(B[2,0]-B[0,0])*(Y-B[0,1]))/a; c=((B[1,0]-B[0,0])*(Y-B[0,1])-(X-B[0,0])*(B[1,1]-B[0,1]))/a; g=(b>=0)&(c>=0)&(b+c<=1); z=(1-b-c)*V[T[k,0],0]+b*V[T[k,1],0]+c*V[T[k,2],0]; g&=z>Z[Y,X]; Z[Y[g],X[g]]=z[g]; I[Y[g],X[g]]=60+180*max(0,N[k]@np.array([.6,.6,.52]))
    q=Image.fromarray(I.astype(np.uint8)); d=ImageDraw.Draw(q)
    for i in range(-3,4): d.line((250+i*.05*s,0,250+i*.05*s,500),fill=(255,0,0) if i==0 else (90,160,255))
    for i in range(-1,7): d.line((0,430-i*.05*s,500,430-i*.05*s),fill=(255,0,0) if i==0 else (90,160,255))
    o=Image.new("RGB",(1000,500)); o.paste(p,(0,0)); o.paste(q,(500,0)); rows.append(o); print(n,"zc %.3f"%zc,"hb",H0.round(3),H1.round(3),"cy %.3f"%cy)
o=Image.new("RGB",(2000,1500)); [o.paste(r,((i%2)*1000,(i//2)*500)) for i,r in enumerate(rows)]; o.save("chk/side.jpg")
