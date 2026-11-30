"""Sound for «عقل المزاد» (episode 8). Reuses the synth kit of mix.py. python3 scripts/mix8.py -> out/mix8.wav"""
import json, os, subprocess, numpy as np
import mix as M
ROOT = M.ROOT; SR = M.SR
bt = json.load(open(os.path.join(ROOT, "out/beats8.json"))); T0, B = bt["T0"], bt["B"]
CLIP_AT = T0["o2"] + 2.23 + 1.05; CTA_AT = CLIP_AT + 106 / 30 + 0.1; TOTAL = CTA_AT + 2.2
N = int(TOTAL * SR); vo, mus, sfx = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros((N, 2))
PAN = {"o": 0.0, "q": 0.0, "a": -0.12, "n": 0.0}
for k, t in T0.items():
    x = M.load(os.path.join(ROOT, f"sounds/ep8/{k}.wav"))
    if k == "ai":  # the assistant's voice: a touch of airy shimmer (short slap echo)
        d = int(0.045 * SR); y = x.copy(); y[d:] += 0.28 * x[:-d]; x = y
    M.place(vo, x, t, 1.0, pan=PAN.get(k[0], 0.0))
def tick(): n = int(0.03 * SR); tt = np.arange(n) / SR; return 0.5 * np.sin(2 * np.pi * 2400 * tt) * np.exp(-tt * 260)
def glitch(d=0.35):
    n = int(d * SR); rng = np.random.default_rng(5); x = rng.uniform(-1, 1, n); step = (np.arange(n) // 400) % 3
    return 0.35 * x * (step == 0) * np.exp(-np.arange(n) / (0.2 * SR))
# scene 1: accelerating ticks + pops as the bits appear
t = 0.0; gap = 0.42
while t < B["FREEZE"] - 0.05: M.place(sfx, tick(), t, 0.5); t += gap; gap = max(0.07, gap * 0.93)
E = [("slap", 0.04), ("pop", 0.04), ("pop", 0.14), ("pop", 0.24)] + [("pop", 0.3 + i * 0.085) for i in range(3, 30)] + [("whoosh", B["LOW"]), ("whoosh", B["TOP"]), ("whoosh", B["DUTCH"]), ("whoosh_in", B["EYES"] - 0.3), ("slap", B["EYES"]), ("slap", T0["o1"]), ("boing", T0["o1"] + 0.7),
     ("rewind", B["FREEZE"] - 0.1), ("sub", B["FREEZE"]), ("shimmer", B["FREEZE"] + 0.1), ("sparkle", T0["ai"] + 0.3),
     ("whoosh_in", B["CONV"]), ("shimmer", B["CONV"] + 0.2)] + [("blip", B["CONV"] + 0.1 + i * 0.06) for i in range(10)] + [("sparkle", B["ORB"]), ("shimmer", B["PUSH"]), ("whoosh_in", B["POV0"] - 0.5), ("sub", B["POV0"]), ("kaching", B["POV0"] + 0.05)]
for q, s, h, a in [(B["Q1"], B["Q1SENT"], B["Q1HOLO"], B["Q1ANS"]), (B["Q2"], B["Q2SENT"], B["Q2HOLO"], B["Q2ANS"]), (B["Q3"], B["Q3SENT"], B["Q3HOLO"], B["Q3ANS"])]:
    E += [("click", q + 0.05), ("click", s - 0.05), ("pop", s + 0.05), ("whoosh", h - 0.05), ("shimmer", h), ("blip", h + 0.2), ("blip", h + 0.4), ("blip", h + 0.6), ("sub", h + 0.95), ("tada", h + 0.97), ("whoosh", a + 0.05), ("pop", a + 0.2)]
E += [("whoosh", B["OFFICE"]), ("step", B["OFFICE"] + 0.2), ("step", B["OFFICE"] + 0.55), ("step", B["OFFICE"] + 0.9), ("boing", B["SAL"] + 0.1), ("sparkle", B["ASKED"] + 0.05), ("boing", B["REACT"] + 0.05), ("slide", B["REACT"] + 0.3), ("whoosh_in", CLIP_AT - 0.6)]
rng = np.random.default_rng(7)
for k, t in E: M.place(sfx, M.make(k), t, 0.4 * {"pop": 0.6, "step": 1.3, "blip": 0.8}.get(k, 1.0), pan=float(rng.uniform(-0.3, 0.3)) if k in ("pop", "blip") else 0.0)
M.place(sfx, glitch(), B["FREEZE"], 0.6)
def slurp(d=0.6):  # a sip of coffee in the pause before «سألت!»
    n = int(d * SR); tt = np.arange(n) / SR; x = np.random.default_rng(9).normal(0, 1, n)
    x = np.convolve(x, np.ones(18) / 18, "same") * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * tt)) * np.sin(np.pi * tt / d)
    return 0.6 * x
M.place(sfx, slurp(), T0["o2"] + 1.3, 0.5)
# music: its own score; a hard stop at the freeze (half a second of silence), back in under the AI line
src = M.load(os.path.join(ROOT, "sounds/music8.mp3"))
m = np.zeros((N, 2)); p1 = src[:N]; m[: len(p1)] += p1
f0, f1, f2 = int(B["FREEZE"] * SR), int((B["FREEZE"] + 0.6) * SR), int((B["FREEZE"] + 1.4) * SR)
m[f0:f1] = 0; m[f1:f2] *= np.linspace(0, 1, f2 - f1)[:, None]
m *= 0.34
lvl = np.convolve(np.abs(vo).max(1), np.ones(1440) / 1440, "same"); act = (lvl > 0.02).astype(float); sm = np.zeros(N); y = 0.0
for i in range(0, N, 64):
    tg = act[i]; y += (tg - y) * min(1, 64 / (int(0.06 * SR) if tg > y else int(0.35 * SR))); sm[i:i + 64] = y
m *= (1 - 0.7 * sm)[:, None]; mus += m
M.place(sfx, M.load(os.path.join(ROOT, "sounds/ep6/end_logo.wav")), CLIP_AT, 0.6)
M.place(vo, M.load(os.path.join(ROOT, "sounds/ep6/n2.wav")), CTA_AT, 1.0)  # «جرّب الكنترول.. مجاناً!» (the narrator)
M.place(sfx, M.make("ding"), CTA_AT - 0.05, 0.35)
mix = np.tanh((vo + mus + sfx) * 0.9) / 0.9
M.save(os.path.join(ROOT, "out/mix8_raw.wav"), mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, "out/mix8_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), os.path.join(ROOT, "out/mix8.wav")], check=True)
print("mix8 ok", TOTAL)
