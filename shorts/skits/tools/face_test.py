"""Pose test: python face_test.py image.png centre_x centre_y crop_size  (LP_MODELS = folder of LivePortrait .onnx files)"""
import os
import numpy as np, onnxruntime as o, time, sys
from PIL import Image, ImageFilter
name,cx,cy,sz=sys.argv[1],*map(int,sys.argv[2:5])
so=o.SessionOptions(); so.intra_op_num_threads=2
L=lambda f:o.InferenceSession(os.path.join(os.environ["LP_MODELS"],f+".onnx"),so,providers=["CPUExecutionProvider"])
F,M,St,W=map(L,["appearance_feature_extractor","motion_extractor","stitching","warping_spade"])
im=Image.open(name).convert("RGB"); box=(cx-sz//2,cy-sz//2,cx+sz//2,cy+sz//2)
x=np.asarray(im.crop(box).resize((256,256),Image.LANCZOS),np.float32).transpose(2,0,1)[None]/255
f=F.run(None,{"img":x})[0]; p,y,r,t,e,s,kp=M.run(None,{"img":x})
def deg(v): v=np.exp(v-v.max()); v/=v.sum(); return float((v*np.arange(66)).sum()*3-97.5)
p,y,r=map(deg,(p,y,r)); kp=kp.reshape(1,21,3); e=e.reshape(1,21,3); print(name,"pose",p,y,r)
def R(p,y,r):
    p,y,r=np.radians([p,y,r]);c,n=np.cos,np.sin
    X=np.array([[1,0,0],[0,c(p),-n(p)],[0,n(p),c(p)]]);Y=np.array([[c(y),0,n(y)],[0,1,0],[-n(y),0,c(y)]]);Z=np.array([[c(r),-n(r),0],[n(r),c(r),0],[0,0,1]])
    return (Z@Y@X).T
def K(p,y,r,e):
    k=s[0,0]*(kp@R(p,y,r)+e); k[...,:2]+=t[:,None,:2]; return k.astype(np.float32)
xs=K(p,y,r,e)
def drive(mouth=0,woo=0,smile=0,eyes=0,brow=0,dp=0,dy=0,dr=0):
    d=np.zeros((1,21,3),np.float32)
    def a(i,j,v): d[0,i,j]+=v
    a(19,1,mouth*.001);a(19,2,mouth*.0001);a(17,1,-mouth*.0001)
    a(14,1,woo*.001);a(3,1,-woo*.0005);a(7,1,-woo*.0005);a(17,2,-woo*.0005)
    a(20,1,-smile*.01);a(14,1,-smile*.02);a(17,1,smile*.0065);a(17,2,smile*.003)
    for i,v in((13,.00275),(16,.00275),(3,.0035),(7,.0035)):a(i,1,-smile*v)
    a(11,1,-eyes*.001);a(13,1,eyes*.0003);a(15,1,-eyes*.001);a(16,1,eyes*.0003);a(1,1,-eyes*.00025);a(2,1,eyes*.00025)
    a(1,1,brow*.001);a(2,1,-brow*.001)
    return K(p+dp-mouth*.05,y+dy,r+dr,e+d)
def stitch(xd):
    o_=St.run(None,{"input":np.concatenate([xs.reshape(1,-1),xd.reshape(1,-1)],1)})[0]
    xd=xd+o_[:,:63].reshape(1,21,3); xd[...,:2]+=o_[:,63:65].reshape(1,1,2); return xd
m=Image.new("L",(sz,sz),0); b=sz//10; m.paste(255,(b,b,sz-b,sz-b)); m=m.filter(ImageFilter.GaussianBlur(b/2.5))
out=[im];T=[]
for q in [dict(mouth=60),dict(mouth=110,brow=10),dict(woo=12,mouth=20),dict(smile=1.0),dict(eyes=-18),dict(dy=12,dp=-5),dict(dy=-12,mouth=50)]:
    t0=time.time(); g=W.run(None,{"feature_3d":f,"kp_driving":stitch(drive(**q)).astype(np.float32),"kp_source":xs})[0]; T.append(time.time()-t0)
    g=Image.fromarray((g[0].transpose(1,2,0).clip(0,1)*255).astype(np.uint8)).resize((sz,sz),Image.LANCZOS)
    c=im.copy(); c.paste(g,box[:2],m); out.append(c)
print("sec/frame",np.round(T,2))
w,h=512,384; sh=Image.new("RGB",(w*4,h*2))
for i,c in enumerate(out): sh.paste(c.resize((w,h)),((i%4)*w,(i//4)*h))
sh.save(name[:-4]+"_sheet.jpg",quality=90)
