# light Wan2.2 decoder (weights: lightx2v lighttaew2_2, Apache-2.0). python tae.py vid/x.pt outdir
import sys,time,os,torch,numpy as np,torch.nn as nn,torch.nn.functional as F; from safetensors.torch import load_file
conv=lambda a,b,**k:nn.Conv2d(a,b,3,padding=1,**k)
class Mem(nn.Module):
    def __init__(s,a,b): super().__init__(); s.conv=nn.Sequential(conv(a*2,b),nn.ReLU(True),conv(b,b),nn.ReLU(True),conv(b,b)); s.skip=nn.Conv2d(a,b,1,bias=False) if a!=b else nn.Identity(); s.act=nn.ReLU(True)
    def forward(s,x): p=torch.cat([torch.zeros_like(x[:1]),x[:-1]]); return s.act(s.conv(torch.cat([x,p],1))+s.skip(x))
class Grow(nn.Module):
    def __init__(s,a,k): super().__init__(); s.k=k; s.conv=nn.Conv2d(a,a*k,1,bias=False)
    def forward(s,x): n,c,h,w=x.shape; return s.conv(x).reshape(-1,c,h,w)
class Cl(nn.Module):
    def forward(s,x): return torch.tanh(x/3)*3
def dec(sd):
    k=sorted({int(q.split(".")[1]) for q in sd}); n=[sd["decoder.1.weight"].shape[0]]; g=lambda i:sd[f"decoder.{i}.weight"].shape
    a,b,c,d=g(1)[0],g(8)[0],g(14)[0],g(20)[0]; tg=[sd[f"decoder.{i}.conv.weight"].shape[0]//sd[f"decoder.{i}.conv.weight"].shape[1] for i in(7,13,19)]
    return nn.Sequential(Cl(),conv(g(1)[1],a),nn.ReLU(True),Mem(a,a),Mem(a,a),Mem(a,a),nn.Upsample(scale_factor=2),Grow(a,tg[0]),conv(a,b,bias=False),Mem(b,b),Mem(b,b),Mem(b,b),nn.Upsample(scale_factor=2),Grow(b,tg[1]),conv(b,c,bias=False),Mem(c,c),Mem(c,c),Mem(c,c),nn.Upsample(scale_factor=2),Grow(c,tg[2]),conv(c,d,bias=False),nn.ReLU(True),conv(d,g(22)[0]))
def load(p="lt.safetensors"):
    sd={k:v.float() for k,v in load_file(p).items() if k.startswith("decoder.")}; m=dec(sd); m.load_state_dict({k[8:]:v for k,v in sd.items()}); return m.eval()
@torch.no_grad()
def decode(m,x):
    y=m(x[0].permute(1,0,2,3).float()); y=F.pixel_shuffle(y,2) if y.shape[1]==12 else y; return (y[3:].clamp(0,1)*255).round().byte().permute(0,2,3,1).numpy()
if __name__=="__main__":
    from PIL import Image; t=time.time(); torch.set_num_threads(4); y=decode(load(),torch.load(sys.argv[1])); os.makedirs(sys.argv[2],exist_ok=True)
    for i,f in enumerate(y): Image.fromarray(f).save(f"{sys.argv[2]}/{i:03d}.png")
    print(y.shape,round(time.time()-t,1),"s")
