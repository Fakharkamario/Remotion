import sys; from PIL import Image
out, cols, *fs = sys.argv[1:]; cols = int(cols); ims = [Image.open(f).convert("RGB") for f in fs]; w = int(min(540, 2000 // cols)); h = int(w * 16 / 9); S = Image.new("RGB", (w * cols, h * -(-len(ims) // cols)))
for i, m in enumerate(ims): S.paste(m.resize((w, h)), (w * (i % cols), h * (i // cols)))
S.save(out, quality=88)
