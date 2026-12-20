"""Sound for «أرقام الكنترول» v2 (23 s). Effects only, no music, no voice.
Real sound effects generated with ElevenLabs (sounds/el_boom.mp3, sounds/el_counter.mp3), placed on window.EVENTS (out/events.json).
v5: soft digital blips count up with each figure (pitch climbing) over a quiet rising bed; the boom lands each figure and the logo, the rest is silence.
python3 scripts/mix_numbers.py -> out/mix.wav"""
import os, json, subprocess, numpy as np
from scipy.signal import butter, sosfilt
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 48000; TOTAL = 23.0; N = int(TOTAL * SR)
P = lambda *a: os.path.join(ROOT, *a)
def load(p, af="anull"):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-af", af, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, "<f4").astype(np.float64)
def save(p, x): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", p], input=(np.clip(x, -1, 1) * 32767).astype("<i2").tobytes(), check=True)
def fade(x, a=.005, b=.25):
    x = x.copy(); na, nb = int(a * SR), min(len(x), int(b * SR)); x[:na] *= np.linspace(0, 1, na); x[-nb:] *= np.linspace(1, 0, nb) ** 1.5; return x
BOOM = load(P("sounds/el_boom.mp3")); BOOM /= np.abs(BOOM).max()
CNT0 = load(P("sounds/el_counter.mp3")); CNT0 /= np.abs(CNT0).max()
BOOM_HI = load(P("sounds/el_boom.mp3"), "asetrate=48000*1.12,aresample=48000"); BOOM_HI /= np.abs(BOOM_HI).max()   # a little tighter for the five figures
S = np.zeros(N)
def put(x, t, db=0):
    i = int(max(0, t) * SR); x = x * 10 ** (db / 20); j = min(N, i + len(x))
    if i < N: S[i:j] += x[: j - i]
EV = json.load(open(P("out/events.json")))
for e in EV:
    n, t = e["name"], e["t"]
    if n == "impact": put(fade(BOOM, b=1.2), t, -6)
    elif n == "count":   # v5: the classic "score counting up" sound: soft round digital blips, one per change of the figure
        # (never closer than 55 ms), pitch climbing with the figure, over a very quiet rising bed; lands in the hit
        d, v = e["t1"] - t, e["n"]; last, prev = -1, -9
        for s_ in np.arange(t, e["t1"] - .03, 1 / 400):
            k = 1 - (1 - (s_ - t) / d) ** 4; val = round(v * k)
            if val != last and s_ - prev >= .055:
                f = 620 * 2 ** (1.1 * (s_ - t) / d); u = np.arange(int(.07 * SR)) / SR
                bl = (np.sin(2 * np.pi * f * u) + .3 * np.sin(4 * np.pi * f * u)) * np.minimum(1, u / .003) * np.exp(-u * 70)
                put(sosfilt(butter(2, 2600 / (SR / 2), "low", output="sos"), bl), s_, -20 + 4 * (s_ - t) / d); prev = s_
            last = val
        u = np.arange(int(d * SR)) / SR; k = 1 - (1 - u / d) ** 4; ph = 2 * np.pi * np.cumsum(110 * 2 ** k) / SR
        bed = sosfilt(butter(2, 900 / (SR / 2), "low", output="sos"), np.sin(ph) + .4 * np.sin(2 * ph)) * np.minimum(1, u / .3) * (.3 + .7 * k)
        put(bed / np.abs(bed).max(), t, -19)
    elif n == "hit": put(fade(BOOM_HI, b=1.0), t, -3)
    elif n == "final": put(fade(BOOM, b=1.6), t, 0)
S = S / (np.abs(S).max() + 1e-9) * .8
f = int(.8 * SR); S[-f:] *= np.linspace(1, 0, f)
save(P("out/mix_raw.wav"), np.stack([S, S], 1))
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", P("out/mix_raw.wav"), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(m[m.rindex("I:"):].split()[1]); g = -16 - I
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", P("out/mix_raw.wav"), "-af", f"volume={g:.2f}dB,alimiter=limit=0.84:attack=3:release=80:level=false", "-ar", str(SR), P("out/mix.wav")], check=True)
print(len(EV), "events")
