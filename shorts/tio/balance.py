"""balance.py : voice against effects, line by line (dB). Low numbers mean an effect covers a line."""
import sys,json,argparse,numpy as np,soundfile as sf
sys.argv=['x'];import sonido;S=sonido.S;SR=S.SR;import render
from playwright.sync_api import sync_playwright
with sync_playwright() as pw: b,p=render.page(pw,render.serve('.'),argparse.Namespace(project='.',size='192x108',story='story.js',vo='vo.json'));I=p.evaluate('info');b.close()
v,sr=sf.read('vo.wav');v=v if v.ndim==1 else v.mean(1)
from scipy.signal import resample_poly
v=resample_poly(v,SR,sr) if sr!=SR else v;n=int((I['dur']+5)*SR);y=np.zeros(n);y[:len(v)]=v[:n];fx=np.zeros(n);ev=[]
for i,s in enumerate(I['shots']):
    for k in s['sfx']:
        w=S.FX[k['n']]()*k.get('g',1)*.42;t=s['start']+k.get('t',0);o=int(t*SR);w=w[:n-o];fx[o:o+len(w)]+=w;ev.append((round(t,1),k['n']))
fx=sonido.bajar(np.stack([fx,fx],1),y)[:,0]
r=lambda x:10*np.log10((x**2).mean()+1e-9)
R=[]
for i,l in enumerate(json.load(open('vo.json'))['lines']):
    a,b=int(l['start']*SR),int(l['end']*SR);w=int(.15*SR)
    m=min((r(y[q:q+w])-r(fx[q:q+w]) for q in range(a,max(a+1,b-w),w//2) if r(y[q:q+w])>-27),default=99);R.append((round(m,1),i,round(l['start'],1),[e for e in ev if l['start']-1<e[0]<l['end']]))
R.sort(key=lambda x:x[0]);print(len(ev));print(*R[:16],sep='\n')
