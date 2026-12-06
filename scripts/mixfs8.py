"""Sound for the first hacker 4Season sting with a deep serious voice (index_fs8.html; Mohammed, «كهرب الفور سيزن… بإدارة الكنترول», one clean voice, no effects). No music: soft key clicks for every typed character,
a quiet two-note 'granted' beep, short digital glitches, low sub hits, bead clicks as the Al-Control beads drop,
and the narrator's line. Timing from out/beats_fs8.json. python3 scripts/mixfs8.py -> out/mixfs8.wav"""
import json, os, subprocess, numpy as np
import mix as M
ROOT = M.ROOT; SR = M.SR
E = json.load(open(os.path.join(ROOT, "out/beats_fs8.json"))); TOTAL = E["TOTAL"]
N = int(TOTAL * SR); vo, sfx = np.zeros((N, 2)), np.zeros((N, 2))
rng = np.random.default_rng(11)
def key():  # soft mechanical key: short low-passed click with a little body
    n = int(0.035 * SR); tt = np.arange(n) / SR
    return 0.22 * M.lp(rng.standard_normal(n), 3800) * np.exp(-tt / 0.004) + 0.08 * np.sin(2 * np.pi * rng.uniform(180, 240) * tt) * np.exp(-tt / 0.01)
def typing(t0, text, cps, g=1.0):
    for i, c in enumerate(text):
        if c != " ": M.place(sfx, key(), t0 + i / cps + rng.uniform(-.006, .006), g * rng.uniform(.75, 1.0), pan=rng.uniform(-.2, .2))
def beep(f, d, g):
    n = int(d * SR); tt = np.arange(n) / SR; return g * np.sin(2 * np.pi * f * tt) * np.minimum(1, tt / .004) * np.exp(-tt / (d * .5))
def glitch(d, g):  # bit-crushed, gated noise, kept below 3 kHz so it is not harsh
    n = int(d * SR); x = rng.standard_normal(n); step = rng.integers(20, 90); x = np.repeat(x[::step], step)[:n]
    gate = np.repeat((rng.random(n // 900 + 1) > .35).astype(float), 900)[:n]
    return g * M.lp(x * gate, 2800) * np.sin(np.pi * np.arange(n) / n) ** .5
def bead(pitch):
    n = int(0.09 * SR); tt = np.arange(n) / SR
    return 0.32 * M.hp(M.lp(rng.standard_normal(n), 5200), 900) * np.exp(-tt / 0.006) + 0.18 * np.sin(2 * np.pi * pitch * tt) * np.exp(-tt / 0.018)
L = E["LINES"]
typing(L[0]["t"], L[0]["s"], L[0]["cps"]); typing(L[1]["t"], L[1]["s"], L[1]["cps"])
for i in range(12): M.place(sfx, beep(520, .03, .05), L[1]["bar"][0] + i * (L[1]["bar"][1] - L[1]["bar"][0]) / 12)  # progress ticks
M.place(sfx, beep(392, .09, .16), L[2]["t"]); M.place(sfx, beep(587, .14, .16), L[2]["t"] + .1)          # ACCESS GRANTED
M.place(sfx, glitch(.6, .32), E["GLITCH1"]); M.place(sfx, M.make("sub"), E["LOGO_OK"] - .05, .45)
typing(E["AR0"], E["AR"], E["AR_CPS"], .8); typing(E["CMD0"], E["CMD"], E["CMD_CPS"])
M.place(sfx, glitch(.3, .26), E["GLITCH2"] - .05); M.place(sfx, M.make("sub"), E["W0"], .35)
for i in range(7): M.place(sfx, bead(620 + 35 * i + rng.uniform(-20, 20)), E["BEAD0"] + i * E["BEADS"] + .1, .9, pan=(i - 3) * .04)
M.place(sfx, bead(430), E["BEAD0"] + 7 * E["BEADS"] + .14, 1.1)
typing(E["URL0"], E["URL"], E["URL_CPS"], .8)
M.place(sfx, glitch(.35, .2), 7.85)
M.place(vo, M.load(os.path.join(ROOT, "sounds/fs/m_a.wav")), E["AR0"] - .05, 1.0)   # «كهرب الفور سيزن» as the Arabic name types
M.place(vo, M.load(os.path.join(ROOT, "sounds/fs/m_b.wav")), E["W0"] - .05, 1.0)    # «بإدارة الكنترول» as the Al-Control mark lands
mix = np.tanh((vo + sfx) * 0.9) / 0.9
M.save(os.path.join(ROOT, "out/mixfs8_raw.wav"), mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, "out/mixfs8_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), os.path.join(ROOT, "out/mixfs8.wav")], check=True)
print("mixfs8 ok")
