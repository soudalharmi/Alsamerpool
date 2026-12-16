"""Sound for the App Store launch ad (24 s). Effects only: no music, no voice.
Soft, warm sounds synthesized here (no airy noise, no shimmer), placed on window.EVENTS (out/events.json).
python3 scripts/mix_launch.py -> out/mix.wav"""
import os, json, subprocess, numpy as np
from scipy.signal import butter, sosfilt
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 48000; TOTAL = 24.0; N = int(TOTAL * SR)
P = lambda *a: os.path.join(ROOT, *a)
def save(p, x): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", p], input=(np.clip(x, -1, 1) * 32767).astype("<i2").tobytes(), check=True)
lp = lambda x, f: sosfilt(butter(2, f / (SR / 2), "low", output="sos"), x)
hp = lambda x, f: sosfilt(butter(2, f / (SR / 2), "high", output="sos"), x)
rng = np.random.default_rng(11)
def u_(d): return np.arange(int(d * SR)) / SR
def tone(f, d, dec, a, f2=None):
    u = u_(d); fr = f if f2 is None else f * (f2 / f) ** (u / d); ph = 2 * np.pi * np.cumsum(fr) / SR
    return a * np.sin(ph) * np.exp(-u * dec) * np.minimum(1, u / .004)
def mixl(*xs):
    out = np.zeros(max(len(x) for x in xs))
    for x in xs: out[:len(x)] += x
    return out
def pop(f=560, a=.4): return lp(mixl(tone(f * 1.25, .2, 34, a, f), tone(f / 2, .2, 40, a * .5)), 3200)
def tick(a=.18): return lp(mixl(tone(1700, .04, 160, a), tone(850, .04, 120, a * .6)), 3800)
def send(a=.4): return lp(tone(420, .16, 22, a, 860), 3000)
def thud(a=.5): return lp(mixl(tone(150, .3, 16, a, 95), tone(300, .12, 40, a * .3)), 1200)
def whoosh(d=.55, a=.35, f0=300, f1=1400):     # v2: no noise at all, a soft tonal glide (the noise whoosh was harsh)
    u = u_(d); lo, hi = 160 * f0 / 300, 260 * f0 / 300
    fr = lo * (hi / lo) ** (u / d); ph = 2 * np.pi * np.cumsum(fr) / SR
    x = np.sin(ph) + .35 * np.sin(.5 * ph) + .12 * np.sin(2 * ph)
    e = np.sin(np.pi * np.clip(u / d, 0, 1)) ** 2.2
    return .8 * a * lp(x, 700) * e / 1.47
def whoosh_noise(d=.55, a=.35, f0=300, f1=1400):
    u = u_(d); n = rng.standard_normal(len(u) + 2600); out = np.zeros(len(u)); seg = 2048
    for s in range(0, len(u), seg):
        fc = f0 * (f1 / f0) ** min(1, s / len(u)); out[s:s + seg] = lp(n[s:s + seg + 512], fc)[:len(out[s:s + seg])]
    out = lp(hp(out, 120), 1700); e = np.sin(np.pi * np.clip(u / d, 0, 1)) ** 1.6
    return a * out / (np.abs(out).max() + 1e-9) * e
def swell(d=.9, a=.35, f=70):
    u = u_(d); return a * lp(np.sin(2 * np.pi * f * u) + .4 * np.sin(2 * np.pi * f * 1.5 * u), 500) * np.sin(np.pi * u / d) ** 2
def chime(notes=(659, 988), a=.26, gap=.09):
    out = np.zeros(int((.7 + gap * len(notes)) * SR))
    for k, f in enumerate(notes):
        y = mixl(tone(f, .65, 6, a), tone(f * 2, .6, 12, a * .12)); i = int(k * gap * SR); out[i:i + len(y)] += y
    return lp(out, 4200)
def paper(a=.3): return mixl(thud(a * .6), np.pad(tick(.08), (int(.02 * SR), 0)))
def riser(d=1.05, a=.4):                     # tonal, low-passed rise that lands on the hit
    u = u_(d); fr = 90 * (2 ** (u / d * 1.6)); ph = 2 * np.pi * np.cumsum(fr) / SR
    body = np.sin(ph) + .5 * np.sin(2 * ph) + .25 * np.sin(3 * ph)
    return a * lp(body, 900) * (u / d) ** 2.2
def hit(a=.9):                               # deep, warm cinematic hit, no hiss
    d = 2.6; u = u_(d)
    boom = np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-u * 9)) / SR) * np.exp(-u * 1.6)
    body = lp(tone(110, d, 5, .5, 70), 600)
    n = lp(rng.standard_normal(len(u)), 700) * np.exp(-u * 18) * .8
    x = boom + body + n; x *= np.minimum(1, u / .003)
    return a * x / np.abs(x).max()
def pad(notes=(196, 247, 294, 392), d=3.2, a=.22):   # warm G-major bloom for the launch, fades out
    u = u_(d); x = sum(np.sin(2 * np.pi * f * u) + .3 * np.sin(4 * np.pi * f * u) for f in notes)
    return a * lp(x / len(notes), 1800) * np.minimum(1, u / .35) * np.exp(-u * .9)

S = np.zeros(N)
def put(x, t, db=0):
    i = int(max(0, t) * SR); x = x * 10 ** (db / 20); j = min(N, i + len(x))
    if i < N: S[i:j] += x[: j - i]

EV = json.load(open(P("out/events.json")))
B = {e["name"]: e["t"] for e in EV}
placed = []
for e in EV:
    n, t = e["name"], e["t"]
    if   n == "rise":   put(swell(1.4, .13, 55), t)
    elif n == "text":   put(pop(500, .3), t + .05)
    elif n == "whoosh": put(whoosh(.6, .36), t - .2)
    elif n == "link":   put(send(.36), t + .1)
    elif n == "panel":  put(whoosh(.5, .26, 250, 1100), t - .1); put(thud(.32), t + .3)
    elif n == "pop":    put(pop(640, .45), t)
    elif n == "sent":   put(chime(), t)
    elif n == "card":   put(paper(.3), t + .1)
    elif n == "gather": put(riser(B["hit"] - t, .42), t)
    elif n == "hit":    put(hit(), t)
    elif n == "phone":  put(whoosh(.55, .32, 250, 1100), t - .15)
    elif n == "launch": put(pad(), t); put(chime((784, 1175), .2), t + .1)
    elif n == "icon":   put(whoosh(.35, .22, 400, 1400), t)
    elif n == "land":   put(thud(.42), t)
    elif n == "badge":  put(pop(520, .38), t)
    placed.append((round(t, 2), n))
put(chime((587, 880, 1175), .2, .11), B["launch"] + 4.45)          # final CTA line
S = S / (np.abs(S).max() + 1e-9) * .7
f = int(.01 * SR); S[:f] *= np.linspace(0, 1, f); f = int(.8 * SR); S[-f:] *= np.linspace(1, 0, f)
mix = np.stack([S, S], 1)
save(P("out/mix_raw.wav"), mix)
# one fixed gain for the whole mix (measured), then a gentle peak limiter: keeps the hit the loudest moment
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", P("out/mix_raw.wav"), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(m[m.rindex("I:"):].split()[1]); g = -14 - I
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", P("out/mix_raw.wav"), "-af", f"volume={g:.2f}dB,alimiter=limit=0.84:attack=3:release=80:level=false", "-ar", str(SR), P("out/mix.wav")], check=True)
print(len(placed), "cues placed")
