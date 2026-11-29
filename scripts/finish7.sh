#!/usr/bin/env bash
# Episode 7 final assembly: scenes (0-42.29 s) + the user's logo clip with «جرّب الكنترول.. مجاناً!» written under alcontrol.tech, then the mix.
set -e; cd "$(dirname "$0")/.."
node -e "
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:200}});
await p.goto('file://'+process.cwd()+'/assets/end_line.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
await p.screenshot({path:'assets/end_line.png',omitBackground:true});await b.close()})()"
ffmpeg -y -v error -i out/silent_ep7.mp4 -i assets/end_logo.mov -filter_complex "[0:v]setpts=PTS-STARTPTS,fps=30,format=yuv420p,setsar=1[a];[1:v]scale=1080:1920,fps=30,setpts=PTS-STARTPTS,format=yuv420p,setsar=1[c];[a][c]concat=n=2:v=1:a=0[v]" -map "[v]" -c:v libx264 -crf 17 out/silent_ep7e.mp4
ffmpeg -y -v error -i out/silent_ep7e.mp4 -loop 1 -i assets/end_line.png -filter_complex "[1:v]format=rgba,fade=t=in:st=42.6:d=0.4:alpha=1,trim=end=46[t];[0:v][t]overlay=0:1330:shortest=1:enable='gte(t,42.5)',format=yuv420p[v]" -map "[v]" -c:v libx264 -crf 17 out/silent_ep7f.mp4
(cd scripts && python3 mix7.py)
ffmpeg -y -v error -i out/silent_ep7f.mp4 -i out/mix7.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "out/AL-CONTROL ep7 - قضية المسباح المفقود.mp4"
