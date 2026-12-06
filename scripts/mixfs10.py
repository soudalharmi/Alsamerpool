"""Sound for «رفع البيرق» (index_fs10.html). No music, no wind noise: only soft cloth flapping while the banner is hoisted and flies
(the user asked to drop the rope ticks), then bead clicks as the Al-Control beads drop, and the narrator «مزاد البيرق… بإدارة الكنترول» (Mohammed).
Timing from out/beats_fs10.json. V=cloth|heavy|riser|drum|bell python3 scripts/mixfs10.py -> out/mixfs10_<V>.wav"""
import json, os, subprocess, numpy as np
import mix as M
ROOT = M.ROOT; SR = M.SR
E = json.load(open(os.path.join(ROOT, "out/beats_fs10.json"))); TOTAL = E["TOTAL"]
N = int(TOTAL * SR); vo, sfx = np.zeros((N, 2)), np.zeros((N, 2))
rng = np.random.default_rng(10)
def tick(g=1.0):  # soft wooden pulley tick
    n = int(0.05 * SR); tt = np.arange(n) / SR
    return g * (0.18 * M.lp(rng.standard_normal(n), 2600) * np.exp(-tt / 0.005) + 0.12 * np.sin(2 * np.pi * rng.uniform(260, 320) * tt) * np.exp(-tt / 0.015))
def thud(f=70, d=.5, g=.6):
    n = int(d * SR); tt = np.arange(n) / SR
    return g * np.sin(2 * np.pi * f * tt * (1 + .4 * np.exp(-tt / .03))) * np.exp(-tt / (d * .3)) + .12 * M.lp(rng.standard_normal(n), 400) * np.exp(-tt / .03)
def flap(d=.12, g=.18):  # one soft cloth flap: low-passed noise burst, no hiss
    n = int(d * SR); tt = np.arange(n) / SR
    return g * M.lp(M.hp(rng.standard_normal(n), 120), 900) * np.sin(np.pi * tt / d) ** 2
def bead(pitch):
    n = int(0.09 * SR); tt = np.arange(n) / SR
    return 0.32 * M.hp(M.lp(rng.standard_normal(n), 5200), 900) * np.exp(-tt / 0.006) + 0.18 * np.sin(2 * np.pi * pitch * tt) * np.exp(-tt / 0.018)
V = os.environ.get("V", "cloth")  # sound under the banner: cloth | heavy | riser | drum | bell
def membrane(f, d, g):  # frame drum: pitched skin with a quick downward bend + a little low-passed skin noise
    n = int(d * SR); tt = np.arange(n) / SR
    return g * (np.sin(2 * np.pi * f * tt * (1 + .25 * np.exp(-tt / .02))) * np.exp(-tt / (d * .28)) + .25 * M.lp(rng.standard_normal(n), 1500) * np.exp(-tt / .012))
def gong(f, d, g):  # warm low bell: a few low partials, low-passed so nothing sparkles
    n = int(d * SR); tt = np.arange(n) / SR; x = np.zeros(n)
    for r, a, dec in ((1, 1, 1), (2.01, .35, .6), (2.76, .18, .4), (4.07, .06, .25)): x += a * np.sin(2 * np.pi * f * r * tt) * np.exp(-tt / (d * .35 * dec))
    return g * M.lp(x * np.minimum(1, tt / .003), 1600)
H0, H1, TOPT, M0, M1, EMB = E["HOIST0"], E["HOIST1"], E["TOP"], E["MATCH0"], E["MATCH1"], E["EMB"]
if V == "cloth":
    # soft, low-passed flaps (no hiss, no wind), ~7 a second, stronger in the gust at the top, fading during the pull-back
    t = H0 + .1
    while t < M1:
        gust = 1 + .7 * max(0, 1 - abs(t - TOPT - .25) / .45)
        fade = min(1, (t - H0) / .4) * (1 - max(0, (t - M0) / (M1 - M0))) ** 1.5
        M.place(sfx, flap(rng.uniform(.09, .15), .13 * gust * fade * rng.uniform(.75, 1.0)), t, pan=rng.uniform(.05, .3))
        t += rng.uniform(.11, .17) / (1 + .3 * (gust - 1))
