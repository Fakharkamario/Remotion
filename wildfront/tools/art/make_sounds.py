"""make_sounds.py OUT_DIR : every sound in the game, synthesised from noise and
tones. Nothing is sampled, so there is no third-party audio to license."""
import os, sys, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve

OUT = sys.argv[1]; SR = 32000; os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(11)
t = lambda s: np.arange(int(s * SR)) / SR
noise = lambda s: rng.standard_normal(int(s * SR))
def band(x, lo, hi, order=2):
    if lo <= 0: return sosfilt(butter(order, hi, "low", fs=SR, output="sos"), x)
    if hi >= SR / 2: return sosfilt(butter(order, lo, "high", fs=SR, output="sos"), x)
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x)
decay = lambda s, rate, attack=0.0005: np.exp(-t(s) * rate) * np.minimum(t(s) / attack, 1)
def valley(x, wet, length=1.6, dark=2200):
    """Echo of an open valley: sparse late returns over a soft tail."""
    ir = band(noise(length), 120, dark) * np.exp(-t(length) * 3.6) * 0.05
    for at, g in ((0.11, .22), (0.19, .15), (0.34, .13), (0.52, .08)): ir[int(at * SR)] += g
    return np.r_[x, np.zeros(int(length * SR) - 1)] + wet * fftconvolve(x, ir)
def save(name, x, peak=0.9):
    x = np.asarray(x, float); n = min(len(x), int(0.01 * SR)); x[-n:] *= np.linspace(1, 0, n)
    wavfile.write(f"{OUT}/{name}.wav", SR, (x / np.abs(x).max() * peak * 32767).astype(np.int16))
def loop(name, x, fade=0.6, peak=0.5):
    k = int(fade * SR); w = np.sqrt(np.linspace(0, 1, k)); y = x[:-k].copy(); y[:k] = x[:k] * w + x[-k:] * w[::-1]
    wavfile.write(f"{OUT}/{name}.wav", SR, (y / np.abs(y).max() * peak * 32767).astype(np.int16))
def clicks(length, hits):
    x = np.zeros(int(length * SR))
    for at, f, g in hits:
        c = (band(noise(0.06), f * .6, min(f * 2, 14000)) + 0.6 * np.sin(2 * np.pi * f * t(0.06))) * decay(0.06, 90); i = int(at * SR); x[i:i + len(c)] += g * c[:len(x) - i]
    return x

b = band(noise(1.6), 25, 700) * decay(1.6, 4.0, 0.002) + 1.6 * np.sin(2 * np.pi * (38 * t(1.6) + 2.2 * (1 - np.exp(-t(1.6) * 9)))) * decay(1.6, 4.5) + 0.5 * band(noise(1.6), 900, 6000) * decay(1.6, 16)
save("blast", valley(np.tanh(b * 2.2), 1.4, 2.6, 1200), 0.95)
save("heal", band(noise(0.8), 1500, 6500) * (np.sin(2 * np.pi * 3.2 * t(0.8)) ** 2) * decay(0.8, 1.5, 0.05), 0.35)
save("swing", band(noise(0.32), 350, 2200) * np.sin(np.pi * t(0.32) / 0.32) ** 3, 0.5)
save("thud", band(noise(0.25), 40, 420) * decay(0.25, 24) + np.sin(2 * np.pi * 70 * t(0.25)) * decay(0.25, 26), 0.8)
save("hit", clicks(0.07, [(0.0, 3400, 1)]), 0.45)
save("headshot", clicks(0.16, [(0.0, 3800, 1), (0.045, 5200, .9)]), 0.5)
save("kill", clicks(0.3, [(0.0, 1500, 1), (0.07, 950, 1)]), 0.6)
save("hurt", band(noise(0.3), 60, 900) * decay(0.3, 16) + 0.8 * np.sin(2 * np.pi * 88 * t(0.3)) * decay(0.3, 14), 0.7)
save("click", clicks(0.06, [(0.0, 2200, 1)]), 0.3)
for i in range(3): save(f"impact{i}", band(noise(0.22), 250, 5000) * decay(0.22, 32) + 0.5 * band(noise(0.22), 3000, 9000) * decay(0.22, 70), 0.6)
for i in range(4):
    g = np.convolve(rng.random(int(0.30 * SR)) > 0.992, np.hanning(60), "same")
    heel = decay(0.30, 38, 0.004)
    save(f"step_mud{i}", band(noise(0.30), 90, 750) * heel + 0.5 * band(noise(0.30), 500, 2600) * np.exp(-((t(0.30) - 0.12) / 0.045) ** 2), 0.5)
    save(f"step_grass{i}", band(noise(0.30), 1200, 7000) * np.exp(-((t(0.30) - 0.07) / 0.05) ** 2) * (0.4 + g) + 0.6 * band(noise(0.30), 70, 350) * heel, 0.4)
    save(f"step_stone{i}", band(noise(0.18), 150, 1300) * decay(0.18, 60) + 0.35 * band(noise(0.18), 2000, 6000) * decay(0.18, 90), 0.5)
