# look for sudden jumps inside a shot: frame-to-frame change against its neighbours
import re,numpy as np; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as P
q=open("/home/user/Remotion/shorts/skits/rizz/set/scene.js").read(); cuts={round(float(a)*30) for a in re.findall(r"\{a:([\d.]+),b:",q)}
A=list(P(4).map(lambda i:np.asarray(Image.open(f"film2/{i:05d}.jpg").convert("L").resize((240,180))).astype(np.float32),range(1338)))
D=np.array([0]+[np.abs(A[i]-A[i-1]).mean() for i in range(1,1338)]); near={c+k for c in cuts for k in(-1,0,1)}
r=[(round(D[i]/(np.median(D[max(0,i-6):i+7])+.3),1),round(i/30,2),round(float(D[i]),1)) for i in range(2,1336) if i not in near]
print("spikes",sorted(r,reverse=True)[:12]); print("least motion",sorted((round(float(D[i:i+10].mean()),2),round(i/30,1)) for i in range(5,1325,10))[:6])
