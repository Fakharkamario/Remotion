# image -> video with the 3-step distilled model. wgen.py jobs.json ; job={id,img,frames,seed}
import sys,json,time,os,torch,numpy as np,tae; from diffusers import WanTransformer3DModel,AutoencoderKLWan; from PIL import Image
torch.set_num_threads(4); torch.set_grad_enabled(False); B=torch.bfloat16; W,H=768,576
v=AutoencoderKLWan.from_pretrained("fwan/vae",torch_dtype=B).eval(); T=WanTransformer3DModel.from_pretrained("fwan/transformer",torch_dtype=B).eval(); E=torch.load("wemb.pt")
c=v.config; mean=torch.tensor(c.latents_mean).view(1,-1,1,1,1); std=torch.tensor(c.latents_std).view(1,-1,1,1,1); TS=[1000,757,522]; TD=tae.load()
for j in json.load(open(sys.argv[1])):
    o=f"vid/{j['id']}"; os.makedirs("vid",exist_ok=True)
    if os.path.exists(o+".pt"): continue
    t0=time.time(); im=Image.open(j["img"]).convert("RGB").resize((W,H),Image.LANCZOS); x=torch.from_numpy(np.asarray(im).copy()).permute(2,0,1)[None,:,None].float()/127.5-1
    z=(v.encode(x.to(B)).latent_dist.mode().float()-mean)/std; F=(j.get("frames",49)-1)//4+1; g=torch.Generator().manual_seed(j.get("seed",1)); sh=(1,z.shape[1],F,z.shape[3],z.shape[4]); m=torch.ones(1,1,F,sh[3],sh[4]); m[:,:,0]=0; x=torch.randn(sh,generator=g); x=m*x+(1-m)*z; print("enc",round(time.time()-t0),sh,flush=True)
    for i,t in enumerate(TS):
        ts=(m[0,0,:,::2,::2]*t).flatten()[None]; p=T(hidden_states=x.to(B),timestep=ts,encoder_hidden_states=E[j.get("p",j["id"])][1].to(B),return_dict=False)[0].float(); s=t/1000; x0=x-s*p
        x=x0 if i==len(TS)-1 else (1-TS[i+1]/1000)*x0+TS[i+1]/1000*torch.randn(sh,generator=g); x=m*x+(1-m)*z; print("step",i,round(time.time()-t0),flush=True)
    torch.save(x,o+".pt"); y=tae.decode(TD,x*std+mean); os.makedirs(o,exist_ok=True)
    for k,f in enumerate(y): Image.fromarray(f).save(f"{o}/{k:03d}.png")
    print(j["id"],"done",round(time.time()-t0),flush=True)
