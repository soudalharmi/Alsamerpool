// Shared helpers for the KAHRAB 4SEASON × Al-Control stings (index_fs4/5/6): easing, hashing, gold dust, and the
// Al-Control lockup (word settles, thread draws, the beads drop one after another, then imam bead + tassel), as in the logo clip.
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), k = (t, a, b) => cl((t - a) / (b - a));
const eo = x => 1 - Math.pow(1 - x, 3), eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const back = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const $ = id => document.getElementById(id);
const H = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
function goldDust(g, t, a, n = 120) {
  for (let i = 0; i < n; i++) {
    const x = H(i, 2) * 1080 + Math.sin(t * .6 + i) * 14, y = ((H(i, 3) * 1920 - t * (10 + H(i, 4) * 26)) % 1920 + 1920) % 1920, tw = .45 + .55 * Math.sin(t * 2 + i);
    g.globalAlpha = a * tw * (.3 + .5 * H(i, 5)); g.fillStyle = '#ffdc96'; g.beginPath(); g.arc(x, y, .8 + H(i, 6) * 2.4, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
}
/** the Al-Control mark (inline SVG with ids aw, thr, b0..b6, tg) inside #alc; W0 = word starts, BEAD0 = first bead */
function alcLockup(t, W0, BEAD0, BEADS = .11, skipWord = false) {
  $('alc').style.opacity = t >= W0 ? 1 : 0;
  if (!skipWord) { const kc = eo(k(t, W0, W0 + .5)); $('aw').style.opacity = kc; $('aw').style.filter = `blur(${(1 - kc) * 10}px)`; }
  const th = $('thr'), L = th.getTotalLength(); th.style.strokeDasharray = L; th.style.strokeDashoffset = L * (1 - eo(k(t, BEAD0 - .3, BEAD0 + .05))); th.style.opacity = t > BEAD0 - .3 ? 1 : 0;
  for (let i = 0; i < 7; i++) { const u = k(t, BEAD0 + i * BEADS, BEAD0 + i * BEADS + .22); const b = $('b' + i); b.style.opacity = u > 0 ? 1 : 0; b.style.transform = `translateY(${-70 * (1 - back(u))}px)`; }
  const ut = k(t, BEAD0 + 7 * BEADS + .02, BEAD0 + 7 * BEADS + .34); $('tg').style.opacity = ut > 0 ? 1 : 0; $('tg').style.transform = `translateY(${-90 * (1 - back(ut))}px)`;
}
