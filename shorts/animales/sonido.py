"""sonido.py musica | mezcla : extra effects and the music bed, all synthesised; then the kit's mixer."""
import sys,json;sys.path.insert(0,'kit/scripts')
import numpy as np,sound as S,soundfile as sf
from sound import T,E,N,lp,bp,sweep,lay,SR
def tono(f,arm=((1,1),(2,.5),(3,.3),(4,.2))): # voiced tone from a pitch curve
    ph=2*np.pi*np.cumsum(f)/SR;return sum(a*np.sin(k*ph) for k,a in arm)
def cur(d,*p): t=T(d);x,y=zip(*p);return np.interp(t/d,x,y)
def env(d,a=.02,r=.08): t=T(d);return np.clip(t/a,0,1)*np.clip((d-t)/r,0,1)
ric=tuple((k,1/k**.7) for k in range(1,14))
def ruidoso(f,d,am=0,q=.3): 
    x=tono(f,ric);return x*(1-am*.5+am*.5*np.sin(2*np.pi*31*T(d)))+q*N(d)*np.abs(x)
def guau(): 
    d=.19;return bp(ruidoso(cur(d,(0,330),(.3,480),(1,240)),d,.4,.6),280,2300)*E(d,.012,.07)*.32
FX=dict(
 ladrido=lambda:lay(.5,[(0,guau()),(.24,guau()*.85)]),
 grave=lambda:lay(2,[(0,sweep(62,38,2)*E(2,.01,.6)*.8),(0,lp(N(2),160)*E(2,.01,.4)*2)]),
 olfateo=lambda:lay(.6,[(o,bp(N(.11),1500,5000)*env(.11,.03,.05)*.35) for o in(0,.15,.3,.42)]),
 rayado=lambda:lay(.5,[(o,bp(N(.14),2200,7000)*env(.14,.03,.06)*.35) for o in(0,.17,.33)]),
 maullido=lambda:bp(tono(cur(.7,(0,520),(.25,820),(.6,760),(1,430)),ric),500,3200)*env(.7,.08,.25)*.16,
 grillo=lambda:lay(1.4,[(a+b*.045,np.sin(2*np.pi*4300*T(.03))*env(.03,.008,.012)*.16) for a in(0,.5,1) for b in range(4)]),
 roce=lambda:bp(N(.5),700,3500)*np.sin(np.pi*T(.5)/.5)**2*.3,
 burbuja=lambda:lay(.8,[(o,sweep(f,f*2.4,.09)*env(.09,.01,.04)*.28) for o,f in((0,320),(.1,480),(.19,390),(.33,620),(.42,520),(.58,760))]),
 graznido=lambda:lay(.75,[(o,bp(ruidoso(cur(.24,(0,520),(.3,600),(1,430)),.24,1,.8),700,3600)*env(.24,.02,.08)*.2) for o in(0,.33)]),
 pio=lambda:lay(.6,[(o,sweep(a,b,.08)*env(.08,.01,.04)*.14) for o,a,b in((0,3100,4500),(.12,4300,3200),(.24,3300,4900),(.34,4700,3500))]),
 aleteo=lambda:lay(.6,[(i*.085,bp(N(.07),400,2200)*env(.07,.02,.04)*.45) for i in range(6)]),
 zumbido=lambda:bp(tono(cur(1,(0,230),(.4,260),(1,215))+7*np.sin(2*np.pi*9*T(1)),ric),200,2500)*env(1,.15,.35)*.09,
 risita=lambda:lay(.6,[(i*.075,sweep(2600+i%2*500,3500,.05)*env(.05,.01,.02)*.12) for i in range(6)]),
 rugido=lambda:bp(ruidoso(cur(1.6,(0,75),(.25,125),(1,58)),1.6,.8,1.1),60,1100)*env(1.6,.15,.8)*.42,
 chillido=lambda:lay(.4,[(o,sweep(6200,3900,.07)*env(.07,.005,.03)*.12) for o in(0,.1,.2)]),
 gota=lambda:sweep(700,1700,.09,2)*E(.09,.002,.03)*.5,
 claxon=lambda:bp(tono(cur(.55,(0,415),(1,415)),ric)+tono(cur(.55,(0,520),(1,520)),ric),300,3000)*env(.55,.01,.05)*.1,
 mu=lambda:bp(tono(cur(1.3,(0,150),(.3,185),(.8,170),(1,120)),ric),120,950)*env(1.3,.2,.35)*.28,
 tripa=lambda:bp(tono(cur(1.2,(0,70),(.3,130),(.5,80),(.8,150),(1,70)),ric),80,600)*env(1.2,.1,.3)*(.6+.4*np.sin(2*np.pi*11*T(1.2)))*.35,
 oink=lambda:lay(.5,[(o,bp(ruidoso(cur(.15,(0,190),(.5,300),(1,170)),.15,1,1.2),300,2600)*env(.15,.02,.05)*.25) for o in(0,.22)]),
 juego=lambda:lay(.5,[(i*.075,np.sign(np.sin(2*np.pi*f*T(.07)))*env(.07,.002,.02)*.09) for i,f in enumerate((523,659,784,1047,1319))]),
 motor=lambda:lp(ruidoso(cur(1.7,(0,48),(1,44)),1.7,.5,.4),380)*env(1.7,.3,.7)*.4,
 boom=lambda:lay(1.6,[(0,sweep(110,32,1.6)*E(1.6,.003,.4)),(0,lp(N(1.6),350)*E(1.6,.002,.2)*1.6)]),
 infra=lambda:tono(cur(2.4,(0,52),(.5,66),(1,48)),((1,1),(2,.8),(3,.4)))*env(2.4,.5,.9)*.4,
 viento=lambda:bp(N(2.5),250,900)*env(2.5,.8,1.1)*(.6+.4*np.sin(2*np.pi*.7*T(2.5)))*.4,
 silbo=lambda:tono(cur(.65,(0,1900),(.25,3600),(.55,2500),(.85,4400),(1,3600)),((1,1),(2,.12)))*env(.65,.05,.12)*.13,
 clics=lambda:lay(.7,[(i*.05*(1-i*.02),bp(N(.012),2500,11000)*E(.012,.0004,.003)*1.1) for i in range(12)]),
 splash=lambda:lay(1.3,[(0,bp(N(1.3),300,5500)*E(1.3,.008,.25)*.8),(0,sweep(130,50,.3)*E(.3,.003,.1)),(.45,FX['burbuja']()*1.1)]),
 inhala=lambda:bp(N(.55),900,4200)*(T(.55)/.55)**2*env(.55,.05,.06)*.4,
 pasos=lambda:lay(.4,[(o,lp(N(.09),900)*E(.09,.001,.022)*1.8) for o in(0,.19)]),
 jaws=lambda:tono(cur(.24,(0,82),(1,82)),ric)*env(.24,.02,.08)*.26,
 ballena=lambda:lp(tono(cur(2.6,(0,105),(.3,190),(.6,150),(1,82)),((1,1),(2,.6),(3,.25))),900)*env(2.6,.5,1)*.3,
 ballena2=lambda:lp(tono(cur(2.4,(0,230),(.4,330),(1,190)),((1,1),(2,.4))),1300)*env(2.4,.5,1)*.13,
 murmullo=lambda:lp(sum(tono(120+i*37+22*np.sin(2*np.pi*(2+i*.4)*T(1.8)+i),ric)*(.5+.5*np.sin(2*np.pi*(3+i*.6)*T(1.8)+i*2)) for i in range(5)),900)*env(1.8,.2,.8)*.05,
 martillo=lambda:lay(.6,[(o,bp(N(.12),300,2400)*E(.12,.0006,.02)*1.5+sweep(320,180,.12)*E(.12,.001,.04)) for o in(0,.2)]),
 gemido=lambda:tono(cur(.8,(0,900),(.3,1250),(1,620)),((1,1),(2,.4),(3,.15)))*env(.8,.1,.35)*.11,
 campana=lambda:sum(a*np.sin(2*np.pi*f*T(3))*E(3,.003,r) for f,a,r in((262,.5,1.1),(524,.35,.8),(629,.25,.6),(786,.18,.5),(1048,.1,.3)))*.6)
