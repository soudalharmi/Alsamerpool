const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 800 }, deviceScaleFactor: 3 });
const D = process.argv[2], O = process.argv[3];
for (const n of ['ui_sale','ui_paid','ui_rem','ui_rem_sent']) { await p.goto('file://' + D + '/' + n + '.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
 const el = await p.$('#root'); await el.screenshot({ path: O + '/' + n + '.png' }); console.log(n); }
await b.close(); })();
