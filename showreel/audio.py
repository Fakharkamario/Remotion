"""Original score + sound design for the showreel intro (10 s, 120 bpm, drop on frame 165). python audio.py out.wav"""
import sys, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; N=SR*10; L=np.zeros((N,2)); rng=np.random.default_rng(4); F=lambda f: f/30
def T(d): return np.arange(int(d*SR))/SR
def filt(x,lo=None,hi=None,o=2):
    if lo: x=sosfilt(butter(o,lo,'high',fs=SR,output='sos'),x)
    if hi: x=sosfilt(butter(o,hi,'low',fs=SR,output='sos'),x)
    return x
def add(x,t,g=1.,pan=0.,bus=None):
    b=L if bus is None else bus; i=int(t*SR); 
    if x.ndim==1: x=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*1.2
    if i<0: x=x[-i:]; i=0
    n=min(len(x),N-i); 
    if n>0: b[i:i+n]+=x[:n]*g
def env(t,a,d): return np.minimum(t/a,1)*np.exp(-t/d)
def noise(d): return rng.normal(size=int(d*SR))
def sweep(d,f0,f1,p=1.): t=T(d); f=f0*(f1/f0)**((t/d)**p); return np.sin(2*np.pi*np.cumsum(f)/SR)
def vband(d,c0,c1,q=.5,shape=None):   # moving band-pass noise in overlapping blocks
    n=int(d*SR); x=noise(d+.1); out=np.zeros(n+4096); H=1024; w=np.hanning(4096)
    fr=np.fft.rfftfreq(4096,1/SR)
    for i in range(0,n-1,H):
        c=c0*(c1/c0)**(i/n); s=x[i:i+4096]; s=np.pad(s,(0,4096-len(s)))
        out[i:i+4096]+=np.fft.irfft(np.fft.rfft(s*w)*np.exp(-.5*(np.log2(np.maximum(fr,1)/c)/q)**2))*w
    out=out[:n]; out/=np.abs(out).max(); return out if shape is None else out*shape(T(d)/d)