elif V == "heavy":
    # a big heavy banner: few deep cloth 'whomps' instead of fast flutter, one big snap when it reaches the top
    for t in np.arange(H0 + .3, M0 + .4, .42):
        fade = 1 - max(0, (t - M0) / .4)
        M.place(sfx, thud(rng.uniform(95, 120), .22, .22 * fade) + np.pad(flap(.18, .1 * fade), (0, int(.22 * SR) - int(.18 * SR))), t + rng.uniform(-.03, .03), pan=.15)
    M.place(sfx, thud(70, .5, .5) + np.pad(flap(.22, .2), (0, int(.5 * SR) - int(.22 * SR))), TOPT + .05, pan=.1)
elif V == "riser":
    # one clean low tone that rises with the banner and resolves into a soft boom as it lands on the emblem
    n = int((EMB + .1 - H0) * SR); tt = np.arange(n) / SR; u = tt / tt[-1]
    f = 55 * 2 ** (u * 1.0); ph = 2 * np.pi * np.cumsum(f) / SR
    x = (np.sin(ph) + .35 * np.sin(2 * ph) + .12 * np.sin(3 * ph)) * (u ** 1.6) * .32
    M.place(sfx, x, H0); M.place(sfx, thud(55, 1.2, .55), EMB + .08); M.place(sfx, M.make("sub"), EMB, .35)
elif V == "drum":
    # Gulf frame drum: slow hits while the pole rises, quickening as the banner is hoisted, a double hit at the top and a deep one on the emblem
    hits = [E["POLE0"], E["POLE1"] - .05]
    t = H0
    while t < H1 - .05: hits.append(t); t += .5 - .28 * (t - H0) / (H1 - H0)
    for i, t in enumerate(hits): M.place(sfx, membrane(rng.uniform(88, 96), .45, .35 + .25 * i / len(hits)), t, pan=(-.12 if i % 2 else .12))
    M.place(sfx, membrane(80, .6, .7), TOPT); M.place(sfx, membrane(80, .6, .5), TOPT + .18)
    M.place(sfx, membrane(62, 1.0, .75), EMB + .05)
elif V == "bell":
    # deep warm bell: one strike as the pole stands, one as the banner reaches the top, one lower as it becomes the emblem
    M.place(sfx, gong(98, 2.2, .35), E["POLE1"] - .1); M.place(sfx, gong(131, 2.0, .35), TOPT); M.place(sfx, gong(73.4, 3.0, .45), EMB + .05)
M.place(sfx, M.make("sub"), E["W0"], .3)
for i in range(7): M.place(sfx, bead(620 + 35 * i + rng.uniform(-20, 20)), E["BEAD0"] + i * E["BEADS"] + .12, .9, pan=(i - 3) * .04)
M.place(sfx, bead(430), E["BEAD0"] + 7 * E["BEADS"] + .16, 1.1)
M.place(vo, M.load(os.path.join(ROOT, "sounds/fs/bq_a.wav")), E["TXT"] - .05, 1.0)   # «مزاد البيرق» as the name wipes in
M.place(vo, M.load(os.path.join(ROOT, "sounds/fs/bq_b.wav")), E["W0"] - .03, 1.0)      # «بإدارة الكنترول» as the Al-Control mark lands
mix = np.tanh((vo + sfx) * 0.9) / 0.9
M.save(os.path.join(ROOT, f"out/mixfs10_{V}_raw.wav"), mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, f"out/mixfs10_{V}_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", str(SR), os.path.join(ROOT, f"out/mixfs10_{V}.wav")], check=True)
print("mixfs10", V, "ok")
