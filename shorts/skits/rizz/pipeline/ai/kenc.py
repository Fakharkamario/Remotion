# text prompts -> embeddings: kenc.py prompts.json
import sys,json,torch; from diffusers import Flux2KleinPipeline as P
p=P.from_pretrained("klein",transformer=None,vae=None,torch_dtype=torch.bfloat16); d=json.load(open(sys.argv[1]))
import os
try: o=torch.load("emb.pt")
except Exception: o={}
with torch.no_grad():
    for k,t in d.items():
        if k in o and o[k][0]==t: continue
        e=p.encode_prompt(t,device="cpu",max_sequence_length=400); o[k]=(t,e[0]); print(k,e[0].shape,flush=True)
torch.save(o,"emb.pt")
