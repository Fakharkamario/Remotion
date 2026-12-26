# AI texture photos -> small, slightly blocky game textures
import os; from PIL import Image
for n,w in dict(street=768,brick=384,leather=320,wood=384,floor=256,plaster=256,bar=512,pic1=192,pic2=192,pic3=192).items():
    f=f"ai/kf/sx_{n}.png"
    if os.path.exists(f): i=Image.open(f).convert("RGB"); i.resize((w,w*3//4),Image.LANCZOS).save(f"/home/user/Remotion/public/rizz3d/ps2/set/{n}.jpg",quality=88)
