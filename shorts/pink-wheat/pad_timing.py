"""Give every slice of the voice a soft run-in: move its start back into the silence before it so quiet consonants are not clipped."""
import json, numpy as np, soundfile as sf
x, sr = sf.read('voice.wav'); x = x if x.ndim == 1 else x.mean(1)
t = json.load(open('timing.json')); S = [s for s in t['shots'] if s]
h = int(.01 * sr); rms = np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0, len(x) - h, h)])
prev = 0
for s in S:
    a, b = s['src']; n = int(a * 100); lo = int(max(prev * 100, n - 80))
    while n > lo and rms[n - 1] > .0015: n -= 1          # walk back through any sound to real silence
    n = max(lo, n - 2); d = a - n / 100
    if d > .005:
        s['src'][0] = n / 100; s['len'] += d; s['ch'] = [[max(0, p + d), q + d] for p, q in s['ch']]; print(f'{a:.2f}s start moved back {d:.2f}s')
    prev = b
json.dump(t, open('timing.json', 'w'), indent=1)
