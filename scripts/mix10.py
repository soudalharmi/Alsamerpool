"""Sound for episode 10 (البائع التقليدي ضد مستخدم الكنترول). python3 scripts/mix10.py -> out/mix10.wav"""
import json, os, subprocess, numpy as np
import mix as M
ROOT = M.ROOT; SR = M.SR
bt = json.load(open(os.path.join(ROOT, "out/beats10.json"))); T0, B = bt["T0"], bt["B"]
CLIP_AT = B["END4"]; TOTAL = CLIP_AT + 106 / 30 + 2.6
N = int(TOTAL * SR); vo, mus, sfx = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros((N, 2))
for k, t in T0.items(): M.place(vo, M.load(os.path.join(ROOT, f"sounds/ep10/{k}.wav")), t, 1.0, pan=-0.1 if k[0] == "s" else 0.05)
def scratch(d, seed):  # pen on paper
    n = int(d * SR); x = np.random.default_rng(seed).normal(0, 1, n); x = x - np.convolve(x, np.ones(4) / 4, "same")
    env = (0.5 + 0.5 * np.sin(2 * np.pi * 7 * np.arange(n) / SR)) ** 2 * np.minimum(1, np.arange(n) / (0.03 * SR)) * np.minimum(1, (n - np.arange(n)) / (0.05 * SR))
    return 0.25 * x * env
def tap(): n = int(0.05 * SR); tt = np.arange(n) / SR; return 0.5 * np.sin(2 * np.pi * 1800 * tt) * np.exp(-tt * 140)
def rustle(d=0.5, seed=1):
    n = int(d * SR); x = np.random.default_rng(seed).normal(0, 1, n); x = x - np.convolve(x, np.ones(6) / 6, "same")
    return 0.3 * x * np.sin(np.pi * np.arange(n) / n) ** 2
# v2 (user: absolutely no music; no repeated per-misbaha sounds; minimal, realistic effects only)
def room(d):  # very soft room tone under everything
    n = int(d * SR); x = np.random.default_rng(21).normal(0, 1, n)
    for _ in range(3): x = np.convolve(x, np.ones(40) / 40, "same")
    return 0.06 * x / (np.abs(x).max() + 1e-9)
M.place(sfx, room(TOTAL), 0.0, 1.0)
M.place(sfx, scratch(1.5, 3), B["NAME"], 0.7); M.place(sfx, scratch(1.7, 4), B["PRICE"], 0.7)
for t0, d in [(B["MATCH"] - 0.2, 1.2), (B["TYPE2"], 0.8), (B["PRICE2"], 0.6)]:
    t = t0
    while t < t0 + d: M.place(sfx, tap(), t, 0.25); t += 0.17
E = [("whoosh", B["MATCH"] - 0.08), ("click", B["TAP1"]), ("ding", B["DONE1"] + 0.02), ("click", B["PICK2"]), ("click", B["TAP2"]), ("ding", B["DONE2"] + 0.02),
     ("click", B["WA_TAP"]), ("click", B["WA_PICK"]), ("whoosh", B["SENT"] - 0.1),
     ("step", B["WALK"] + 0.3), ("step", B["WALK"] + 0.75), ("step", B["WALK"] + 1.2)]
for k, t in E: M.place(sfx, M.make(k), t, {"whoosh": 0.25, "ding": 0.18, "click": 0.22, "step": 0.35}[k])
src = M.load(os.path.join(ROOT, "sounds/music.mp3"))
m = np.zeros((N, 2)); p1 = src[:N]; m[: len(p1)] += p1
c0 = int(CLIP_AT * SR); fo = int(0.6 * SR); m[c0:c0 + fo] *= np.linspace(1, 0, fo)[:, None]; m[c0 + fo:] = 0
m *= 0.3
lvl = np.convolve(np.abs(vo).max(1), np.ones(1440) / 1440, "same"); act = (lvl > 0.02).astype(float); sm = np.zeros(N); y = 0.0
for i in range(0, N, 64):
    tg = act[i]; y += (tg - y) * min(1, 64 / (int(0.06 * SR) if tg > y else int(0.35 * SR))); sm[i:i + 64] = y
m *= (1 - 0.7 * sm)[:, None]
MUSIC = False  # the user asked for no music at all: voices, room tone and a few action sounds only
if MUSIC: mus += m
M.place(sfx, M.make("whoosh"), CLIP_AT - 0.05, 0.2)  # no logo sting (no music at all)
mix = np.tanh((vo + mus + sfx) * 0.9) / 0.9
M.save(os.path.join(ROOT, "out/mix10_raw.wav"), mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, "out/mix10_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), os.path.join(ROOT, "out/mix10.wav")], check=True)
print("mix10 ok", TOTAL)
