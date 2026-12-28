"""Two original loops, synthesised from nothing: a calm one and one for fights.
   python3 make_music.py OUT_DIR     Everything wraps round, so the loops have no seam."""
import sys, wave
import numpy as np
SR = 22050
rng = np.random.default_rng(11)
hz = lambda n: 440.0 * 2 ** ((n - 69) / 12)


class Tape:
    def __init__(self, seconds): self.x = np.zeros(int(seconds * SR))
    def add(self, at, s, gain=1.0):
        i = (int(at * SR) + np.arange(len(s))) % len(self.x); np.add.at(self.x, i, s * gain)
    def room(self, wet, length):  # a circular echo of filtered noise, like a valley
        n = len(self.x); u = np.arange(int(length * SR)) / SR; ir = np.zeros(n); tail = rng.standard_normal(len(u)) * np.exp(-u * 5.5 / length)
        ir[:len(tail)] = np.convolve(tail, np.ones(9) / 9, "same"); ir[0] = 0
        w = np.fft.irfft(np.fft.rfft(self.x) * np.fft.rfft(ir), n); self.x = self.x + wet * w / np.abs(w).max() * np.abs(self.x).max()
    def save(self, path, peak):
        x = self.x - self.x.mean(); x = np.tanh(x / np.abs(x).max() * 1.25); x = x / np.abs(x).max() * peak
        with wave.open(path, "wb") as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x * 32767).astype("<i2").tobytes())


def t(d): return np.arange(int(d * SR)) / SR
def pad(note, d):  # slow bowed swell
    u = t(d); f = hz(note); e = np.sin(np.pi * u / d) ** 1.4; out = 0
    for cents in (-7, 0, 6): out = out + sum(np.sin(2 * np.pi * f * 2 ** (cents / 1200) * k * u + rng.uniform(0, 6)) / k ** 1.9 for k in range(1, 7))
    return out * e
def flute(note, d):
    u = t(d); f = hz(note); vib = 0.004 * np.sin(2 * np.pi * 5.1 * u) * np.minimum(u / 0.6, 1); ph = 2 * np.pi * np.cumsum(f * (1 + vib)) / SR
    e = np.minimum(u / 0.12, 1) * np.minimum((d - u) / (d * 0.5), 1); br = np.convolve(rng.standard_normal(len(u)), np.ones(5) / 5, "same") * 0.10
    return (np.sin(ph) + 0.28 * np.sin(2 * ph) + 0.09 * np.sin(3 * ph) + br) * e
def pluck(note, d=1.6): u = t(d); f = hz(note); return sum(np.sin(2 * np.pi * f * k * u) * np.exp(-u * (2.2 + 1.7 * k)) / k for k in range(1, 8)) * np.minimum(u / 0.004, 1)
def drum(f, d, snap): u = t(d); return np.sin(2 * np.pi * (f * u + f * 0.12 * (1 - np.exp(-u * 26)))) * np.exp(-u * 5.2) + snap * np.convolve(rng.standard_normal(len(u)), np.ones(4) / 4, "same") * np.exp(-u * 42)
def bow(note, d):  # short dark string stroke
    u = t(d); f = hz(note); return sum(np.sin(2 * np.pi * f * k * u * (1 + 0.0007 * k)) / k ** 1.15 for k in range(1, 12)) * np.minimum(u / 0.012, 1) * np.exp(-u * 7.0)


out = sys.argv[1]
calm = Tape(32)
for i, chord in enumerate([(38, 50, 57, 64, 65), (34, 50, 58, 62, 65), (41, 48, 57, 60, 67), (36, 48, 55, 62, 64)]):
    for k, n in enumerate(chord): calm.add(i * 8 - 1.5, pad(n, 11), 0.55 if k == 0 else 0.30)
for at, n, d in [(2, 69, 2.6), (4.5, 72, 1.6), (6, 74, 3.4), (11, 77, 2.2), (13, 74, 3.5), (18, 72, 1.4), (19.5, 76, 1.4), (21, 79, 4.0), (26, 76, 2.0), (28, 74, 3.6)]: calm.add(at, flute(n, d), 0.42)
for i in range(32):
    if rng.random() < 0.62: calm.add(i + 0.02 * rng.random(), pluck([62, 65, 69, 72, 74][rng.integers(5)] + (12 if rng.random() < 0.3 else 0)), 0.16)
calm.room(0.75, 3.2); calm.save(f"{out}/music_calm.wav", 0.7)

beat = 60 / 112; fight = Tape(beat * 32)
for bar in range(8):
    root = [38, 38, 34, 36, 38, 38, 41, 33][bar]
    for s in range(16):
        at = (bar * 4 + s / 4) * beat; strong = s in (0, 6, 10)
        fight.add(at, bow(root + (12 if s % 4 == 2 else 0) + (7 if s in (7, 15) else 0), 0.34), 0.62 if strong else 0.34)
        if strong: fight.add(at, drum(56, 0.9, 0.5), 1.5)
        if s in (4, 12): fight.add(at, drum(98, 0.5, 1.4), 0.9)
        if s % 2 and rng.random() < 0.55: fight.add(at, drum(150, 0.22, 1.0), 0.30)
    if bar % 2 == 1:
        for k in range(4): fight.add((bar * 4 + 3 + k / 4) * beat, drum(74 + 9 * k, 0.5, 0.9), 0.8)
    for n in (root + 24, root + 31, root + 36 + (3 if bar % 4 < 2 else 0)): fight.add(bar * 4 * beat, pad(n, 4.6 * beat), 0.17)
fight.room(0.35, 1.3); fight.save(f"{out}/music_fight.wav", 0.8)
