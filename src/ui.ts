// Al-Control screens drawn live on Canvas2D (so typing, saving and status changes animate per frame).
// Faithful rebuilds of the real app: labels, statuses and layout from the site's code (src/i18n/ar.ts, the live board,
// the intake form, the delivery page, the assistant). Brand teal #0f766e, Apple-style light UI, IBM Plex Sans Arabic.
const TEAL = "#0f766e", BG = "#f2f2f7", CARD = "#ffffff", INK = "#1c1c1e", MUT = "#6e6e73", LINE = "#e5e5ea", OK = "#248a3d", WARN = "#c93400";
export const FONT = (w: number, px: number) => `${w} ${px}px Plex, system-ui, sans-serif`;
let LOGO: HTMLImageElement | null = null;
export const loadUiAssets = async () => {
  LOGO = new Image(); LOGO.src = "assets/logo.svg"; await LOGO.decode().catch(() => { LOGO = null; });
  await Promise.all([document.fonts.load(FONT(700, 40)), document.fonts.load(FONT(400, 40))]);
};

type G = CanvasRenderingContext2D;
const rr = (g: G, x: number, y: number, w: number, h: number, r: number, fill?: string, stroke?: string, lw = 2) => {
  g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
};
/** right-aligned RTL text at (x = right edge) */
const tr = (g: G, s: string, x: number, y: number, px: number, col = INK, w = 400) => { g.font = FONT(w, px); g.fillStyle = col; g.direction = "rtl"; g.textAlign = "right"; g.textBaseline = "middle"; g.fillText(s, x, y); };
const tl = (g: G, s: string, x: number, y: number, px: number, col = INK, w = 400) => { g.font = FONT(w, px); g.fillStyle = col; g.direction = "rtl"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(s, x, y); };
const tc = (g: G, s: string, x: number, y: number, px: number, col = INK, w = 400) => { g.font = FONT(w, px); g.fillStyle = col; g.direction = "rtl"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y); };
const ltr = (g: G, s: string, x: number, y: number, px: number, col = INK, w = 400, align: CanvasTextAlign = "left") => { g.font = FONT(w, px); g.fillStyle = col; g.direction = "ltr"; g.textAlign = align; g.textBaseline = "middle"; g.fillText(s, x, y); };
const chip = (g: G, s: string, xr: number, y: number, px: number, fg: string, bg: string) => {
  g.font = FONT(700, px); const w = g.measureText(s).width + px * 1.4;
  rr(g, xr - w, y - px * 0.85, w, px * 1.7, px * 0.85, bg); tc(g, s, xr - w / 2, y + 1, px, fg, 700); return w;
};
const typed = (s: string, k: number) => s.slice(0, Math.round(s.length * Math.max(0, Math.min(1, k))));
const caret = (t: number) => (Math.floor(t * 2.2) % 2 ? "" : "|");

/** small amber misbaha drawn in the UI (photo) */
export const misbahaIcon = (g: G, cx: number, cy: number, r: number, c1 = "#ffe3a3", c2 = "#f59e0b", c3 = "#7c2d12") => {
  for (let i = 0; i < 33; i++) {
    const a = Math.PI / 2 + 0.3 + (i / 32) * (Math.PI * 2 - 0.6), x = cx + Math.cos(a) * r * 0.8, y = cy + Math.sin(a) * r;
    const gr = g.createRadialGradient(x - r * 0.03, y - r * 0.03, 1, x, y, r * 0.09); gr.addColorStop(0, c1); gr.addColorStop(0.6, c2); gr.addColorStop(1, c3);
    g.beginPath(); g.arc(x, y, r * 0.085, 0, 7); g.fillStyle = gr; g.fill();
  }
  g.fillStyle = c2; g.beginPath(); g.ellipse(cx, cy + r * 1.15, r * 0.07, r * 0.16, 0, 0, 7); g.fill();
  g.fillStyle = c3; g.beginPath(); g.moveTo(cx - r * 0.1, cy + r * 1.3); g.lineTo(cx + r * 0.1, cy + r * 1.3); g.lineTo(cx + r * 0.16, cy + r * 1.62); g.lineTo(cx - r * 0.16, cy + r * 1.62); g.fill();
};

// ---------------- desktop shell (laptop / monitor, 1600 x 1000) ----------------
const NAV = ["لوحة التحكم", "المزاد", "الجلسات", "استلام مسباح", "المسابيح", "العملاء", "التوصيل", "الفواتير", "التسويات", "التقارير", "الموظفون والصلاحيات"];
const shell = (g: G, active: string, user = "أبو راشد · مدير المزاد") => {
  g.fillStyle = BG; g.fillRect(0, 0, 1600, 1000);
  // sidebar on the right (RTL)
  g.fillStyle = "#ffffff"; g.fillRect(1250, 0, 350, 1000); g.fillStyle = LINE; g.fillRect(1248, 0, 2, 1000);
  if (LOGO) g.drawImage(LOGO, 1330, 22, 190, 178);
  NAV.forEach((n, i) => {
    const y = 236 + i * 66, on = n === active;
    if (on) rr(g, 1266, y - 28, 318, 56, 16, "rgba(15,118,110,.12)");
    tr(g, n, 1560, y, 28, on ? TEAL : "#3a3a3c", on ? 700 : 400);
  });
  // top bar
  tr(g, user, 1210, 50, 26, MUT);
  rr(g, 40, 26, 300, 48, 24, "#ffffff", LINE); tr(g, "بحث…", 320, 51, 24, "#8e8e93");
};

