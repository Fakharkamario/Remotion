"""key_grass.py DIFF.jpg OUT.png : the scan marks transparency with black."""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt
a = np.array(Image.open(sys.argv[1]).convert("RGB")).astype(np.float32); m = a.max(-1); al = np.clip((m - 8) / 14, 0, 1)
ix = distance_transform_edt(m < 26, return_indices=True)[1]; a = a[ix[0], ix[1]]
Image.fromarray(np.dstack([a, al * 255]).astype(np.uint8)).save(sys.argv[2])
