"""ph.py OUT RES KIND name... : fetch Poly Haven assets (CC0) via their public pages."""
import sys,re,json,os,urllib.request,concurrent.futures as cf
out,res,kind,names=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4:]
def get(u):
    for i in range(3):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=60).read()
        except Exception as e: err=e
    raise err
def find(o,k):
    if isinstance(o,dict):
        if k in o and isinstance(o[k],dict): return o[k]
        for v in o.values():
            r=find(v,k)
            if r: return r
    if isinstance(o,list):
        for v in o:
            r=find(v,k)
            if r: return r
def save(u,p):
    os.makedirs(os.path.dirname(p),exist_ok=True)
    if not os.path.exists(p): open(p,'wb').write(get(u))
def one(n):
    try:
        if kind=='tex':
            for m in ('diff','nor_gl','arm'):
                u=f'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/{res}/{n}/{n}_{m}_{res}.jpg'
                try: save(u,f'{out}/{n}/{m}.jpg')
                except Exception as e: print('miss',n,m,e)
            return n+' ok'
        if kind=='hdr':
            save(f'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/{res}/{n}_{res}.hdr',f'{out}/{n}.hdr'); return n+' ok'
        h=get('https://polyhaven.com/a/'+n).decode()
        d=json.loads(re.search(r'__NEXT_DATA__"[^>]*>(.*?)</script>',h,re.S).group(1))
        g=find(d,'gltf'); g=g[res]['gltf']
        save(g['url'],f'{out}/{n}/{n}.gltf')
        for p,i in g['include'].items():
            if '..' in p or p.startswith('/'): raise ValueError(p)
            save(i['url'],f'{out}/{n}/{p}')
        j=json.load(open(f'{out}/{n}/{n}.gltf')); t=0; per=[]
        for me in j['meshes']:
            c=sum(j['accessors'][q['indices']]['count']//3 for q in me['primitives']); t+=c; per.append(c)
        sz=sum(os.path.getsize(os.path.join(a,f)) for a,_,fs in os.walk(f'{out}/{n}') for f in fs)
        return f"{n}: tris {t} meshes {len(per)} {per[:8]} mats {len(j.get('materials',[]))} {sz/1e6:.1f}MB"
    except Exception as e: return f'{n} FAIL {type(e).__name__} {e}'
with cf.ThreadPoolExecutor(6) as ex:
    for r in ex.map(one,names): print(r)
