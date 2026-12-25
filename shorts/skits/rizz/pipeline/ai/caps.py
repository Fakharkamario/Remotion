# captions: yellow, black outline, two to five words at a time, in the lower fifth
import json; L=json.load(open("lines.json")); CUT=[j["b"] for j in json.load(open("ai/mj.json"))]; W,H=1440,1080
f=lambda t:f"{int(t//3600)}:{int(t//60)%60:02d}:{t%60:05.2f}"
o=[f"[Script Info]\nScriptType: v4.00+\nPlayResX: {W}\nPlayResY: {H}\nWrapStyle: 0\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: C,Liberation Sans,64,&H0000FFFF,&H0000FFFF,&H00000000,&H64000000,1,0,0,0,100,100,0,0,1,5,2,2,120,120,100,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
for i,l in enumerate(L):
    w=l["text"].split(); ch=[]; c=[]
    for x in w:
        c.append(x); n=len(" ".join(c))
        if x[-1] in".?!," and len(c)>=2 and n>=12 or n>=32: ch.append(c); c=[]
    if c:
        if len(c)==1 and ch and len(" ".join(ch[-1]))<22: ch[-1]+=c
        else: ch.append(c)
    n=[len(" ".join(c))+2 for c in ch]; t=l["s"]; d=l["e"]-l["s"]; nx=L[i+1]["s"] if i+1<len(L) else 99
    for k,c in enumerate(ch):
        e=t+d*n[k]/sum(n); z=min(e+.25,nx) if k==len(ch)-1 else e; z=min([z]+[c_ for c_ in CUT if t+.2<c_<z]); o.append(f"Dialogue: 0,{f(t)},{f(z)},C,,0,0,0,,{' '.join(c)}"); t=e
open("caps.ass","w").write("\n".join(o)); print(len(o)-1,"captions"); print("\n".join(x.split(",,")[-1] for x in o[1:40]))
