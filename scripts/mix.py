"""Sound for the AL CONTROL short: dialogue at its beats, synthesized comedic SFX, music ducked under speech, -14 LUFS.
    python3 scripts/mix.py   (reads out/beats.json dumped from the page; writes out/mix.wav + stems)"""
import json, os, subprocess, numpy as np

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rng = np.random.default_rng(11)

def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
def save(path, x):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", path], input=(np.clip(x, -1, 1) * 32767).astype("<i2").tobytes(), check=True)
def env(n, a, d):
    e = np.ones(n); a = max(1, int(a * SR)); e[:a] = np.linspace(0, 1, a); return e * np.exp(-np.arange(n) / (d * SR))
def tone(f, dur, a=0.002, d=0.1, f_end=None, kind="sin"):
    n = int(dur * SR); fr = np.full(n, f) if f_end is None else np.geomspace(f, f_end, n); ph = 2 * np.pi * np.cumsum(fr) / SR
    w = np.sin(ph) if kind == "sin" else np.sign(np.sin(ph)) * 0.5 if kind == "sq" else 2 * (ph / (2 * np.pi) % 1) - 1
    return w * env(n, a, d)
def noise(dur): return rng.standard_normal(int(dur * SR))
def lp(x, cut):
    out = np.empty_like(x); y = 0.0; a = 1 - np.exp(-2 * np.pi * np.broadcast_to(cut, x.shape) / SR)
    for i in range(len(x)): y += a[i] * (x[i] - y); out[i] = y
    return out
def hp(x, cut): return x - lp(x, cut)
def mixs(*xs):
    o = np.zeros(max(len(x) for x in xs))
    for x in xs: o[:len(x)] += x
    return o
def whoosh(dur, rise=False, peak=0.45):
    n = int(dur * SR); pos = np.linspace(0, 1, n)
    sh = np.where(pos < peak, np.sin(np.pi / 2 * pos / peak), np.cos(np.pi / 2 * (pos - peak) / (1 - peak)))
    y = lp(noise(dur), 300 + 5000 * sh) * sh; y = y[::-1] if rise else y
    return y / (np.abs(y).max() + 1e-9)

