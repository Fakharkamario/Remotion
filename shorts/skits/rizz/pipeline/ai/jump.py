# mean abs change of a heavily blurred frame, over the first 12 frames of each shot
import subprocess,json,sys,numpy as np
v=sys.argv[1]; J=json.load(open(sys.argv[2]))
r=subprocess.run(["ffmpeg","-v","error","-i",v,"-vf","scale=32:24:flags=area","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
F=np.frombuffer(r,np.uint8).reshape(-1,24,32,3).astype(float)[:,:18]
for j in J:
    n=int(np.ceil(j["a"]*24-1e-4)); print(j["id"],"off",j.get("off",0)," ".join("%.1f"%abs(F[k+1]-F[k]).mean() for k in range(n,min(n+12,len(F)-1))))
