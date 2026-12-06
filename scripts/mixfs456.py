"""Sound for the three short ideas (no music): python3 scripts/mixfs456.py 4|5|6 -> out/mixfs<n>.wav
4 «الختم»: two heavy stamp thuds with a wax squish, bead clicks as the Al-Control beads drop.
5 «البث»: soft taps for each comment, a confirm click for the sale card, a soft two-tap for WhatsApp, a low hit on the end card.
6 «كلمات»: a short punch for each word, a low hit on the KAHRAB mark.
All three end with Khalifa's «كهرب الفور سيزن… بإدارة الكنترول»."""
import json, os, sys, subprocess, numpy as np
import mix as M
ROOT = M.ROOT; SR = M.SR; n = sys.argv[1]
E = json.load(open(os.path.join(ROOT, f"out/beats_fs{n}.json"))); TOTAL = E["TOTAL"]
N = int(TOTAL * SR); vo, sfx = np.zeros((N, 2)), np.zeros((N, 2))
rng = np.random.default_rng(int(n))
def bead(pitch):
    m = int(0.09 * SR); tt = np.arange(m) / SR
    return 0.32 * M.hp(M.lp(rng.standard_normal(m), 5200), 900) * np.exp(-tt / 0.006) + 0.18 * np.sin(2 * np.pi * pitch * tt) * np.exp(-tt / 0.018)
def thud(g=1.0, f0=95, f1=42, dur=.5):  # deep, dry impact: falling sine body + a dull low-passed knock
    m = int(dur * SR); tt = np.arange(m) / SR; f = f0 * (f1 / f0) ** (tt / dur)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / .12)
    knock = M.lp(rng.standard_normal(m), 600) * np.exp(-tt / .02)
    return g * (.9 * body + .5 * knock / np.abs(knock).max())
def tap(g=1.0, f=900):  # soft UI tap
    m = int(.05 * SR); tt = np.arange(m) / SR
    return g * (.25 * np.sin(2 * np.pi * f * tt) * np.exp(-tt / .008) + .12 * M.lp(rng.standard_normal(m), 3000) * np.exp(-tt / .003))
def beads_drop():
    for i in range(7): M.place(sfx, bead(620 + 35 * i + rng.uniform(-20, 20)), E["BEAD0"] + i * E["BEADS"] + .12, .9, pan=(i - 3) * .04)
    M.place(sfx, bead(430), E["BEAD0"] + 7 * E["BEADS"] + .16, 1.1)
if n == "4":
    M.place(sfx, thud(1.0), E["HIT1"]); M.place(sfx, M.lp(rng.standard_normal(int(.25 * SR)), 900) * np.exp(-np.arange(int(.25 * SR)) / SR / .06) * .25, E["HIT1"] + .02)
    M.place(sfx, thud(.7, 120, 55, .4), E["HIT2"]); beads_drop()
    a_at, b_at = E["AR0"] - .1, E["HIT2"] + .05
elif n == "5":
    for i in range(E["NCOMM"]): M.place(sfx, tap(.8, 820 + 40 * (i % 3)), E["C0"] + i * E["CGAP"], 1, pan=.2)
    M.place(sfx, bead(520), E["SALE"] + .05, 1.0); M.place(sfx, tap(1.0, 700), E["SALE"] + .3)
    M.place(sfx, tap(1.0, 1000), E["WA"]); M.place(sfx, tap(.8, 1300), E["WA"] + .09)
    M.place(sfx, thud(.55), E["END0"]); beads_drop()
    a_at = E["END0"]; b_at = a_at + 2.05   # the line's halves never overlap
else:
    for i, (w, t0, sz, gold) in enumerate(E["WORDS"]): M.place(sfx, thud(.75 if i < 6 else .55, 110, 50, .3), t0); M.place(sfx, tap(.6, 1500), t0)
    M.place(sfx, thud(.9), E["LOGO"]); beads_drop()
    a_at = E["LOGO"] - .05; b_at = a_at + 2.05
M.place(vo, M.load(os.path.join(ROOT, "sounds/fs/a.wav")), a_at, 1.0)
M.place(vo, M.load(os.path.join(ROOT, "sounds/fs/b.wav")), b_at, 1.0)
mix = np.tanh((vo + sfx) * 0.9) / 0.9
M.save(os.path.join(ROOT, f"out/mixfs{n}_raw.wav"), mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, f"out/mixfs{n}_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), os.path.join(ROOT, f"out/mixfs{n}.wav")], check=True)
print("mixfs", n, "ok")
