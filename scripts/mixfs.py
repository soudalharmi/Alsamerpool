"""Sound for the 4Season partner sting (~8 s): Khalifa's line in two halves, no music, two soft sub hits,
a smooth deep whoom on the moves at 1 s and 3 s, soft air as the Al-Control word settles, and a bead click as each Al-Control bead drops (no shimmer/whoosh tones). python3 scripts/mixfs.py -> out/mixfs.wav"""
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
def whoom(dur, f0, f1, g):  # smooth deep cinematic "whoom": a falling sine sweep with a soft swell, no hiss, no clicks
    n = int(dur * SR); tt = np.arange(n) / SR; f = f0 * (f1 / f0) ** (tt / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR; e = np.sin(np.pi * np.clip(tt / dur, 0, 1)) ** 3
    x = (np.sin(ph) + 0.35 * np.sin(2 * ph)) * e
    return g * M.lp(x, 600)
M.place(sfx, whoom(0.9, 220, 70, .5), 0.75)   # second 1: KAHRAB wipe
M.place(sfx, whoom(1.0, 180, 60, .5), 3.15)   # second 3: the mark moves up
M.place(sfx, air(0.7, .14), 4.4)          # Al-Control word settles
for i in range(7): M.place(sfx, bead(620 + 35 * i + rng.uniform(-20, 20)), 5.1 + i * 0.12 + 0.12, 0.9, pan=(i - 3) * 0.04)
M.place(sfx, bead(430), 5.1 + 7 * 0.12 + 0.16, 1.1)   # imam bead + tassel
mix = np.tanh((vo + sfx) * 0.9) / 0.9
M.save(os.path.join(ROOT, "out/mixfs_raw.wav"), mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, "out/mixfs_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), os.path.join(ROOT, "out/mixfs.wav")], check=True)
print("mixfs ok")