/** «استلام مسباح جديد» — the intake form. k: photo 0..1, typing 0..1 over the fields, press 0..1, saved 0..1 */
export const drawIntake = (g: G, k: { photo: number; typing: number; press: number; saved: number; t: number }) => {
  shell(g, "استلام مسباح");
  tr(g, "استلام مسباح جديد", 1200, 140, 56, INK, 700);
  tr(g, "‹ المسابيح", 1200, 90, 26, TEAL);
  // photo card (left)
  rr(g, 40, 190, 520, 560, 28, CARD);
  tr(g, "الصور", 530, 230, 28, MUT);
  rr(g, 70, 260, 460, 400, 22, k.photo > 0 ? "#f7f2ea" : "#fafafa", k.photo > 0 ? undefined : "#c7c7cc", 3);
  if (k.photo <= 0) { tc(g, "التقاط صورة · اختيار من المعرض", 300, 460, 26, "#8e8e93"); }
  else { g.save(); g.globalAlpha = Math.min(1, k.photo * 1.5); misbahaIcon(g, 300, 430, 120); g.restore(); }
  tc(g, "الصورة الأولى هي صورة الغلاف", 300, 700, 22, "#8e8e93");
  // fields card (right)
  rr(g, 600, 190, 610, 560, 28, CARD);
  const F: [string, string][] = [["العارض", "بو خالد"], ["نوع الاستلام", "أمر بيع"], ["عدد الحبات", "33"], ["الوزن (غرام)", "42"], ["الحد الأدنى للبيع", "500 ر.ق"]];
  F.forEach(([lab, val], i) => {
    const y = 250 + i * 100, kk = (k.typing * F.length) - i;
    tr(g, lab, 1180, y, 32, INK);
    const v = typed(val, kk);
    if (v) tl(g, v, 640, y, 34, INK, 700);
    if (kk > 0 && kk < 1) { const w = (g.measureText(v).width); tl(g, caret(k.t), 640 + w + 4, y, 34, TEAL); }
    if (i < F.length - 1) { g.fillStyle = LINE; g.fillRect(630, y + 50, 560, 2); }
  });
  // save button
  const press = Math.sin(Math.min(1, k.press) * Math.PI);
  rr(g, 600 - press * 6, 780 + press * 4, 610 + press * 12, 96, 26, k.press > 0 && k.press < 1 ? "#0b5d57" : TEAL);
  tc(g, "حفظ واستلام", 905, 830, 38, "#fff", 700);
  if (k.saved > 0) {
    g.save(); g.globalAlpha = Math.min(1, k.saved * 2);
    rr(g, 40, 780, 520, 96, 26, "rgba(52,199,89,.15)");
    tc(g, "تم استلام المسباح ✓", 300, 830, 34, OK, 700);
    g.restore();
  }
};

/** «مباشر الآن» — the live board: record the buyer and the price of the current rosary, then the invoice is issued */
export const drawBoard = (g: G, k: { buyer: number; price: number; press: number; sold: number; invoice: number; t: number }) => {
  shell(g, "المزاد");
  tr(g, "اللوحة المباشرة", 1200, 140, 56, INK, 700);
  g.fillStyle = "#ff375f"; g.beginPath(); g.arc(1176, 92, 9, 0, 7); g.fill(); tr(g, "مباشر الآن · جلسة الخميس", 1156, 92, 26, MUT, 700);
  rr(g, 40, 190, 1170, 300, 28, CARD);
  rr(g, 970, 215, 210, 250, 20, "#f7f2ea"); misbahaIcon(g, 1075, 315, 62);
  tr(g, "المسباح الحالي", 940, 240, 26, MUT);
  tr(g, "كهرمان ألماني ٣٣ حبة", 940, 290, 42, INK, 700);
  ltr(g, "#K7M2QX", 940 - 0, 340, 28, MUT, 400, "right");
  tr(g, "الحد الأدنى للبيع: 500 ر.ق", 940, 395, 28, MUT);
  // status chip
  if (k.sold > 0) chip(g, "مباعة - بانتظار دفع المشتري", 940, 450, 26, WARN, "rgba(255,159,10,.16)");
  else chip(g, "مستلمة", 940, 450, 26, TEAL, "rgba(15,118,110,.12)");
  // record the sale
  rr(g, 40, 520, 1170, 300, 28, CARD);
  tr(g, "تسجيل البيع", 1180, 565, 32, INK, 700);
  const fld = (lab: string, val: string, kk: number, y: number, isLtr: boolean) => {
    tr(g, lab, 1180, y, 30, MUT);
    rr(g, 80, y - 38, 820, 76, 18, BG);
    const v = typed(val, kk);
    if (isLtr) ltr(g, v + (kk > 0 && kk < 1 ? caret(k.t) : ""), 870, y, 34, INK, 700, "right");
    else tr(g, v + (kk > 0 && kk < 1 ? caret(k.t) : ""), 870, y, 34, INK, 700);
  };
  fld("المشتري", "@misbaha.q8", k.buyer, 640, true);
  fld("سعر البيع", "3,100 ر.ق", k.price, 740, false);
  const press = Math.sin(Math.min(1, k.press) * Math.PI);
  rr(g, 40 - press * 6, 850 + press * 4, 1170 + press * 12, 96, 26, k.press > 0 && k.press < 1 ? "#0b5d57" : TEAL);
  tc(g, k.sold > 0 ? "تم تسجيل البيع ✓" : "تسجيل البيع", 625, 900, 38, "#fff", 700);
};