BAJA=dict(grave=.45,infra=.4,motor=.45,boom=.5,ballena=.5,jaws=.6,heart=.55,thud=.7,viento=.6,rugido=.6,clics=.7)
S.FX.update(FX)
for k,g in BAJA.items(): S.FX[k]=(lambda f,g:lambda:f()*g)(S.FX[k],g)
# ---- music: bpm, chords (semitones from A2), feel per section
MOD=dict(juguete=(112,[[3,7,10],[8,12,15],[5,8,12],[10,14,17]],'a'),chula=(104,[[0,3,7],[5,8,12],[0,3,7],[7,11,14]],'b'),
 epica=(116,[[0,3,7],[8,12,15],[3,7,10],[10,14,17]],'c'),sabana=(100,[[3,7,10],[10,14,17],[0,3,7],[8,12,15]],'d'),
 agua=(84,[[0,3,7,10],[8,12,15,19],[3,7,10,14],[10,14,17,21]],'e'),fondo=(60,[[0,7,12],[-4,3,8]],'f'),tierna=(76,[[3,7,10],[10,14,17],[0,3,7],[8,12,15]],'g'))
def hz(n): return 110*2**(n/12)
def pluck(f,d=.6,b=1): t=T(d);return (np.sin(2*np.pi*f*t)+.35*b*np.sin(4*np.pi*f*t)*np.exp(-t*9)+.12*b*np.sin(8*np.pi*f*t)*np.exp(-t*20))*E(d,.004,d*.3)
def pad(f,d): t=T(d);return sum(np.sin(2*np.pi*f*k*t+i)*.5 for i,k in enumerate((.997,1.003,2.001)))*env(d,min(1,d*.35),min(1,d*.35))
def tramo(nom,d):
    bpm,ac,m=MOD[nom];b=60/bpm;y=np.zeros((int((d+4)*SR),2));r=np.random.default_rng(len(nom))
    def put(t,w,g,p=0):
        i=int(t*SR);w=w[:max(0,len(y)-i)];y[i:i+len(w)]+=np.stack([w*g*(1-max(0,p)),w*g*(1+min(0,p))],1)
    n=0;compas=0
    while compas*4*b<d:
        c=ac[compas%len(ac)];t0=compas*4*b;V=compas%8>=4
        if m in'eg f'.replace(' ',''):
            for k,s in enumerate(c):put(t0,pad(hz(s+(12 if m!='f' else 0)),4*b*1.15),.13,(k-1)*.4)
        if m!='f':
            for q in((0,2) if m in'aceg' else (0,1.5,2.5)):put(t0+q*b,lp(pluck(hz(c[0]),.7),500),.75 if m not in'eg' else .5)
            pat={'a':(0,1,2,1,3,2,1,2),'b':(None,1,None,2,None,1,2,None),'c':(0,0,1,0,2,0,1,2),'d':(0,2,1,None,2,1,None,2),'e':(0,1,2,3,2,1,2,1),'g':(0,None,1,None,2,None,1,None)}[m]
            for i,q in enumerate(pat):
                if q is None:continue
                s=c[q%len(c)]+24+(12 if V and i%4==2 else 0);put(t0+i*b/2+(.02*(i%2)),pluck(hz(s),.55 if m!='g' else 1.3,.6),.24,.5*(-1)**i*.6)
            if m in'abcd':
                for q in(0,1,2,3):
                    if q%2==0:put(t0+q*b,sweep(120,45,.18)*E(.18,.002,.06),.55)
                    else:put(t0+q*b,bp(N(.09),1200,6000)*E(.09,.001,.02),.28)
                for i in range(8):put(t0+i*b/2,bp(N(.03),6500,14000)*E(.03,.001,.008),.16 if i%2 else .09,.3)
                if m=='d':
                    for q in(.75,1.75,2.25,3.5):put(t0+q*b,sweep(260,190,.16)*E(.16,.002,.05),.35,-.4)
        compas+=1
    y=y[:int(d*SR)];e=env(d,.5,.7);return y*e[:,None]
