"""Sound for «كهرب لكل المواسم» (index_fs3.html). No music: one amber-bead click each time the strand advances a season,
a soft low hit as the strand collapses into the KAHRAB mark, bead clicks as the Al-Control beads drop, and Khalifa's line.
Timing from out/beats_fs3.json. python3 scripts/mixfs3.py -> out/mixfs3.wav"""
import json, os, subprocess, numpy as np
import mix as M
ROOT = M.ROOT; SR = M.SR
E = json.load(open(os.path.join(ROOT, "out/beats_fs3.json"))); TOTAL = E["TOTAL"]
N = int(TOTAL * SR); vo, sfx = np.zeros((N, 2)), np.zeros((N, 2))
rng = np.random.default_rng(5)
def bead(pitch):
    n = int(0.09 * SR); tt = np.arange(n) / SR
    return 0.32 * M.hp(M.lp(rng.standard_normal(n), 5200), 900) * np.exp(-tt / 0.006) + 0.18 * np.sin(2 * np.pi * pitch * tt) * np.exp(-tt / 0.018)
for i in range(4):  # the strand clicks forward one bead per season (two beads knocking)
    t0 = E["S0"] + i * E["SD"] + .05 + .17
    M.place(sfx, bead(520 + 40 * i), t0, 1.1); M.place(sfx, bead(470 + 40 * i), t0 + .045, .6)
M.place(sfx, M.make("sub"), E["LOGO"] - .03, .45)
for i in range(7): M.place(sfx, bead(620 + 35 * i + rng.uniform(-20, 20)), E["BEAD0"] + i * E["BEADS"] + .12, .9, pan=(i - 3) * .04)
M.place(sfx, bead(430), E["BEAD0"] + 7 * E["BEADS"] + .16, 1.1)
M.place(vo, M.load(os.path.join(ROOT, "sounds/fs/a.wav")), E["AR0"] - .1, 1.0)   # «كهرب الفور سيزن»
M.place(vo, M.load(os.path.join(ROOT, "sounds/fs/b.wav")), E["W0"] - .05, 1.0)   # «بإدارة الكنترول»
mix = np.tanh((vo + sfx) * 0.9) / 0.9
M.save(os.path.join(ROOT, "out/mixfs3_raw.wav"), mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, "out/mixfs3_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), os.path.join(ROOT, "out/mixfs3.wav")], check=True)
print("mixfs3 ok")
