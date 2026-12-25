import sys,json,wave,numpy as np; sys.path.insert(0,"/home/user/Remotion/shorts/molasses/audio")
from dsp import *; from scipy import signal
T=4.6; n=int(T*SR); t=np.arange(n)/SR; r=rng(4); y=np.zeros(n)
w=wave.open("rizz.wav"); a=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768; l=json.load(open("rizz.json"))[4]
v=signal.resample_poly(a[int(l["s"]*24000)-200:int(l["e"]*24000)+1200],2,1); v=hp(v,70); v=peq(v,130,2.5,1.0)
i=int((1.1-200/24000)*SR); V=np.zeros(n); V[i:i+len(v)]=v/np.abs(v).max()*.62
# cafe room: murmur bands + soft room tone, dips on the push-in
m=np.zeros(n)
for k in range(9):
    f0=r.uniform(220,900); b=bp(r.standard_normal(n),f0*.8,f0*1.3); m+=b/np.std(b)*np.clip(smooth_noise(n,r,4.5),0,None)
m=m/np.std(m)*.012*np.interp(t,[0,.8,1.3,4.6],[1,1,.35,.35])
def cup(at,f,g):
    x=sum(np.exp(-tt(.5)*d)*np.sin(TAU*f*q*tt(.5))*w_ for q,d,w_ in((1,18,1),(2.71,30,.5),(4.3,45,.25))); j=int(at*SR); y[j:j+len(x)]+=x*g
cup(.32,2300,.022); cup(.47,2750,.012)
# electric piano chord (Dm9) under the look
def ep(at,f,g):
    d=T-at; s=tt(d); j=int(at*SR); x=np.sin(TAU*f*s+1.3*np.exp(-s*5)*np.sin(TAU*f*s)+.18*np.exp(-s*22)*np.sin(TAU*f*14*s))*np.exp(-s*.95)*(1+.16*np.sin(TAU*4.6*s))*np.minimum(1,s/.006); k=min(len(x),n-j); y[j:j+k]+=x[:k]*g
for q,f in enumerate((73.4,146.8,220,261.6,329.6,349.2)): ep(.82+q*.018,f,.034 if q else .06)
# smooth sax: glide A4 -> D5 (hold) -> C5 -> A4, reed-like harmonics, late vibrato, breath
def sax(notes,g):
    f=np.zeros(n); e=np.zeros(n)
    for at,to,h,p in notes: s=(t>=at)&(t<to); f[s]=h; e[s]=p
    z=f>0; f[~z]=440; k=int(.05*SR); f=np.exp(signal.fftconvolve(np.pad(np.log(f),(k,k),"edge"),np.hanning(k)/np.hanning(k).sum(),"same")[k:-k]); e=signal.fftconvolve(e,np.hanning(int(.11*SR))/np.hanning(int(.11*SR)).sum(),"same").clip(0)
    vib=np.interp(t,[2.5,3.1,4.2],[0,1,1]); ph=np.cumsum(TAU*f*(1+.0065*vib*np.sin(TAU*5.1*t)))/SR
    x=sum((h**-1.15)*np.sin(h*ph+h*h*.3)*e**(1+.22*h) for h in range(1,15)); x=peq(peq(x,620,5,1.2),1500,4,1.4); x+=.05*bp(r.standard_normal(n),900,3800)*e; return lp(x,5200)*g
X=sax([(2.28,2.46,440,.6),(2.46,3.35,587.3,1),(3.35,3.6,523.3,.8),(3.6,4.15,440,.7)],.062)
y+=X; ir=r.standard_normal(int(1.3*SR))*np.exp(-tt(1.3)*4.2); ir=lp(ir,4200); ir/=np.sqrt((ir**2).sum()); wet=signal.fftconvolve(y+.12*V,ir)[:n]
o=V+m+y+.28*wet; o*=np.minimum(1,(T-t)/.25); o=np.tanh(o*1.25); o/=np.abs(o).max(); st2=np.stack([o,o],1)*.84
with wave.open("/home/user/Remotion/public/rizz/test_mix.wav","wb") as f: f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes((st2*32767).astype(np.int16).tobytes())
