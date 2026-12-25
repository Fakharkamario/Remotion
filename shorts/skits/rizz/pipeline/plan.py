# lip-sync plan for line 5: phonemes spread over the measured line, gated by loudness -> pose per 15 fps frame
import json,wave,numpy as np
w=wave.open("rizz.wav"); a=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768; SR=24000
J=json.load(open("rizz.json")); l=J[4]; seg=a[int(l["s"]*SR):int(l["e"]*SR)]; D=len(seg)/SR; T0=1.1; N=69
ph=[("d",.7,12,0),("I",1.1,42,0),("d",.5,14,0),("j",.6,14,8),("u",1.2,22,14),("i",1.7,34,0),("t",.6,10,0),("t",.6,10,0),("@",.6,28,3),("d",.6,12,0),("eI",2.2,58,0)]
tot=sum(p[1] for p in ph); e=np.cumsum([0]+[p[1] for p in ph])/tot*D; mid=(e[1:]+e[:-1])/2
def env(t):
    i=int(t*SR); x=seg[max(0,i-500):i+500]; return float(np.sqrt((x**2).mean())) if len(x) else 0
mx=max(env(t) for t in np.arange(0,D,.02)); P=[]
S=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
for k in range(N):
    t=k/15; u=t-T0; m=wo=0
    if -.06<u<D+.08:
        m=np.interp(u,np.r_[-.06,mid,D+.08],[0]+[p[2] for p in ph]+[0])*(.45+.55*min(1,env(np.clip(u,0,D-.02))/mx*1.3)); wo=np.interp(u,np.r_[-.06,mid,D+.08],[0]+[p[3] for p in ph]+[0])
    b=0
    for c in (.5,3.0): b=min(b,-20*max(0,1-abs(t-c)/.13))
    sm=.42*S((t-2.5)/.5); dy=2.5*S((t-.5)/1.0)-4*S((t-2.4)/.8); dp=-2.5*S((t-1)/.5)+2.5*S((t-2.3)/.6); br=4*S((t-1)/.3)-4*S((t-2.2)/.4)
    q=dict(mouth=round(m/4)*4,woo=round(wo/3)*3,eyes=round(b/5)*5,smile=round(sm*12)/12,dy=round(dy*2)/2,dp=round(dp*2)/2,brow=round(br))
    P.append({k:float(v) for k,v in q.items()})
key=lambda q:json.dumps(q,sort_keys=True); U=list(dict.fromkeys(map(key,P)))
json.dump(dict(unique=[json.loads(x) for x in U],index=[U.index(key(q)) for q in P]),open("plan.json","w")); print("frames",N,"unique",len(U))
