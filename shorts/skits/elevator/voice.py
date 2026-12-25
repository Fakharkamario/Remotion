"""Elevator skit voices: writes read.wav + read.json (line timings) to the current folder. KOKORO = model folder"""
import os
import numpy as np, onnxruntime as o, json, wave, time
from kokoro_onnx import Kokoro
so=o.SessionOptions(); so.intra_op_num_threads=2
k=Kokoro.from_session(o.InferenceSession(os.path.join(os.environ["KOKORO"],"kokoro-v1.0.onnx"),so,providers=["CPUExecutionProvider"]),os.path.join(os.environ["KOKORO"],"voices-v1.0.bin"))
V={"A":("af_bella",1.12),"B":("af_sky",1.15),"C":("am_onyx",1.0),"D":("am_michael",.98)}
L=[("A","We're stuck! We're going to die in here!",.25),("C","It's been nine seconds.",.3),("B","Nine?! It feels like a marriage!",.25),
("C","Press the button for help.",.2),("A","I pressed all of them!",.3),("C","That's why we stopped.",.4),("B","Wait. Who smells like garlic?",.4),
("D","Dinner.",.35),("A","You brought dinner into an elevator?!",.2),("D","I always bring dinner.",.25),("B","Always?! How often does this happen?",.3),
("D","Tuesdays.",.45),("A","What's today?",.5),("C","Tuesday.",.35),("B","You knew, and you still got in?!",.2),("C","The stairs are broken.",.25),
("A","How do stairs break?!",.35),("D","That was a Monday.",1.0),("B","We're free! Go, go, go!",.2),("C","Wrong floor.",.15),("A","I don't care! I live here now!",1.0),
("D","You didn't tell them it's the roof.",.4),("C","They'll call the elevator.",.5),("D","On a Tuesday?",.6)]
SR=24000;out=[np.zeros(int(.15*SR))];t=.15;J=[];t0=time.time()
for w,x,g in L:
    v,sp=V[w]; a,_=k.create(x,voice=v,speed=sp,lang="en-us"); n=np.where(abs(a)>.01)[0]; a=a[n[0]:n[-1]+1]; a=a/np.sqrt((a**2).mean())*.1
    J.append(dict(who=w,text=x,s=round(t,3),e=round(t+len(a)/SR,3))); out+=[a,np.zeros(int(g*SR))]; t+=len(a)/SR+g
y=np.concatenate(out); y=np.tanh(y*1.1)
with wave.open("read.wav","wb") as f: f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((y*32767).astype(np.int16).tobytes())
json.dump(J,open("read.json","w"),indent=1); print("voice",round(t,1),"s; made in",round(time.time()-t0,1)); [print(j) for j in J]