def make(k):
    if k == "creak": return 0.25 * lp(tone(140, 0.7, a=0.05, d=0.5, f_end=90, kind="saw") * (1 + 0.6 * np.sin(np.linspace(0, 60, int(0.7 * SR)))), 1200)
    if k == "step": return 0.35 * lp(noise(0.08) * env(int(0.08 * SR), 0.002, 0.02), 900)
    if k == "sparkle": return mixs(*[0.12 * tone(f, 0.9, a=0.01, d=0.3) for f in (1568, 2093, 2637, 3136)])
    if k == "flutter":
        n = int(0.35 * SR); x = hp(noise(0.35), 1500) * (0.5 + 0.5 * np.sign(np.sin(np.linspace(0, 70, n)))) * env(n, 0.03, 0.12)
        return 0.18 * x
    if k == "boing": return 0.45 * tone(180, 0.6, a=0.003, d=0.35, f_end=420) * (1 + 0.5 * np.sin(np.linspace(0, 90, int(0.6 * SR))))
    if k == "slap": return mixs(0.8 * lp(noise(0.12) * env(int(0.12 * SR), 0.0005, 0.03), 3500), 0.5 * tone(110, 0.15, d=0.05))
    if k == "whoosh": return 0.5 * whoosh(0.55)
    if k == "whoosh_in": return 0.5 * whoosh(0.9, rise=True, peak=0.8)
    if k == "key": return 0.16 * hp(noise(0.03) * env(int(0.03 * SR), 0.0005, 0.006), 2000)
    if k == "click": return mixs(0.35 * tone(2200, 0.04, a=0.0005, d=0.008), 0.3 * tone(160, 0.08, d=0.03))
    if k == "pop": return 0.4 * tone(700, 0.1, d=0.03, f_end=1100)
    if k == "ding": return mixs(0.32 * tone(1318.5, 0.9, d=0.3), 0.18 * tone(2637, 0.9, d=0.2), 0.12 * tone(1975.5, 0.9, d=0.25))
    if k == "kaching":
        bell = mixs(0.3 * tone(2637, 1.0, d=0.35), 0.25 * tone(3520, 1.0, d=0.3), 0.15 * tone(4186, 1.0, d=0.25))
        o = np.zeros(int(1.1 * SR)); ch = 0.5 * lp(noise(0.09) * env(int(0.09 * SR), 0.001, 0.02), 4000); o[:len(ch)] += ch; s = int(0.08 * SR); o[s:s + len(bell)] += bell[:len(o) - s]; return o
    if k == "blip": return 0.18 * tone(1046, 0.09, d=0.03)
    if k == "tada": return mixs(*[0.14 * tone(f, 0.8, a=0.01, d=0.35, kind="saw") for f in (523.3, 659.3, 784, 1046.5)])
    if k == "slide": return 0.35 * tone(1400, 0.6, a=0.01, d=0.5, f_end=350)
    if k == "rewind":  # tape rewind: fast falling squeal over hiss
        n = int(0.65 * SR); return mixs(0.18 * tone(2400, 0.65, a=0.02, d=0.6, f_end=500, kind="saw") * (1 + 0.5 * np.sin(np.linspace(0, 160, n))), 0.12 * hp(noise(0.65), 2500) * env(n, 0.02, 0.5))
    if k == "sub": return mixs(0.9 * tone(60, 1.6, a=0.003, d=0.55, f_end=34), 0.2 * lp(noise(0.2), 1500) * env(int(0.2 * SR), 0.001, 0.05))
    if k == "shimmer":
        n = int(2.2 * SR); tt = np.arange(n) / SR; o = np.zeros(n)
        for f in (1760, 2217, 2637, 3520, 4434): o += np.sin(2 * np.pi * f * tt + rng.uniform(0, 6)) * (0.5 + 0.5 * np.sin(2 * np.pi * rng.uniform(3, 7) * tt))
        return 0.05 * o * env(n, 0.2, 0.8)
    raise ValueError(k)

def place(bus, x, t, g=1.0, pan=0.0):
    s = int(t * SR)
    if s < 0 or s >= len(bus): return
    x = x[: len(bus) - s]
    if x.ndim == 1: x = np.stack([x * np.cos((pan + 1) * np.pi / 4) * 1.41, x * np.sin((pan + 1) * np.pi / 4) * 1.41], 1)
    bus[s:s + len(x)] += g * x

