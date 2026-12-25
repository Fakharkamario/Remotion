import sys,json,torch; from transformers import UMT5EncoderModel,AutoTokenizer
d=json.load(open(sys.argv[1])); tk=AutoTokenizer.from_pretrained("fwan/tokenizer"); m=UMT5EncoderModel.from_pretrained("fwan/text_encoder",torch_dtype=torch.bfloat16)
try: o=torch.load("wemb.pt")
except Exception: o={}
with torch.no_grad():
    for k,t in d.items():
        if k in o and o[k][0]==t: continue
        x=tk([t],padding="max_length",max_length=512,truncation=True,return_tensors="pt"); n=int(x.attention_mask.sum()); e=m(x.input_ids[:,:n],x.attention_mask[:,:n]).last_hidden_state; o[k]=(t,torch.cat([e,e.new_zeros(1,512-n,e.shape[2])],1)); print(k,n,flush=True)
torch.save(o,"wemb.pt")
