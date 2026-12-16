"""Sound for the launch reveal (12 s). Effects only: no music, no melody, no voice. Silence between hits is intended.
Soft, warm sounds synthesized here (no noise whooshes, no shimmer), placed on window.EVENTS (out/events.json).
python3 scripts/mix_reveal.py -> out/mix.wav"""
import os, json, subprocess, numpy as np
from scipy.signal import butter, sosfilt
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 48000; TOTAL = 12.0; N = int(TOTAL * SR)
P = lambda *a: os.path.join(ROOT, *a)
def save(p, x): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", p], input=(np.clip(x, -1, 1) * 32767).astype("<i2").tobytes(), check=True)
lp = lambda x, f: sosfilt(butter(2, f / (SR / 2), "low", output="sos"), x)
rng = np.random.default_rng(5)
def u_(d): return np.arange(int(d * SR)) / SR
def tone(f, d, dec, a, f2=None):
    u = u_(d); fr = f if f2 is None else f * (f2 / f) ** (u / d); ph = 2 * np.pi * np.cumsum(fr) / SR
    return a * np.sin(ph) * np.exp(-u * dec) * np.minimum(1, u / .004)
def mixl(*xs):
    out = np.zeros(max(len(x) for x in xs))
    for x in xs: out[:len(x)] += x
    return out
def impact(a=1.0, d=2.8, low=36, ring=110):          # deep cinematic impact: pitched-down boom + warm body, no hiss
    u = u_(d); boom = np.sin(2 * np.pi * np.cumsum(low + 70 * np.exp(-u * 10)) / SR) * np.exp(-u * 3.6 / d)
    body = lp(tone(ring, d, 4.5, .45, ring * .62), 600); thump = lp(rng.standard_normal(len(u)), 500) * np.exp(-u * 22) * .6
    x = (boom + body + thump) * np.minimum(1, u / .003); return a * x / np.abs(x).max()
def glide(d=.6, a=.3, lo=150, hi=250):               # the soft tonal transition (replaces noise whooshes)
    u = u_(d); fr = lo * (hi / lo) ** (u / d); ph = 2 * np.pi * np.cumsum(fr) / SR
    x = np.sin(ph) + .35 * np.sin(.5 * ph) + .12 * np.sin(2 * ph); return a * lp(x, 700) * np.sin(np.pi * u / d) ** 2.2 / 1.47
def digital(a=.32):                                   # elegant digital reveal: two soft sine blips rising a fifth, warm tail
    out = np.zeros(int(1.4 * SR))
    for k, f in enumerate((523, 784)):
        y = mixl(tone(f, 1.2, 4.5, a), tone(f * 2, .5, 14, a * .1), tone(f / 2, 1.2, 5, a * .25)); i = int(k * .11 * SR); out[i:i + len(y)] += y
    return lp(out, 3500)
def mech(a=.5):                                       # soft mechanical lock: low thud + two muted clicks
    th = lp(tone(140, .35, 14, a, 90), 900); c1 = lp(tone(1100, .03, 180, a * .35), 2600); c2 = lp(tone(900, .03, 180, a * .28), 2400)
    out = th.copy(); out[:len(c1)] += c1; j = int(.07 * SR); out[j:j + len(c2)] += c2; return out
def tick(a=.2): return lp(mixl(tone(1500, .05, 120, a), tone(750, .05, 90, a * .6)), 3200)
def clack(a=.3, f=1350):                              # a bead settling on the string: short, round, low-passed (no bright click)
    return lp(mixl(tone(f, .06, 85, a), tone(f * .52, .09, 55, a * .7), tone(f * 2.7, .02, 260, a * .15)), 2800)
def pop(f=520, a=.35): return lp(mixl(tone(f * 1.25, .22, 30, a, f), tone(f / 2, .22, 36, a * .5)), 3000)

S = np.zeros(N)
def put(x, t, db=0):
    i = int(max(0, t) * SR); x = x * 10 ** (db / 20); j = min(N, i + len(x))
    if i < N: S[i:j] += x[: j - i]
EV = json.load(open(P("out/events.json")))
for e in EV:
    n, t = e["name"], e["t"]
    if   n == "impact": put(impact(.75, 1.7, 32, 90), t)
    elif n == "logo":   put(digital(.8), t)
    elif n == "bead":   put(clack(.26 * (0.85 + .3 * rng.random()), 1250 + 220 * rng.random()), t)
    elif n == "glide":  put(glide(.6, .3), t - .15)
    elif n == "click":  put(mech(), t)
    elif n == "text":   put(tick(.32), t + .05)
    elif n == "hit":    put(impact(1.0, 2.6, 40, 120), t); put(glide(.5, .22, 90, 140), t - .45)   # a short low lift into the hit
    elif n == "badge":  put(pop(), t)
S = S / (np.abs(S).max() + 1e-9) * .8
f = int(.6 * SR); S[-f:] *= np.linspace(1, 0, f)
save(P("out/mix_raw.wav"), np.stack([S, S], 1))
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", P("out/mix_raw.wav"), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(m[m.rindex("I:"):].split()[1]); g = -16 - I        # sparse SFX: aim a little under -14 so the hits keep their punch
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", P("out/mix_raw.wav"), "-af", f"volume={g:.2f}dB,alimiter=limit=0.84:attack=3:release=80:level=false", "-ar", str(SR), P("out/mix.wav")], check=True)
print(len(EV), "cues")