def musica():
    v=json.load(open('vo.json'));L=v['lines'];s=lambda i:max(0,L[i]['start']-.4)
    P=[(0,'chula'),(s(18),'juguete'),(s(50),'chula'),(s(80),'epica'),(s(98),'juguete'),(s(119),'tierna'),(s(128),'juguete'),(s(130),'sabana'),(s(151),'agua'),(s(166),'fondo'),(s(177),'epica'),(s(184),'tierna'),(s(187),'epica'),(s(190),'tierna'),(s(199),'sabana'),(s(208),'juguete'),(v['dur'],None)]
    import re
    y=np.zeros((int(v['dur']*SR)+SR,2))
    for (a,m),(b,_) in zip(P,P[1:]):
        q=tramo(m,b-a+.35);q=q/np.sqrt((q**2).mean())*.25;i=int(a*SR);q=q[:len(y)-i];y[i:i+len(q)]+=q;print(round(a,1),m)
    a=int((L[195]['end']-.02)*SR);y[a:a+int(4.6*SR)]*=.08 # silence when midnight strikes
    sf.write('out/musica.wav',np.tanh(y),SR)
if __name__=='__main__':
    if sys.argv[1]=='musica':musica()
    elif sys.argv[1]=='prueba':
        for k,f in S.FX.items():
            x=f();print(k,round(len(x)/SR,2),'pico',round(float(np.abs(x).max()),2),'rms',round(float(np.sqrt((x**2).mean())),3))
    else:sys.argv=['sound.py','.','--music','out/musica.wav'];S.main()
