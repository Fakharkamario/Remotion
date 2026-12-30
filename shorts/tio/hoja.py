"""hoja.py from to [per] : contact sheet of the shots between two times, drawn by four workers at once."""
import sys,json,base64,argparse,numpy as np,cv2;sys.path.insert(0,'kit/scripts');import render
from multiprocessing import Pool
from playwright.sync_api import sync_playwright
def f(a):
    port,ts,sz=a;A=argparse.Namespace(project='.',size=sz,story=(sys.argv[4] if len(sys.argv)>4 else 'story.js'),vo='vo.json')
    with sync_playwright() as pw:
        b,p=render.page(pw,port,A);o=[(t,l,render.grab(p,t)) for t,l in ts];b.close();return o
if __name__=='__main__':
    a,b=float(sys.argv[1]),float(sys.argv[2]);per=int(sys.argv[3]) if len(sys.argv)>3 else 1
    port=render.serve('.')
    with sync_playwright() as pw: br,p=render.page(pw,port,argparse.Namespace(project='.',size='320x180',story=(sys.argv[4] if len(sys.argv)>4 else 'story.js'),vo='vo.json'));I=p.evaluate('info');br.close()
    S=[(i,s) for i,s in enumerate(I['shots']) if a<=s['start']<b];ds=[s['dur'] for _,s in S];print(len(S),'shots, median',round(float(np.median(ds)),2),'max',max((round(s['dur'],1),i) for i,s in S),'min',min((round(s['dur'],2),i) for i,s in S))
    T=[(s['start']+s['dur']*(k+.65)/per,f"{i} {s['id']} {s['start']:.1f}") for i,s in S for k in range(per)]
    with Pool(4) as q: R=sorted(sum(q.map(f,[(port,T[k::4],'576x324') for k in range(4)]),[]))
    M=[]
    for t,l,j in R:
        m=cv2.imdecode(np.frombuffer(j,np.uint8),1);cv2.putText(m,l,(6,18),0,.55,(0,0,0),4);cv2.putText(m,l,(6,18),0,.55,(80,255,255),1);M.append(m)
    while len(M)%4:M.append(np.zeros_like(M[0]))
    for k in range(0,len(M),28):
        J=M[k:k+28];n=f'out/hoja_{int(a)}_{k//28}.jpg';cv2.imwrite(n,np.vstack([np.hstack(J[j:j+4]) for j in range(0,len(J),4)]),[1,85]);print(n)
