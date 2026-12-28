"""pack_snow.py RAW_DIR ASSETS_DIR : snow surfaces and the sunny panorama."""
import sys, os; sys.argv = [sys.argv[0], sys.argv[1], "", sys.argv[2]]
import re, json, numpy as np; from PIL import Image
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "pack.py")).read()
exec(src[:src.index("def scan(")]); i = src.index("def hdr(p):"); exec(src[i:src.index("# Storm panorama")])
tex("snow_02", "ground/snow"); tex("snow_03", "ground/thaw")
h = hdr(f"{raw}/h/kloofendal_48d_partly_cloudy_puresky.hdr"); half = h.shape[0] // 2; H, W = h.shape[:2]
y0, x0 = np.unravel_index(h[:half].max(-1).argmax(), (half, W)); ys, xs = np.mgrid[:half + 24, :W]; el = lambda y: np.pi / 2 - np.pi * y / H
# Take the sun itself out, so the game's own moving sun can take its place.
cosd = np.sin(el(ys)) * np.sin(el(y0)) + np.cos(el(ys)) * np.cos(el(y0)) * np.cos((xs - x0) * 2 * np.pi / W); d = np.degrees(np.arccos(np.clip(cosd, -1, 1)))
k = np.clip((13 - d) / 9, 0, 1)[..., None]; ring = np.median(h[:half + 24][(d > 13) & (d < 17)], 0); u = h[:half + 24]; u = np.minimum(u, 1.55 + 0 * u); u = u * (1 - k) + ring * k
grey = u.mean(-1, keepdims=True); u = np.clip(u * [.92, 1.0, 1.10], 0, 4)
Image.fromarray((np.sqrt(np.clip(u / 4, 0, 1)) * 255).astype(np.uint8)).resize((2048, 512), Image.LANCZOS).save(f"{out}/sky/day.png")
open(f"{out}/sky/day.png.import", "w").write((IMPORT % ("assets/sky/day.png", "false")).replace("mode=2", "mode=0").replace("mipmaps/generate=true", "mipmaps/generate=false"))
band = u[int(half * .86):int(half * .98)].mean((0, 1)); json.dump({"horizon": band.tolist(), "bright": (band * [1.12, 1.06, 1.0]).tolist(), "bright_u": float(x0 / W)}, open(f"{out}/sky/day.json", "w")); print("day", band, x0 / W)
