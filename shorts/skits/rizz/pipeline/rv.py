import numpy as np, onnxruntime as o, json, wave
from kokoro_onnx import Kokoro
so=o.SessionOptions(); so.intra_op_num_threads=2
k=Kokoro.from_session(o.InferenceSession("k/kokoro-v1.0.onnx",so,providers=["CPUExecutionProvider"]),"k/voices-v1.0.bin")
V={"MARLON":("am_puck",1.12),"SOPHIA":("af_bella",1.1),"ANDREW":("am_eric",1.0),"FELAX":("am_onyx",.92),"MIA":("af_sky",1.12)}
L=[("MARLON","Are you Wi-Fi? Because I feel a connection!",.25),("SOPHIA","I'm disconnecting.",.25),("ANDREW","Bro. That hurt me.",.25),("MARLON","Fine! Felax, you try!",.6),
("FELAX","Did you eat today?",.5),("SOPHIA","No. Nobody ever asks me that.",.2),("MARLON","That worked?!",.4),("FELAX","You work too hard.",.35),("MIA","I do work too hard!",.15),
("MARLON","He's not even looking at you!",.25),("ANDREW","Did you eat. I'm writing this down.",.3),("MARLON","Mia. Did you eat today?",.3),("MIA","Why? Do I look hungry?!",.45),
("FELAX","Wear the blue one.",.3),("SOPHIA","I have a blue one!",.1),("MIA","I have two!",.4),("FELAX","I love you too.",1.3),("ANDREW","Which one of us?",.6),
("FELAX","Sorry. Were you talking?",.3),("SOPHIA","Who is on the phone?!",.35),("FELAX","Bye, Mom.",.5),("MIA","He calls his mom.",.15),("SOPHIA","That's even better!",.3),
("MARLON","Hi, Mom!",.9),("MARLON","She hung up.",.7)]
SR=24000;out=[np.zeros(int(.12*SR))];t=.12;J=[]
for i,(w,x,g) in enumerate(L):
    v,sp=V[w]; a,_=k.create(x,voice=v,speed=sp,lang="en-us"); n=np.where(abs(a)>.01)[0]; a=a[n[0]:n[-1]+1]; a=a/np.sqrt((a**2).mean())*.1
    J.append(dict(n=i+1,who=w,text=x,s=round(t,3),e=round(t+len(a)/SR,3))); out+=[a,np.zeros(int(g*SR))]; t+=len(a)/SR+g
y=np.tanh(np.concatenate(out)*1.1)
with wave.open("rizz.wav","wb") as f: f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((y*32767).astype(np.int16).tobytes())
json.dump(J,open("rizz.json","w"),indent=1); print("voice",round(t,1)); [print(j["n"],j["who"],j["s"],j["e"]) for j in J]
