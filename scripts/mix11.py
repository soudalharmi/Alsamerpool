"""Sound for the iOS announcement (episode 11). No music. python3 scripts/mix11.py -> out/mix11.wav"""
import json, os, subprocess, numpy as np
import mix as M
ROOT = M.ROOT; SR = M.SR
bt = json.load(open(os.path.join(ROOT, "out/beats11.json"))); T0, B, TOTAL = bt["T0"], bt["B"], bt["TOTAL"]
N = int(TOTAL * SR); vo, sfx = np.zeros((N, 2)), np.zeros((N, 2))
for k, t in T0.items():
    f = os.path.join(ROOT, f"sounds/ep11/{k}.wav")
    if os.path.exists(f): M.place(vo, M.load(f), t, 1.0)
E = [("whoosh", B["SCREEN"] - 0.05), ("whoosh", B["S2"] - 0.05), ("whoosh", B["S3"] - 0.05), ("pop", B["CTA1"]), ("pop", B["CTA2"])]
for k, t in E: M.place(sfx, M.make(k), t, {"whoosh": 0.22, "pop": 0.25}[k])
mix = np.tanh((vo + sfx) * 0.9) / 0.9
M.save(os.path.join(ROOT, "out/mix11_raw.wav"), mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, "out/mix11_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), os.path.join(ROOT, "out/mix11.wav")], check=True)
print("mix11 ok", TOTAL)
