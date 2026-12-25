# full soundtrack: voices on the new timeline, cafe room, foley, phone beeps, smooth sax + piano on every rizz moment
import sys,json,wave,numpy as np; sys.path.insert(0,"/home/user/Remotion/shorts/molasses/audio")
from dsp import *; from scipy import signal
T=44.6; n=int(T*SR); t=np.arange(n)/SR; r=rng(4); L0=json.load(open("rizz.json")); L=json.load(open("lines.json"))
w=wave.open("rizz.wav"); a=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768; V=np.zeros(n); fx=np.zeros(n); mu=np.zeros(n)
def put(b,x,at,g=1.): i=int(at*SR); k=min(len(x),n-i); b[i:i+k]+=x[:k]*g
for l,m in zip(L0,L): x=signal.resample_poly(a[int(l["s"]*24000)-150:int(l["e"]*24000)+900],2,1); x=hp(x,75); x=x*np.minimum(1,np.arange(len(x))/200)*np.minimum(1,np.arange(len(x))[::-1]/900); put(V,x/np.sqrt((x**2).mean()),m["s"]-150/24000,.115)
m=np.zeros(n)
for k in range(11): f0=r.uniform(200,950); b=bp(r.standard_normal(n),f0*.8,f0*1.3); m+=b/np.std(b)*np.clip(smooth_noise(n,r,4.2),0,None)
RZ=[(6.25,8.75),(11.7,13.6),(22.2,23.85),(26.15,28.6)]; du=np.ones(n)
for q,z in RZ+[(28.6,30.3)]: du*=1-.72*np.interp(t,[q-.15,q+.35,z-.05,z+.25],[0,1,1,0])
m=m/np.std(m)*.011*du
def ping(f,g,d=16.,L_=.6): s=tt(L_); return g*sum(np.exp(-s*d*q**.6)*np.sin(TAU*f*q*s)*w_ for q,w_ in((1,1),(2.76,.5),(5.4,.22)))
def thud(g,f=95,d=26): s=tt(.25); return g*(np.exp(-s*d)*np.sin(TAU*f*s*(1-s*.6))+.35*np.exp(-s*80)*lp(r.standard_normal(len(s)),1800))
def cloth(g,d=.28): x=bp(r.standard_normal(int(d*SR)),700,4200); return g*x*np.hanning(len(x))
def whoosh(g,d=.3): x=bp(r.standard_normal(int(d*SR)),250,1500); return g*x*np.hanning(len(x))**1.5
for at,f,g in((1.3,2350,.012),(4.3,2600,.01),(10.2,2200,.011),(15.9,2500,.009),(20.0,2300,.012),(31.2,2450,.009),(38.4,2250,.01)): put(fx,ping(f,g),at)
for at in(2.35,3.62,5.05,8.55,10.85,13.6,15.1,18.6,20.3,23.8,24.72,28.55,31.95,33.05,34.45,38.75,39.55,40.2,42.45,43.0): put(fx,cloth(.045),at)
for at in(5.05,10.85,20.3,28.55,34.4): put(fx,whoosh(.07),at-.08)
put(fx,thud(.32,88),34.62); put(fx,thud(.2,130),34.63); put(fx,ping(1900,.02),34.64)
for at in np.r_[np.arange(16.7,18.6,.19),np.arange(14.0,15.0,.21),np.arange(23.6,24.0,.2)]: x=bp(r.standard_normal(int(.13*SR)),2500,7000)*np.hanning(int(.13*SR)); put(fx,x,at+r.uniform(-.03,.03),.02)
for at,g in((29.35,.17),(29.47,.08),(29.55,.045),(29.61,.025)): put(fx,ping(3100+400*r.random(),g,11,.8),at)
for at in(41.35,41.75,42.15): s=tt(.2); put(fx,(np.sin(TAU*480*s)+np.sin(TAU*620*s))*.05*np.minimum(1,s/.004)*np.minimum(1,(.2-s)/.01),at)
def ep(at,f,g,L_=2.6): s=tt(L_); x=np.sin(TAU*f*s+1.3*np.exp(-s*5)*np.sin(TAU*f*s)+.18*np.exp(-s*22)*np.sin(TAU*f*14*s))*np.exp(-s*1.25)*(1+.16*np.sin(TAU*4.6*s))*np.minimum(1,s/.006)*np.minimum(1,(L_-s)/.3); put(mu,x,at,g)
def sax(N_,g):
    a0,a1=N_[0][0]-.15,N_[-1][1]+.35; q=int((a1-a0)*SR); u=a0+np.arange(q)/SR; f=np.zeros(q); e=np.zeros(q)
    for x,y,h,p in N_: s=(u>=x)&(u<y); f[s]=h; e[s]=p
    f[f==0]=N_[0][2]; f[u>=N_[-1][1]]=N_[-1][2]; H=np.hanning(int(.05*SR)); H/=H.sum(); k=len(H); f=np.exp(signal.fftconvolve(np.pad(np.log(f),(k,k),"edge"),H,"same")[k:-k]); H2=np.hanning(int(.1*SR)); e=signal.fftconvolve(e,H2/H2.sum(),"same").clip(0)
    vib=ss(u-N_[0][0]-.35); ph=np.cumsum(TAU*f*(1+.0065*vib*np.sin(TAU*5.1*u)))/SR; x=sum((h**-1.15)*np.sin(h*ph+h*h*.3)*e**(1+.22*h) for h in range(1,15)); x=peq(peq(x,620,5,1.2),1500,4,1.4)+.05*bp(r.standard_normal(q),900,3800)*e; put(mu,lp(x,5200),a0,g)
