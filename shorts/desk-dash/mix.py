"""Sound mix, timed to the same frame numbers as render.py. mix.py <out.wav>"""
import numpy as np, subprocess, sys, os
SR = 48000; N = int(SR*190/30); A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../public/audio"); rng = np.random.default_rng(3)
mix = np.zeros((N, 2))
def load(n):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{A}/{n}.wav", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(r, np.float32).reshape(-1, 2).astype(float); return x/max(1e-6, abs(x).max())
def put(x, t, g, pan=0, peak=False):
    if x.ndim == 1: x = np.stack([x, x], 1)
    if peak: t -= np.argmax(np.convolve(abs(x).sum(1), np.ones(480), "same"))/SR
    i = int(t*SR)
    if i < 0: x = x[-i:]; i = 0
    x = x[:N-i]; mix[i:i+len(x)] += x*g*np.array([1-max(0, pan), 1+min(0, pan)])
def band(n, lo, hi):
    f = np.fft.rfft(rng.standard_normal(n)); q = np.fft.rfftfreq(n, 1/SR); f *= 1/(1+(lo/np.maximum(q, 1))**4)/(1+(q/hi)**4); x = np.fft.irfft(f, n); return x/abs(x).max()
def flutter(d=.75):   # loose paper: fast amplitude flaps on airy noise
    n = int(d*SR); t = np.arange(n)/SR; return band(n, 1400, 7500)*(abs(np.sin(2*np.pi*(6.5*t+2.5*t*t)))**5)*np.exp(-2.4*t)*np.minimum(1, t*60)
def rip(): n = int(.09*SR); t = np.arange(n)/SR; return band(n, 1800, 9000)*np.sin(np.pi*t/.09)**.6
def pad(fs, d, att, rel):
    n = int(d*SR); t = np.arange(n)/SR; x = sum(np.sin(2*np.pi*f*t+i)+.5*np.sin(2*np.pi*f*1.003*t)+.18*np.sin(4*np.pi*f*t) for i, f in enumerate(fs)); return x/abs(x).max()*np.minimum(1, t/att)*np.minimum(1, (d-t)/rel)
C1, C2 = 42/30, 102/30
put(band(N, 60, 500), 0, .012)
put(pad([110, 164.8, 220, 277.2], 3.6, .5, .5), 0, .075); put(pad([92.5, 138.6, 185, 220, 329.6], 190/30-C2+.1, .15, 1.0), C2-.1, .10)
W = load("whoosh-big"); put(load("whoosh-in"), C1, .42, peak=True); put(W, C2, .62, peak=True); put(load("thump"), C1, .30); put(load("thump"), C2, .55)
p, q, tk = load("pop"), load("pop-high"), load("tick")
for i in range(11): put(q if i % 3 == 0 else p, C1+max(1, -6+3.6*i+5)/30, .24+.02*(i % 3), pan=-.25+.05*i)
for i, (f, s) in enumerate([(7, -.5), (15, .4), (24, .5), (32, -.4)]): put(rip(), C2+f/30-.07, .26, s); put(flutter(), C2+f/30, .32, s)
for k in range(16): put(tk, C2+(20+48*(1-(1-k/15.5)**.35))/30, .07, pan=-.3+k*.04)
put(load("whoosh-soft"), C2+60/30, .40, peak=True); put(load("shimmer"), C2+68/30, .16)
e = np.ones(N); k = int(.35*SR); e[-k:] = np.linspace(1, 0, k)**1.5; mix *= e[:, None]
mix = np.tanh(mix*1.25); mix *= .8/abs(mix).max()
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", sys.argv[1]], input=mix.astype(np.float32).tobytes(), check=True)
