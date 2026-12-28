"""wipe_film.py FRAMES_DIR OUT.mp4 : joins the seven stage renders of
tests/wipe.tscn. A thin glowing line sweeps in each new stage in 0.7 s."""
import subprocess, sys, numpy as np
from PIL import Image

SRC, OUT = sys.argv[1:3]
FPS, HOLD, SWEEP, LAST = 24, 48, 17, 359  # 17 frames = 0.7 s


def load(stage, frame):
    return np.asarray(Image.open(f"{SRC}/s{stage}_{frame:04d}.jpg").convert("RGB"), np.float32)


size = load(0, 0).shape
x = np.arange(size[1], dtype=np.float32)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{size[1]}x{size[0]}", "-r", str(FPS), "-i", "-",
                        "-c:v", "libx264", "-crf", "17", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", OUT], stdin=subprocess.PIPE)
for f in range(LAST + 1):
    stage = min(f // HOLD, 6); into = f - stage * HOLD
    img = load(stage, f)
    if stage and into < SWEEP:
        t = (into + 0.5) / SWEEP; edge = (t * t * (3 - 2 * t)) * (size[1] + 80) - 40
        new = np.clip(edge - x + 0.5, 0, 1)[None, :, None]
        img = load(stage - 1, f) * (1 - new) + img * new
        glow = np.exp(-((x - edge) / 1.3) ** 2) + 0.42 * np.exp(-np.abs(x - edge) / 9.0)
        img = 255 - (255 - img) * (1 - np.clip(glow, 0, 1)[None, :, None] * np.array([1.0, 0.95, 0.80], np.float32))
    enc.stdin.write(img.clip(0, 255).astype(np.uint8).tobytes())
enc.stdin.close(); sys.exit(enc.wait())
