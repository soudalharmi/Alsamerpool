const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await p.goto('file://' + path.resolve(process.env.PAGE || 'index.html') + '?s=0.25'); await p.waitForFunction(() => window.ready, null, { timeout: 90000 });
require('fs').writeFileSync(process.env.BEATS || 'out/beats.json', JSON.stringify(await p.evaluate(() => ({ T0: window.T0, B: window.B, TOTAL: window.TOTAL, EDL: window.EDL, VO_OUT: window.VO_OUT })), null, 1)); await b.close(); })();
