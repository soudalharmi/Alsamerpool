#!/usr/bin/env bash
# «المحقق» final assembly: scenes (0 → CLIP_AT) + the user's logo clip, its last frame held for the call to action;
# the slogan written under alcontrol.tech, then «جرّب الكنترول مجاناً»; then the mix. Times come from out/beats9.json.
set -e; cd "$(dirname "$0")/.."
read CLIP CTA TOT < <(python3 -c "import json;b=json.load(open('out/beats9.json'));c=b['B']['ASKED']+0.95;print(c,c+106/30+0.1,c+106/30+0.1+1.9)")
for n in end_line8 end_cta8; do node -e "
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:$( [ $n = end_cta8 ] && echo 260 || echo 200)}});
await p.goto('file://'+process.cwd()+'/assets/$n.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
await p.screenshot({path:'assets/$n.png',omitBackground:true});await b.close()})()"; done
ffmpeg -y -v error -i out/silent_ep9.mp4 -i assets/end_logo.mov -filter_complex "[0:v]setpts=PTS-STARTPTS,fps=30,format=yuv420p,setsar=1[a];[1:v]scale=1080:1920,fps=30,setpts=PTS-STARTPTS,format=yuv420p,setsar=1,tpad=stop_mode=clone:stop_duration=2.4[c];[a][c]concat=n=2:v=1:a=0[v]" -map "[v]" -c:v libx264 -crf 17 out/silent_ep9e.mp4
S1=$(python3 -c "print($CLIP+0.5)"); C1=$(python3 -c "print($CTA-0.05)")
ffmpeg -y -v error -i out/silent_ep9e.mp4 -loop 1 -i assets/end_line8.png -loop 1 -i assets/end_cta8.png -filter_complex "[1:v]format=rgba,fade=t=in:st=$S1:d=0.5:alpha=1,trim=end=60[t];[2:v]format=rgba,fade=t=in:st=$C1:d=0.35:alpha=1,trim=end=60[u];[0:v][t]overlay=0:1330:shortest=1:enable='gte(t,$S1)'[v1];[v1][u]overlay=0:1470:shortest=1:enable='gte(t,$C1)',format=yuv420p[v]" -map "[v]" -c:v libx264 -crf 17 -t $TOT out/silent_ep9f.mp4
(cd scripts && python3 mix9.py)
ffmpeg -y -v error -i out/silent_ep9f.mp4 -i out/mix9.wav -map 0:v -map 1:a -c:v copy -af "volume=1.3dB,alimiter=limit=0.89:level=false" -c:a aac -b:a 192k -shortest "out/AL-CONTROL - المحقق v3.mp4"
