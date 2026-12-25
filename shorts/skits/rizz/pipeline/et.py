import sys,time; from esr import *
j=sys.argv[1]; im=Image.open("art/felax.png").convert("RGB"); f=im.crop((1264,62,1516,300)); b=im.crop((40,62,215,275))
x={"a":f.filter(ImageFilter.GaussianBlur(.9)),"b":f.resize((126,119),Image.BOX),"c":f.resize((168,159),Image.LANCZOS),"d":b.filter(ImageFilter.GaussianBlur(.8))}[j]
t=time.time(); up(x).save(f"up/t_{j}.png"); print(j,round(time.time()-t,1))
