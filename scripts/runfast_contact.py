"""Contact sheets: one row per shot, three stills per row. usage: python scripts/runfast_contact.py <stillsDir> <shots.json> <outPrefix> [rows]"""
import glob, json, os, sys
from PIL import Image, ImageDraw
d, shots, prefix = sys.argv[1:4]
rows = int(sys.argv[4]) if len(sys.argv) > 4 else 5
S = json.load(open(shots))
fs = sorted(glob.glob(os.path.join(d, 'f*.jpg')))
W, H = 640, 360
for k in range(0, len(S), rows):
    sheet = Image.new('RGB', (W * 3, H * rows), 'black')
    dr = ImageDraw.Draw(sheet)
    for r, s in enumerate(S[k:k + rows]):
        for c in range(3):
            i = (k + r) * 3 + c
            if i < len(fs):
                sheet.paste(Image.open(fs[i]).resize((W, H)), (c * W, r * H))
        dr.rectangle([0, r * H, 150, r * H + 28], fill='black')
        dr.text((6, r * H + 6), s['id'], fill='yellow')
    sheet.save(f'{prefix}{k // rows}.jpg', quality=82)
