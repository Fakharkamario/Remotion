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
BAJA=dict(grave=.45,infra=.4,motor=.45,boom=.5,ballena=.5,jaws=.6,heart=.55,thud=.7,viento=.6,olas=.7,aplauso=.75,dembow=.7,ronquido=.9,toctoc=1.3,rugido=.6,clics=.7)
FX.update(
 bajon=lambda:lay(1.5,[(i*.27,bp(tono(cur(.3 if i<3 else .6,(0,f),(1,f*(.985 if i<3 else .9))),ric),250,1800)*env(.3 if i<3 else .6,.02,.1)*.16) for i,f in enumerate((311,294,277,262))]),
 aplauso=lambda:lay(2.2,[(o,bp(N(.03),900,5200)*E(.03,.0008,.008)*g) for o,g in zip(np.sort(np.random.default_rng(3).uniform(0,2,90)),np.random.default_rng(4).uniform(.25,.8,90))])*np.interp(T(2.2),[0,.2,1.4,2.2],[.5,1,.8,0]),
 servo=lambda:tono(cur(.35,(0,420),(.6,760),(1,700)),((1,1),(3,.3),(5,.15)))*env(.35,.03,.08)*.1,
 arpa=lambda:lay(2.2,[(i*.075,np.sin(2*np.pi*f*T(1.2))*E(1.2,.004,.35)*.13) for i,f in enumerate((262,330,392,494,523,659,784,988,1047))]),
 clasico=lambda:lay(2.6,[(i*.42,tono(np.full(len(T(.55)),f)+4*np.sin(2*np.pi*5.5*T(.55)),ric)*env(.55,.1,.15)*.05) for i,f in enumerate((440,523,659,587,523,494))]),
 dembow=lambda:lay(2.4,[(b*.63+o,(sweep(130,45,.2)*E(.2,.002,.07)*.8 if k else bp(N(.1),900,5000)*E(.1,.001,.03)*.8)) for b in range(4) for o,k in((0,1),(.236,0),(.315,1),(.473,0))]),
 rewind=lambda:bp(tono(cur(.9,(0,300),(.8,2600),(1,3200))+300*np.sin(2*np.pi*23*T(.9)),((1,1),(2,.5),(3,.3)))+.6*N(.9),500,6000)*env(.9,.05,.08)*.12,
 arrullo=lambda:lay(1.3,[(o,tono(np.interp(T(d),[0,d*.5,d],[430,500,420])*(1+.03*np.sin(2*np.pi*24*T(d))),((1,1),(2,.25)))*env(d,.05,.1)*.17) for o,d in((0,.25),(.35,.55))]),
 papel=lambda:lay(.5,[(i*.06,bp(N(.09),2500,9000)*env(.09,.01,.05)*g) for i,g in enumerate((.2,.35,.15,.3,.12))]),
 chula=lambda:lay(.7,[(o,bp(tono(cur(d,(0,f),(1,f)),ric),200,3500)*env(d,.01,.06)*.12) for o,d,f in((0,.12,392),(.14,.12,523),(.28,.35,659),(.28,.35,784))]),
 boing=lambda:tono(cur(.5,(0,180),(.15,420),(1,240))*(1+.18*np.sin(2*np.pi*13*T(.5))),((1,1),(2,.5),(3,.2)))*E(.5,.005,.18)*.35,
 lapiz=lambda:lay(.6,[(i*.11,bp(N(.09),1800,5200)*env(.09,.02,.03)*.25) for i in range(5)]),
 olas=lambda:lp(N(3.2),1400)*np.sin(np.pi*T(3.2)/3.2)**2*.5,
 ronquido=lambda:lay(2,[(0,bp(ruidoso(cur(.9,(0,60),(1,82)),.9,.9,1),80,1100)*env(.9,.2,.1)*.3),(1.1,bp(N(.8),1200,4200)*env(.8,.1,.5)*.12)]),
 toctoc=lambda:lay(.7,[(o,(lp(N(.1),1100)*E(.1,.0008,.02)*2+sweep(210,140,.1)*E(.1,.001,.03))*.7) for o in(0,.2,.4)]),
 coro=lambda:sum(tono(np.full(len(T(2)),f)*(1+.006*np.sin(2*np.pi*(4.6+i*.3)*T(2))),((1,1),(2,.4),(3,.2)))*.05 for i,f in enumerate((262,330,392,523)))*env(2,.4,.8),
 chisporroteo=lambda:bp(N(1.8),3500,11000)*(.35+.65*(np.random.default_rng(5).random(len(T(1.8)))>.997).astype(float))*env(1.8,.1,.6)*.12,
 tren=lambda:lay(2.4,[(b*.6+o,lp(N(.1),700)*E(.1,.001,.03)*1.5) for b in range(4) for o in(0,.13)]),
 sitar=lambda:lay(1.6,[(i*.22,tono(np.full(len(T(.9)),f)*(1+.012*np.exp(-T(.9)*5)*np.sin(2*np.pi*7*T(.9))),tuple((k,1/k**.5) for k in range(1,12)))*E(.9,.003,.25)*.07) for i,f in enumerate((220,277,294,330))]),
 risa=lambda:lay(.8,[(i*.13,bp(tono(cur(.09,(0,420-i*18),(1,340-i*18)),ric),400,2600)*env(.09,.01,.04)*.16) for i in range(5)]),
 freno=lambda:tono(cur(1.4,(0,2500),(1,1700))*(1+.01*np.sin(2*np.pi*37*T(1.4))),((1,1),(2.4,.4)))*env(1.4,.2,.5)*.07,
 crujido=lambda:bp(tono(cur(.8,(0,90),(.5,150),(1,105)),tuple((k,1) for k in range(1,18))),500,2800)*env(.8,.1,.2)*.03,
 cremallera=lambda:lay(.6,[(i*.014,bp(N(.01),2500+i*60,9000)*E(.01,.0005,.003)*.8) for i in range(36)]))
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
    P=[(0,'chula'),(s(7),'fondo'),(s(13),'juguete'),(s(23),'agua'),(s(27),'chula'),(s(37),'juguete'),(s(42),'agua'),(s(46),'chula'),(s(53),'fondo'),(s(61),'sabana'),(s(65),'juguete'),(s(67),'agua'),(s(73),'chula'),(s(76),'fondo'),(s(79),'juguete'),(s(83),'tierna'),(s(88),'juguete'),(s(92),'agua'),(s(95),'juguete'),(s(98),'epica'),(s(103),'fondo'),(s(107),'epica'),(s(110),'juguete'),(s(117),'agua'),(s(128),'chula'),(s(135),'fondo'),(s(139),'agua'),(s(142),'epica'),(s(146),'tierna'),(s(150),'epica'),(s(154),'agua'),(s(160),'epica'),(s(169),'agua'),(s(172)+.3,'juguete'),(s(182),'fondo'),(s(188),'tierna'),(s(203),'juguete'),(s(205),'tierna'),(s(213),'juguete'),(s(216),'tierna'),(s(222),'juguete'),(s(224),'agua'),(s(227),'chula'),(v['dur'],None)]
    import re
    y=np.zeros((int(v['dur']*SR)+SR,2))
    for (a,m),(b,_) in zip(P,P[1:]):
        if not m:continue
        q=tramo(m,b-a+.35);q=q/np.sqrt((q**2).mean())*.25;i=int(a*SR);q=q[:len(y)-i];y[i:i+len(q)]+=q;print(round(a,1),m)
    for p,q in((171,172),(184,185),(208,209)): # hush: before the door, 'Nadie.', the last page
        a,b=int((L[p]['start']-.2)*SR),int((L[q]['start']-.05)*SR);y[a:b]*=.12
    sf.write('out/musica.wav',np.tanh(y),SR)
