"""Sound for episode 13 (استلام المسابيح عبر الرابط). No music: narrator, soft room tone, light UI sounds. python3 scripts/mix13.py -> out/mix13.wav"""
import json, os, subprocess, numpy as np
import mix as M
ROOT = M.ROOT; SR = M.SR
bt = json.load(open(os.path.join(ROOT, "out/beats13.json"))); T0, B = bt["T0"], bt["B"]; TOTAL = bt["TOTAL"]
N = int(TOTAL * SR); vo, sfx = np.zeros((N, 2)), np.zeros((N, 2))
for k, t in T0.items(): M.place(vo, M.load(os.path.join(ROOT, f"sounds/ep13/{k}.wav")), t, 1.0)
def tone(f, d, dec, a=0.4): n = int(d * SR); tt = np.arange(n) / SR; return a * np.sin(2 * np.pi * f * tt) * np.exp(-tt * dec) * np.minimum(1, tt / 0.004)
def ping(f=1046): return tone(f, 0.25, 18, 0.3) + tone(f * 1.5, 0.25, 26, 0.12)  # soft two-partial notification
def tap(): return tone(1800, 0.05, 140, 0.5)
def room(d):
    n = int(d * SR); x = np.random.default_rng(21).normal(0, 1, n)
    for _ in range(3): x = np.convolve(x, np.ones(40) / 40, "same")
    return 0.06 * x / (np.abs(x).max() + 1e-9)
def shutter():
    n = int(0.12 * SR); x = np.random.default_rng(5).normal(0, 1, n); x = x - np.convolve(x, np.ones(8) / 8, "same"); tt = np.arange(n) / SR
    return 0.35 * x * (np.exp(-tt * 90) + 0.7 * np.exp(-np.maximum(0, tt - 0.06) * 110) * (tt > 0.06))
M.place(sfx, room(TOTAL), 0.0, 1.0)
for i in range(7): M.place(sfx, ping([988, 1046, 932, 1108, 988, 1046, 880][i]), 0.35 + i * 0.42, 0.32, pan=(-0.4 if i % 2 else 0.4))
for t0, d in [(B["PRICE"], 0.45), (B["SPEC"], 0.45)]:
    t = t0
    while t < t0 + d: M.place(sfx, tap(), t, 0.22); t += 0.14
E = [("whoosh", B["PH1"] - 0.3, 0.3), ("click", B["HOLD"], 0.2), ("whoosh", B["SHEET"], 0.15), ("click", B["WA"], 0.22), ("whoosh", B["LSENT"] - 0.1, 0.2),
     ("whoosh", B["CUST"] - 0.12, 0.22), ("whoosh", B["PH2"] - 0.05, 0.15), ("click", B["DEAL"], 0.2), ("click", B["AGREE"], 0.18), ("click", B["SEND"], 0.22), ("whoosh", B["DONE"] - 0.05, 0.18),
     ("whoosh", B["OWN2"] - 0.12, 0.22), ("whoosh", B["PH3"] - 0.05, 0.15), ("click", B["ACCEPT"], 0.24), ("ding", B["OKMSG"], 0.2), ("click", B["WA_TAP"], 0.22), ("whoosh", B["CUSTCHAT"] - 0.1, 0.2),
     ("whoosh", B["CUST3"] - 0.12, 0.2), ("whoosh", B["END"] - 0.05, 0.25)]
for k, t, v in E: M.place(sfx, M.make(k), t, v)
M.place(sfx, shutter(), B["PHOTO"], 0.6)
M.place(sfx, ping(1175), B["CARD"], 0.42)          # a new request arrives
M.place(sfx, ping(932), B["CUSTCHAT"] + 0.15, 0.36)  # the code reaches the owner's phone
mix = np.tanh((vo + sfx) * 0.9) / 0.9
M.save(os.path.join(ROOT, "out/mix13_raw.wav"), mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, "out/mix13_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), os.path.join(ROOT, "out/mix13.wav")], check=True)
print("mix13 ok", TOTAL)
