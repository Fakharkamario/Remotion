"""Spanish voices (Supertonic 3, on this machine). Every line is made alone and joined with set gaps, so line times are exact.
Word times come from a speech recogniser run on each line, which also checks that the line can be understood."""
import json,os,re,sys,subprocess,hashlib,difflib,numpy as np,soundfile as sf
sys.path.insert(0,'kit/scripts');import timing
from multiprocessing import Pool
SR=44100;OUT=24000;C=os.path.expanduser('~/.cache/animales');os.makedirs(C,exist_ok=True)
# who: voice, speed, semitones, gain
V=dict(N=('M1',1.13,0,1),tu=('M4',1.1,1,1),bruno=('M3',1.2,-1.5,1),cleo=('F1',.98,-1,1),ramiro=('M5',1.18,4,1),pajaro=('M2',1.2,8,.9),pajara=('M5',1.2,9,.9),
 mosquita=('F3',1.05,9,.75),hormigas=('F5',1.15,10,.9),cuervo=('M2',.88,-4,1),veterinaria=('F2',1.1,0,1),conejo=('F5',1.0,6,.9),gato=('M4',.9,-2,1),perrito=('F4',1.2,8,.9),
 murci=('M3',1.2,7,.9),murcia=('F3',1.2,6,.9),lola=('F1',.92,-4,1),gallina=('F4',1.1,4,1),cerdo=('M5',1.05,-3,1),leon=('M2',.95,-5,1),leona=('F2',1.05,-2,1),gacela=('F4',1.0,1,1),
 elefanta=('F1',.8,-7,1.1),delfin=('F5',1.2,6,.95),pulpo=('M4',.98,-2,1),tiburon=('M2',1.05,-2,1),ballena=('F2',.76,-7,1.15),abeja=('F4',1.12,7,.9),pez=('M4',.95,3,1),rata=('F5',1.2,9,.85),mielero=('M5',.95,-2,1))
SAY={'Fiu, fiu.':'Fiu, fiu.'}
def one(a):
    i,who,text=a;v,sp,st,g=V[who];h=hashlib.md5(json.dumps([v,sp,st,text]).encode()).hexdigest()[:14];f=f'{C}/{h}.wav'
    if not os.path.exists(f):
        from supertonic import TTS
        global T
        try:T
        except NameError:T=TTS(model='supertonic-3',intra_op_num_threads=1)
        w=np.asarray(T.synthesize(text,voice_style=T.get_voice_style(v),lang='es',total_steps=12,speed=sp,silence_duration=.12)[0]).squeeze()
        r=2**(st/12);sf.write(f+'.r.wav',w,SR)
        # pitch: play faster or slower, then stretch back most of the way (big animals stay slow, small ones quick)
        subprocess.run(['ffmpeg','-y','-v','error','-i',f+'.r.wav','-af',f'asetrate={int(SR*r)},aresample={OUT},atempo={max(.5,min(2,r**-.8))}','-ac','1',f+'.t.wav'],check=True)
        x,_=sf.read(f+'.t.wav');x=timing.trim(x,OUT);x=x*(.12/ (np.sqrt(np.mean(x[np.abs(x)>.01]**2))+1e-6));x=np.tanh(x*1.0);n=120;x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n);sf.write(f,x,OUT);os.remove(f+'.r.wav');os.remove(f+'.t.wav')
    return f
def asr(fs):
    import sherpa_onnx as so
    d=timing.M+'/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8/';r=so.OfflineRecognizer.from_transducer(d+'encoder.int8.onnx',d+'decoder.int8.onnx',d+'joiner.int8.onnx',d+'tokens.txt',num_threads=4,model_type='nemo_transducer');o=[]
    for f in fs:
        c=f[:-4]+'.json'
        if not os.path.exists(c):
            x,_=sf.read(f,dtype='float32');x=np.concatenate([np.zeros(OUT//5,np.float32),x,np.zeros(OUT//4,np.float32)]);s=r.create_stream();s.accept_waveform(OUT,x);r.decode_stream(s);W=[]
            for k,t in zip(s.result.tokens,s.result.timestamps):
                if k[0] in ' ▁' or not W: W.append([k.strip(' ▁'),float(t)-.2])
                else: W[-1][0]+=k
            json.dump(W,open(c,'w'))
        o.append(json.load(open(c)))
    return o
if __name__=='__main__':
    S=json.load(open('script.json'));L=S['lines']
    with Pool(4) as p: fs=p.map(one,[(i,l['who'],l['text']) for i,l in enumerate(L)],chunksize=4)
    H=asr(fs);n=lambda s:re.sub(r'\W','',s.lower());t=.15;out=[];buf=[];bad=[]
    for i,(l,f,h) in enumerate(zip(L,fs,H)):
        x,_=sf.read(f);x=x*V[l['who']][3];d=len(x)/OUT;W=timing.spread(l['text'],0,d);a=[n(w[0]) for w in W];b=[n(w[0]) for w in h]
        m=difflib.SequenceMatcher(None,a,b,autojunk=False);ks=[(p.a+q,p.b+q) for p in m.get_matching_blocks() for q in range(p.size)]
        if m.ratio()<.75: bad.append((i,l['who'],l['text'],' '.join(w[0] for w in h)))
        xs=[0]+[k for k,_ in ks if k]+[len(W)];ys=[0]+[max(0,h[q][1]) for k,q in ks if k]+[d];ys=np.maximum.accumulate(ys);st=np.interp(range(len(W)+1),xs,ys)
        out.append(dict(i=i,who=l['who'],text=l['text'],start=round(t,3),end=round(t+d,3),words=[[w[0],round(t+st[k],3),round(t+st[k+1],3)] for k,w in enumerate(W)],env=timing.env(x,OUT)))
        nx=L[i+1] if i+1<len(L) else None;g=l.get('gap');g={None:.2 if nx and nx['who']==l['who'] else .24,.7:.75,1.0:1.5}[g]
        if nx and nx['sec']!=l['sec']: g=max(g,.7)
        buf.append((t,x));t+=d+g
    dur=t+1.2;y=np.zeros(int(dur*OUT)+OUT)
    for a,x in buf: k=int(a*OUT);y[k:k+len(x)]+=x
    sf.write('vo.wav',y[:int(dur*OUT)]*1.6,OUT);json.dump(dict(dur=round(dur,3),lines=out),open('vo.json','w'),ensure_ascii=False,indent=0)
    print(f'{dur:.1f} s, {len(L)} lines');[print('CHECK',*b,sep=' | ') for b in bad]
