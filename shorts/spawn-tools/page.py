"""page.py <video_name> <title> <poster_second> <button_hex> <bg_hex> <one-line description> <template.html> <outdir>: builds the private download page folder"""
import sys, re, os, subprocess, shutil
n, title, sec, btn, bg, desc, tpl, out = sys.argv[1:]
v = f'out/{n}/{n}.mp4'; os.makedirs(out, exist_ok=True); f = n.replace('-', '_') + '_short.mp4'
size = os.path.getsize(v); d = float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',v]))
if size > 31.5e6: subprocess.run(['ffmpeg','-v','error','-y','-i',v,'-c:v','libx264','-preset','medium','-b:v',f'{int(28e6*8/d/1000)-190}k','-maxrate','6M','-bufsize','12M','-c:a','copy','-movflags','+faststart',f'{out}/{f}'],check=True)
else: shutil.copy(v, f'{out}/{f}')
subprocess.run(['ffmpeg','-v','error','-y','-ss',sec,'-i',v,'-frames:v','1','-vf','scale=540:-1','-q:v','3',f'{out}/poster.jpg'],check=True)
mb = round(os.path.getsize(f'{out}/{f}')/1e6); h = open(tpl).read()
h = h.replace('pink_wheat_short.mp4', f).replace('28 MB', f'{mb} MB').replace('1:23', f'{int(d//60)}:{int(d%60):02d}').replace('#1a1114', bg).replace('#f58fb0', btn).replace('#ffa9c4', btn)
h = re.sub(r'content="A download page.*?"', lambda m: f'content="{desc} Press the button to save the MP4, or play the video in the page."', h)
h = h.replace('The Pink Wheat download', title + ' download').replace('The Pink Wheat', title)
open(f'{out}/index.html','w').write(h); print(f, mb, 'MB', round(d,1), 's')
