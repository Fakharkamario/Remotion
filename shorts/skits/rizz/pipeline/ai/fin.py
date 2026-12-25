# picks the right frame for every 1/24 s, colour-steadies each shot, adds sound and captions
import json,os,glob,subprocess,cv2,numpy as np; from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); J=json.load(open("mj.json")); END=44.6; A,Z=float(os.environ.get("A",0)),float(os.environ.get("Z",END)); n1,N=int(round(A*24)),int(round(Z*24))
OUT=os.environ.get("OUT","../zero_effort.mp4")
p=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s","768x576","-r","24","-i","-","-ss",str(A),"-i","../mix.wav","-vf",f"scale=1440:1080:flags=lanczos,unsharp=5:5:.5,setpts=PTS+{A}/TB,ass=../caps.ass,setpts=PTS-{A}/TB,format=yuv420p","-af","loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000","-c:v","libx264","-crf","18","-preset","medium","-c:a","aac","-b:a","192k","-movflags","+faststart","-t",str(Z-A),OUT],stdin=subprocess.PIPE)
miss=set(); cur=None
CROP={"m16":(1.55,.50,0.0)}  # zoom, centre x, top y
def norm(a):  # video model drifts to higher contrast/saturation: pull mean and spread back to the start frame
    f=a.reshape(-1,3); m,s=f.mean(0),f.std(0)+1e-3; g=np.clip(K.std(0)/s,.7,1.3); return (a-m)*(1+(g-1)*.8)+m+(K.mean(0)-m)*.8
def load(i): return np.asarray(Image.open(d[min(i,max(d))]).convert("RGB"),np.float32)
def low(a): return cv2.GaussianBlur(a,(0,0),14)
def skin18(a):  # same skin tone for Marlon as in his other shots
    h,w=a.shape[:2]; y,x=np.mgrid[0:h,0:w]; M=0
    for cx,cy,rx,ry in((.32,.37,.044,.115),(.385,.62,.05,.05)): M=np.maximum(M,np.clip(2.2-2.2*np.hypot((x/w-cx)/rx,(y/h-cy)/ry),0,1))
    r,g,b=a[...,0],a[...,1],a[...,2]; k=np.clip((r-b-8)/20,0,1)*np.clip((r-22)/30,0,1)*np.clip((3.0-r/(g+1))/.5,0,1)
    M=cv2.GaussianBlur((M*k).astype(np.float32),(0,0),2)[...,None]; return a+M*np.array([.58,.80,.90],np.float32)*a*np.clip(1.15-a/255,.25,1)
for n in range(n1,N):
    t=n/24; j=[j for j in J if j["a"]<=t+1e-6][-1]
    if cur!=j["id"]:
        cur=j["id"]; n0=n; d={int(os.path.basename(f)[:3]):f for f in glob.glob(f"vid/{cur}/*.png")}; d.update({int(os.path.basename(f)[:3]):f for f in glob.glob(f"vid/{cur}_l/*.png")})
        key=Image.open(j["img"]).convert("RGB") if os.path.exists(j["img"]) else Image.new("RGB",(768,576)); K=np.asarray(key,np.float32).reshape(-1,3)
    i=n-n0+j.get("off",0)
    if d:
        a=norm(load(i))
        if n==n0: T=low(norm(load(6)))
        if i<6: a=a+(T-low(a))*(1 if i<5 else .5)  # first frames come out paler: match them to the settled look
    else: miss.add(cur); a=np.asarray(key,np.float32)
    if cur=="m18": a=skin18(a)
    if cur in CROP:
        z,cx,ty=CROP[cur]; w,h=int(768/z),int(576/z); x0=int(min(max(cx*768-w/2,0),768-w)); y0=int(ty*576); a=cv2.resize(a[y0:y0+h,x0:x0+w],(768,576),interpolation=cv2.INTER_LANCZOS4)
    p.stdin.write(a.clip(0,255).astype(np.uint8).tobytes())
p.stdin.close(); p.wait(); print("missing",sorted(miss))
