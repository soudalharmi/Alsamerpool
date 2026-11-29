// node scripts/render.js stills out/stills 1 4.5 9   |  node scripts/render.js video out/silent.mp4 [--from a --to b] [--scale s]
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs'); const path = require('path');
(async () => {
  const [mode, out, ...rest] = process.argv.slice(2);
  const opt = (k, d) => { const i = rest.indexOf('--' + k); return i >= 0 ? parseFloat(rest[i + 1]) : d; };
  const scale = opt('scale', 1), fps = 30;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('console', m.text().slice(0, 300)); });
  await p.goto('file://' + path.resolve(process.env.PAGE || 'index.html') + '?s=' + scale); await p.waitForFunction(() => window.ready, null, { timeout: 90000 });
  if (mode === 'stills') {
    fs.mkdirSync(out, { recursive: true });
    for (const s of rest.filter(x => !x.startsWith('--') && isFinite(+x))) { const t = +s; await p.evaluate(t => window.renderAt(t), t); await p.screenshot({ path: path.join(out, `t${t.toFixed(2).padStart(5, '0')}.jpg`), quality: 85 }); console.log('still', t); }
  } else {
    const total = await p.evaluate(() => window.TOTAL), from = opt('from', 0), to = opt('to', total), n = Math.round((to - from) * fps);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let i = 0; i < n; i++) {
      await p.evaluate(t => window.renderAt(t), from + i / fps);
      const buf = await p.screenshot({ type: 'jpeg', quality: 95 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 60 === 0) console.log(`frame ${i}/${n} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await b.close();
})();
