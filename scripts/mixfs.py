"""Sound for the 4Season partner sting (~8 s): Khalifa's line in two halves, no music, two soft sub hits,
short bead rattles on the moves at 1 s and 3 s, soft air as the Al-Control word settles, and a bead click as each Al-Control bead drops (no shimmer/whoosh tones). python3 scripts/mixfs.py -> out/mixfs.wav"""
import os, subprocess, numpy as np
import mix as M
ROOT = M.ROOT; SR = M.SR; TOTAL = 8.0
N = int(TOTAL * SR); vo, sfx = np.zeros((N, 2)), np.zeros((N, 2))
M.place(vo, M.load(os.path.join(ROOT, "sounds/fs/a.wav")), 1.82, 1.0)   # «كهرب الفور سيزن» as the Arabic name appears
M.place(vo, M.load(os.path.join(ROOT, "sounds/fs/b.wav")), 4.36, 1.0)   # «بإدارة الكنترول» as the Al-Control mark lands
rng = np.random.default_rng(7)
def bead(pitch):  # a small amber/resin bead landing: short filtered click with a woody body, no ringing tone
    n = int(0.09 * SR); tt = np.arange(n) / SR
    click = M.hp(M.lp(rng.standard_normal(n), 5200), 900) * np.exp(-tt / 0.006)
    body = np.sin(2 * np.pi * pitch * tt) * np.exp(-tt / 0.018)
    return 0.32 * click + 0.18 * body
def air(dur, peak):  # soft low air movement for the transition (replaces the bright whoosh)
    n = int(dur * SR); x = M.lp(rng.standard_normal(n), 700); e = np.sin(np.pi * np.clip(np.arange(n) / n, 0, 1)) ** 2
    return peak * x * e / np.abs(x).max()
E = [("sub", .28, .4), ("sub", 4.5, .35)]
for k, tt, g in E: M.place(sfx, M.make(k), tt, g)
def rattle(t0, n, gap, g):  # a short run of bead clicks (misbaha beads sliding) in place of the air sounds at 1 s and 3 s
    for i in range(n): M.place(sfx, bead(560 + rng.uniform(-60, 60)), t0 + i * gap * (1 + .15 * rng.uniform(-1, 1)), g * (1 - i / (n + 2)), pan=rng.uniform(-.15, .15))
rattle(0.95, 4, 0.07, 0.7)                # KAHRAB wipe
rattle(3.35, 3, 0.08, 0.6)                # the mark moves up
M.place(sfx, air(0.7, .14), 4.4)          # Al-Control word settles
for i in range(7): M.place(sfx, bead(620 + 35 * i + rng.uniform(-20, 20)), 5.1 + i * 0.12 + 0.12, 0.9, pan=(i - 3) * 0.04)
M.place(sfx, bead(430), 5.1 + 7 * 0.12 + 0.16, 1.1)   # imam bead + tassel
mix = np.tanh((vo + sfx) * 0.9) / 0.9
M.save(os.path.join(ROOT, "out/mixfs_raw.wav"), mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, "out/mixfs_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), os.path.join(ROOT, "out/mixfs.wav")], check=True)
print("mixfs ok")
