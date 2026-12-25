# image -> 3D shape on CPU with TripoSG. usage: tsg.py name steps tokens  (gen/in/<name>.png on white, square)
import sys,time,os,numpy as np,torch; sys.path.insert(0,"gen/TripoSG")
from PIL import Image
from triposg.schedulers.scheduling_rectified_flow import RectifiedFlowScheduler as FlowMatchEulerDiscreteScheduler
from transformers import Dinov2Model,BitImageProcessor
from triposg.models.transformers import TripoSGDiTModel
torch.set_grad_enabled(False); torch.set_num_threads(4)
W="gen/w"; steps,tok=int(sys.argv[2]),int(sys.argv[3]); names=sys.argv[1].split(","); dt=torch.bfloat16
fe=BitImageProcessor.from_pretrained(W+"/feature_extractor_dinov2"); enc=Dinov2Model.from_pretrained(W+"/image_encoder_dinov2")
emb={n:enc(fe(Image.open(f"gen/in/{n}.png").convert("RGB"),return_tensors="pt").pixel_values).last_hidden_state.to(dt) for n in names}; del enc
t=time.time(); net=TripoSGDiTModel.from_pretrained(W+"/transformer",torch_dtype=dt,low_cpu_mem_usage=True).eval(); print("loaded",round(time.time()-t),flush=True)
for n in names:
    sch=FlowMatchEulerDiscreteScheduler.from_pretrained(W+"/scheduler"); sch.set_timesteps(steps)
    c=torch.cat([torch.zeros_like(emb[n]),emb[n]]); x=torch.randn((1,tok,net.config.in_channels),generator=torch.Generator().manual_seed(42))
    for i,ts in enumerate(sch.timesteps):
        t=time.time(); v=net(torch.cat([x,x]).to(dt),ts.expand(2).to(dt),encoder_hidden_states=c,return_dict=False)[0].float(); u,w=v.chunk(2)
        x=sch.step(u+7*(w-u),ts,x,return_dict=False)[0]; print(n,i,round(time.time()-t,1),flush=True)
    torch.save(x,f"gen/{n}.lat")
