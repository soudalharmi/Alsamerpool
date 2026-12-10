"""Sound for episode 12 (رحلة مسباح). No music: voices, soft room tone and a few UI sounds. python3 scripts/mix12.py -> out/mix12.wav"""
import json, os, subprocess, numpy as np
import mix as M
ROOT = M.ROOT; SR = M.SR
bt = json.load(open(os.path.join(ROOT, "out/beats12.json"))); T0, B = bt["T0"], bt["B"]
CLIP_AT = B["END4"]; TOTAL = CLIP_AT + 106 / 30 + 2.6
N = int(TOTAL * SR); vo, sfx = np.zeros((N, 2)), np.zeros((N, 2))
for k, t in T0.items(): M.place(vo, M.load(os.path.join(ROOT, f"sounds/ep12/{k}.wav")), t, 1.0, pan=-0.1 if k[0] == "s" else 0.05)
def tap(): n = int(0.05 * SR); tt = np.arange(n) / SR; return 0.5 * np.sin(2 * np.pi * 1800 * tt) * np.exp(-tt * 140)
def room(d):
    n = int(d * SR); x = np.random.default_rng(21).normal(0, 1, n)
    for _ in range(3): x = np.convolve(x, np.ones(40) / 40, "same")
    return 0.06 * x / (np.abs(x).max() + 1e-9)
def shutter():  # soft camera shutter: two short filtered clicks
    n = int(0.12 * SR); x = np.random.default_rng(5).normal(0, 1, n); x = x - np.convolve(x, np.ones(8) / 8, "same"); tt = np.arange(n) / SR
    env = np.exp(-tt * 90) + 0.7 * np.exp(-np.maximum(0, tt - 0.06) * 110) * (tt > 0.06)
    return 0.35 * x * env
def tick(f=1320):  # soft, rounded step tick (no shimmer)
    n = int(0.12 * SR); tt = np.arange(n) / SR; return 0.4 * np.sin(2 * np.pi * f * tt) * np.exp(-tt * 45) * np.minimum(1, tt / 0.004)
M.place(sfx, room(TOTAL), 0.0, 1.0)
for t0, d in [(B["TYPE"], 0.7), (B["PRICE"], 0.55), (B["COUNT"], 0.25)]:
    t = t0
    while t < t0 + d: M.place(sfx, tap(), t, 0.25); t += 0.15
E = [("whoosh", B["PHONE"] - 0.05), ("click", B["CHIP"]), ("click", B["PICK"]), ("click", B["KIND"]), ("click", B["SAVE"]), ("ding", B["DONE"] + 0.02),
     ("click", B["WA_TAP"]), ("whoosh", B["SENT"] - 0.1), ("whoosh", B["PATH"] - 0.05)]
for k, t in E: M.place(sfx, M.make(k), t, {"whoosh": 0.25, "ding": 0.18, "click": 0.22}[k])
M.place(sfx, shutter(), B["PHOTO"], 0.6)
for i in range(5): M.place(sfx, tick(1180 + 70 * i), B["STEP"] + i * B["STEP_DT"], 0.3)
M.place(sfx, M.make("ding"), B["STEP"] + 4 * B["STEP_DT"] + 0.05, 0.16)
M.place(sfx, M.make("whoosh"), CLIP_AT - 0.05, 0.2)
mix = np.tanh((vo + sfx) * 0.9) / 0.9
M.save(os.path.join(ROOT, "out/mix12_raw.wav"), mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, "out/mix12_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), os.path.join(ROOT, "out/mix12.wav")], check=True)
print("mix12 ok", TOTAL)