/** «مساعد الكنترول» — the in-app assistant */
export const drawAssistant = (g: G, k: { typed: number; sent: number; think: number; answer: number; t: number }) => {
  shell(g, "لوحة التحكم");
  rr(g, 40, 110, 1170, 860, 34, CARD);
  rr(g, 1110, 140, 72, 72, 20, TEAL); tc(g, "✦", 1146, 178, 40, "#fff", 700);
  tr(g, "مساعد الكنترول", 1090, 160, 40, INK, 700);
  tr(g, "يعرض الأرقام، يرشدك، وينفّذ بعد تأكيدك", 1090, 205, 24, MUT);
  const q = "كم أرباحنا هالشهر؟";
  if (k.sent <= 0) { tc(g, "كيف أقدر أساعدك؟", 625, 430, 44, INK, 700); tc(g, "اسأل عن المبيعات والفواتير والأرصدة، أو اطلب تسجيل دفعة.", 625, 490, 26, MUT); }
  else {
    g.font = FONT(400, 34); const qw = g.measureText(q).width + 60;
    rr(g, 1180 - qw, 270, qw, 76, 30, TEAL); tr(g, q, 1150, 309, 34, "#fff");
    if (k.answer <= 0 && k.think > 0) {
      rr(g, 80, 380, 150, 64, 30, BG);
      for (let i = 0; i < 3; i++) { const w = Math.max(0, Math.sin(k.t * 9 - i * 0.9)); g.globalAlpha = 0.5 + 0.5 * w; g.fillStyle = "#8e8e93"; g.beginPath(); g.arc(120 + i * 36, 412 - 8 * w, 10, 0, 7); g.fill(); g.globalAlpha = 1; }
      tl(g, "أحسب المبيعات…", 250, 412, 28, MUT);
    }
    if (k.answer > 0) {
      rr(g, 80, 380, 900, 460, 30, BG);
      tr(g, typed("صافي أرباح هذا الشهر حتى الآن:", k.answer * 2), 950, 430, 32, INK, 700);
      const rows: [string, string, string][] = [["عمولات المبيعات", "21,300 ر.ق", INK], ["المصروفات", "− 2,880 ر.ق", WARN], ["صافي الربح", "18,420 ر.ق", TEAL]];
      rr(g, 110, 470, 840, 330, 24, CARD);
      rows.forEach(([a, b, c], i) => {
        const kk = Math.max(0, Math.min(1, k.answer * 3 - 1 - i * 0.5)); if (kk <= 0) return;
        g.globalAlpha = kk; const y = 530 + i * 100;
        tr(g, a, 920, y, i === 2 ? 38 : 32, INK, i === 2 ? 700 : 400); tl(g, b, 140, y, i === 2 ? 44 : 34, c, 700);
        if (i < 2) { g.fillStyle = LINE; g.fillRect(140, y + 48, 780, 2); }
        g.globalAlpha = 1;
      });
      tl(g, "أرقام توضيحية", 120, 820, 20, "#aeaeb2");
    }
  }
  rr(g, 80, 870, 1090, 80, 40, BG);
  rr(g, 96, 880, 60, 60, 30, TEAL); tc(g, "↑", 126, 908, 34, "#fff", 700);
  const s = k.sent > 0 ? "" : typed(q, k.typed);
  if (s) tr(g, s + (k.typed < 1 ? caret(k.t) : ""), 1140, 910, 32, INK); else if (k.sent <= 0) tr(g, "اسأل عن مبيعاتك…", 1140, 910, 30, "#8e8e93");
};

/** the accountant's dashboard (his permissions: reports + accounts) */
export const drawReports = (g: G) => {
  shell(g, "التقارير", "يوسف · محاسب");
  tr(g, "التقارير", 1200, 140, 56, INK, 700);
  chip(g, "هذا الشهر", 820, 140, 26, TEAL, "rgba(15,118,110,.12)");
  const cards: [string, string, string][] = [["المبيعات", "213,000 ر.ق", INK], ["العمولات", "21,300 ر.ق", TEAL], ["المصروفات", "2,880 ر.ق", WARN], ["مستحقات الملاك", "47,520 ر.ق", "#5e5ce6"]];
  cards.forEach(([a, b, c], i) => {
    const x = 40 + (i % 2) * 595, y = 200 + Math.floor(i / 2) * 230;
    rr(g, x, y, 575, 205, 28, CARD); tr(g, a, x + 545, y + 55, 30, MUT); tr(g, b, x + 545, y + 135, 52, c, 700);
  });
  rr(g, 40, 680, 1170, 290, 28, CARD); tr(g, "المبيعات حسب الأسبوع", 1180, 725, 30, INK, 700);
  [0.45, 0.7, 0.55, 0.9].forEach((v, i) => { rr(g, 180 + i * 250, 940 - 180 * v, 120, 180 * v, 14, i === 3 ? TEAL : "rgba(15,118,110,.35)"); });
};

// ---------------- phones (540 x 1080) ----------------
/** the live stream on the owner's phone (an external live platform: bids are typed in the comments) */
export const drawLive = (g: G, t: number, highlight: number, last: [string, string] = ["misbaha.q8", "٣١٠٠"], list?: [string, string][]) => {
  const gr = g.createRadialGradient(270, 420, 40, 270, 520, 700); gr.addColorStop(0, "#4a3426"); gr.addColorStop(1, "#0f0a08");
  g.fillStyle = gr; g.fillRect(0, 0, 540, 1080);
  misbahaIcon(g, 270, 380, 150);
  rr(g, 24, 40, 230, 56, 28, "rgba(0,0,0,.35)"); g.fillStyle = "#e0a526"; g.beginPath(); g.arc(52, 68, 22, 0, 7); g.fill(); tr(g, "مزاد الخميس", 236, 68, 26, "#fff", 700);
  rr(g, 400, 46, 116, 44, 10, "#ff375f"); tc(g, "مباشر", 458, 68, 26, "#fff", 700);
  rr(g, 300, 46, 90, 44, 10, "rgba(0,0,0,.35)"); ltr(g, "2.4K", 345, 68, 22, "#fff", 700, "center");
  const C: [string, string][] = list ? [...list, last] : [["abu_fahad", "١٢٠٠"], ["q8_amber", "١٥٠٠"], ["yaqoot", "كم الوزن؟"], ["nasser.q", "٢٠٠٠"], ["bu_khalid", "٢٥٠٠"], ["jassim", "٢٨٠٠"], last];
  const shown = Math.min(C.length, Math.floor(t * 3.2) + 3);
  for (let i = 0; i < shown; i++) {
    const [u, s] = C[i], slot = shown - 1 - i, y = 1010 - slot * 74; if (y < 620) continue;
    const hi = i === C.length - 1 && highlight > 0;
    if (hi) rr(g, 16, y - 34, 420, 68, 20, `rgba(224,165,38,${0.35 + 0.3 * Math.sin(t * 10)})`);
    g.fillStyle = ["#f59e0b", "#22c55e", "#3b82f6", "#ec4899", "#a855f7", "#14b8a6", "#ef4444"][i]; g.beginPath(); g.arc(406, y, 22, 0, 7); g.fill();
    ltr(g, "@" + u, 376, y - 14, 20, "rgba(255,255,255,.75)", 700, "right"); tr(g, s, 376, y + 14, 28, "#fff", 700);
  }
};
/** «التوصيل» on the delivery employee's own account (mobile) */
export const drawDelivery = (g: G, done: number) => {
  g.fillStyle = BG; g.fillRect(0, 0, 540, 1080);
  tr(g, "التوصيل", 500, 110, 46, INK, 700); tr(g, "فيصل · مندوب التوصيل", 500, 160, 22, MUT);
  rr(g, 24, 200, 492, 300, 28, CARD);
  tr(g, `خارج للتوصيل (${done > 0 ? 1 : 2})`, 490, 245, 28, INK, 700);
  const row = (ser: string, buyer: string, y: number, ok: boolean) => {
    ltr(g, ser, 490, y, 28, TEAL, 700, "right"); ltr(g, buyer, 490, y + 40, 22, MUT, 400, "right");
    if (ok) chip(g, "✓ تم التسليم", 200, y + 18, 22, OK, "rgba(52,199,89,.15)"); else chip(g, "خارج", 140, y + 18, 22, WARN, "rgba(255,159,10,.16)");
  };
  row("K7M2QX", "@misbaha.q8", 310, done > 0); g.fillStyle = LINE; g.fillRect(50, 380, 440, 2); row("R9TN4H", "@abu_fahad", 420, false);
  rr(g, 24, 530, 492, 160, 28, CARD); tr(g, "٢. عند التسليم", 490, 575, 26, INK, 700); tr(g, "اكتب رقم المسباح الذي سلّمته للمشتري.", 490, 620, 20, MUT);
  rr(g, 50, 645, 440, 34, 10, BG); ltr(g, "K7M2QX", 470, 662, 22, INK, 700, "right");
};