def main():
    bt = json.load(open(os.path.join(ROOT, "out/beats.json"))); T0, B, TOTAL, EDL, VOUT = bt["T0"], bt["B"], bt["TOTAL"], bt["EDL"], bt["VO_OUT"]
    N = int(TOTAL * SR); vo, mus, sfx = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros((N, 2))
    for k, t in VOUT.items(): place(vo, load(os.path.join(ROOT, f"sounds/vo/{k}.wav")), t, 1.0, pan={"c": 0.15, "o": 0.0, "a": -0.12, "n": 0.0}[k[0]])
    def out_of(ts):  # story time -> output time (forward segments only)
        for a, b, s0, v in EDL:
            if v > 0 and s0 <= ts < s0 + (b - a) * v: return a + (ts - s0) / v
        return None
    # ---- effects on the beats ----
    E = [("creak", 0.05), ("sparkle", B["BOXOPEN"]), ("boing", 7.0), ("slap", B["PAPERHIT"]), ("slap", B["PAPERHIT"] + 0.22),
         ("whoosh", B["WHIP0"]), ("pop", B["PHOTO"]), ("click", B["SAVE"]), ("ding", B["CODE"]), ("whoosh", B["PULL"]),
         ("boing", T0["o4"] + 0.9), ("whoosh", B["LIVE0"]), ("ding", B["LIVE_HI"]), ("whoosh", T0["o5"]), ("whoosh", B["BOARD"]),
         ("click", B["REC"]), ("kaching", B["REC"] + 0.18), ("pop", B["INVOICE"]), ("tada", B["HURRAY"]), ("whoosh", B["DRIVER"]),
         ("click", B["DELIVERED"]), ("ding", B["DELIVERED"] + 0.05), ("whoosh", B["ACC"]), ("whoosh", B["AI"]), ("click", B["SENT"]),
         ("ding", B["ANSWER"]), ("shimmer", B["ANSWER"] + 0.5), ("boing", B["SHOCK"]), ("slide", B["SHOCK"] + 0.1), ("whoosh", B["FINAL"]),
         ("whoosh_in", B["SWIRL"] - 0.4), ("whoosh_in", B["LOGO"] - 0.9), ("sub", B["LOGO"]), ("shimmer", B["LOGO"] + 0.1), ("click", B["LOGO"] + 3.3)]
    t = 0.0
    while t < B["ENTER1"]: E.append(("step", t + 0.1)); t += 0.31
    t = 6.6
    while t < B["WHIP0"]: E.append(("flutter", t)); t += 0.42 - 0.02 * (t - 6.6)
    for a, b in ((B["TYPE0"], B["TYPE1"]), (B["BUYER0"], B["BUYER1"]), (B["PRICE0"], B["PRICE1"]), (B["AI"] + 0.15, B["ASK1"])):
        t = a
        while t < b: E.append(("key", t)); t += 0.06 + 0.05 * rng.random()
    for i in range(4): E.append(("blip", B["LIVE0"] + 0.12 + i * 0.31))
    E = [(k, out_of(t)) for k, t in E]
    E = [(k, t) for k, t in E if t is not None and not (k == "whoosh" and abs(t - 0) < 0.01)]
    E += [("rewind", EDL[2][0]), ("whoosh", EDL[4][0] - 0.1), ("whoosh", EDL[5][0] - 0.05), ("whoosh", EDL[7][0] - 0.05), ("boing", 0.15)]
    gains = {"step": 0.8, "flutter": 0.9, "key": 1.0}
    for k, t in E: place(sfx, make(k), t, 0.42 * gains.get(k, 1.0), pan=float(rng.uniform(-0.3, 0.3)) if k in ("flutter", "key", "step") else 0.0)
    # ---- music: ducked under speech ----
    src = load(os.path.join(ROOT, "sounds/music.mp3"))
    cut = int(EDL[7][0] * SR); a0 = int(6.0 * SR); b0 = int(40.3 * SR); xf = int(0.35 * SR)
    m = np.zeros((N, 2)); part1 = src[a0:a0 + cut + xf].copy(); part2 = src[b0:b0 + (N - cut)].copy()
    m[:len(part1)] += part1[:N]
    ramp = np.linspace(1, 0, xf)[:, None]; m[cut:cut + xf] = part1[cut:cut + xf] * ramp + part2[:xf] * (1 - ramp) if len(part2) >= xf else m[cut:cut + xf]
    m[cut + xf:cut + len(part2)] = part2[xf:N - cut]
    m = m * 0.32
    lvl = np.convolve(np.abs(vo).max(1), np.ones(1440) / 1440, "same"); act = (lvl > 0.02).astype(float)
    sm = np.zeros(N); y = 0.0
    for i in range(0, N, 64):
        tg = act[i]; y += (tg - y) * min(1, 64 / (int(0.06 * SR) if tg > y else int(0.35 * SR))); sm[i:i + 64] = y
    duck = 1 - 0.7 * sm
    m = m * duck[: len(m), None]
    fade = np.ones(len(m)); fo = int(0.6 * SR); fade[-fo:] = np.linspace(1, 0, fo); m *= fade[:, None]
    mus[: len(m)] += m
    for name, x in (("vo", vo), ("music", mus), ("sfx", sfx)): save(os.path.join(ROOT, f"out/stem_{name}.wav"), x)
    mix = np.tanh((vo + mus + sfx) * 0.9) / 0.9
    save(os.path.join(ROOT, "out/mix_raw.wav"), mix)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, "out/mix_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), os.path.join(ROOT, "out/mix.wav")], check=True)
    print("mix ok", TOTAL)

if __name__ == "__main__":
    main()