# --- bow, spear and wing
def sweep(length, f0, f1, curve=1.0): u = t(length) / length; return 2 * np.pi * np.cumsum(f0 + (f1 - f0) * u ** curve) / SR
def ringing(length, partials, rate): return sum(g * np.sin(2 * np.pi * f * t(length) + rng.uniform(0, 6)) * np.exp(-t(length) * rate * (0.5 + f / 2500)) for f, g in partials)
save("draw", band(noise(0.7), 300, 1600) * (np.convolve(rng.random(int(.7 * SR)) > .994, np.hanning(120), "same") + .12) * np.sin(np.pi * t(0.7) / 0.7), 0.35)
x = np.sin(sweep(0.4, 210, 95, .4)) * decay(0.4, 13) + 0.7 * band(noise(0.4), 700, 7000) * np.exp(-((t(0.4) - .02) / .02) ** 2) + 0.45 * band(noise(0.4), 1500, 6000) * np.exp(-((t(0.4) - .10) / .07) ** 2); save("loose", x, 0.7)
for i in range(3): f = rng.uniform(.85, 1.2); save(f"clang{i}", ringing(0.55, [(410 * f, .8), (873 * f, 1), (1390 * f, .7), (2210 * f, .6), (3470 * f, .5), (5120 * f, .3)], 9) + band(noise(0.55), 1200, 9000) * decay(0.55, 60) * 1.4, 0.75)
save("rip", valley(np.tanh((band(noise(0.8), 400, 5200) * (np.convolve(rng.random(int(.8 * SR)) > .985, np.hanning(200), "same") + .2) * decay(0.8, 5) + ringing(0.8, [(180, 1), (433, .9), (911, .7), (1730, .5)], 6)) * 1.8), .4, 1.0), 0.85)
save("wing", band(noise(0.9), 120, 1500) * np.exp(-((t(0.9) - .12) / .13) ** 2) + 0.5 * np.sin(sweep(0.9, 180, 640, .5)) * np.exp(-((t(0.9) - .2) / .2) ** 2) + 0.25 * np.sin(sweep(0.9, 360, 1290, .5)) * np.exp(-((t(0.9) - .22) / .22) ** 2), 0.7)
save("focus", (np.sin(sweep(0.8, 620, 140, .5)) + .5 * np.sin(sweep(0.8, 310, 70, .5))) * decay(0.8, 4, .02) + band(noise(0.8), 100, 700) * decay(0.8, 6, .05), 0.6)
save("unfocus", np.sin(sweep(0.45, 160, 560)) * np.sin(np.pi * t(0.45) / .45) ** 2, 0.4)
# --- elements
save("freeze", valley(band(noise(1.0), 2500, 9000) * decay(1.0, 9) + ringing(1.0, [(1900, .9), (2710, .8), (3340, .7), (4150, .5)], 5), .4, .9), 0.7)
save("ignite", band(noise(1.1), 60, 1500) * np.exp(-((t(1.1) - .16) / .22) ** 2) + .4 * band(noise(1.1), 800, 5000) * (np.convolve(rng.random(int(1.1 * SR)) > .996, np.hanning(90), "same")) * decay(1.1, 2.5), 0.8)
z = np.sign(np.sin(2 * np.pi * 98 * t(0.9))) * band(noise(0.9), 1200, 9000) * (rng.random(int(.9 * SR)).cumsum() % 1 > .2); save("zap", np.tanh(z * (np.repeat(rng.random(30), int(.03 * SR))[:len(z)] > .35) * decay(0.9, 3.2) * 2.5), 0.6)
save("spit", np.sin(sweep(0.35, 900, 170, .4)) * decay(0.35, 11) + .5 * band(noise(0.35), 500, 4000) * decay(0.35, 18), 0.6)
save("fizz", band(noise(0.35), 1500, 9000) * decay(0.35, 14) + np.sin(sweep(0.35, 420, 90)) * decay(0.35, 16), 0.5)
# --- machines: throats of metal, servo and sub-bass, never sampled
def roar(length, base, grit, bright):
    u = t(length) / length; bend = 1 + .35 * np.sin(np.pi * u ** .6) + .03 * np.sin(2 * np.pi * 6.3 * t(length)); ph = 2 * np.pi * np.cumsum(base * bend) / SR
    v = sum(np.sin(ph * k * (1 + .003 * k)) / k ** .75 for k in range(1, 15)); am = .62 + .38 * np.sign(np.sin(2 * np.pi * grit * t(length) * (1 + .2 * u))); v = np.tanh(v * am * 1.3)
    v += .55 * band(noise(length), bright * .4, bright) * am; v = band(v, 45, bright * 1.6) + .5 * np.sin(ph * .5); return v * np.minimum(t(length) / .07, 1) * np.minimum((length - t(length)) / (length * .45), 1)
