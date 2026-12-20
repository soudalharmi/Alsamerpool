"""Sound for «أرقام الكنترول» v2 (23 s). Effects only, no music, no voice.
Real sound effects generated with ElevenLabs (sounds/el_boom.mp3, sounds/el_counter.mp3), placed on window.EVENTS (out/events.json).
The counter rolls under each figure (fitted to its count), the boom lands each figure and the logo; the rest is silence.
python3 scripts/mix_numbers.py -> out/mix.wav"""
import os, json, subprocess, numpy as np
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
    elif n == "count":   # fit the rolling counter to this count, ending right on the hit
        d = e["t1"] - t; tempo = len(CNT0) / SR / d
        c = load(P("sounds/el_counter.mp3"), f"atempo={min(2, max(.5, tempo)):.4f}"); c /= np.abs(c).max(); put(fade(c[: int(d * SR)], b=.12), t, -4)
    elif n == "hit": put(fade(BOOM_HI, b=1.0), t, -3)
    elif n == "final": put(fade(BOOM, b=1.6), t, 0)
S = S / (np.abs(S).max() + 1e-9) * .8
f = int(.8 * SR); S[-f:] *= np.linspace(1, 0, f)
save(P("out/mix_raw.wav"), np.stack([S, S], 1))
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", P("out/mix_raw.wav"), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(m[m.rindex("I:"):].split()[1]); g = -16 - I
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", P("out/mix_raw.wav"), "-af", f"volume={g:.2f}dB,alimiter=limit=0.84:attack=3:release=80:level=false", "-ar", str(SR), P("out/mix.wav")], check=True)
print(len(EV), "events")
