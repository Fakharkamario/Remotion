# quick shaded turnaround with a numpy z-buffer point splat; view.py out.jpg mesh...
import sys,numpy as np,trimesh; from PIL import Image
rows=[]
for f in sys.argv[2:]:
    m=trimesh.load(f,process=False); p,i=trimesh.sample.sample_surface(m,900000,seed=1); n=m.face_normals[i]*(1 if m.volume>0 else -1); r=[]
    for a in (0,40,90,180,270):
        c,s=np.cos(np.radians(a)),np.sin(np.radians(a)); R=np.array([[c,0,s],[0,1,0],[-s,0,c]]); q=p@R.T; k=n@R.T
        S=380; x=((q[:,0]+1)/2*S).astype(int).clip(0,S-1); y=((1-q[:,1])/2*S).astype(int).clip(0,S-1); o=np.argsort(q[:,2]); im=np.full((S,S),20,np.uint8); im[y[o],x[o]]=(40+200*np.clip(k[o]@np.array([.4,.5,.77]),0,1)).astype(np.uint8); r.append(im)
    rows.append(np.hstack(r))
Image.fromarray(np.vstack(rows)).save(sys.argv[1])
