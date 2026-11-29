"""Shorten long pauses inside each voiceover line, then speed it up a little (pitch kept).
Usage: python3 tighten_vo.py <in.mp3> <out.wav> [tempo] [max_pause_s]"""
import sys, subprocess, numpy as np, wave
src, dst = sys.argv[1], sys.argv[2]
tempo = float(sys.argv[3]) if len(sys.argv) > 3 else 1.15
maxp = float(sys.argv[4]) if len(sys.argv) > 4 else 0.2
SR = 48000
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32).copy()
win = int(0.02 * SR)
n = len(x) // win
rms = np.sqrt(np.mean(x[: n * win].reshape(n, win) ** 2, axis=1) + 1e-12)
loud = 20 * np.log10(rms) > -38
idx = np.where(loud)[0]
first, last = idx[0], idx[-1]
keep = []
run = 0
for i in range(max(0, first - 3), min(n, last + 6)):
    if loud[i]:
        run = 0; keep.append(i)
    else:
        run += 1
        if run * 0.02 <= maxp: keep.append(i)
y = np.concatenate([x[i * win:(i + 1) * win] for i in keep])
tmp = dst + ".tmp.f32"
y.astype(np.float32).tofile(tmp)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", tmp,
                "-af", f"atempo={tempo},afade=t=in:d=0.01,areverse,afade=t=in:d=0.03,areverse", "-ar", str(SR), dst], check=True)
import os; os.remove(tmp)
with wave.open(dst) as w: print(f"{os.path.basename(dst)} {w.getnframes()/w.getframerate():.2f}s")