// ---------------- «مقاصة» (netting): a customer who both sold and bought ----------------
// Real labels from src/app/[slug]/(app)/netting/new/netting-form.tsx: «عليه» (his purchase invoices), «له» (his sold
// rosaries whose buyer paid: sale price − commission), summary عليه / له / «الصافي», verdict «المزاد يدفع للعميل …» /
// «العميل يدفع للمزاد …», button «تسجيل المقاصة — {verdict}». Illustrative AED figures (net after commission).
export const NET = { sale: "2,220 د.إ", comm: "220 د.إ", owed: "2,000 د.إ", owes: "1,500 د.إ", net: "500 د.إ" };
export const drawNetting = (g: G, k: { tickA: number; tickB: number; sum: number; press: number; done: number; t: number }) => {
  shell(g, "التسويات");
  tr(g, "مقاصة", 1200, 140, 56, INK, 700);
  tr(g, "بو خالد · مشتري وعارض", 1200, 92, 26, MUT, 700);
  const card = (x: number, title: string, total: string, col: string, ser: string, sub: string, amt: string, tick: number) => {
    rr(g, x, 190, 575, 330, 28, CARD);
    tr(g, title, x + 545, 235, 38, INK, 700); tl(g, total, x + 30, 235, 34, col, 700);
    rr(g, x + 25, 280, 525, 215, 20, undefined, LINE, 2);
    // checkbox
    rr(g, x + 480, 305, 44, 44, 10, tick > 0 ? TEAL : "#fff", tick > 0 ? TEAL : "#c7c7cc", 3);
    if (tick > 0) tc(g, "✓", x + 502, 328, 32, "#fff", 700);
    ltr(g, ser, x + 460, 328, 34, TEAL, 700, "right");
    tl(g, amt, x + 50, 328, 36, INK, 700);
    tr(g, sub, x + 460, 390, 24, MUT);
    chip(g, "هذا المزاد", x + 460, 450, 22, TEAL, "rgba(15,118,110,.12)");
  };
  card(635, "عليه", NET.owes, "#d70015", "Q4HX7N", "فاتورة INV-2026-0157 · اشتراه في المزاد", NET.owes, k.tickA);
  card(40, "له", NET.owed, OK, "K7M2QX", `سعر البيع ${NET.sale} − العمولة ${NET.comm}`, NET.owed, k.tickB);
  // summary (عليه / له / الصافي)
  g.globalAlpha = 0.35 + 0.65 * Math.min(1, k.sum);
  rr(g, 40, 545, 1170, 230, 24, "#fafaf9");
  tr(g, "عليه", 1180, 590, 30, MUT); tl(g, NET.owes, 70, 590, 30, INK);
  tr(g, "له", 1180, 640, 30, MUT); tl(g, "− " + NET.owed, 70, 640, 30, INK);
  g.fillStyle = LINE; g.fillRect(70, 672, 1110, 2);
  tr(g, "الصافي", 1180, 722, 40, TEAL, 700); tl(g, "المزاد يدفع للعميل " + NET.net, 70, 722, 40, TEAL, 700);
  g.globalAlpha = 1;
  // record button
  const press = Math.sin(Math.min(1, k.press) * Math.PI);
  rr(g, 40 - press * 6, 800 + press * 4, 1170 + press * 12, 100, 26, k.done > 0 ? OK : k.press > 0 && k.press < 1 ? "#0b5d57" : TEAL);
  tc(g, k.done > 0 ? "تم تسجيل المقاصة ✓" : "تسجيل المقاصة — المزاد يدفع للعميل " + NET.net, 625, 852, 36, "#fff", 700);
  tc(g, "المسابيح اللي ما دفع مشتريها ما تدخل المقاصة: المزاد ما استلم فلوسها بعد.", 625, 945, 22, "#aeaeb2");
};

