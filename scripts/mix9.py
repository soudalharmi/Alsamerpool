"""Sound for «المحقق» (episode 9). Reuses the synth kit of mix.py. python3 scripts/mix9.py -> out/mix9.wav"""
import json, os, subprocess, numpy as np
import mix as M
ROOT = M.ROOT; SR = M.SR
bt = json.load(open(os.path.join(ROOT, "out/beats9.json"))); T0, B = bt["T0"], bt["B"]
CLIP_AT = B["ASKED"] + 0.95; CTA_AT = CLIP_AT + 106 / 30 + 0.1; TOTAL = CTA_AT + 1.9
N = int(TOTAL * SR); vo, mus, sfx = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros((N, 2))
for k, t in T0.items():
    x = M.load(os.path.join(ROOT, f"sounds/ep9/{k}.wav"))
    if k[0] == "v":  # the assistant (Ahmed): a touch of air
        d = int(0.04 * SR); y = x.copy(); y[d:] += 0.22 * x[:-d]; x = y
    M.place(vo, x, t, 1.0, pan=-0.12 if k[0] == "s" else 0.0)
M.place(vo, M.load(os.path.join(ROOT, "sounds/ep9/n2.wav")), CTA_AT, 1.0)
def slurp(d=0.6):
    n = int(d * SR); tt = np.arange(n) / SR; x = np.random.default_rng(9).normal(0, 1, n)
    return 0.6 * np.convolve(x, np.ones(18) / 18, "same") * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * tt)) * np.sin(np.pi * tt / d)
def thud():  # rubber stamp
    n = int(0.25 * SR); tt = np.arange(n) / SR
    return 0.9 * np.sin(2 * np.pi * 70 * tt) * np.exp(-tt * 28) + 0.25 * np.random.default_rng(3).normal(0, 1, n) * np.exp(-tt * 60)
def rustle(d=0.5, seed=1):
    n = int(d * SR); x = np.random.default_rng(seed).normal(0, 1, n); x = x - np.convolve(x, np.ones(6) / 6, "same")
    return 0.35 * x * np.sin(np.pi * np.arange(n) / n) ** 2
E = [("whoosh_in", 0.2), ("sub", B["CU"]), ("whoosh", B["CASE1"]), ("slap", B["CASE1"] + 0.05), ("shimmer", B["LENS"]), ("step", B["SAL1"] - 0.2), ("step", B["SAL1"] + 0.15), ("boing", B["PAUSE"] + 0.1),
     ("whoosh", B["CASE2"]), ("slap", B["CASE2"] + 0.05), ("shimmer", B["EX2"]), ("pop", B["POINT2"] + 0.1), ("whoosh", B["CASE3"]), ("slap", B["CASE3"] + 0.05), ("pop", B["POINT3"] + 0.1),
     ("whoosh_in", B["AI"] - 0.3), ("sub", B["AI"] + 0.6), ("shimmer", B["AI"] + 0.6), ("kaching", B["AI"] + 0.62)]
IQ, IP = [1.3, 1.0, 1.0], [0.6, 0.5, 0.5]  # question held, processing (ep9.ts)
for i, s in enumerate((B["SEQ0"], B["SEQ1"], B["SEQ2"])):
    a = s + IQ[i] + IP[i]
    E += [("whoosh_in", s - 0.25), ("pop", s + 0.02), ("blip", s + IQ[i] + 0.05), ("blip", s + IQ[i] + 0.25), ("ding", a + 0.02), ("sparkle", a + 0.6)]
E += [("whoosh", B["CLOSED"]), ("whoosh", B["WIDE6"]), ("sparkle", B["ASKED"] + 0.05), ("boing", B["REACT"] + 0.05), ("slide", B["REACT"] + 0.3), ("tada", B["CLOSED"] + 1.25), ("whoosh_in", CLIP_AT - 0.6), ("ding", CTA_AT - 0.05)]
for k, t in E: M.place(sfx, M.make(k), t, 0.4 * {"pop": 0.6, "step": 1.3, "blip": 0.8}.get(k, 1.0))
for i in range(3): M.place(sfx, thud(), B["CLOSED"] + 0.3 + i * 0.4 + 0.1, 0.7)
for i, t in enumerate([B["CASE1"] + 0.2, B["LENS"] - 0.4, B["LENS"] + 0.2, B["CASE2"] + 0.3, B["CASE3"] + 0.2, B["CASE3"] + 0.7, B["CASE3"] + 1.2]): M.place(sfx, rustle(0.5, i + 1), t, 0.7)
M.place(sfx, slurp(), T0["o2"] + 1.3, 0.5)
src = M.load(os.path.join(ROOT, "sounds/music9.mp3"))
m = np.zeros((N, 2)); p1 = src[:N]; m[: len(p1)] += p1
m *= 0.36
lvl = np.convolve(np.abs(vo).max(1), np.ones(1440) / 1440, "same"); act = (lvl > 0.02).astype(float); sm = np.zeros(N); y = 0.0
for i in range(0, N, 64):
    tg = act[i]; y += (tg - y) * min(1, 64 / (int(0.06 * SR) if tg > y else int(0.35 * SR))); sm[i:i + 64] = y
a0, a1 = int(B["AI"] * SR), int(B["CLOSED"] * SR); r = int(0.5 * SR)  # music down under the assistant demo
duck = np.ones(N); duck[a0:a1] = 0.5; duck[a0 - r:a0] = np.linspace(1, 0.5, r); duck[a1:a1 + r] = np.linspace(0.5, 1, r)
m *= duck[:, None]
m *= (1 - 0.7 * sm)[:, None]; fo = int(1.0 * SR); m[-fo:] *= np.linspace(1, 0, fo)[:, None]; mus += m
M.place(sfx, M.load(os.path.join(ROOT, "sounds/ep6/end_logo.wav")), CLIP_AT, 0.6)
mix = np.tanh((vo + mus + sfx) * 0.9) / 0.9
M.save(os.path.join(ROOT, "out/mix9_raw.wav"), mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, "out/mix9_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), os.path.join(ROOT, "out/mix9.wav")], check=True)
print("mix9 ok", TOTAL)
