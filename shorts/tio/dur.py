import sys,argparse;sys.path.insert(0,'kit/scripts');import render
from playwright.sync_api import sync_playwright
port=render.serve('.')
with sync_playwright() as pw:
    b,p=render.page(pw,port,argparse.Namespace(project='.',size='320x180',story='story.js',vo='vo.json'));I=p.evaluate('info');b.close()
S=I['shots'];import statistics as st
print(len(S),I['dur'],'med',st.median(s['dur'] for s in S));print('short',[(i,round(s['dur'],2)) for i,s in enumerate(S) if s['dur']<.5]);print('long',[(i,round(s['dur'],1),s['id']) for i,s in enumerate(S) if s['dur']>3.6])
