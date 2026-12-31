"""Voices for "Tear Here" (Kokoro-82M, one voice per character).
usage: python make_voice.py <dir with kokoro-v1.0.onnx + voices-v1.0.bin>
Writes voice/<id>.wav trimmed, and src/videos/tearhere/lines.json (start, length, per-frame mouth opening)."""
import sys, os, json, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, "../../..")
k = Kokoro(f"{sys.argv[1]}/kokoro-v1.0.onnx", f"{sys.argv[1]}/voices-v1.0.bin")
# id, who, start s, voice, speed, pitch factor, text, subtitle (* = highlight), phonemes?
L = [
 ("c1","COOK",0.12,"af_bella",.88,1,"tˈɛɹ hˈɪɹ? tˈɛɹ wˈɛɹ?!","\"Tear here\"? Tear *WHERE?!*",1),
 ("g1","PACKAGING GUY",2.95,"am_puck",.9,1,"Oh. I designed that.","Oh. *I* designed that.",0),
 ("c2","COOK",6.1,"af_bella",.8,.96,"You.","*You.*",0),
 ("c3","COOK",8.75,"af_bella",.92,1,"Then open one.","Then *open* one.",0),
 ("g2","PACKAGING GUY",11.2,"am_puck",.95,1,"Sure. There's a little notch.","Sure. There's a little *notch.*",0),
 ("t1","TRUCKER",13.35,"am_onyx",1.05,.94,"It's gonna squirt!","It's gonna *squirt!*",0),
 ("c4","COOK",14.6,"af_bella",1.1,1.03,"Everybody down!","*Everybody down!*",0),
 ("t2","TRUCKER",24.0,"am_onyx",.85,.94,"Thirty years. I've been using my teeth.","Thirty years... I've been using my *teeth.*",0),
 ("c5","COOK",27.35,"af_bella",.98,1,"Okay, hotshot. Now open these.","Okay, hotshot. Now open *these.*",0),
 ("g3","PACKAGING GUY",30.3,"am_puck",.88,1,"Scissors. Sealed in plastic.","Scissors... *sealed* in plastic.",0),
 ("g4","PACKAGING GUY",32.5,"am_puck",.82,1,"That wasn't me. That was my mother.","That wasn't me. That was my *mother.*",0),
 ("m1","MOTHER",36.3,"bf_isabella",.78,.93,"Nobody gets in.","*Nobody* gets in.",0),
]
out = []
for i, who, t, v, sp, pf, text, sub, ph in L:
    a, sr = k.create(text, voice=v, speed=sp / pf, lang="en-gb" if v[0] == "b" else "en-us", is_phonemes=bool(ph))
    a = resample_poly(a, 48000, int(sr * pf)) if pf != 1 else resample_poly(a, 48000, sr)
    n = np.where(np.abs(a) > .012)[0]; a = a[max(0, n[0] - 400):n[-1] + 2400]; a = a / np.abs(a).max() * .8
    a[-1200:] *= np.linspace(1, 0, 1200)
    sf.write(f"{H}/{i}.wav", a, 48000)
    e = np.array([np.sqrt((a[j:j + 1600] ** 2).mean()) for j in range(0, len(a), 1600)]); e = np.clip(e / np.percentile(e, 90), 0, 1)
    out.append(dict(id=i, who=who, t=t, d=round(len(a) / 48000, 3), sub=sub, env=[round(float(x), 2) for x in e]))
    print(i, t, "->", round(t + len(a) / 48000, 2))
json.dump(out, open(f"{R}/src/videos/tearhere/lines.json", "w"), ensure_ascii=False)
