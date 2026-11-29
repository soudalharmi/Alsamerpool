#!/usr/bin/env bash
# Episode 6 final assembly: scenes (0-35.3 s) + the user's logo clip, the closing line written under alcontrol.tech, then the mix.
set -e; cd "$(dirname "$0")/.."
ffmpeg -y -v error -i out/silent_ep6.mp4 -i out/ep6_tail.mp4 -i assets/end_logo.mov -filter_complex "[0:v]trim=end_frame=900,setpts=PTS-STARTPTS,fps=30,format=yuv420p,setsar=1[a];[1:v]setpts=PTS-STARTPTS,fps=30,format=yuv420p,setsar=1[b];[2:v]scale=1080:1920,fps=30,setpts=PTS-STARTPTS,format=yuv420p,setsar=1[c];[a][b][c]concat=n=3:v=1:a=0[v]" -map "[v]" -c:v libx264 -crf 17 out/silent_ep6e.mp4
ffmpeg -y -v error -i out/silent_ep6e.mp4 -loop 1 -i assets/end_line.png -filter_complex "[1:v]format=rgba,fade=t=in:st=35.6:d=0.4:alpha=1,trim=end=38.9[t];[0:v][t]overlay=0:1330:shortest=1:enable='gte(t,35.5)',format=yuv420p[v]" -map "[v]" -c:v libx264 -crf 17 out/silent_ep6f.mp4
(cd scripts && python3 mix6.py)
ffmpeg -y -v error -i out/silent_ep6f.mp4 -i out/mix6.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "out/AL-CONTROL ep6 - المقاصة (ending).mp4"
