const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 430, height: 1200 }, deviceScaleFactor: 3 });
await p.goto('file://' + __dirname + '/s_home.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
await p.screenshot({ path: __dirname + '/s_home.png', fullPage: true }); await b.close(); })();
