const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2.5 });
for (const n of ['invoice','receipt','intake','settlement']) { await p.goto('file://' + process.argv[2] + '/' + n + '.html'); await p.waitForTimeout(400); await p.screenshot({ path: process.argv[3] + '/' + n + '.png', clip: { x: 0, y: 0, width: 794, height: 1123 } }); }
await b.close(); console.log('docs png'); })();
