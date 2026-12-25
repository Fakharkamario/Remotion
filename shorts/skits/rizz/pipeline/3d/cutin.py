import numpy as np; from PIL import Image,ImageDraw; from scipy import ndimage as N
B={"felax":((535,66,1036,768),(992,64,1236,298),[(600,60,610,322),(600,346,610,505),(955,615,1040,768),(985,55,1040,305),(1034,340,1040,768)]),
"marlon":((585,66,1096,750),(1020,24,1252,260),[(680,50,688,322),(550,425,688,432),(1100,300,1110,510),(1010,10,1100,268),(985,548,1096,760),(550,480,690,760)]),
"sophia":((585,66,1096,750),(1016,17,1252,257),[(680,50,688,322),(550,425,688,432),(1008,8,1100,264),(985,548,1096,760),(550,480,690,760)]),
"mia":((585,60,1096,752),(1018,17,1251,260),[(680,50,688,322),(550,425,688,432),(1010,8,1100,268),(985,548,1096,760),(550,480,690,760)]),
"andrew":((578,60,1100,750),(1017,17,1249,259),[(680,50,689,322),(550,425,689,432),(1008,8,1100,266),(980,548,1100,760),(550,480,692,760)])}
sh=Image.new("RGB",(2000,800),"white")
for i,(n,(b,h,er)) in enumerate(B.items()):
    im=Image.open(f"art/{n}.png").convert("RGB"); hd=im.crop(h); d=ImageDraw.Draw(im)
    for e in er: d.rectangle(e,fill="white")
    ax,t={"felax":(787,70),"marlon":(842,82),"sophia":(840,56),"mia":(840,58),"andrew":(843,106)}[n]
    p=np.asarray(im).copy(); y0,y1=60,430
    if n=="andrew":
        r=np.random.default_rng(1); q=p[270:310,783:905]; H,W0=268-226,905-781; p[226:268,781:905]=np.vstack([q,q])[:H,:].repeat(1,0)[:, np.r_[0:122,120:122]]
    if n=="mia": pass
    p[y0:y1,b[0]-20:ax-t]=255; src=p[y0:y1,ax+t+1:min(1100 if n!="felax" else 1034,ax+t+1+330)][:,::-1]; p[y0:y1,ax-t-src.shape[1]:ax-t]=src
    im=Image.fromarray(p); b=(ax-275,b[1],ax+275,b[3]); d=ImageDraw.Draw(im); d.rectangle((1096 if n!="felax" else 1036,60,1130,768),fill="white")
    if n=="felax": d.rectangle((ax-275,440,ax-110,768),fill="white")
    else: d.rectangle((ax-275,440,ax-115,768),fill="white")
    a=np.asarray(im.crop(b)); m=a.min(2)<232; l,_=N.label(m,np.ones((3,3))); k=l==np.bincount(l[l>0]).argmax(); k=N.binary_fill_holes(k)|k
    # keep true holes (between legs / arms) white
    k&=~((a.min(2)>=240)&N.binary_erosion(a.min(2)>=240,iterations=2)); a=np.where(k[...,None],a,255).astype(np.uint8)
    for nm,c in((n+"_body",Image.fromarray(a)),(n+"_head",hd)):
        w,q=c.size; s=int(max(w,q)*(1.1 if "body" in nm else 1.12)); o=Image.new("RGB",(s,s),"white"); o.paste(c,((s-w)//2,(s-q)//2)); o=o.resize((1024,1024),3); o.save(f"gen/in/{nm}.png"); sh.paste(o.resize((400,400)),(i*400,400*("head" in nm)))
sh.save("gen/in.jpg",quality=90)