// ---------------- episode 7: البحث (search by phone) → the rosary page; the owner's rosaries ----------------
// Real labels: the search page (src/app/[slug]/(app)/search/page.tsx): «العملاء» with the «مالك» badge, «المسابيح» rows
// (photo, number, status, description, «المالك: …»); the rosary page facts (العارض, نوع الاستلام, العملة, الحد الأدنى للبيع,
// sizes, تاريخ الاستلام); the owner page card «مسابيح العارض». Figures and names are illustrative.
export const EP7 = { owner: "بو سعيد", phone: "0501234567", serial: "R7K2PA", min: "1,500 د.إ" };
const ROS7: { serial: string; note: string; c: [string, string, string]; specs: string[] }[] = [
  { serial: "M4Q9TZ", note: "كهرمان أصفر", c: ["#ffe3a3", "#f59e0b", "#7c2d12"], specs: ["الحجم 9 ملم", "العدد 33"] },
  { serial: "R7K2PA", note: "كهرمان بلطيقي عسلي", c: ["#ffd9a0", "#d9822b", "#5a2a0c"], specs: ["الحجم 10 ملم", "الوزن 42 غ", "العدد 33"] },
  { serial: "X2HD8N", note: "مرجان أحمر", c: ["#ffb3a8", "#c0392b", "#5a1010"], specs: ["الحجم 8 ملم", "العدد 45"] },
];
const searchHead = (g: G, q: string, t: number, typing: boolean) => {
  shell(g, "");
  tr(g, "البحث", 1200, 130, 56, INK, 700);
  rr(g, 40, 180, 1170, 86, 26, "#ffffff", typing ? TEAL : LINE, typing ? 4 : 2);
  g.strokeStyle = "#8e8e93"; g.lineWidth = 4; g.beginPath(); g.arc(1160, 222, 15, 0, 7); g.moveTo(1149, 233); g.lineTo(1138, 245); g.stroke();
  if (!q) tr(g, "رقم المسباح، حساب تيك توك، الاسم، الهاتف أو رقم الفاتورة", 1120, 223, 28, "#8e8e93");
  else { ltr(g, q, 1120, 224, 40, INK, 700, "right"); if (typing) { g.font = FONT(700, 40); tl(g, caret(t), 1124, 224, 40, TEAL); } }
};
const section = (g: G, title: string, n: number, col: string, x: number, y: number, w: number, h: number) => {
  rr(g, x, y, w, h, 26, CARD);
  g.fillStyle = col; g.beginPath(); g.roundRect(x + w - 66, y + 22, 40, 40, 11); g.fill();
  tr(g, title, x + w - 84, y + 43, 32, INK, 700); g.font = FONT(700, 32); const tw = g.measureText(title).width;
  chip(g, String(n), x + w - 96 - tw, y + 44, 22, MUT, "#eeeef0");
};
/** k: type 0..1 (the phone number typed), res 0..1 (results in), pick 0..1 (row highlight + tap), detail 0..1 (rosary page) */
export const drawSearch7 = (g: G, k: { type: number; res: number; pick: number; detail: number; t: number }) => {
  if (k.detail >= 1) return drawRosary7(g, k.t);
  searchHead(g, typed(EP7.phone, k.type), k.t, k.type < 1 || k.res <= 0);
  if (k.res > 0) {
    g.save(); g.globalAlpha = Math.min(1, k.res * 2); g.translate(0, (1 - Math.min(1, k.res)) * 30);
    section(g, "العملاء", 1, "#30b0c7", 40, 296, 1170, 150);
    tr(g, EP7.owner, 1170, 370, 34, TEAL, 700); ltr(g, EP7.phone, 1170 - 0, 410, 26, MUT, 400, "right");
    chip(g, "مالك", 260, 385, 26, "#3a3a3c", "#eeeef0");
    section(g, "المسابيح", 3, "#af52de", 40, 470, 1170, 500);
    ROS7.forEach((r, i) => {
      const y = 540 + i * 140, on = i === 1 && k.pick > 0;
      if (on) rr(g, 56, y - 6, 1138, 132, 18, `rgba(15,118,110,${0.1 + 0.08 * Math.min(1, k.pick)})`, TEAL, 3);
      rr(g, 1080, y + 6, 104, 104, 16, "#f4efe6"); misbahaIcon(g, 1132, y + 46, 34, ...r.c);
      ltr(g, r.serial, 1056, y + 30, 36, TEAL, 700, "right");
      chip(g, "مستلمة", 830, y + 31, 22, "#1d4ed8", "#e8f0ff");
      tr(g, r.note, 1056, y + 74, 28, INK);
      tr(g, `المالك: ${EP7.owner}`, 1056, y + 110, 24, MUT);
      if (i < 2) { g.fillStyle = LINE; g.fillRect(70, y + 132, 1110, 2); }
    });
    if (k.pick > 0 && k.pick < 1) { // the tap
      const px = 600, py = 540 + 140 + 60; g.fillStyle = `rgba(15,118,110,${0.35 * (1 - k.pick)})`; g.beginPath(); g.arc(px, py, 20 + 60 * k.pick, 0, 7); g.fill();
    }
    g.restore();
  }
  if (k.detail > 0) { g.save(); g.globalAlpha = k.detail; drawRosary7(g, k.t); g.restore(); }
};
/** the rosary page (number, status, photo, facts) */
export const drawRosary7 = (g: G, t: number) => {
  void t; const r = ROS7[1];
  shell(g, "المسابيح");
  tr(g, "‹ المسابيح", 1200, 92, 26, TEAL);
  ltr(g, r.serial, 1200, 150, 60, INK, 700, "right");
  chip(g, "مستلمة", 880, 152, 26, "#1d4ed8", "#e8f0ff");
  tr(g, r.note, 1200, 212, 30, MUT);
  // photo card (left)
  rr(g, 40, 260, 440, 520, 28, CARD); rr(g, 64, 284, 392, 420, 22, "#f4efe6"); misbahaIcon(g, 260, 440, 118, ...r.c);
  tc(g, "الصور · 3", 260, 740, 24, MUT);
  // facts card (right)
  rr(g, 510, 260, 700, 700, 28, CARD);
  const F: [string, string, boolean?][] = [
    ["العارض", `${EP7.owner} · ${EP7.phone}`], ["نوع الاستلام", "استلام عادي — أمر بيع"], ["العملة", "AED"],
    ["الحد الأدنى للبيع", EP7.min, true], ["الحجم", "10 ملم"], ["الوزن", "42 غ"], ["العدد", "33"], ["تاريخ الاستلام", "12 نوفمبر 2026"],
  ];
  F.forEach(([l, v, hi], i) => {
    const y = 314 + i * 82;
    if (hi) rr(g, 526, y - 34, 668, 68, 16, "rgba(15,118,110,.12)", TEAL, 3);
    tr(g, l, 1180, y, 30, MUT);
    if (!/[\u0600-\u06FF]/.test(v)) ltr(g, v, 550, y, 32, hi ? TEAL : INK, 700, "left"); else tl(g, v, 550, y, 30, hi ? TEAL : INK, 700);
    if (i < F.length - 1 && !hi && !F[i + 1][2]) { g.fillStyle = LINE; g.fillRect(540, y + 41, 640, 2); }
  });
};
/** the owner's page: «مسابيح العارض» — every rosary with its photo, number, specs and status */
export const drawOwner7 = (g: G, k: { rows: number; t: number }) => {
  shell(g, "العملاء");
  tr(g, EP7.owner, 1200, 140, 56, INK, 700); ltr(g, EP7.phone, 840, 146, 30, MUT, 400, "right");
  rr(g, 40, 200, 1170, 760, 28, CARD);
  tr(g, "مسابيح العارض", 1170, 250, 34, INK, 700);
  ROS7.forEach((r, i) => {
    const kk = Math.max(0, Math.min(1, k.rows * 3 - i)); if (kk <= 0) return;
    const y = 300 + i * 215;
    g.save(); g.globalAlpha = kk; g.translate((1 - kk) * 40, 0);
    rr(g, 1010, y, 170, 170, 20, "#f4efe6"); misbahaIcon(g, 1095, y + 70, 54, ...r.c);
    ltr(g, r.serial, 984, y + 30, 38, TEAL, 700, "right");
    tr(g, r.note, 984, y + 78, 30, INK, 700);
    let xr = 984; for (const s of r.specs) xr -= chip(g, s, xr, y + 124, 22, "#3a3a3c", "#efeff1") + 10;
    chip(g, "مستلمة", 300, y + 32, 24, "#1d4ed8", "#e8f0ff");
    if (i < 2) { g.fillStyle = LINE; g.fillRect(70, y + 192, 1110, 2); }
    g.restore();
  });
};
/** Salloum's evidence board: polaroids of misbahas, notes, red strings drawn in with k (0..1) */
export const drawEvidence7 = (g: G, k: number, t: number) => {
  void t; g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = "#b98a56"; g.fillRect(0, 0, 1300, 900);
  for (let i = 0; i < 500; i++) { const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12345.678; g.fillStyle = i % 2 ? "rgba(90,60,30,.18)" : "rgba(255,240,210,.15)"; g.fillRect((a - Math.floor(a)) * 1300, (b - Math.floor(b)) * 900, 5, 5); }
  // header paper
  g.save(); g.translate(650, 90); g.rotate(-0.02); rr(g, -330, -55, 660, 110, 8, "#fbfaf6"); tc(g, "قضية المسباح المفقود", 0, 4, 58, "#241726", 700); g.restore();
  const P: [number, number, number, [string, string, string]][] = [[230, 330, -0.08, ["#ffe3a3", "#f59e0b", "#7c2d12"]], [650, 420, 0.05, ["#ffd9a0", "#d9822b", "#5a2a0c"]], [1070, 320, 0.1, ["#ffb3a8", "#c0392b", "#5a1010"]], [380, 690, 0.06, ["#d9f2e3", "#2f6b4f", "#123a28"]], [930, 700, -0.07, ["#e5e5ea", "#2b2b31", "#000000"]]];
  const pins: [number, number][] = P.map(([x, y]) => [x, y - 120]);
  // strings first (under the photos), drawn in one by one
  const S: [number, number][] = [[0, 1], [1, 2], [1, 3], [1, 4], [3, 4], [0, 3]];
  g.strokeStyle = "#d21f2b"; g.lineWidth = 7; g.lineCap = "round";
  S.forEach(([a, b], i) => {
    const kk = Math.max(0, Math.min(1, k * S.length - i)); if (kk <= 0) return;
    const [x0, y0] = pins[a], [x1, y1] = pins[b];
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (x1 - x0) * kk, y0 + (y1 - y0) * kk); g.stroke();
  });
  P.forEach(([x, y, r, c]) => {
    g.save(); g.translate(x, y); g.rotate(r);
    g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(-118, -128, 246, 276);
    g.fillStyle = "#fbfaf6"; g.fillRect(-123, -133, 246, 276); g.fillStyle = "#efe6d2"; g.fillRect(-105, -115, 210, 190);
    misbahaIcon(g, 0, -40, 62, ...c);
    tc(g, "؟", 0, 112, 44, "#d21f2b", 700);
    g.restore();
  });
  for (const [x, y] of pins) { g.fillStyle = "#d21f2b"; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.6)"; g.beginPath(); g.arc(x - 4, y - 4, 4, 0, 7); g.fill(); }
  // sticky notes
  const N: [number, number, number, string][] = [[1110, 600, 0.12, "لونه؟"], [190, 560, -0.1, "السعر؟"], [650, 760, 0.04, "مَن العارض؟"]];
  N.forEach(([x, y, r, s]) => { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = "#ffe066"; g.fillRect(-95, -55, 190, 110); tc(g, s, 0, 2, 38, "#241726", 700); g.restore(); });
};

