# render one character's face bank with LivePortrait from the enlarged front head panel: bank.py name part parts
import os,sys,json; n,j,k=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); os.environ["LPI"]=f"tex/{n}_hf.png"; os.environ["LPB"]="288,288,576"
from lpx import *; from PIL import ImageDraw
EX=dict(neutral={},bored=dict(eyes=-7,brow=3),smug=dict(smile=.55,eyes=-3,brow=3),smile=dict(smile=1.0,brow=4),soft=dict(smile=.4,brow=9,eyes=-2),shock=dict(eyes=5,brow=15,mouth=12),angry=dict(brow=-13,eyes=1,smile=-.25),sad=dict(smile=-.45,brow=11,eyes=-5))
VI=dict(c={},s=dict(mouth=22,smile=.18),m=dict(mouth=42),l=dict(mouth=66),x=dict(mouth=98,brow=3),r=dict(mouth=26,woo=13),b=dict(eyes=-22))
base=im.resize((512,512),Image.LANCZOS); yy,xx=np.mgrid[0:512,0:512]; C=json.load(open("facebox.json"))[n]; d=np.sqrt(((xx-C[0])/C[2])**2+((yy-C[1])/C[3])**2); m=Image.fromarray((np.clip((1.12-d)/.18,0,1)*255).astype(np.uint8)); ref=frame()
os.makedirs(f"facebank/{n}",exist_ok=True)
for q in json.load(open("bank.json"))[n][j::k]:
    if os.path.exists(f"facebank/{n}/{q}.jpg"): continue
    e,v=q.split("_"); z={}
    for s in(EX[e],VI[v]):
        for a_,b_ in s.items(): z[a_]=z.get(a_,0)+b_
    if v=="b": z["eyes"]=-22
    z["mouth"]=min(z.get("mouth",0),108); g=frame(**z).filter(ImageFilter.UnsharpMask(1.4,60,2)); o=base.copy(); o.paste(g,(0,0),m); o.save(f"facebank/{n}/{q}.jpg",quality=95)
print(n,"done")