ss=lambda x:np.clip(x/.5,0,1)
C1,C2,C3,C4=(73.4,146.8,220,261.6,329.6),(98,196,246.9,293.7,349.2),(65.4,196,246.9,329.6,392),(73.4,174.6,261.6,329.6,440)
for at,c in((6.3,C1),(11.75,C2),(22.25,C3),(26.2,C1),(27.3,C2)):
    for i,f in enumerate(c): ep(at+i*.02,f,.026 if i else .045)
sax([(6.4,6.6,440,.6),(6.6,6.98,587.3,.75)],.04); sax([(8.05,8.2,440,.6),(8.2,8.7,587.3,.9)],.05); sax([(11.78,11.92,392,.6),(11.92,12.18,493.9,.7)],.038); sax([(13.2,13.55,587.3,.8)],.045); sax([(22.25,22.55,659.3,.7)],.036); sax([(23.5,23.62,587.3,.6),(23.62,23.95,523.3,.7)],.04)
sax([(26.25,26.4,440,.6),(26.4,26.85,587.3,.9)],.045); sax([(28.02,28.14,587.3,.7),(28.14,28.28,698.5,.8),(28.28,28.62,880,1)],.055)
# light walking bass + brush under the banter, silent in the freeze
bp_=96/60; bs=[73.4,87.3,98,110,98,87.3,82.4,65.4]
for i in range(int(44/ (1/bp_))):
    at=i/bp_
    if any(q-.1<at<z for q,z in RZ) or 28.5<at<30.4 or 40.9<at<43.4: continue
    s=tt(.42); put(mu,(np.sin(TAU*bs[i%8]*s)+.35*np.sin(TAU*2*bs[i%8]*s))*np.exp(-s*6)*np.minimum(1,s/.008),at,.05)
    x=hp(r.standard_normal(int(.09*SR)),5000)*np.exp(-tt(.09)*45); put(mu,x,at+(.5/bp_ if i%2 else 0),.007)
for i,f in enumerate((73.4,146.8,220,293.7)): ep(43.55+i*.015,f,.04,1.0)
ir=r.standard_normal(int(.9*SR))*np.exp(-tt(.9)*6); ir=lp(ir,4500); ir/=np.sqrt((ir**2).sum()); wet=signal.fftconvolve(mu+.6*fx+.10*V,ir)[:n]
ev=np.convolve(np.abs(V[::480]),np.hanning(15)/7,"same"); dk=1-.35*np.clip(np.interp(t,np.arange(len(ev))*.01,ev)/.08,0,1)
o=V+m+fx+mu*dk*1.05+.2*wet; o*=np.minimum(1,(T-t)/.2)*np.minimum(1,t/.02); o=np.tanh(o*1.5); o/=np.abs(o).max()
with wave.open("mix.wav","wb") as f: f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes((np.stack([o,o],1)*.85*32767).astype(np.int16).tobytes())
print("mix ok",len(o)/SR)
