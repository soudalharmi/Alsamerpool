"""Sound for «ساحة المعركة» (index_fs12.html). No music: heavy war drums only (deep frame-drum / taiko-like hits with a
low body), a pair of slow hits as the scene opens, a hit under every word that slams in, the biggest one with a sub as the
MAZAD ALBIRAQ mark lands, bead clicks as the Al-Control beads drop, and the narrator «مزاد البيرق… بإدارة الكنترول» (Mohammed).
Timing from out/beats_fs12.json. python3 scripts/mixfs12.py -> out/mixfs12.wav"""
import json, os, subprocess, numpy as np
import mix as M
ROOT = M.ROOT; SR = M.SR
E = json.load(open(os.path.join(ROOT, "out/beats_fs12.json"))); TOTAL = E["TOTAL"]
N = int(TOTAL * SR); vo, sfx = np.zeros((N, 2)), np.zeros((N, 2))
rng = np.random.default_rng(12)
def drum(f, d, g):  # big drum: pitched skin bending down, a low body and a short low-passed attack
    n = int(d * SR); tt = np.arange(n) / SR
    body = np.sin(2 * np.pi * f * tt * (1 + .5 * np.exp(-tt / .025))) * np.exp(-tt / (d * .3))
    sub = .6 * np.sin(2 * np.pi * f * .5 * tt) * np.exp(-tt / (d * .35))
    att = .35 * M.lp(rng.standard_normal(n), 1800) * np.exp(-tt / .01)
    return g * (body + sub + att)
def bead(pitch):
    n = int(0.09 * SR); tt = np.arange(n) / SR
    return 0.32 * M.hp(M.lp(rng.standard_normal(n), 5200), 900) * np.exp(-tt / 0.006) + 0.18 * np.sin(2 * np.pi * pitch * tt) * np.exp(-tt / 0.018)
M.place(sfx, drum(70, 1.2, .45), E["HIT0"]); M.place(sfx, drum(64, 1.3, .55), E["HIT1"])
for i, (w, t) in enumerate(E["WORDS"]):
    M.place(sfx, drum(78 - 4 * i, 1.0, .55 + .05 * i), t, pan=(-.15, .15, 0)[i])
    M.place(sfx, drum(120, .35, .18), t + .17, pan=(.2, -.2, 0)[i])     # a lighter second hit, like a war-drum pattern
M.place(sfx, drum(52, 1.8, .8), E["LOGO"]); M.place(sfx, M.make("sub"), E["LOGO"] - .03, .45)
M.place(sfx, M.make("sub"), E["W0"], .3)
for i in range(7): M.place(sfx, bead(620 + 35 * i + rng.uniform(-20, 20)), E["BEAD0"] + i * E["BEADS"] + .12, .9, pan=(i - 3) * .04)
M.place(sfx, bead(430), E["BEAD0"] + 7 * E["BEADS"] + .16, 1.1)
M.place(vo, M.load(os.path.join(ROOT, os.environ.get("VA", "sounds/fs/bq_a.wav"))), E["LOGO"] + .1, 1.0)   # «مزاد البيرق» as the mark lands
M.place(vo, M.load(os.path.join(ROOT, os.environ.get("VB", "sounds/fs/bq_b.wav"))), E["W0"] - .03, 1.0)    # «بإدارة الكنترول» as the Al-Control mark lands
mix = np.tanh((vo + sfx) * 0.9) / 0.9
M.save(os.path.join(ROOT, "out/mixfs12_raw.wav"), mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, "out/mixfs12_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), os.path.join(ROOT, os.environ.get("OUTW", "out/mixfs12.wav"))], check=True)
print("mixfs12 ok")
