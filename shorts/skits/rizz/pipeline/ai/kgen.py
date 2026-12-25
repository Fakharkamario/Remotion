# keyframes: kgen.py jobs.json [w h steps]; job = {id, refs:[...], seed}
import sys,json,time,os,torch; from diffusers import Flux2KleinPipeline as P; from PIL import Image
torch.set_num_threads(4); W,H,N=(int(x) for x in(sys.argv[2:5] or(768,576,4)))
p=P.from_pretrained("klein",text_encoder=None,tokenizer=None,torch_dtype=torch.bfloat16); E=torch.load("emb.pt"); p.set_progress_bar_config(disable=True)
for j in json.load(open(sys.argv[1])):
    out=f"kf/{j['id']}.png"
    if os.path.exists(out): continue
    t=time.time(); im=p(prompt_embeds=E[j.get("p",j["id"])][1],image=[Image.open(r).convert("RGB") for r in j["refs"]] or None,width=W,height=H,num_inference_steps=N,guidance_scale=1.0,generator=torch.Generator().manual_seed(j.get("seed",1))).images[0]; im.save(out); print(j["id"],round(time.time()-t),"s",flush=True)
