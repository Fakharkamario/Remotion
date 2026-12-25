# timeline -> cues.json: loudness per actor (30 fps) and one face-bank name per actor per 15 fps frame
import json,wave,numpy as np; from kokoro_onnx.tokenizer import Tokenizer
tk=Tokenizer(); L=json.load(open("rizz.json")); w=wave.open("rizz.wav"); a=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768; SR=24000
ST=[.35,2.5,3.75,5.15,7.0,8.95,10.95,12.2,13.75,15.2,16.7,19.0,20.4,22.6,24.0,24.95,26.9,30.5,32.6,34.6,36.0,37.6,38.9,40.4,42.9]; END=44.6
N="felax sophia mia marlon andrew".split(); env={n:np.zeros(int(END*30)+2) for n in N}; M={n:[] for n in N}; rng=np.random.default_rng(5)
V={**{c:"l" for c in"aæɑʌA"},**{c:"m" for c in"ɛeəɐIɜɚ"},**{c:"s" for c in"iɪjszʃʒtdnlθðkɡŋh"},**{c:"r" for c in"uʊoɔwOWQʤʧɹYr"},**{c:"c" for c in"mbpfv"}}; D={"l":1.7,"m":1.3,"s":.75,"r":1.25,"c":.7}
T=[]
for l,t in zip(L,ST):
    n=l["who"].lower(); seg=a[int(l["s"]*SR):int(l["e"]*SR)]; d=len(seg)/SR; l2=dict(who=n,text=l["text"],s=t,e=round(t+d,3)); T.append(l2)
    e=np.array([np.sqrt((seg[max(0,int(x*SR)-500):int(x*SR)+500]**2).mean()) for x in np.arange(0,d,1/30)]); e=np.convolve(e/e.max(),[.25,.5,.25],"same"); i=round(t*30); env[n][i:i+len(e)]=np.maximum(env[n][i:i+len(e)],e[:len(env[n])-i])
    ph=[V[c] for c in tk.phonemize(l["text"],"en-us") if c in V]
    # spread phonemes over the voiced part only, so pauses inside a line close the mouth
    vo=np.repeat(e>.10,2)[:int(d*60)]; cum=np.cumsum(vo)/max(1,vo.sum()); q=np.cumsum([0]+[D[p] for p in ph]); q=q/q[-1]
    for k in range(int(d*15)+1):
        x=min(len(cum)-1,int(k/15*60)); g=e[min(len(e)-1,int(k*2))]; p=ph[min(len(ph)-1,np.searchsorted(q,cum[x],"right")-1)]
        if g<.10: p="c"
        elif p=="l" and g>.72 and n!="felax": p="x"
        elif p=="l" and g<.35: p="m"
        M[n].append((round(t*15)+k,p))
X={"felax":[(0,"neutral"),(8.2,"smug"),(9,"neutral"),(13.4,"smug"),(14.5,"neutral"),(26.2,"smug"),(32.4,"neutral"),(36,"soft"),(37.4,"neutral")],
"sophia":[(0,"bored"),(6.4,"neutral"),(8.6,"soft"),(9.6,"smile"),(17,"neutral"),(23.7,"smile"),(25.6,"neutral"),(27.9,"smile"),(28.5,"shock"),(31.9,"neutral"),(34.4,"angry"),(36.9,"shock"),(38.6,"smile"),(42.4,"soft")],
"mia":[(0,"neutral"),(2.6,"smile"),(5,"neutral"),(12.8,"shock"),(13.7,"soft"),(14.6,"smile"),(18.8,"neutral"),(20.2,"angry"),(22.4,"neutral"),(24.6,"smile"),(28.5,"shock"),(31.9,"neutral"),(34.6,"shock"),(37.3,"soft"),(38.5,"smile")],
"marlon":[(0,"smug"),(2.7,"shock"),(3.6,"neutral"),(5,"angry"),(6.4,"smug"),(9.2,"shock"),(12.3,"neutral"),(13.8,"shock"),(15.1,"angry"),(18.6,"smug"),(20.4,"shock"),(22,"neutral"),(25,"angry"),(27.8,"shock"),(31.4,"neutral"),(39.4,"smile"),(41.35,"shock"),(42.4,"sad")],
"andrew":[(0,"neutral"),(2.7,"shock"),(3.6,"sad"),(5.6,"neutral"),(9.4,"shock"),(12.6,"neutral"),(16.6,"smile"),(19.5,"neutral"),(26.6,"soft"),(28.5,"shock"),(30.1,"sad"),(36.5,"soft"),(43,"soft")]}
F={}
for n in N:
    m=dict(M[n]); f=[]; nb=.9+rng.random()*2; bl=set()
    while nb<END:
        if not(28.7<nb<30.2 and n!="felax"): k=round(nb*15); bl|={k,k+1}
        nb+=1.6+rng.random()*2.6
    for k in range(int(END*15)+1):
        ex=[e for t,e in X[n] if t<=k/15+1e-6][-1]; p=m.get(k,"c"); f.append(f"{ex}_{'b' if k in bl and p in'cs' else p}")
    F[n]=f
json.dump(dict(face=F,env={n:env[n].round(3).tolist() for n in N},lines=T,end=END),open("cues.json","w")); json.dump(T,open("lines.json","w"),indent=1)
U={n:sorted(set(F[n])) for n in N}; json.dump(U,open("bank.json","w")); print({n:len(U[n]) for n in N},sum(map(len,U.values())))