def kick(g=1): t=T(.45); return np.tanh(1.8*np.sin(2*np.pi*(46*t+ (150-46)*.03*(1-np.exp(-t/.03))))*np.exp(-t/.16)+.25*np.exp(-t/.002)*rng.normal(size=len(t)))*g
def clap(): t=T(.3); e=sum(np.where(t>=d,np.exp(-(t-d)/.012),0) for d in(0,.011,.022))+.7*np.exp(-t/.09); return filt(noise(.3),900,6500)*e*.5
def hat(d=.03): t=T(.12); return filt(noise(.12),7500)*np.exp(-t/d)*.4
def pop(f,d=.11): t=T(.25); return np.sin(2*np.pi*(f*t+ -f*.5*.018*(1-np.exp(-t/.018))))*env(t,.002,d*.5)+.18*filt(noise(.25),2000)*np.exp(-t/.004)
def pluck(f,d=.28): t=T(.9); return sum(a*np.sin(2*np.pi*f*k*t+1.2*np.exp(-t/.05)*np.sin(2*np.pi*f*k*t))*np.exp(-t*k**.7/d) for k,a in((1,1),(2,.35),(3,.12)))*np.minimum(t/.002,1)*.5
def saw(f,d,det=.006,vo=5): t=T(d); return sum(2*((f*(1+det*(v-vo//2)/2)*t+rng.random())%1)-1 for v in range(vo))/vo
M=lambda n:440*2**((n-69)/12)
verb=np.zeros((N,2)); music=np.zeros((N,2))
# --- countdown: airy bed, digit hits
d=5.5; t=T(d); bed=vband(d,500,1400,.8)*(.25+.3*(t/d)); add(bed,0,.10,-.3); add(np.roll(bed,900),0,.10,.3)
pad=sum(saw(M(n),5.5,.01) for n in(45,52,57,60)); pad=filt(pad,120,900)*np.minimum(t/.4,1)*(1-.0*t); add(pad,0,.055,0,music); add(pad[::-1]*np.minimum(t[::-1]/.4,1),0,.03,.4,verb)
add(vband(.5,2400,400,.6,lambda u:np.sin(np.pi*u)**1.5),0,.22)
for f in(0,15,30,45):
    hi=f==45; t=T(.5); fq=1318.5 if hi else 880; b=(np.sin(2*np.pi*fq*t)+.3*np.sin(2*np.pi*2*fq*t))*np.where(t<(.32 if hi else .1),1,0); b=filt(b,None,5000)*np.minimum(t/.003,1)
    add(b,F(f)+(.1 if f==0 else 0),.09); add(b,F(f)+(.1 if f==0 else 0),.07,0,verb)
    if f: add(kick(),F(f),.5); add(filt(noise(.05),1500,7000)*np.exp(-T(.05)/.006),F(f),.35)
# --- whip down
add(vband(.62,3000,260,.55,lambda u:np.sin(np.pi*u)**2),F(46),.5); add(sweep(.55,900,130)*np.sin(np.pi*T(.55)/.55)**2,F(47),.06)
t=T(.7); add(np.sin(2*np.pi*52*t)*np.exp(-t/.2)+.3*filt(noise(.7),None,300)*np.exp(-t/.1),F(61),.6)
# --- ignition, blast, flight
t=T(3.4); u=t+F(68); g=np.interp(u,[F(68),F(80),F(83.5),F(86),F(100),F(118),F(127),F(131),F(140),F(168)],[0,.25,.35,1,.5,.42,.95,.25,.5,.0])
rum=filt(noise(3.4),30,420)*2.2+filt(noise(3.4),300,2600)*.35; rum*=1+.35*np.sign(filt(noise(3.4),None,28))*.5; add(rum*g,F(68),.42); add(filt(noise(3.4),200,1800)*g,F(68),.12,.6); add(filt(noise(3.4),200,1800)*g,F(68),.12,-.6)
add(np.tanh(1.5*filt(noise(.9),None,900)*6*np.exp(-T(.9)/.18)),F(84),.4); add(kick(),F(84),.8); add(vband(.8,300,4200,.6,lambda u:np.sin(np.pi*u**.6)**1.4),F(83),.4)
add(vband(.55,700,2600,.5,lambda u:np.sin(np.pi*u)**2),F(104),.25,-.4); add(vband(.55,2600,700,.5,lambda u:np.sin(np.pi*u)**2),F(112),.22,.4)
add(vband(.6,3600,240,.7,lambda u:np.sin(np.pi*u**.8)**2),F(122),.65)      # past the lens
add(vband(1.1,500,3400,.6,lambda u:np.sin(np.pi*u)**1.3),F(134),.25,.3)
# --- riser into the drop
d=F(165)-F(100); t=T(d); add(vband(d,400,7000,.5,lambda u:u**2.4),F(100),.28); r=sum(saw(M(n),d,.012) for n in(57,64,69)); f0=np.linspace(0,1,len(t)); r=filt(r,250,1500)*(1-f0)+filt(r,500,7000)*f0; add(r*f0**2,F(100),.09); add(r*f0**2,F(100),.05,0,verb)
tt=F(105)
while tt<F(160): p=(tt-F(105))/F(55); add(clap(),tt,.05+.22*p); tt+=.25 if p<.5 else .125 if p<.85 else .0625
# --- balloon letters: rising pentatonic pops with a rubber squeak
sc=[57,60,62,64,67,69,72,74, 76,79,81,84]; st=[139,141,143.5,146,148.5,151,153.5,156,152,154.5,157,159.5]
for i,(n,f) in enumerate(zip(sc,st)):
    pn=(i-3.5)/6 if i<8 else (i-9.5)/5; add(pop(M(n)),F(f+1.5),.34,pn); add(pluck(M(n+12)),F(f+1.5),.10,pn); add(pluck(M(n+12)),F(f+1.5),.08,pn,verb)
    q=sweep(.13,500+40*i,1500+60*i,.7)*np.sin(np.pi*T(.13)/.13)**2; add(filt(q*(1+.6*np.sin(2*np.pi*95*T(.13))),400),F(f),.05,pn)
# --- the drop + groove (Am9 - Fmaj7 - C - G feel), 120 bpm
D=F(165); t=T(1.6); add(np.sin(2*np.pi*(38*t+3*(1-np.exp(-t/.05))))*np.exp(-t/.45),D,.8); cr=filt(noise(2.4),3500)*np.exp(-T(2.4)/.6); add(cr,D,.10,-.4); add(cr[::-1][::-1],D,.10,.4); add(cr,D,.06,0,verb)
duck=np.ones(N); beat=.5
for b in range(8):
    tb=D+b*beat; add(kick(),tb,.85); i=int(tb*SR); k=int(.3*SR); s=np.linspace(0,1,k)**.6; duck[i:i+k]=np.minimum(duck[i:i+k],.25+.75*s)[:max(0,N-i)]
    if b%2 and b<8: add(clap(),tb,.55); add(clap(),tb,.10,0,verb)
    for h in(.25,): add(hat(.05),tb+h,.30,.2)
    for h in(0,.125,.375): add(hat(.018),tb+h,.14,-.2)
CH=[(45,(57,60,64,67,71)),(41,(57,60,64,65,72)),(48,(55,60,64,67,74)),(43,(55,59,62,67,74))]
for i,(bs,ch) in enumerate(CH):
    t0=D+i*1.0; t=T(1.0 if i<3 else 1.5)
    e=np.minimum(t/.006,1)*np.minimum((t[-1]-t)/.03,1)*np.exp(-t/1.6); c=sum(saw(M(n),len(t)/SR,.009) for n in ch); add(filt(c,220,3800)*e,t0,.085,0,music); add(filt(c,300,3000)*e,t0,.05,0,verb)
    for o,l in((0,.22),(.375,.12),(.5,.2),(.75,.2)):
        tb=T(l+.05); x=np.tanh(1.6*(np.sin(2*np.pi*M(bs-12)*tb)+.5*filt(saw(M(bs),l+.05),None,700)))*np.minimum(tb/.004,1)*np.minimum((tb[-1]-tb)/.03,1); add(x,t0+o,.34,0,music)
for k,n in enumerate([76,72,79,76,81,79,76,72,77,76,72,69,76,79,84,79]): add(pluck(M(n),.2),D+k*.25,.11,.5*(-1)**k,music); add(pluck(M(n),.2),D+k*.25,.07,-.5*(-1)**k,verb)
# props popping on the eighths, clapper snap, thruster purr
for i,f in enumerate([165,172.5,180,187.5,195,202.5,210,217.5]): add(pop(M([69,72,74,76,79,81,84,88][i]),.16),F(f)+.03,.26,[-.6,.6,-.6,.4,0,-.4,.7,-.8][i]); add(vband(.16,1200,3800,.5,lambda u:np.sin(np.pi*u)**2),F(f)-.05,.10,[-.6,.6,-.6,.4,0,-.4,.7,-.8][i])
t=T(.12); add(filt(noise(.12),900,7000)*np.exp(-t/.010)+np.sin(2*np.pi*620*t)*np.exp(-t/.014),F(225),.7,-.4); add(filt(noise(.12),900,7000)*np.exp(-t/.010),F(225),.3,0,verb)
add(vband(1.0,900,2200,.5,lambda u:np.sin(np.pi*u)**1.5),F(166),.16,.6)
# ending: last chord rings (Am add9 with a high bell)
e0=D+4.0; t=T(N/SR-e0); c=sum(saw(M(n),len(t)/SR,.008) for n in(45,57,64,67,71,72)); add(filt(c,80,3200)*np.exp(-t/.35),e0,.12); add(kick(),e0,.9); add(pluck(M(88),.5),e0,.14,.2,verb)
ir=np.stack([noise(1.8)*np.exp(-T(1.8)/.38)*np.minimum(T(1.8)/.012,1) for _ in(0,1)],1); ir/=np.sqrt((ir**2).sum(0)); wet=np.stack([filt(fftconvolve(verb[:,k],ir[:,k])[:N],180,8000) for k in(0,1)],1)
mix=L+(music+wet*1.3)*duck[:,None]; mix=np.stack([filt(mix[:,k],28) for k in(0,1)],1); mix=np.tanh(mix*1.15)/1.0
fo=np.ones(N); k=int(.35*SR); fo[-k:]=np.cos(np.linspace(0,np.pi/2,k)); mix*=fo[:,None]; mix*=.89/np.abs(mix).max()
import wave; w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype('<i2').tobytes()); w.close()
for i in range(20): s=mix[i*SR//2:(i+1)*SR//2]; print(f'{i/2:4.1f}s rms {20*np.log10(np.sqrt((s**2).mean())+1e-9):6.1f} pk {np.abs(s).max():.2f}')
