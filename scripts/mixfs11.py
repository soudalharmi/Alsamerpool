"""Sound for «البيرق على الخريطة» (index_fs11.html). No music: a soft low pulse as the live point appears, a warm wooden
'طق' as each banner lands on a city (pitch rising a little city by city), a sub swell as the MAZAD ALBIRAQ mark appears,
bead clicks as the Al-Control beads drop, and the narrator «مزاد البيرق… بإدارة الكنترول» (Mohammed).
Timing from out/beats_fs11.json. python3 scripts/mixfs11.py -> out/mixfs11.wav"""
import json, os, subprocess, numpy as np
import mix as M
ROOT = M.ROOT; SR = M.SR
E = json.load(open(os.path.join(ROOT, "out/beats_fs11.json"))); TOTAL = E["TOTAL"]
N = int(TOTAL * SR); vo, sfx = np.zeros((N, 2)), np.zeros((N, 2))
rng = np.random.default_rng(11)
def tak(f, g):  # warm wooden knock: short pitched body + a little low-passed click
    n = int(0.18 * SR); tt = np.arange(n) / SR
    return g * (0.5 * np.sin(2 * np.pi * f * tt * (1 + .3 * np.exp(-tt / .006))) * np.exp(-tt / 0.03) + 0.25 * np.sin(2 * np.pi * f * 2.02 * tt) * np.exp(-tt / 0.012)
                + 0.18 * M.lp(rng.standard_normal(n), 2400) * np.exp(-tt / 0.003))
def pulse(f, d, g):
    n = int(d * SR); tt = np.arange(n) / SR
    return g * np.sin(2 * np.pi * f * tt) * np.sin(np.pi * tt / d) ** 2
def bead(pitch):
    n = int(0.09 * SR); tt = np.arange(n) / SR
    return 0.32 * M.hp(M.lp(rng.standard_normal(n), 5200), 900) * np.exp(-tt / 0.006) + 0.18 * np.sin(2 * np.pi * pitch * tt) * np.exp(-tt / 0.018)
for i in range(3): M.place(sfx, pulse(110, .35, .22 - .05 * i), E["LIVE"] + i * .55)
for i in range(E["N"]):
    t = E["ARC0"] + i * E["STEP"] + E["FLY"]
    M.place(sfx, tak(330 * 2 ** (i / 24), .55), t, pan=(i - 3) * .08)
M.place(sfx, M.make("sub"), E["LOGO"] - .05, .45)
M.place(sfx, M.make("sub"), E["W0"], .3)
for i in range(7): M.place(sfx, bead(620 + 35 * i + rng.uniform(-20, 20)), E["BEAD0"] + i * E["BEADS"] + .12, .9, pan=(i - 3) * .04)
M.place(sfx, bead(430), E["BEAD0"] + 7 * E["BEADS"] + .16, 1.1)
M.place(vo, M.load(os.path.join(ROOT, "sounds/fs/bq_a.wav")), E["LOGO"] + .1, 1.0)   # «مزاد البيرق» as the mark appears
M.place(vo, M.load(os.path.join(ROOT, "sounds/fs/bq_b.wav")), E["W0"] - .03, 1.0)    # «بإدارة الكنترول» as the Al-Control mark lands
mix = np.tanh((vo + sfx) * 0.9) / 0.9
M.save(os.path.join(ROOT, "out/mixfs11_raw.wav"), mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, "out/mixfs11_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), os.path.join(ROOT, "out/mixfs11.wav")], check=True)
print("mixfs11 ok")