save("roar_big", valley(np.tanh(roar(2.3, 62, 31, 2400) * 1.4), .9, 2.4), 0.95); save("growl_big", valley(roar(0.95, 48, 27, 1300), .4, 1.2), 0.8)
save("roar_small", valley(roar(0.9, 210, 44, 5200), .6, 1.4), 0.75); save("growl_small", roar(0.5, 165, 52, 4200), 0.6)
x = band(noise(0.5), 30, 260) * decay(0.5, 13) * 1.6 + np.sin(sweep(0.5, 74, 34, .4)) * decay(0.5, 9) + .22 * ringing(0.5, [(310, 1), (717, .7), (1460, .4)], 12); save("stomp", np.tanh(x * 1.6), 0.9)
save("clank", ringing(0.2, [(620, 1), (1430, .7), (2380, .5)], 26) + band(noise(0.2), 80, 500) * decay(0.2, 30), 0.5)
save("quake", valley(np.tanh((band(noise(1.5), 24, 420) * decay(1.5, 3.4) * 1.8 + np.sin(sweep(1.5, 88, 26, .35)) * decay(1.5, 2.6) * 1.5) * 1.5), .8, 1.8, 900), 0.95)
save("breath", band(noise(2.2), 500, 5200) * np.minimum(t(2.2) / .25, 1) * np.minimum((2.2 - t(2.2)) / .4, 1) * (.8 + .2 * np.sin(2 * np.pi * 17 * t(2.2))) + .35 * np.sin(sweep(2.2, 150, 95)) * np.sin(np.pi * t(2.2) / 2.2), 0.7)
x = sum(np.sin(sweep(2.4, f, f * .12, .7)) / (i + 1) for i, f in enumerate((240, 363, 548, 905))) * np.minimum((2.4 - t(2.4)) / 1.2, 1) * (.7 + .3 * np.sign(np.sin(sweep(2.4, 34, 5)))); save("powerdown", valley(np.tanh(x * 1.5) + .4 * band(noise(2.4), 60, 900) * decay(2.4, 2), .6, 1.6), 0.85)
for i in range(4): g = np.convolve(rng.random(int(.34 * SR)) > .985, np.hanning(80), "same"); save(f"step_snow{i}", band(noise(.34), 700, 4200) * g * np.exp(-((t(.34) - .10) / .075) ** 2) * 1.6 + band(noise(.34), 90, 500) * decay(.34, 26, .008) * .7, 0.5)
L = 7.0
drops = np.convolve(rng.random(int(L * SR)) > 0.9975, np.r_[np.zeros(1), np.exp(-np.arange(90) / 14) * np.sin(np.arange(90) * 0.9)], "same")
loop("rain", band(noise(L), 900, 9000) * 0.5 + band(noise(L), 200, 900) * 0.35 + band(drops, 700, 9000) * 1.6)
slow = lambda k: 0.55 + 0.45 * np.interp(t(L), np.linspace(0, L, k), np.r_[rng.random(k - 1), 0.5])
loop("wind", band(noise(L), 80, 420) * slow(7) + 0.35 * band(noise(L), 420, 1500) * slow(9))
loop("leaves", band(noise(L), 1800, 7000) * slow(11) ** 2)
u = t(L); loop("glide", (np.sin(2 * np.pi * 172 * u) + .6 * np.sin(2 * np.pi * 259 * u + 1.5 * np.sin(2 * np.pi * .43 * u)) + .4 * np.sin(2 * np.pi * 517 * u)) * (.8 + .2 * np.sin(2 * np.pi * 5 / 7 * u)) + .5 * band(noise(L), 300, 1800))
loop("fall", band(noise(L), 60, 500) + 0.5 * band(noise(L), 500, 5000))
x = band(noise(L), 3000, 6000) * 0.02
for _ in range(16): # birds: short falling and rising chirps
    a = rng.uniform(0.3, L - 1.2); f = rng.uniform(2300, 4300); n = rng.integers(2, 6)
    for k in range(n):
        d = rng.uniform(0.05, 0.11); s = int((a + k * 0.14) * SR); u = t(d); c = np.sin(2 * np.pi * (f * u + rng.uniform(-4000, 5000) * u * u)) * np.sin(np.pi * u / d) ** 2; x[s:s + len(c)] += c * rng.uniform(0.1, 0.5)
loop("birds", x, peak=0.35)
print(len(os.listdir(OUT)), "files", sum(os.path.getsize(f"{OUT}/{f}") for f in os.listdir(OUT)) // 1024, "KB")
