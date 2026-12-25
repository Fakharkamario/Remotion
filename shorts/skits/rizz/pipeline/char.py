# paste keyed face frames back on the body, warm light from the window side
import json,numpy as np; from PIL import Image,ImageFilter; from concurrent.futures import ThreadPoolExecutor
U=json.load(open("plan.json"))["unique"]; O=np.asarray(Image.open("cut/felax34.png")).astype(np.float32); H=1240; O=O[:H]; h,w=O.shape[:2]
bx,by,sz=318,0,624; yy,xx=np.mgrid[0:sz,0:sz]
s=lambda a:np.clip(a,0,1); m=s((xx-6)/14)*s((sz-6-xx)/14)*s((505-yy)/30)*s((yy-2)/6)
X=np.arange(w)[None,:,None]/w; light=np.array([1.13,1.05,.95])*(1-X)+np.array([.80,.80,.86])*X
def go(i):
    g=Image.open(f"poses/{i}.png").resize((sz,sz),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6,70,2)); g=np.asarray(g).astype(np.float32)
    ex=g[...,1]-np.maximum(g[...,0],g[...,2]); al=1-s((ex-14)/80); g[...,1]=np.minimum(g[...,1],np.maximum(g[...,0],g[...,2])*1.0+2)
    al=np.asarray(Image.fromarray((al*255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))).astype(np.float32)/255
    o=O.copy(); r=o[by:by+sz,bx:bx+sz]; r[...,:3]=r[...,:3]*(1-m[...,None])+g*m[...,None]; r[...,3]=r[...,3]*(1-m)+al*255*m
    q=o[400:512,770:870]; Y,Z=np.mgrid[400:512,770:870]; cut=np.clip((Z-(838-(Y-425)*.62+5*np.sin(Y*.16)))/5+.5,0,1)*np.clip((Y-412)/16,0,1); q[...,3]*=1-cut*(q[...,:3].max(-1)<120)
    c=o[...,:3]/255; c=c*light; c=np.clip(c,0,1)**.94; o[...,:3]=c*255
    Image.fromarray(o.clip(0,255).astype(np.uint8),"RGBA").save(f"/home/user/Remotion/public/rizz/felax34/{i}.webp",quality=90,method=2)
with ThreadPoolExecutor(3) as p: list(p.map(go,range(len(U)))); print(len(U),"frames")
