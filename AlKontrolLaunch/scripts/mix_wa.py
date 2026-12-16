"""Sound for «الكنترول صار داخل الواتساب» (motion design, 25 s). Effects only, no music.
Voice: the one take cut into v1..v6 (sounds/), one chain on the voice bus.
Effects: soft, warm, synthesized here (no airy noise, no shimmer), placed on window.EVENTS (out/events.json), ducked under the voice.
python3 scripts/mix_wa.py -> out/mix.wav"""
import os, json, subprocess, numpy as np
from scipy.signal import butter, sosfilt
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 48000; TOTAL = 25.0; N = int(TOTAL * SR)
P = lambda *a: os.path.join(ROOT, *a)
def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
def save(p, x): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", p], input=(np.clip(x, -1, 1) * 32767).astype("<i2").tobytes(), check=True)
lp = lambda x, f: sosfilt(butter(2, f / (SR / 2), "low", output="sos"), x)
hp = lambda x, f: sosfilt(butter(2, f / (SR / 2), "high", output="sos"), x)
rng = np.random.default_rng(7)

# ---- voice bus ----
ST = {"v1": .35, "v2": 3.2, "v3": 7.45, "v4": 12.3, "v5": 16.7, "v6": 19.9}
vo = np.zeros(N)
for k, t in ST.items():
    y = load(P("sounds", f"{k}.wav")).mean(1); i = int(t * SR); vo[i:i + len(y)] += y[: N - i]
save(P("out/vo_raw.wav"), np.stack([vo, vo], 1))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", P("out/vo_raw.wav"), "-af",
    "highpass=f=75,equalizer=f=220:t=q:w=1.2:g=-1.5,equalizer=f=3200:t=q:w=1.5:g=1.8,deesser=i=0.35,"
    "acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120:makeup=2,loudnorm=I=-16:TP=-2:LRA=6", "-ar", str(SR), P("out/vo_bus.wav")], check=True)
V = load(P("out/vo_bus.wav"))[:N]; V = np.pad(V, ((0, N - len(V)), (0, 0)))

# ---- the kit (all soft and warm) ----
def u_(d): return np.arange(int(d * SR)) / SR
def tone(f, d, dec, a, f2=None):
    u = u_(d); fr = f if f2 is None else f * (f2 / f) ** (u / d); ph = 2 * np.pi * np.cumsum(fr) / SR
    return a * np.sin(ph) * np.exp(-u * dec) * np.minimum(1, u / .004)
def pop(f=620, a=.5): return lp(tone(f * 1.25, .2, 34, a, f) + tone(f / 2, .2, 40, a * .5), 3500)          # chat bubble
def tick(a=.22): return lp(tone(1900, .04, 160, a) + tone(950, .04, 120, a * .6), 4000)                    # key press
def send(a=.45): return lp(tone(420, .16, 22, a, 860), 3000)                                             # rising «sent» blip
def thud(a=.55): return lp(tone(150, .3, 16, a, 95) + np.pad(tone(300, .12, 40, a * .3), (0, int(.3 * SR) - int(.12 * SR))), 1200)                  # soft landing
def whoosh(d=.55, a=.35, f0=300, f1=1400):
    u = u_(d); n = rng.standard_normal(len(u)); out = np.zeros(len(u)); seg = 2048
    for s in range(0, len(u), seg):                          # band sweeps up, low-passed: a soft air move without hiss
        fc = f0 * (f1 / f0) ** min(1, s / len(u)); out[s:s + seg] = lp(n[s:s + seg + 512], fc)[:len(out[s:s + seg])]
    out = lp(hp(out, 120), 1800); e = np.sin(np.pi * np.clip(u / d, 0, 1)) ** 1.6
    return a * out / (np.abs(out).max() + 1e-9) * e
def swell(d=.7, a=.4): u = u_(d); return a * lp(np.sin(2 * np.pi * 70 * u) + .4 * np.sin(2 * np.pi * 105 * u), 500) * np.sin(np.pi * u / d) ** 2
def chime(notes=(659, 988), a=.3):                                                                        # warm two-note «done»
    out = np.zeros(int(.7 * SR))
    for k, f in enumerate(notes):
        y = tone(f, .6, 7, a) + tone(f * 2, .6, 12, a * .15); i = int(k * .09 * SR); out[i:i + len(y)] += y[: len(out) - i]
    return lp(out, 4500)
def paper(a=.3): w = whoosh(.22, a, 500, 1600); k = tick(.1); w[:len(k)] += k; return w                                             # a sheet landing
def roll(a=.3): return lp(tone(880, .09, 50, a) + tone(1320, .09, 60, a * .5), 4000)                      # status flips

S = np.zeros(N)
def put(x, t, db=0):
    i = int(t * SR); x = x * 10 ** (db / 20); j = min(N, i + len(x))
    if i < N: S[i:j] += x[: j - i]

EV = json.load(open(P("out/events.json")))
CUES = {"orb": lambda: swell(.8, .35), "icon": lambda: pop(520, .45), "logo": lambda: chime((587, 880), .22),
        "flood": lambda: whoosh(.6, .4), "phone": lambda: whoosh(.45, .3, 250, 1100), "type": None, "send": lambda: send(),
        "lift": lambda: whoosh(.35, .25, 400, 1500), "land": lambda: thud(), "pdf": lambda: paper(), "sent": lambda: chime(),
        "slip": lambda: pop(560, .4), "roll": lambda: roll(), "doc": lambda: paper(.32), "whoosh": lambda: whoosh(.6, .38),
        "card": lambda: thud(.4), "msg": lambda: pop(640, .5), "bar": lambda: pop(480, .35), "morph": lambda: chime((784, 1175), .3)}
LEAD = {"flood": .25, "phone": .15, "lift": .05, "whoosh": .2}      # whooshes start a little before the beat they lead into
placed = []
for e in EV:
    n, t = e["name"], e["t"]
    if n == "type":                                                    # a short run of key ticks
        ks = 6 if t < 20 else 1
        for k in range(ks): put(tick(.2 * (0.8 + .4 * rng.random())), t + k * .085)
    elif CUES.get(n): put(CUES[n](), max(0, t - LEAD.get(n, 0)))
    placed.append((round(t, 2), n))

# ---- duck under the voice, master ----
lvl = np.convolve(np.abs(V).max(1), np.ones(960) / 960, "same"); act = (lvl > .015).astype(float); sm = np.zeros(N); y = 0.0
for i in range(0, N, 64):
    tg = act[i]; y += (tg - y) * min(1, 64 / (int(.06 * SR) if tg > y else int(.5 * SR))); sm[i:i + 64] = y
S = S / (np.abs(S).max() + 1e-9) * .5 * (1 - .45 * sm)
mix = V + S[:, None]
f = int(.02 * SR); mix[:f] *= np.linspace(0, 1, f)[:, None]; f = int(.6 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
save(P("out/mix_raw.wav"), mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", P("out/mix_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=7", "-ar", str(SR), P("out/mix.wav")], check=True)
print(len(placed), "cues placed")