def bajar(fx,y,margen=13):
    # effects stay `margen` dB under the voice while someone speaks
    w=int(.12*SR);k=np.ones(w)/w
    from scipy.signal import fftconvolve as fc
    ev=np.sqrt(np.maximum(fc(y**2,k,'same'),1e-10));ef=np.sqrt(np.maximum(fc(fx.mean(1)**2,k,'same'),1e-10))
    from scipy.ndimage import minimum_filter1d,maximum_filter1d,uniform_filter1d
    ev=uniform_filter1d(maximum_filter1d(ev,int(.7*SR)),int(.2*SR)) # hold across the gaps between words
    habla=np.clip((ev-.012)/.02,0,1);g=np.minimum(1,ev*10**(-margen/20)/ef);g=1-habla*(1-g)
    g=uniform_filter1d(minimum_filter1d(g,int(.1*SR)),int(.08*SR));return fx*g[:,None]
if __name__=='__main__':
    if sys.argv[1]=='musica':musica()
    elif sys.argv[1]=='prueba':
        for k,f in S.FX.items():
            x=f();print(k,round(len(x)/SR,2),'pico',round(float(np.abs(x).max()),2),'rms',round(float(np.sqrt((x**2).mean())),3))
    else:
        sys.argv=['sound.py','.','--music','out/musica.wav'];f='kit/scripts/sound.py';q=open(f).read();m="    m=np.zeros_like(fx)\n";assert m in q
        S.bajar=bajar;exec(compile(q[q.index('def main'):q.index("if __name__")].replace(m,'    fx=bajar(fx,y)\n'+m),f,'exec'),S.__dict__);S.main()
