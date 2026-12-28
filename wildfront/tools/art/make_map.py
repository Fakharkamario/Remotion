"""make_map.py WORLD_DIR : top-down map picture for the minimap, from the baked valley."""
import sys, json, numpy as np
from PIL import Image
d = sys.argv[1]; raw = np.fromfile(f"{d}/height.bin", "<f4"); n = int(len(raw) ** 0.5); h = raw[-n * n:].reshape(n, n)
size = 512; at = np.linspace(0, n - 1, size).astype(int); h = h[np.ix_(at, at)]
cover = np.asarray(Image.open(f"{d}/cover.png").convert("RGBA").resize((size, size), Image.LANCZOS), float) / 255
gz, gx = np.gradient(h, 1024 / size); light = np.clip(0.72 - 0.42 * gx - 0.42 * gz, 0.25, 1.35)[..., None]
steep = np.clip((np.hypot(gx, gz) - 0.7) * 2, 0, 1)[..., None]
c = np.array([.36, .40, .27]) * (1 - cover[..., :1]) + np.array([.19, .26, .17]) * cover[..., :1]
c = c * (1 - steep) + np.array([.42, .40, .37]) * steep; c = c * light
c = c * (1 - (cover[..., 1:2] > .45)) + np.array([.78, .68, .50]) * (cover[..., 1:2] > .45)
water = float(sys.argv[2]) if len(sys.argv) > 2 else 0.0
c = np.where((h < water)[..., None], np.array([.22, .36, .42]), c)
Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).save(f"{d}/map.png"); print(n, h.min(), h.max())
