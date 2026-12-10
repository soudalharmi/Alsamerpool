"""Sound for episode 13 (استلام المسابيح عبر الرابط), v2 — clean commercial mix.
The narration is ONE take (sounds/ep13/full.mp3, Khalifa) cut at its natural pauses into v1..v6, every line given the same
pause rule, the same tempo (x1.10) and one processing chain on the whole voice bus, so it sounds like one session.
No room tone, no pings or whooshes: only three soft action sounds (photo, new request, accept), ducked under the voice.
python3 scripts/mix13.py -> out/mix13.wav"""
import json, os, subprocess, numpy as np
import mix as M
ROOT = M.ROOT; SR = M.SR
bt = json.load(open(os.path.join(ROOT, "out/beats13.json"))); B = bt["B"]; TOTAL = bt["TOTAL"]
ST = json.load(open(os.path.join(ROOT, "sounds/ep13/starts.json")))
N = int(TOTAL * SR)
# ---- voice bus: place the lines, then one chain for all of them ----
vo = np.zeros(N)
for k, t in ST.items():
    y = M.load(os.path.join(ROOT, f"sounds/ep13/{k}.wav")).mean(1); i = int(t * SR); vo[i:i + len(y)] += y[: N - i]
raw = os.path.join(ROOT, "out/vo13_raw.wav"); bus = os.path.join(ROOT, "out/vo13_bus.wav")
M.save(raw, np.stack([vo, vo], 1))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af",
    "highpass=f=75,equalizer=f=220:t=q:w=1.2:g=-1.5,equalizer=f=3200:t=q:w=1.5:g=1.8,deesser=i=0.35,"
    "acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120:makeup=2,loudnorm=I=-16:TP=-2:LRA=6", "-ar", str(SR), bus], check=True)
V = M.load(bus)[:N]; V = np.pad(V, ((0, N - len(V)), (0, 0)))
# ---- three soft action sounds ----
def tone(f, d, dec, a): n = int(d * SR); tt = np.arange(n) / SR; return a * np.sin(2 * np.pi * f * tt) * np.exp(-tt * dec) * np.minimum(1, tt / 0.006)
def soft_lp(x, k=12): return np.convolve(x, np.ones(k) / k, "same")
def shutter():
    n = int(0.11 * SR); x = np.random.default_rng(5).normal(0, 1, n); x = soft_lp(x, 6) - soft_lp(x, 60); tt = np.arange(n) / SR
    return 0.5 * x * (np.exp(-tt * 110) + 0.6 * np.exp(-np.maximum(0, tt - 0.055) * 130) * (tt > 0.055))
def arrive():  # warm two-note marimba-like cue (no shimmer)
    a = tone(587, 0.5, 9, 0.35); a[: int(0.3 * SR)] += tone(1174, 0.3, 22, 0.06)
    b = tone(880, 0.6, 8, 0.32); b[: int(0.3 * SR)] += tone(1760, 0.3, 22, 0.05)
    o = np.zeros(int(0.75 * SR)); o[: len(a)] += a; s = int(0.11 * SR); o[s:s + len(b)] += b; return o
def accept(): return tone(1320, 0.07, 90, 0.4)[: int(0.07 * SR)] + soft_lp(np.random.default_rng(3).normal(0, 0.05, int(0.07 * SR)), 8) * np.exp(-np.arange(int(0.07 * SR)) / SR * 80)
S = np.zeros(N)
for x, t, g in [(shutter(), B["PHOTO"], 0.5), (arrive(), B["CARD"], 0.5), (accept(), B["ACCEPT"], 0.55)]:
    i = int(t * SR); S[i:i + len(x)] += g * x[: N - i]
# duck the effects under the voice (about -9 dB while he speaks)
lvl = np.convolve(np.abs(V).max(1), np.ones(960) / 960, "same"); act = (lvl > 0.015).astype(float); sm = np.zeros(N); y = 0.0
for i in range(0, N, 64):
    tg = act[i]; y += (tg - y) * min(1, 64 / (int(0.04 * SR) if tg > y else int(0.3 * SR))); sm[i:i + 64] = y
S *= (1 - 0.65 * sm)
mix = V + 0.32 * S[:, None]
f = int(0.03 * SR); mix[:f] *= np.linspace(0, 1, f)[:, None]; f = int(0.8 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
M.save(os.path.join(ROOT, "out/mix13_raw.wav"), mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, "out/mix13_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=7", "-ar", str(SR), os.path.join(ROOT, "out/mix13.wav")], check=True)
print("mix13 v2 ok", TOTAL)
