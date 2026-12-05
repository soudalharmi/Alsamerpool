"""Sound for the 4Season partner sting (~8 s): Khalifa's line in two halves, no music, sub hits,
whooshes and shimmers on the reveals. python3 scripts/mixfs.py -> out/mixfs.wav"""
import os, subprocess, numpy as np
import mix as M
ROOT = M.ROOT; SR = M.SR; TOTAL = 8.0
N = int(TOTAL * SR); vo, sfx = np.zeros((N, 2)), np.zeros((N, 2))
M.place(vo, M.load(os.path.join(ROOT, "sounds/fs/a.wav")), 1.82, 1.0)   # «كهرب الفور سيزن» as the Arabic name appears
M.place(vo, M.load(os.path.join(ROOT, "sounds/fs/b.wav")), 4.36, 1.0)   # «بإدارة الكنترول» as the Al-Control mark lands
E = [("sub", .28, .5), ("shimmer", .35, .22), ("whoosh", .85, .16), ("shimmer", 2.45, .2), ("whoosh", 3.35, .2),
     ("sub", 4.5, .55), ("shimmer", 4.55, .25), ("sparkle", 5.5, .16), ("shimmer", 6.2, .12)]
for k, tt, g in E: M.place(sfx, M.make(k), tt, g)
mix = np.tanh((vo + sfx) * 0.9) / 0.9
M.save(os.path.join(ROOT, "out/mixfs_raw.wav"), mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, "out/mixfs_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), os.path.join(ROOT, "out/mixfs.wav")], check=True)
print("mixfs ok")
