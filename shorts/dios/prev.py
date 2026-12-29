"""prev.py seconds video out : the opening with its sound, before the full picture is ready."""
import sys,json,argparse,subprocess;d,vid,out=float(sys.argv[1]),sys.argv[2],sys.argv[3];sys.argv=['x']
import numpy as np,soundfile as sf,sonido;S=sonido.S;SR=S.SR;import render
from scipy.signal import resample_poly
from playwright.sync_api import sync_playwright
with sync_playwright() as pw: b,p=render.page(pw,render.serve('.'),argparse.Namespace(project='.',size='192x108',story='story.js',vo='vo.json'));I=p.evaluate('info');b.close()
v,sr=sf.read('vo.wav');v=v[:int(d*sr)];v=v if v.ndim==1 else v.mean(1);v=resample_poly(v,SR,sr) if sr!=SR else v;n=len(v);fx=np.zeros((n+SR*5,2))
for s in I['shots']:
    for k in s['sfx']:
        t=s['start']+k.get('t',0)
        if t<d: w=S.FX[k['n']]()*k.get('g',1)*.42;o=int(t*SR);w=w[:len(fx)-o];fx[o:o+len(w)]+=w[:,None]
fx=sonido.bajar(fx[:n],v);m,_=sf.read('out/musica.wav');m=m[:n];e=np.sqrt(np.convolve(v**2,np.ones(9600)/9600,'same'));y=np.tanh(v[:,None]+fx+m*.09*(1/(1+18*e))[:,None])
sf.write('out/prev.wav',y,SR);subprocess.run(['ffmpeg','-y','-v','error','-i',vid,'-i','out/prev.wav','-af','loudnorm=I=-15:TP=-1.2:LRA=6','-ar','48000','-c:v','copy','-c:a','aac','-t',str(d),'-movflags','+faststart',out],check=True)
