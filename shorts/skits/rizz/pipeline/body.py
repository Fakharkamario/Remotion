import sys; from esr import *
from PIL import ImageOps
im=Image.open("art/felax.png").convert("RGB").crop((40,62,215,290))
u=up(im.filter(ImageFilter.GaussianBlur(.8))).resize((350,456),Image.LANCZOS)
j=int(sys.argv[1]); h=228; y0=max(0,j*114-8); y1=min(456,(j+1)*114+8)
up(u.crop((0,y0,350,y1))).crop((0,(j*114-y0)*4,1400,(j*114-y0)*4+456)).save(f"cut/body{j}.png")
