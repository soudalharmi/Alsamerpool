#!/usr/bin/env bash
# Episode 10 final assembly: scenes (0 → CLIP_AT) + the user's logo clip, its last frame held; the slogan and subheading written under alcontrol.tech; then the mix.
set -e; cd "$(dirname "$0")/.."
read CLIP TOT < <(python3 -c "import json;b=json.load(open('out/beats10.json'));c=b['B']['END4'];print(c,c+106/30+2.6)")
node -e "
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:300}});
await p.goto('file://'+process.cwd()+'/assets/end_line10.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
await p.screenshot({path:'assets/end_line10.png',omitBackground:true});await b.close()})()"
ffmpeg -y -v error -i out/silent_ep10.mp4 -i assets/end_logo.mov -filter_complex "[0:v]setpts=PTS-STARTPTS,fps=30,format=yuv420p,setsar=1[a];[1:v]scale=1080:1920,fps=30,setpts=PTS-STARTPTS,format=yuv420p,setsar=1,tpad=stop_mode=clone:stop_duration=3[c];[a][c]concat=n=2:v=1:a=0[v]" -map "[v]" -c:v libx264 -crf 17 out/silent_ep10e.mp4
S1=$(python3 -c "print($CLIP+0.6)")
ffmpeg -y -v error -i out/silent_ep10e.mp4 -loop 1 -i assets/end_line10.png -filter_complex "[1:v]format=rgba,fade=t=in:st=$S1:d=0.6:alpha=1,trim=end=80[t];[0:v][t]overlay=0:1310:shortest=1:enable='gte(t,$S1)',format=yuv420p[v]" -map "[v]" -c:v libx264 -crf 17 -t $TOT out/silent_ep10f.mp4
(cd scripts && python3 mix10.py)
ffmpeg -y -v error -i out/silent_ep10f.mp4 -i out/mix10.wav -map 0:v -map 1:a -c:v copy -af "volume=3.6dB,alimiter=limit=0.89:level=false" -c:a aac -b:a 192k -shortest "out/AL-CONTROL - خلك مع الكنترول v2.mp4"
