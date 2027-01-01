"""Garden sound mix, timed to render.py frame numbers. mix.py <out.wav>"""
import numpy as np, subprocess, sys, os
SR = 48000; N = int(SR*192/30); A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../public/audio"); rng = np.random.default_rng(8); mix = np.zeros((N, 2))
def load(n):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{A}/{n}.wav", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout; x = np.frombuffer(r, np.float32).reshape(-1, 2).astype(float); return x/abs(x).max()
def put(x, t, g, pan=0, peak=False):
    if x.ndim == 1: x = np.stack([x, x], 1)
    if peak: t -= np.argmax(np.convolve(abs(x).sum(1), np.ones(480), "same"))/SR
    i = int(t*SR)
    if i < 0: x = x[-i:]; i = 0
    x = x[:N-i]; mix[i:i+len(x)] += x*g*np.array([1-max(0, pan), 1+min(0, pan)])
def band(n, lo, hi):
    f = np.fft.rfft(rng.standard_normal(n)); q = np.fft.rfftfreq(n, 1/SR); x = np.fft.irfft(f/(1+(lo/np.maximum(q, 1))**4)/(1+(q/hi)**4), n); return x/abs(x).max()
def flutter(d): n = int(d*SR); t = np.arange(n)/SR; return band(n, 1400, 7500)*(abs(np.sin(2*np.pi*(6.5*t+2.5*t*t)))**5)*np.exp(-2.4*t)*np.minimum(1, t*60)
def chirp(f0, seq, far):   # one phrase: (length, bend, gap), with a faint echo for distance
    o = []
    for d, b, gap in seq: n = int(d*SR); t = np.linspace(0, 1, n); f = f0*(1+b*np.sin(np.pi*t)+.02*np.sin(2*np.pi*28*d*t)); o += [np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t)**1.4, np.zeros(int(gap*SR))]
    x = np.concatenate(o+[np.zeros(int(.5*SR))]); y = x.copy()
    for k, g in ((.061, .35), (.113, .25), (.19, .16)): i = int(k*SR); y[i:] += x[:-i]*g*far
    return y
def pad(fs, d, att, rel): n = int(d*SR); t = np.arange(n)/SR; x = sum(np.sin(2*np.pi*f*t+i)+.5*np.sin(2*np.pi*f*1.003*t)+.15*np.sin(4*np.pi*f*t) for i, f in enumerate(fs)); return x/abs(x).max()*np.minimum(1, t/att)*np.minimum(1, (d-t)/rel)
C1, C2 = 42/30, 114/30
t = np.arange(N)/SR; br = np.stack([band(N, 120, 1100), band(N, 120, 1100)], 1)*(.6+.4*np.sin(2*np.pi*.23*t+1))[:, None]; put(br, 0, .07)
for at, f, s, pan in ((.12, 4100, [(.07, .12, .04), (.06, -.10, .05), (.11, .2, .1)], -.5), (1.95, 3300, [(.13, -.14, .07), (.13, -.14, .07), (.16, .1, .1)], .6), (2.9, 4600, [(.045, .15, .035)]*5, -.3), (4.35, 3900, [(.08, .18, .05), (.07, -.12, .05), (.1, .15, .1)], .5), (5.5, 3300, [(.13, -.14, .07), (.14, .1, .1)], -.6)): put(chirp(f, s, 1), at, .085, pan)
put(pad([130.8, 196, 261.6, 329.6], C2+.3, .5, .6), 0, .075); put(pad([116.5, 174.6, 233.1, 293.7, 440], N/SR-C2+.1, .2, 1.1), C2-.1, .09)
put(load("whoosh-in"), C1, .42, peak=True); put(load("thump"), C1, .25); put(load("whoosh-big"), C2, .52, peak=True); put(load("thump"), C2, .42)
for f, s in ((14, .2), (27, .4)): put(flutter(.9), C1+f/30, .42, s)
p, q, tk = load("pop"), load("pop-high"), load("tick")
for i in range(4): put(p, C1+(9+i*4)/30, .12, -.2)
put(q, C2+4/30, .30, -.3); put(load("tap"), C2+16/30, .42, .3); put(load("rise"), C2+17/30, .10)
for k in range(14): put(tk, C2+(41+25*(k/13))/30, .08, -.3+k*.045)
put(load("shimmer"), C2+36/30, .13, .3)
k = int(.35*SR); e = np.ones(N); e[-k:] = np.linspace(1, 0, k)**1.5; e[:2400] = np.linspace(0, 1, 2400); mix = np.tanh(mix*e[:, None]*1.25); mix *= .8/abs(mix).max()
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", sys.argv[1]], input=mix.astype(np.float32).tobytes(), check=True)
