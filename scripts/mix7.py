"""Sound for episode 7 (قضية المسباح المفقود). Reuses the synth kit of mix.py. python3 scripts/mix7.py -> out/mix7.wav"""
import json, os, subprocess, numpy as np
import mix as M
ROOT = M.ROOT; SR = M.SR
bt = json.load(open(os.path.join(ROOT, "out/beats7.json"))); T0, B = bt["T0"], bt["B"]
CLIP_AT = 42.29; TOTAL = CLIP_AT + 106 / 30  # the user's logo clip (assets/end_logo.mov) closes the episode
N = int(TOTAL * SR); vo, mus, sfx = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros((N, 2))
PAN = {"p": 0.0, "o": 0.0, "a": -0.12, "n": 0.0}
def line(k):
    x = M.load(os.path.join(ROOT, f"sounds/ep7/{k}.wav"))
    if k == "n1":  # keep «... بسهولة.»; the closing words are «جرّب الكنترول.. مجاناً!» (sounds/ep6/n2, same narrator)
        x = x[: int(4.29 * SR)].copy(); f = int(0.04 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None]
    return x
for k, t in T0.items(): M.place(vo, line(k), t, 1.0, pan=PAN[k[0]])
M.place(vo, M.load(os.path.join(ROOT, "sounds/ep6/n2.wav")), CLIP_AT + 0.15, 1.0)

def ring(d=0.55):
    """phone ring: a fast two-tone trill"""
    n = int(d * SR); tt = np.arange(n) / SR
    f = np.where((tt * 24).astype(int) % 2 == 0, 1320.0, 1650.0)
    x = 0.5 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, tt / 0.01) * np.minimum(1, (d - tt) / 0.03)
    return x
def buzz(d=0.5):
    n = int(d * SR); tt = np.arange(n) / SR
    return 0.35 * np.sign(np.sin(2 * np.pi * 140 * tt)) * (0.5 + 0.5 * np.sin(2 * np.pi * 18 * tt)) * np.exp(-tt * 1.5)
M.place(sfx, ring(0.45), 0.0, 0.5); M.place(sfx, buzz(0.45), 0.02, 0.35)
E = [("click", B["PICK_UP"]), ("pop", B["PICK_UP"] + 0.25),
     ("rewind", B["FREEZE"] - 0.05), ("slap", B["FREEZE"]), ("boing", B["FREEZE"] + 0.9),
     ("whoosh", B["POVRACK"]), ("pop", B["POVRACK"] + 0.15), ("pop", B["POVRACK"] + 0.42), ("pop", B["POVRACK"] + 0.69), ("pop", B["POVRACK"] + 0.96), ("pop", B["POVRACK"] + 1.23), ("pop", B["POVRACK"] + 1.5),
     ("whoosh", B["BACKOWNER"]), ("slap", B["DOOR"] + 0.2), ("creak", B["DOOR"] + 0.05), ("sub", B["DOOR"] + 0.2), ("step", B["DOOR"] + 0.5), ("step", B["DOOR"] + 0.85), ("shimmer", B["DETCLOSE"] + 1.0),
     ("whoosh", B["M1"]), ("sparkle", B["M1"] + 0.2), ("whoosh", B["M2"]), ("slide", B["M2"] + 0.05), ("flutter", B["M2"] + 0.2), ("flutter", B["M2"] + 0.5),
     ("whoosh", B["M3"]), ("blip", B["M3"] + 0.25), ("blip", B["M3"] + 0.5), ("blip", B["M3"] + 0.75), ("whoosh", B["M4"]), ("pop", B["M4"] + 0.15), ("pop", B["M4"] + 0.45), ("pop", B["M4"] + 0.75),
     ("whoosh", B["TWO"]), ("rewind", B["FINGER"] - 0.08), ("ding", B["FINGER"] + 0.05),
     ("whoosh", B["POV"]), ("click", B["RES"] - 0.05), ("click", B["PICK"] + 0.05), ("pop", B["DETAIL"]), ("ding", B["PRICE"] + 0.2),
     ("tada", B["RELIEF"]), ("sparkle", B["RELIEF"] + 0.1),
     ("whoosh", B["HAT"]), ("pop", B["HAT"] + 0.5), ("slide", B["POCKET"]), ("boing", B["SIDE"] + 0.15),
     ("whoosh", B["LIST"]), ("pop", B["LIST"] + 0.2), ("pop", B["LIST"] + 0.5), ("pop", B["LIST"] + 0.8), ("whoosh", B["FINAL"]), ("whoosh_in", CLIP_AT - 0.6)]
t = B["TYPE"]
while t < B["TYPE"] + 0.75: E.append(("key", t)); t += 0.075
rng = np.random.default_rng(7)
for k, t in E: M.place(sfx, M.make(k), t, 0.42 * {"key": 1.0, "flutter": 0.8, "step": 1.3}.get(k, 1.0), pan=float(rng.uniform(-0.25, 0.25)) if k in ("key", "flutter", "pop") else 0.0)
src = M.load(os.path.join(ROOT, "sounds/music.mp3"))
m = np.zeros((N, 2)); p1 = src[:N]; m[: len(p1)] += p1
c0 = int(CLIP_AT * SR); fo = int(0.5 * SR); m[c0:c0 + fo] *= np.linspace(1, 0, fo)[:, None]; m[c0 + fo:] = 0
m *= 0.32
lvl = np.convolve(np.abs(vo).max(1), np.ones(1440) / 1440, "same"); act = (lvl > 0.02).astype(float); sm = np.zeros(N); y = 0.0
for i in range(0, N, 64):
    tg = act[i]; y += (tg - y) * min(1, 64 / (int(0.06 * SR) if tg > y else int(0.35 * SR))); sm[i:i + 64] = y
m *= (1 - 0.7 * sm)[:, None]; mus += m
M.place(sfx, M.load(os.path.join(ROOT, "sounds/ep6/end_logo.wav")), CLIP_AT, 0.55)  # the clip sting, under the narrator
mix = np.tanh((vo + mus + sfx) * 0.9) / 0.9
M.save(os.path.join(ROOT, "out/mix7_raw.wav"), mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, "out/mix7_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), os.path.join(ROOT, "out/mix7.wav")], check=True)
print("mix7 ok", TOTAL)
