import numpy as np, onnxruntime as o, sys, time
from PIL import Image, ImageFilter
so=o.SessionOptions(); so.intra_op_num_threads=1
s=o.InferenceSession("up/esr.onnx",so,providers=["CPUExecutionProvider"]); inp=s.get_inputs()[0]
def up(im,tile=48,pad=8):
    a=np.asarray(im.convert("RGB"),np.float32)/255; h,w=a.shape[:2]; out=np.zeros((h*4,w*4,3),np.float32)
    p=np.pad(a,((pad,pad+tile),(pad,pad+tile),(0,0)),mode="edge"); T=tile+2*pad
    for y in range(0,h,tile):
        for x in range(0,w,tile):
            t=p[y:y+T,x:x+T].transpose(2,0,1)[None]
            r=s.run(None,{inp.name:t})[0][0].transpose(1,2,0)[pad*4:-pad*4,pad*4:-pad*4]
            hh,ww=min(tile,h-y)*4,min(tile,w-x)*4; out[y*4:y*4+hh,x*4:x*4+ww]=r[:hh,:ww]
    return Image.fromarray((out.clip(0,1)*255).astype(np.uint8))
if __name__=="__main__":
    print(inp.name,inp.shape); im=Image.open("art/felax.png").convert("RGB").crop((1264,62,1516,300)); t=time.time()
    v=[im.filter(ImageFilter.GaussianBlur(.9)), im.resize((126,119),Image.BOX), im.resize((168,159),Image.LANCZOS)]
    sh=Image.new("RGB",(1512,476)); 
    for i,x in enumerate(v): u=up(x); u.save(f"up/t{i}.png"); sh.paste(u.resize((504,476),Image.LANCZOS),(i*504,0))
    sh.save("up/sheet.jpg",quality=92); print("s",time.time()-t)
