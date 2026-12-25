import numpy as np
from PIL import Image, ImageFilter, ImageDraw, ImageOps
def key(im,holes=None,th=243,er=5):
    im=im.convert("RGB"); w,h=im.size; a=np.asarray(im).min(2)
    m=Image.fromarray(((a>th)*255).astype(np.uint8)); p=Image.new("L",(w+2,h+2),255); p.paste(m,(1,1))
    # only background touching top/left/right edges
    ImageDraw.floodfill(p,(0,0),128); bg=np.asarray(p)[1:-1,1:-1]==128
    if holes: x0,y0,x1,y1=holes; q=np.zeros_like(bg); q[y0:y1,x0:x1]=a[y0:y1,x0:x1]>225; bg=bg|q
    fg=Image.fromarray((~bg*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MinFilter(er)).filter(ImageFilter.GaussianBlur(1.2))
    return fg
body=ImageOps.mirror(Image.open("cut/body8.png")); ba=np.asarray(key(body,(380,0,930,300),er=7)).astype(np.float32)/255
W,H=body.size; s=1.2; ox,oy=360,22
hd=Image.open("up/t_b.png").convert("RGB"); hd=hd.crop((4,4,490,474))
ha=key(hd,(0,0,486,330),er=3); _h=np.asarray(hd).astype(np.float32); _d=np.asarray(hd.filter(ImageFilter.MinFilter(9))).astype(np.float32)
_e=np.asarray(Image.fromarray(np.asarray(ha)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(2))).astype(np.float32)/255
_yy,_xx=np.mgrid[0:_h.shape[0],0:_h.shape[1]]; _w=(1-_e)*((_yy<400)&~((_yy>255)&(_xx>105)&(_xx<330)))
hd=Image.fromarray((_h*(1-_w[...,None])+_d*_w[...,None]).astype(np.uint8)); hw,hh=int(hd.width*s),int(hd.height*s)
hd=hd.resize((hw,hh),Image.LANCZOS); ha=np.asarray(ha.resize((hw,hh),Image.LANCZOS)).astype(np.float32)/255
Y,X=np.mgrid[0:hh,0:hw]; u,v=X/s+4,Y/s+4
neck=((u>192)&(u<350)).astype(np.float32); neck=np.asarray(Image.fromarray((neck*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))).astype(np.float32)/255
fade=np.clip((428-v)/36,0,1); lum=np.asarray(hd.convert("L")).astype(np.float32); hair=((u>325)&(v<412)&(lum<75))*np.clip((412-v)/14,0,1)
L0=np.asarray(hd).copy(); wh=(v<330)&(u<130)&(L0.min(2)>110); wh=np.asarray(Image.fromarray((wh*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7)))>0; L0[wh]=(30,23,21); hd=Image.fromarray(L0)
ha0=ha.copy(); ha=ha*np.where(v<378,1,np.minimum(neck,fade))
ha=np.maximum(ha,ha0*hair)
B=np.asarray(body).astype(np.float32); yy,xx=np.mgrid[0:H,0:W]
# drop the small original head: everything above the collar except the neck
keepneck=(xx>566)&(xx<790)&(yy>440); ba=np.where((yy<478)&~keepneck,0,ba); ba=np.where((xx<585)&(yy<492),0,ba); ba=np.where((yy<500)&(xx>785)&(B.min(2)<120),0,ba) 
C=np.zeros((H,W,3),np.float32); A=np.zeros((H,W),np.float32); x0,y0=ox+5,oy+5
L=np.asarray(hd).astype(np.float32); reg=(slice(y0,y0+hh),slice(x0,x0+hw)); C[:]=B; A[:]=ba
al=ha[...,None]; C[reg]=C[reg]*(1-al)+L*al; A[reg]=np.maximum(A[reg]*(1-ha)+ha,ha)
und=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(und)
d.polygon([(770,430),(815,440),(838,500),(800,560),(770,540)],fill=(29,22,19,255)); d.polygon([(566,462),(612,462),(612,560),(572,560)],fill=(112,78,58,255))
U=np.asarray(und.filter(ImageFilter.GaussianBlur(2))).astype(np.float32); ua=U[...,3]/255
na=A+ua*(1-A); C=np.where(na[...,None]>0,(C*A[...,None]+U[...,:3]*(ua*(1-A))[...,None])/np.maximum(na,1e-4)[...,None],C); A=na
o=np.dstack([C,A*255]).clip(0,255).astype(np.uint8); o=Image.fromarray(o,"RGBA"); o.save("cut/felax34.png")
g=Image.new("RGB",(W,H),"#00a040"); g.paste(o,(0,0),o); g.crop((150,0,1250,1300)).save("cut/felax34_prev.jpg",quality=90)
