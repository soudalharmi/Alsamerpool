"""Sound for «رفع البيرق» (index_fs10.html). No music, no wind noise: a low hit as the pole rises, soft rope/pulley ticks
while the banner is hoisted, a gentle cloth flap at the top, a warm thud, a sub swell at the flash into the MAZAD ALBIRAQ
mark, bead clicks as the Al-Control beads drop, and the narrator «مزاد البيرق… بإدارة الكنترول» (Mohammed).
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
M.place(sfx, thud(55, .7, .5), E["POLE0"])                                   # pole rises
M.place(sfx, thud(90, .35, .35), E["POLE1"] - .05)                           # pole settles
# hoist: ticks that slow down at the ends (follow the ease-in-out)
h0, h1 = E["HOIST0"], E["HOIST1"]; ts = np.linspace(0, 1, 15)
for u in ts:
    t = h0 + (h1 - h0) * (0.5 - 0.5 * np.cos(np.pi * u)); M.place(sfx, tick(rng.uniform(.8, 1.0)), t, pan=.15)
for i in range(6): M.place(sfx, flap(.12, .14 + .02 * (i < 3)), h1 - .1 + i * .19, pan=.25)   # cloth flaps at the top
M.place(sfx, thud(80, .45, .45), E["TOP"])                                   # banner reaches the top
M.place(sfx, M.make("sub"), E["MORPH"] - .08, .5)                           # flash into the mark
M.place(sfx, thud(48, .9, .35), E["MORPH"])
M.place(sfx, M.make("sub"), E["W0"], .3)
for i in range(7): M.place(sfx, bead(620 + 35 * i + rng.uniform(-20, 20)), E["BEAD0"] + i * E["BEADS"] + .12, .9, pan=(i - 3) * .04)
M.place(sfx, bead(430), E["BEAD0"] + 7 * E["BEADS"] + .16, 1.1)
M.place(vo, M.load(os.path.join(ROOT, "sounds/fs/bq_a.wav")), E["MORPH"] + .25, 1.0)   # «مزاد البيرق» as the mark appears
M.place(vo, M.load(os.path.join(ROOT, "sounds/fs/bq_b.wav")), E["W0"] - .03, 1.0)      # «بإدارة الكنترول» as the Al-Control mark lands
mix = np.tanh((vo + sfx) * 0.9) / 0.9
M.save(os.path.join(ROOT, "out/mixfs10_raw.wav"), mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, "out/mixfs10_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), os.path.join(ROOT, "out/mixfs10.wav")], check=True)
print("mixfs10 ok")
