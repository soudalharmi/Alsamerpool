"""Sound for the 4Season partner sting (~8 s): Khalifa's line in two halves, a soft synthesized pad, sub hits,
whooshes and shimmers on the reveals. python3 scripts/mixfs.py -> out/mixfs.wav"""
import os, subprocess, numpy as np
import mix as M
ROOT = M.ROOT; SR = M.SR; TOTAL = 8.0
N = int(TOTAL * SR); vo, sfx, pad = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros((N, 2))
M.place(vo, M.load(os.path.join(ROOT, "sounds/fs/a.wav")), 1.79, 1.0)   # «مزاد فور سيزون» as the Arabic name appears
M.place(vo, M.load(os.path.join(ROOT, "sounds/fs/b.wav")), 4.38, 1.0)   # «بإدارة الكنترول» as the Al-Control mark lands
# warm low pad: swell in, hold, fade with the picture
t = np.arange(N) / SR; p = np.zeros(N)
for f, a in [(55, .5), (82.4, .35), (110, .3), (130.8, .18), (164.8, .14), (220, .06)]:
    p += a * np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * .15 * t) * .6)
p = M.lp(p, 900) * np.clip(t / 1.6, 0, 1) * np.clip((TOTAL - t) / 0.6, 0, 1)
pad[:, 0] = pad[:, 1] = p / np.abs(p).max() * 0.16
E = [("sub", .28, .5), ("shimmer", .35, .22), ("whoosh", .85, .16), ("shimmer", 2.45, .2), ("whoosh", 3.35, .2),
     ("sub", 4.5, .55), ("shimmer", 4.55, .25), ("sparkle", 5.5, .16), ("shimmer", 6.2, .12)]
for k, tt, g in E: M.place(sfx, M.make(k), tt, g)
mix = np.tanh((vo + sfx + pad) * 0.9) / 0.9
M.save(os.path.join(ROOT, "out/mixfs_raw.wav"), mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, "out/mixfs_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), os.path.join(ROOT, "out/mixfs.wav")], check=True)
print("mixfs ok")
