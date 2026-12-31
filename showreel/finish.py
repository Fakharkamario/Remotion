"""finish.py <frames_dir> <audio.wav> <out.mp4> [first last] : upscale, bloom, grade, white wipe, encode"""
import sys, subprocess, numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter
D, AU, OUT = sys.argv[1:4]; A, B = (int(v) for v in sys.argv[4:6]) if len(sys.argv) > 5 else (0, 299)
W, H = 1920, 1080; yy, xx = np.mgrid[0:H, 0:W]; VIG = (1-.13*np.clip(np.hypot((xx-W/2)/(W/2), (yy-H/2)/(H/2))-.55, 0, 1)**1.6)[..., None].astype('f4')
GR = np.random.default_rng(1).normal(0, .0055, (H+64, W+64, 1)).astype('f4')
def go(f):
    im = Image.open(f'{D}/{f:04d}.png').convert('RGB').resize((W, H), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.4, 55, 0))
    x = np.asarray(im, 'f4')/255
    s = np.asarray(im.resize((480, 270), Image.BOX), 'f4')/255; s = np.clip((s-.72)/.28, 0, 1)**1.5
    g = np.stack([gaussian_filter(s[..., c], 9) for c in range(3)], 2)
    g = np.asarray(Image.fromarray((g*255).astype('u1')).resize((W, H), Image.BICUBIC), 'f4')/255
    x = 1-(1-x)*(1-.16*g)
    l = (x@np.array([.2126, .7152, .0722], 'f4'))[..., None]; x = l+(x-l)*1.24            # saturation
    x = x+.10*(x-.5)*(1-np.abs(2*x-1))                                                      # soft contrast
    x *= VIG; w = .93*max(0, 1-abs(f-131.5)/4.5); x = x+(1-x)*w
    r = np.random.default_rng(f).integers(0, 64, 2); x = x+GR[r[0]:r[0]+H, r[1]:r[1]+W]
    return (np.clip(x, 0, 1)*255+.5).astype('u1').tobytes()
p = subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-ss',str(A/30),'-i',AU,'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
 '-c:v','libx264','-preset','slow','-crf','14','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','320k','-movflags','+faststart','-shortest',OUT], stdin=subprocess.PIPE)
with ThreadPoolExecutor(4) as ex:
    for i in range(A, B+1, 8):
        for b in ex.map(go, range(i, min(i+8, B+1))): p.stdin.write(b)
p.stdin.close(); sys.exit(p.wait())
