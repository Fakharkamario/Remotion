# sheet panels -> cleaned, enlarged textures: tex/<name>_{hf,hs,hb,bf,bb}.png  (head front/side/back, body front/back)
import sys; from esr import *; from scipy import ndimage as N
P={"felax":dict(hs=(1044,358,1257,568),hb=(1300,358,1513,568),bb=(255,62,441,496)),"marlon":dict(hs=(1274,22,1524,260),hb=(1326,312,1521,502),bb=(295,59,426,424)),
"sophia":dict(hs=(1272,16,1524,256),hb=(1324,312,1524,503),bb=(293,60,427,426)),"mia":dict(hs=(1272,16,1523,260),hb=(1327,310,1523,504),bb=(297,59,436,426)),"andrew":dict(hs=(1270,16,1524,259),hb=(1324,311,1524,503),bb=(292,60,426,426))}
n=sys.argv[1]; im=Image.open(f"art/{n}.png").convert("RGB")
def bleed(u,th=236):
    a=np.asarray(u); w=a.min(2)>th; l,_=N.label(w); e=set(np.r_[l[0],l[-1],l[:,0],l[:,-1]])-{0}; bg=np.isin(l,list(e)); bg=N.binary_dilation(bg,iterations=5)
    i=N.distance_transform_edt(bg,return_distances=False,return_indices=True); c=a[i[0],i[1]].astype(np.float32); s=N.gaussian_filter(c,(4,4,0)); c=np.where(bg[...,None],s,c)
    return Image.fromarray(c.astype(np.uint8)),Image.fromarray(((~bg)*255).astype(np.uint8))
def save(k,src): u=up(src); f,m=bleed(u); f.save(f"tex/{n}_{k}.png"); m.save(f"tex/{n}_{k}_m.png"); print(n,k,u.size,flush=True)
half=lambda i,s=.5:i.resize((int(i.width*s),int(i.height*s)),Image.BOX)
h=Image.open(f"gen/in/{n}_head.png"); save("hf",h.resize((144,144),Image.BOX) if n!="x" else h)
for k in("hs","hb"): save(k,half(im.crop(P[n][k])))
b=Image.open(f"gen/in/{n}_body.png").resize((384,384),Image.LANCZOS); save("bf",b.filter(ImageFilter.GaussianBlur(.4)))
save("bb",im.crop(P[n]["bb"]).filter(ImageFilter.GaussianBlur(.6)))
