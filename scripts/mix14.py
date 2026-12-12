"""Sound for ep14 «الكنترول صار داخل الواتساب» (motion graphics, 25 s).
Narration: ONE take (sounds/wa14/full.mp3, Khalifa) cut into v1..v6 at its pauses, same tempo x1.10, one chain on the voice bus.
Music: a quiet warm bed made here (soft pad + gentle plucked arpeggio, low-passed, no shimmer), ducked under the voice.
Cues: soft message pops in the chat and two warm two-note cues for «تسجّلت … في الكنترول», all ducked.
python3 scripts/mix14.py -> out/mix14.wav"""
import os, subprocess, numpy as np
import mix as M
ROOT = M.ROOT; SR = M.SR; TOTAL = 25.0; N = int(TOTAL * SR)
ST = {"v1": .35, "v2": 3.2, "v3": 7.45, "v4": 12.3, "v5": 16.7, "v6": 19.9}
vo = np.zeros(N)
for k, t in ST.items():
    y = M.load(os.path.join(ROOT, f"sounds/wa14/{k}.wav")).mean(1); i = int(t * SR); vo[i:i + len(y)] += y[: N - i]
raw = os.path.join(ROOT, "out/vo14_raw.wav"); bus = os.path.join(ROOT, "out/vo14_bus.wav")
M.save(raw, np.stack([vo, vo], 1))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af",
    "highpass=f=75,equalizer=f=220:t=q:w=1.2:g=-1.5,equalizer=f=3200:t=q:w=1.5:g=1.8,deesser=i=0.35,"
    "acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120:makeup=2,loudnorm=I=-16:TP=-2:LRA=6", "-ar", str(SR), bus], check=True)
V = M.load(bus)[:N]; V = np.pad(V, ((0, N - len(V)), (0, 0)))
tt = np.arange(N) / SR
# ---- music bed: 4 chords x 2 bars, 92 bpm ----
bpm = 92; beat = 60 / bpm; bar = 4 * beat
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
CH = [[50, 57, 61, 64, 66], [47, 54, 57, 62, 66], [43, 50, 54, 59, 62], [45, 52, 57, 61, 64]]  # Dmaj9-ish, Bm7, Gmaj7, A
pad = np.zeros(N); arp = np.zeros(N); bass = np.zeros(N)
for c in range(int(TOTAL / bar) + 2):
    ch = CH[c % 4]; t0 = c * bar; i0 = int(t0 * SR); n = int((bar + .6) * SR); n = min(n, N - i0)
    if n <= 0: break
    u = np.arange(n) / SR; envp = np.minimum(1, u / .7) * np.minimum(1, (bar + .6 - u) / .6)
    for m in ch[1:]:
        for d in (-.6, .6): pad[i0:i0 + n] += np.sin(2 * np.pi * hz(m) * (1 + d / 1200) * u) * envp * .05
    bass[i0:i0 + n] += np.sin(2 * np.pi * hz(ch[0] - 12) * u) * envp * .16
    for s in range(8):  # gentle eighth-note arpeggio
        m = ch[1:][[0, 1, 2, 3, 2, 1, 2, 3][s]] + 12; j = int((t0 + s * beat / 2) * SR); L = min(int(.9 * SR), N - j)
        if L <= 0: continue
        w = np.arange(L) / SR; e = np.exp(-w * 5) * np.minimum(1, w / .004)
        arp[j:j + L] += (np.sin(2 * np.pi * hz(m) * w) + .18 * np.sin(4 * np.pi * hz(m) * w)) * e * (.07 if s % 2 == 0 else .05)
mus = M.lp(pad, 1800) + M.lp(arp, 2600) + M.lp(bass, 300)
mus *= np.minimum(1, tt / 1.2)
# ---- soft cues ----
def tone(f, d, dec, a): n = int(d * SR); u = np.arange(n) / SR; return a * np.sin(2 * np.pi * f * u) * np.exp(-u * dec) * np.minimum(1, u / .004)
def pop(): return tone(740, .18, 30, .35) + tone(370, .18, 40, .25)
def arrive():
    a = tone(587, .5, 9, .35); b = tone(880, .6, 8, .32); o = np.zeros(int(.75 * SR)); o[:len(a)] += a; s = int(.11 * SR); o[s:s + len(b)] += b; return o
S = np.zeros(N)
for x, t, g in [(pop(), 4.0, .45), (pop(), 5.55, .45), (pop(), 7.65, .4), (pop(), 9.05, .45), (pop(), 10.45, .45),
                (arrive(), 4.45, .45), (arrive(), 9.5, .45), (pop(), 17.75, .45), (arrive(), 18.35, .4), (arrive(), 23.3, .4)]:
    i = int(t * SR); S[i:i + len(x)] += g * x[: N - i]
# ---- ducking under the voice ----
lvl = np.convolve(np.abs(V).max(1), np.ones(960) / 960, "same"); act = (lvl > .015).astype(float); sm = np.zeros(N); y = 0.0
for i in range(0, N, 64):
    tg = act[i]; y += (tg - y) * min(1, 64 / (int(.06 * SR) if tg > y else int(.5 * SR))); sm[i:i + 64] = y
mus = mus / (np.abs(mus).max() + 1e-9) * .16 * (1 - .45 * sm)
S *= (1 - .6 * sm)
mix = V + mus[:, None] + .3 * S[:, None]
f = int(.03 * SR); mix[:f] *= np.linspace(0, 1, f)[:, None]; f = int(1.0 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
M.save(os.path.join(ROOT, "out/mix14_raw.wav"), mix)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, "out/mix14_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=7", "-ar", str(SR), os.path.join(ROOT, "out/mix14.wav")], check=True)
print("mix14 ok")
