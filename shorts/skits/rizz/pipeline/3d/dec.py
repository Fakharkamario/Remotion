# latent -> mesh: coarse 64^3 occupancy, then refine only near the surface to 256^3. usage: dec.py name [faces]
import sys,time,numpy as np,torch,trimesh,fast_simplification as fs; sys.path.insert(0,"gen/TripoSG")
from skimage import measure; from scipy import ndimage as N
from triposg.models.autoencoders import TripoSGVAEModel
torch.set_grad_enabled(False); n=sys.argv[1]; F=int(sys.argv[2]) if len(sys.argv)>2 else 30000
torch.set_num_threads(int(sys.argv[3]) if len(sys.argv)>3 else 2); t=time.time()
v=TripoSGVAEModel.from_pretrained("gen/w/vae",torch_dtype=torch.bfloat16).eval(); z=torch.load(f"gen/{n}.lat").to(torch.bfloat16)
B=1.005
def ev(ix,R): # ix: (k,3) int grid index at resolution R
    p=torch.from_numpy(ix.astype(np.float32)/R*2*B-B)[None]; o=[v.decode(z,sampled_points=c).sample.float()[0,:,0].numpy() for c in p.split(60000,1)]; return np.concatenate(o)
import os
CF=f"gen/{n}.field.npy"; NEW=not os.path.exists(CF) or os.path.getmtime(CF)<os.path.getmtime(f"gen/{n}.lat")
def field():
  R=64; g=np.stack(np.meshgrid(*[np.arange(R+1)]*3,indexing="ij"),-1).reshape(-1,3); O=ev(g,R).reshape(R+1,R+1,R+1); print("logit pct",np.percentile(O,[1,10,50,90,99]).round(3),"coarse",round(time.time()-t),flush=True)
  for R in (128,256):
      U=N.zoom(O,(R+1)/O.shape[0],order=1,grid_mode=False,mode="nearest"); s=O>0; e=N.binary_dilation(s,iterations=1)&~N.binary_erosion(s,iterations=1)
      m=np.kron(e[:-1,:-1,:-1],np.ones((2,2,2),bool)); M=np.zeros(U.shape,bool); M[:-1,:-1,:-1]=m; M=N.binary_dilation(M,iterations=1)
      U[M]=ev(np.argwhere(M),R); O=U; print(R,int(M.sum()),round(time.time()-t),flush=True)
  return O
R=256
if NEW: O=field(); np.save(CF,O.astype(np.float16))
O=-np.load(CF).astype(np.float32) # now inside > 0
# the model often returns eggshells thinner than a voxel: seal along the soft shell, put a lid on the cut bottom, fill solid
sh=O>-2; vol=0
for k in(2,5,8,11,14):
    D=N.distance_transform_edt(~np.pad(O>-6,k+2)); g=D<=k; w=(N.distance_transform_edt(g)>k)[k+2:-k-2,k+2:-k-2,k+2:-k-2]|(O>-6)
    lo=int(np.argmax(w.any((0,2))))+3; w[:,lo+3]=True; w[:,:lo+3]=False
    f=N.binary_fill_holes(np.pad(w,1))[1:-1,1:-1,1:-1]; ins=f&~w; L,m=N.label(ins); 
    if m: c=np.bincount(L.ravel())[1:]; ins=np.isin(L,np.flatnonzero(c>2000)+1)
    v_=int(ins.sum()); print("bridge",k,"shell",int(w.sum()),"inside",v_)
    if v_>.02*O.size or (k==2 and (O>0).mean()>.05): break
# grow the inside back out to the real surface; the shell itself stops it
gr=N.binary_dilation(ins,iterations=2,mask=f&~sh) if v_ else ins; sol=gr|sh; sol=N.binary_closing(sol,iterations=1)
G=np.where(gr,1.,np.clip((O+2)/3,-1,1)); G=np.where(sol&(G<0),.3,G)
G[:,:lo]=-1; G[[0,-1]]=-1; G[:,[0,-1]]=-1; G[:,:,[0,-1]]=-1; O=N.gaussian_filter(G,.9)
V,T,_,_=measure.marching_cubes(O,0); V=V/R*2*B-B; T=T[:,::-1]
m=trimesh.Trimesh(V,T); c=m.split(only_watertight=False); m=max(c,key=lambda q:len(q.faces)); trimesh.smoothing.filter_taubin(m,lamb=.5,nu=.53,iterations=14 if n in('marlon_head','andrew_head') else 4); a,b=fs.simplify(m.vertices.astype(np.float32),m.faces.astype(np.int32),target_count=F)
m=trimesh.Trimesh(a,b); m.fix_normals(); m.export(f"gen/{n}.ply"); print(n,len(m.vertices),len(m.faces),m.bounds.round(2).tolist(),"s",round(time.time()-t))
