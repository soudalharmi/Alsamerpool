"""Sound for «رفع البيرق» (index_fs10.html). No music, no wind noise: only soft cloth flapping while the banner is hoisted and flies
(the user asked to drop the rope ticks), then bead clicks as the Al-Control beads drop, and the narrator «مزاد البيرق… بإدارة الكنترول» (Mohammed).
Timing from out/beats_fs10.json. python3 scripts/mixfs10.py -> out/mixfs10.wav"""
import json, os, subprocess, numpy as np
import mix as M
ROOT = M.ROOT; SR = M.SR
E = json.load(open(os.path.join(ROOT, "out/beats_fs10.json"))); TOTAL = E["TOTAL"]
N = int(TOTAL * SR); vo, sfx = np.zeros((N, 2)), np.zeros((N, 2))
rng = np.random.default_rng(10)
def tick(g=1.0):  # soft wooden pulley tick
    n = int(0.05 * SR); tt = np.arange(n) / SR
    return g * (0.18 * M.lp(rng.standard_normal(n), 2600) * np.exp(-tt / 0.005) + 0.12 * np.sin(2 * np.pi * rng.uniform(260, 320) * tt) * np.exp(-tt / 0.015))
def thud(f=70, d=.5, g=.6):
    n = int(d * SR); tt = np.arange(n) / SR
    return g * np.sin(2 * np.pi * f * tt * (1 + .4 * np.exp(-tt / .03))) * np.exp(-tt / (d * .3)) + .12 * M.lp(rng.standard_normal(n), 400) * np.exp(-tt / .03)
def flap(d=.12, g=.18):  # one soft cloth flap: low-passed noise burst, no hiss
    n = int(d * SR); tt = np.arange(n) / SR
    return g * M.lp(M.hp(rng.standard_normal(n), 120), 900) * np.sin(np.pi * tt / d) ** 2
def bead(pitch):
    n = int(0.09 * SR); tt = np.arange(n) / SR
    return 0.32 * M.hp(M.lp(rng.standard_normal(n), 5200), 900) * np.exp(-tt / 0.006) + 0.18 * np.sin(2 * np.pi * pitch * tt) * np.exp(-tt / 0.018)
# only cloth while the banner is up: soft, low-passed flaps (no hiss, no wind), ~7 a second, stronger in the gust at the top,
# fading away while the camera pulls back onto the emblem
t = E["HOIST0"] + .1
while t < E["MATCH1"]:
    gust = 1 + .7 * max(0, 1 - abs(t - E["TOP"] - .25) / .45)
    fade = min(1, (t - E["HOIST0"]) / .4) * (1 - max(0, (t - E["MATCH0"]) / (E["MATCH1"] - E["MATCH0"]))) ** 1.5
    M.place(sfx, flap(rng.uniform(.09, .15), .13 * gust * fade * rng.uniform(.75, 1.0)), t, pan=rng.uniform(.05, .3))
    t += rng.uniform(.11, .17) / (1 + .3 * (gust - 1))
M.place(sfx, M.make("sub"), E["W0"], .3)
for i in range(7): M.place(sfx, bead(620 + 35 * i + rng.uniform(-20, 20)), E["BEAD0"] + i * E["BEADS"] + .12, .9, pan=(i - 3) * .04)
M.place(sfx, bead(430), E["BEAD0"] + 7 * E["BEADS"] + .16, 1.1)
M.place(vo, M.load(os.path.join(ROOT, "sounds/fs/bq_a.wav")), E["TXT"] - .05, 1.0)   # «مزاد البيرق» as the name wipes in
M.place(vo, M.load(os.path.join(ROOT, "sounds/fs/bq_b.wav")), E["W0"] - .03, 1.0)      # «بإدارة الكنترول» as the Al-Control mark lands
mix = np.tanh((vo + sfx) * 0.9) / 0.9
M.save(os.path.join(ROOT, "out/mixfs10_raw.wav"), mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, "out/mixfs10_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), os.path.join(ROOT, "out/mixfs10.wav")], check=True)
print("mixfs10 ok")
