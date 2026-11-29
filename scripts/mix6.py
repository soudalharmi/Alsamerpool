"""Sound for episode 6 (المقاصة). Reuses the synth kit of mix.py. python3 scripts/mix6.py -> out/mix6.wav"""
import json, os, subprocess, numpy as np
import mix as M
ROOT = M.ROOT; SR = M.SR
bt = json.load(open(os.path.join(ROOT, "out/beats6.json"))); T0, B = bt["T0"], bt["B"]
CLIP_AT = 35.3; TOTAL = CLIP_AT + 106 / 30  # the user's logo clip (assets/end_logo.mov) closes the episode
N = int(TOTAL * SR); vo, mus, sfx = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros((N, 2))
def line(k):
    x = M.load(os.path.join(ROOT, f"sounds/ep6/{k}.wav"))
    if k == "n1":  # keep «... والفرق واضح!»; the closing words are now n2
        x = x[: int(5.0 * SR)].copy(); f = int(0.04 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None]
    return x
for k, t in T0.items(): M.place(vo, line(k), t, 1.0, pan={"c": 0.15, "o": 0.0, "a": -0.12, "n": 0.0}[k[0]])
M.place(vo, line("n2"), CLIP_AT + 0.15, 1.0)  # «جرّب الكنترول.. مجاناً!» as the logo builds
E = [("boing", 0.12), ("pop", B["HANDOVER"] + 0.4), ("whoosh", B["LIVE"]), ("ding", B["WIN"]), ("pop", B["WIN"] + 0.1), ("whoosh", B["BOTH"]),
     ("whoosh", B["CHAOS"]), ("boing", B["CHAOS"] + 1.5), ("slide", B["CHAOS"] + 2.7), ("whoosh", B["OWNER_Q"]),
     ("whoosh", B["SOLVE"]), ("whoosh", B["POV"]), ("click", B["TICK_A"]), ("click", B["TICK_B"]), ("pop", B["SUM"]),
     ("whoosh_in", B["MEET"] - 0.6), ("slap", B["MEET"]), ("sparkle", B["CANCEL"]), ("ding", B["RESULT"]),
     ("whoosh", B["FLIP"]), ("slap", B["FLIP"] + 0.6), ("blip", B["FLIP"] + 0.85), ("click", B["PRESS"]), ("kaching", B["DONE"]),
     ("boing", B["REACT"]), ("tada", T0["a2"] + 1.7), ("whoosh", B["TWO"]), ("pop", B["SETTLE"]), ("ding", B["SETTLE"] + 0.05),
     ("whoosh_in", B["END"] - 0.6)]
rng = np.random.default_rng(3); t = B["CHAOS"] + 0.3
while t < B["OWNER_Q"]: E.append(("key" if rng.random() < 0.6 else "flutter", t)); t += 0.11 + 0.08 * rng.random()
for k, t in E: M.place(sfx, M.make(k), t, 0.42 * {"key": 1.2, "flutter": 0.8}.get(k, 1.0), pan=float(rng.uniform(-0.3, 0.3)) if k in ("key", "flutter") else 0.0)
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
M.save(os.path.join(ROOT, "out/mix6_raw.wav"), mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, "out/mix6_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), os.path.join(ROOT, "out/mix6.wav")], check=True)
print("mix6 ok", TOTAL)