// ---------------- episode 8: «مساعد الكنترول» (the AI assistant sheet) ----------------
// Real UI (src/components/assistant/assistant.tsx): on desktop a panel at the end side (left in RTL) over the dimmed page;
// header mark + «مساعد الكنترول» + «يعرض الأرقام، يرشدك، وينفّذ بعد تأكيدك»; the user's bubble in brand teal; the status
// line with the thinking mark (tool labels «أراجع المشترين…», «أحسب المبيعات…», «أعمل على طلبك…»); the answer bubble;
// voice input «أسمعك… تكلّم بشكل طبيعي» with a timer and «إرسال». Figures and names in the answers are illustrative.
const AIM_BEADS: [number, number, number, number][] = [
  [23.49, 37.9, 3.06, 0.72], [25.48, 32.55, 2.88, 0.65], [29.1, 27.9, 2.71, 0.58], [34.1, 24.25, 2.56, 0.53], [40.17, 21.85, 2.45, 0.49], [46.89, 20.86, 2.38, 0.46],
  [53.82, 21.33, 2.94, 0.45], [60.49, 23.25, 2.38, 0.46], [66.47, 26.49, 2.45, 0.49], [71.35, 30.82, 2.56, 0.53], [74.81, 35.96, 2.71, 0.58], [76.62, 41.57, 2.88, 0.65],
  [76.66, 47.28, 3.06, 0.72], [38.57, 62.35, 4.71, 0.99], [32.74, 58.94, 3.69, 0.96], [28.05, 54.47, 3.57, 0.91], [24.82, 49.23, 3.42, 0.86], [23.26, 43.59, 3.25, 0.79],
  [74.92, 52.7, 3.25, 0.79], [71.53, 57.47, 3.42, 0.86], [66.71, 61.28, 3.57, 0.91], [60.77, 63.88, 3.69, 0.96], [54.12, 65.09, 4.71, 0.99],
];
/** the assistant's own mark: teal badge, tasbih ring, AI spark and tassel (assistant-button.tsx); `think` speeds the bead count */
export const aiMark = (g: G, cx: number, cy: number, r: number, t: number, think = false) => {
  const gr = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r); gr.addColorStop(0, "#5fa9a2"); gr.addColorStop(0.55, TEAL); gr.addColorStop(1, "#0b5852");
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  const s = (2 * r) / 100, ox = cx - r, oy = cy - r, sw = Math.sin(t * (think ? 3.5 : 1.4)) * 0.06;
  g.save(); g.translate(cx, cy - 0.6 * r); g.rotate(sw); g.translate(-cx, -(cy - 0.6 * r));
  AIM_BEADS.forEach(([x, y, br, o], i) => { const pulse = 1 + 0.3 * Math.max(0, 1 - Math.abs(((t * (think ? 2.7 : 0.9)) % 3) - i * (think ? 0.045 : 0.12)) * 8); g.globalAlpha = o; g.fillStyle = "#fff"; g.beginPath(); g.arc(ox + x * s, oy + y * s, br * s * pulse, 0, 7); g.fill(); });
  g.globalAlpha = 1;
  const spark = (x: number, y: number, k: number) => { g.beginPath(); g.moveTo(x, y - 11 * k); g.quadraticCurveTo(x + 2 * k, y - 2 * k, x + 11 * k, y); g.quadraticCurveTo(x + 2 * k, y + 2 * k, x, y + 11 * k); g.quadraticCurveTo(x - 2 * k, y + 2 * k, x - 11 * k, y); g.quadraticCurveTo(x - 2 * k, y - 2 * k, x, y - 11 * k); g.fill(); };
  g.fillStyle = "#fcd34d"; spark(ox + 50 * s, oy + 43 * s, s * (1 + 0.1 * Math.sin(t * 3))); spark(ox + 58.5 * s, oy + 34.5 * s, s * 0.3 * (1 + 0.4 * Math.sin(t * 6)));
  g.fillStyle = "#fff"; g.beginPath(); g.ellipse(ox + 46.2 * s, oy + 69.8 * s, 3 * s, 4.6 * s, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(ox + 43.2 * s, oy + 78.2 * s); g.lineTo(ox + 49.2 * s, oy + 78.2 * s); g.lineTo(ox + 51.4 * s, oy + 89.2 * s); g.quadraticCurveTo(ox + 46.2 * s, oy + 91.2 * s, ox + 41 * s, oy + 89.2 * s); g.fill();
  g.restore();
};
export type Msg8 = { role: "user" | "ai"; text: string; k?: number };
/** wrap RTL text with **bold** runs into lines within width w; returns drawn height */
/** episode 9: highlight behind bold runs in the answer (0..1) */
export let HL8 = 0;
/** episode 9 v3: the app's dark mode (المظهر → داكن: background #000, surface #1c1c1e, text #f5f5f7, muted #98989f, border #38383a) */
let DK = false;
export const setHL8 = (v: number) => { HL8 = v; };
const richText = (g: G, s: string, xr: number, y: number, w: number, px: number, col: string, lh = 1.6, k = 1) => {
  const words = s.split(" "); const lines: { t: string; b: boolean }[][] = [[]]; let lw = 0, bold = false;
  const shown = Math.round(words.length * Math.max(0, Math.min(1, k)));
  words.slice(0, shown).forEach((wd) => {
    const parts = wd.split("**"); const segs: { t: string; b: boolean }[] = [];
    parts.forEach((p, i) => { if (i > 0) bold = !bold; if (p) segs.push({ t: p, b: bold }); });
    g.font = FONT(700, px); const ww = segs.reduce((a, sg) => a + g.measureText(sg.t).width, 0) + px * 0.3;
    if (lw + ww > w && lines[lines.length - 1].length) { lines.push([]); lw = 0; }
    segs.forEach((sg, i) => lines[lines.length - 1].push({ t: sg.t + (i === segs.length - 1 ? " " : ""), b: sg.b })); lw += ww;
  });
  lines.forEach((ln, i) => { let x = xr; ln.forEach((sg) => { g.font = FONT(sg.b ? 700 : 400, px); if (sg.b && HL8 > 0) { const w = g.measureText(sg.t.trimEnd()).width; g.fillStyle = `rgba(252,211,77,${0.45 * HL8})`; g.beginPath(); g.roundRect(x - w - 4, y + i * px * lh - px * 0.62, w + 8, px * 1.24, 6); g.fill(); } g.fillStyle = sg.b ? (DK ? "#f5f5f7" : INK) : col; g.direction = "rtl"; g.textAlign = "right"; g.textBaseline = "middle"; g.fillText(sg.t, x, y + i * px * lh); x -= g.measureText(sg.t).width; }); });
  return lines.length * px * lh;
};
export const drawAssist8 = (g: G, k: { msgs: Msg8[]; status: string | null; rec: number; t: number; open: number; dark?: boolean }) => {
  DK = !!k.dark; const pBG = DK ? "#000000" : BG, pCARD = DK ? "#1c1c1e" : CARD, pINK = DK ? "#f5f5f7" : INK, pMUT = DK ? "#98989f" : MUT, pLINE = DK ? "#38383a" : LINE;
  // the page behind: the dashboard, dimmed
  shell(g, "لوحة التحكم");
  tr(g, "لوحة التحكم", 1200, 140, 56, INK, 700);
  for (let i = 0; i < 6; i++) rr(g, 40 + (i % 3) * 395, 200 + Math.floor(i / 3) * 260, 375, 230, 26, CARD);
  g.fillStyle = `rgba(0,0,0,${DK ? 0.82 : 0.25 * k.open})`; g.fillRect(0, 0, 1600, 1000);
  if (k.open <= 0) return;
  const X0 = 16 - (1 - k.open) * 560, Wd = 500, Y0 = 16, Hd = 968;
  g.save(); g.shadowColor = "rgba(0,0,0,.25)"; g.shadowBlur = 40; rr(g, X0, Y0, Wd, Hd, 34, pBG); g.restore();
  g.save(); g.beginPath(); g.roundRect(X0, Y0, Wd, Hd, 34); g.clip();
  // header
  g.fillStyle = DK ? "rgba(28,28,30,.92)" : "rgba(255,255,255,.92)"; g.fillRect(X0, Y0, Wd, 84); g.fillStyle = pLINE; g.fillRect(X0, Y0 + 84, Wd, 2);
  aiMark(g, X0 + Wd - 42, Y0 + 42, 22, k.t, !!k.status);
  tr(g, "مساعد الكنترول", X0 + Wd - 76, Y0 + 30, 21, pINK, 700); tr(g, "يعرض الأرقام، يرشدك، وينفّذ بعد تأكيدك", X0 + Wd - 76, Y0 + 58, 15, pMUT);
  for (const [i, s] of ["×", "+", "⟲"].entries()) tc(g, s, X0 + 30 + i * 40, Y0 + 44, 24, TEAL, 700);
  // messages, newest at the bottom
  const bottom = Y0 + Hd - 92; let y = bottom - 14;
  if (!k.msgs.length && !k.status) { // the real empty state: mark, «كيف أقدر أساعدك؟», suggestion chips
    aiMark(g, X0 + Wd / 2, Y0 + 250, 52, k.t);
    tc(g, "كيف أقدر أساعدك؟", X0 + Wd / 2, Y0 + 345, 22, pINK, 700);
    tc(g, "اسأل عن المبيعات والفواتير والأرصدة، أو اطلب تسجيل دفعة.", X0 + Wd / 2, Y0 + 385, 15, pMUT);
    const S = ["كم مبيعات اليوم؟", "أفضل ٥ مشترين هذا الشهر", "أي المسابيح صار لها أطول مدة عندنا؟", "سجّل مصروف ١٠ تغليف", "من المشترين المتأخرين في الدفع؟", "كم أدين للملاك الآن؟"];
    let cy = Y0 + 440; let row: string[] = []; const rows: string[][] = [];
    g.font = FONT(400, 15); let rw = 0;
    S.forEach((c) => { const w = g.measureText(c).width + 34; if (rw + w > Wd - 40 && row.length) { rows.push(row); row = []; rw = 0; } row.push(c); rw += w + 10; }); rows.push(row);
    rows.forEach((r) => { g.font = FONT(400, 15); const tw = r.reduce((a2, c) => a2 + g.measureText(c).width + 44, -10); let x = X0 + Wd / 2 + tw / 2;
      r.forEach((c) => { g.font = FONT(400, 15); const w = g.measureText(c).width + 34; rr(g, x - w, cy - 18, w, 36, 18, pCARD); tc(g, c, x - w / 2, cy, 15, pINK); x -= w + 10; }); cy += 48; });
  }
  const items: { h: number; draw: (y: number) => void }[] = [];
  k.msgs.forEach((m) => {
    if (m.role === "user") {
      g.font = FONT(400, 19); const tw = Math.min(360, g.measureText(m.text).width + 34), h = 24 + richText(g, m.text, -9999, 0, 330, 19, "#ffffff", 1.55) - 19 * 1.55 + 30;
      items.push({ h, draw: (yy) => { rr(g, X0 + 16, yy, tw, h, 20, TEAL); richText(g, m.text, X0 + 16 + tw - 17, yy + 12 + 15, 330, 19, "#ffffff", 1.55); } });
    } else {
      const hh = richText(g, m.text, -9999, 0, 380, 19, INK, 1.75) + 24;
      items.push({ h: hh, draw: (yy) => { rr(g, X0 + Wd - 16 - 420, yy, 420, hh, 20, pCARD); richText(g, m.text, X0 + Wd - 34, yy + 12 + 17, 380, 19, DK ? "#d1d1d6" : "#3a3a3c", 1.75, m.k ?? 1); } });
    }
  });
  if (k.status) items.push({ h: 34, draw: (yy) => { aiMark(g, X0 + Wd - 30, yy + 16, 13, k.t, true); tr(g, k.status!, X0 + Wd - 52, yy + 17, 17, pMUT); } });
  for (let i = items.length - 1; i >= 0; i--) { y -= items[i].h; items[i].draw(y); y -= 14; }
  // composer
  g.fillStyle = pCARD; g.fillRect(X0, bottom, Wd, 92); g.fillStyle = pLINE; g.fillRect(X0, bottom, Wd, 2);
  if (k.rec > 0) {
    rr(g, X0 + 64, bottom + 20, 300, 50, 22, "rgba(215,0,21,.1)");
    g.fillStyle = `rgba(215,0,21,${0.6 + 0.4 * Math.sin(k.t * 8)})`; g.beginPath(); g.arc(X0 + 346, bottom + 45, 6, 0, 7); g.fill();
    tr(g, "أسمعك… تكلّم بشكل طبيعي", X0 + 332, bottom + 46, 16, "#d70015", 700);
    ltr(g, `0:0${Math.min(9, Math.floor(k.rec * 3))}`, X0 + 80, bottom + 46, 16, "#d70015", 700);
    rr(g, X0 + 376, bottom + 22, 108, 46, 23, TEAL); tc(g, "↑ إرسال", X0 + 430, bottom + 46, 17, "#fff", 700);
    tc(g, "×", X0 + 36, bottom + 45, 26, MUT);
  } else {
    tc(g, "📎", X0 + Wd - 34, bottom + 46, 22, TEAL);
    rr(g, X0 + 64, bottom + 20, Wd - 124, 50, 22, DK ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.045)"); tr(g, "اكتب أو تكلّم…", X0 + Wd - 70, bottom + 46, 17, "#8e8e93");
    g.fillStyle = TEAL; g.beginPath(); g.arc(X0 + 38, bottom + 45, 21, 0, 7); g.fill();
    g.fillStyle = "#fff"; rr(g, X0 + 33, bottom + 32, 10, 18, 5, "#fff"); g.strokeStyle = "#fff"; g.lineWidth = 2.5; g.beginPath(); g.arc(X0 + 38, bottom + 44, 9, 0.2, Math.PI - 0.2); g.stroke(); g.fillRect(X0 + 37, bottom + 53, 2, 5);
  }
  g.restore();
};
