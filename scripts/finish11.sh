#!/usr/bin/env bash
# iOS announcement final assembly: scenes (0 → CLIP_AT) + the user's logo clip (its last frame held 0.4 s), then the sound (no music, no logo sting).
set -e; cd "$(dirname "$0")/.."
read CLIP TOT < <(python3 -c "import json;b=json.load(open('out/beats11.json'));print(b['TOTAL']-106/30-0.4,b['TOTAL'])")
ffmpeg -y -v error -i out/silent_ep11.mp4 -i assets/end_logo.mov -filter_complex "[0:v]setpts=PTS-STARTPTS,fps=30,format=yuv420p,setsar=1[a];[1:v]scale=1080:1920,fps=30,setpts=PTS-STARTPTS,format=yuv420p,setsar=1,tpad=stop_mode=clone:stop_duration=1[c];[a][c]concat=n=2:v=1:a=0[v]" -map "[v]" -c:v libx264 -crf 17 -t $TOT out/silent_ep11e.mp4
(cd scripts && python3 mix11.py)
ffmpeg -y -v error -i out/silent_ep11e.mp4 -i out/mix11.wav -map 0:v -map 1:a -c:v copy -af "volume=-0.1dB,alimiter=limit=0.89:level=false" -c:a aac -b:a 192k -shortest "out/AL-CONTROL - iOS.mp4"
