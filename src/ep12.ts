// AL CONTROL — «رحلة مسباح»: a misbaha's whole journey in the app, from the day it arrives («استلام مسباح») to the
// owner's settlement and a closed case («مسار المسباح», 6 steps). Same office set and cast as episodes 5–10.
// Opening hook for auction-house owners: the desk full of handwritten tags, one tag reads «؟؟» — whose misbaha is this?
// Screens follow the real app: app/(app)/rosaries/new.tsx (intake form), src/house-text.ts «intake_receipt» (the
// WhatsApp text to the owner) and src/rosary-path.tsx (the path card). Names, numbers and dates are illustrative.
import * as THREE from "three";
import { Engine, Card } from "./engine";
import { buildSet } from "./world";
import { addEp7 } from "./world7";
import { addEp10, drawNote } from "./world10";
import { TONE, CHAR } from "./lib/shade";
import { drawGulf, OWNER, ASSIST, CUSTOMER, Who, GulfOpts, fxSparkle } from "./lib/gulf";
import { loadUiAssets, misbahaIcon, FONT } from "./ui";
import VO from "./vo12.json";

const VD = VO as Record<string, { dur: number; env: number[] }>;
export const T0: Record<string, number> = { s1: 0.45 };
const B = {
  SAL: 1.75, OWNER1: 3.45, PHONE: 7.2,
  CHIP: 7.75, TYPE: 8.1, RES: 8.85, PICK: 9.15, PHOTO: 9.6, THUMB: 9.75, KIND: 10.1, PRICE: 10.35, COUNT: 11.05, SAVE: 11.6, DONE: 11.85,
  WA_TAP: 12.85, CHAT: 13.2, SENT: 13.6,
  CUST: 14.9, PATH: 18.45, STEP: 19.55, STEP_DT: 0.68, TWO: 23.6, END4: 0,
};
T0.o1 = B.OWNER1 + 0.15; T0.c1 = B.CUST + 0.2; T0.o2 = B.PATH + 0.3; T0.s2 = B.TWO + 0.3;
T0.o3 = T0.s2 + VD.s2.dur + 0.25; B.END4 = T0.o3 + VD.o3.dur + 1.0;
export const CLIP_AT = B.END4;
export const CTA_AT = CLIP_AT + 106 / 30;
export const TOTAL = CTA_AT + 2.6;
const LINES = [
  { id: "s1", who: "سلّوم", text: "بو راشد! هذا المسباح.. | حق منو؟!" },
  { id: "o1", who: "أبو راشد", text: "ولا يهمك.. من يوم يوصلنا المسباح | نسجّله في الكنترول" },
  { id: "c1", who: "بو خالد", text: "وصلني سند الاستلام.. | تمام، ما شاء الله!" },
  { id: "o2", who: "أبو راشد", text: "وتتابعه خطوة بخطوة.. | من الاستلام، لين يوصل حق صاحبه" },
  { id: "s2", who: "سلّوم", text: "يعني ولا مسباح يضيع؟!" },
  { id: "o3", who: "أبو راشد", text: "ولا حبّة!" },
];

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const P = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const eo = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const talkOf = (id: string, t: number) => {
  const a = VD[id], s = t - T0[id]; if (!a || s < 0 || s > a.dur) return 0;
  const i = Math.floor(s * 30), e = a.env[Math.min(i, a.env.length - 1)] ?? 0, e2 = a.env[Math.min(i + 1, a.env.length - 1)] ?? 0;
  return clamp01(lerp(e, e2, s * 30 - i) * 1.1);
};
const blinkOf = (seed: number, t: number) => { const per = 1.6 + (seed % 7) * 0.2, ph = (t + seed * 0.37) % per; return ph < 4 / 30 ? 1 : ph < 6 / 30 ? 0.5 : 0; };

type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; roll: number; cInf: number };
type Key = { t: number; dur?: number; cut?: boolean; pos: THREE.Vector3; look: THREE.Vector3; fov?: number; roll?: number; cInf?: number; creep?: number };
let KEYS: Key[] = [];
const camAt = (t: number): Cam => {
  const full = (k: Key): Cam => ({ pos: k.pos.clone(), look: k.look.clone(), fov: k.fov ?? 38, roll: k.roll ?? 0, cInf: k.cInf ?? 0 });
  let cur = full(KEYS[0]), from = 0, creep = KEYS[0].creep ?? 0.03;
  for (let i = 1; i < KEYS.length; i++) {
    const k = KEYS[i]; if (t < k.t) break;
    const nx = full(k);
    if (k.cut) cur = nx;
    else { const g = glide((t - k.t) / (k.dur ?? 0.8)); cur = { pos: cur.pos.lerp(nx.pos, g), look: cur.look.lerp(nx.look, g), fov: lerp(cur.fov, nx.fov, g), roll: lerp(cur.roll, nx.roll, g), cInf: lerp(cur.cInf, nx.cInf, g) }; }
    from = k.t; creep = k.creep ?? 0.03;
  }
  cur.pos.lerp(cur.look, Math.min(0.25, creep * Math.max(0, t - from)) * 0.35);
  return cur;
};



const TEAL = "#0f766e", GREEN = "#248a3d";
const SERIAL = "R7K2PA", HOUSE = "مزاد أبو راشد";
type Ctx = CanvasRenderingContext2D;
const kit = (g: Ctx) => {
  const tx = (str: string, x: number, y: number, px: number, col = "#1c1c1e", w = 400, al: CanvasTextAlign = "right", dir: CanvasDirection = "rtl") => { g.font = FONT(w, px); g.fillStyle = col; g.textAlign = al; g.direction = dir; g.textBaseline = "middle"; g.fillText(str, x, y); };
  const rr = (x: number, y: number, w: number, h: number, r: number, f: string, st?: string, lw = 2) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = f; g.fill(); if (st) { g.strokeStyle = st; g.lineWidth = lw; g.stroke(); } };
  return { tx, rr };
};
const Wp = 390;
const photo = (g: Ctx, x: number, y: number, s: number) => { // the misbaha photo thumbnail
  const { rr } = kit(g); rr(x, y, s, s, 12, "#3b2a1e"); const gr = g.createRadialGradient(x + s * 0.5, y + s * 0.4, 2, x + s * 0.5, y + s * 0.5, s * 0.7); gr.addColorStop(0, "#6b4a30"); gr.addColorStop(1, "#24170f"); g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, s, s, 12); g.fill();
  misbahaIcon(g, x + s / 2, y + s / 2, s * 0.3, "#ffd9a0", "#d9822b", "#5a2a0c");
};

// ---------------- «استلام مسباح» (app/(app)/rosaries/new.tsx) ----------------
type InSt = { chip: number; search: string; results: number; picked: number; shot: number; kind: number; price: string; count: string; press: number; done: number; t: number };
const drawIntake = (g: Ctx, s: InSt) => {
  g.setTransform(2, 0, 0, 2, 0, 0); const { tx, rr } = kit(g);
  g.fillStyle = "#f2f2f7"; g.fillRect(0, 0, Wp, 844); tx("9:41", 34, 22, 15, "#1c1c1e", 700, "left", "ltr");
  rr(0, 44, Wp, 60, 0, "rgba(255,255,255,.94)"); tx("استلام مسباح", Wp / 2, 76, 19, "#1c1c1e", 700, "center"); tx("إلغاء", 26, 76, 17, TEAL, 400, "left");
  tx("نوع الاستلام", Wp - 22, 126, 14, "#6e6e73", 700);
  const chips = ["أمر بيع", "شراكة", "من الصفر", "ملك المزاد"]; let cx = Wp - 18;
  chips.forEach((c, i) => { g.font = FONT(700, 14); const w = g.measureText(c).width + 26; const on = i === 0 && s.chip > 0;
    rr(cx - w, 140, w, 34, 17, on ? TEAL : "#ffffff", on ? undefined : "#d1d1d6", 1.5); tx(c, cx - w / 2, 157, 14, on ? "#ffffff" : "#1c1c1e", 700, "center"); cx -= w + 8; });
  tx("العارض", Wp - 22, 198, 14, "#6e6e73", 700);
  if (s.picked > 0) {
    rr(16, 212, Wp - 32, 58, 14, "#ffffff", TEAL, 2.5); tx("بو خالد", Wp - 34, 232, 17, "#1c1c1e", 700); tx("+971 50 *** 4417", Wp - 34, 254, 13, "#6e6e73", 400, "right", "ltr"); tx("تغيير", 34, 241, 15, TEAL, 400, "left");
  } else {
    rr(16, 212, Wp - 32, 50, 14, "#ffffff", s.search ? TEAL : "#e5e5ea", 2);
    if (s.search) tx(s.search + (Math.floor(s.t * 2.2) % 2 ? "" : "|"), Wp - 32, 237, 17, "#1c1c1e", 700); else tx("ابحث بالحساب أو الاسم أو الجوال", Wp - 32, 237, 14, "#8e8e93");
  }
  // the misbaha card
  rr(16, 288, Wp - 32, 214, 18, "#ffffff"); tx("المسباح", Wp - 32, 312, 15, "#1c1c1e", 700);
  const bw = (Wp - 32 - 36) / 2; rr(Wp - 28 - bw, 328, bw, 44, 12, "rgba(15,118,110,.1)"); tx("📷 التقط صورة", Wp - 28 - bw / 2, 350, 14, TEAL, 700, "center");
  rr(28, 328, bw, 44, 12, "rgba(15,118,110,.1)"); tx("🖼 من الألبوم", 28 + bw / 2, 350, 14, TEAL, 700, "center");
  if (s.shot > 0) { g.globalAlpha = s.shot; photo(g, Wp - 124, 386, 96); rr(Wp - 124, 458, 96, 24, 0, "rgba(0,0,0,.55)"); tx("الغلاف", Wp - 76, 470, 12, "#ffffff", 700, "center"); g.globalAlpha = 1; }
  else { g.setLineDash([6, 5]); rr(Wp - 124, 386, 96, 96, 12, "#fafafa", "#c7c7cc", 1.5); g.setLineDash([]); }
  ["مسباح", "كهرب خام"].forEach((c, i) => { const on = i === 0 && s.kind > 0; const x = 28, y = 400 + i * 46; rr(x, y, 120, 36, 18, on ? TEAL : "#ffffff", on ? undefined : "#d1d1d6", 1.5); tx(c, x + 60, y + 18, 14, on ? "#fff" : "#1c1c1e", 700, "center"); });
  // price + count
  tx("الحد الأدنى للبيع (د.إ)", Wp - 22, 526, 14, "#6e6e73", 700);
  rr(16, 540, Wp - 32, 54, 14, "#ffffff", s.price && !s.count ? TEAL : "#e5e5ea", 2); if (s.price) tx(s.price, 34, 567, 24, "#1c1c1e", 700, "left", "ltr");
  tx("عدد الحبات", Wp - 22, 618, 14, "#6e6e73", 700);
  rr(16, 632, Wp - 32, 54, 14, "#ffffff", s.count && s.press === 0 ? TEAL : "#e5e5ea", 2); if (s.count) tx(s.count, 34, 659, 24, "#1c1c1e", 700, "left", "ltr");
  const pr = Math.sin(Math.min(1, s.press) * Math.PI);
  rr(16 + pr * 4, 722 + pr * 3, Wp - 32 - pr * 8, 56 - pr * 6, 16, TEAL); tx("حفظ الاستلام", Wp / 2, 750, 18, "#ffffff", 700, "center");
  tx("حفظ ناقص وأكمله لاحقاً", Wp / 2, 802, 14, TEAL, 400, "center");
  // results dropdown above everything
  if (s.picked === 0 && s.results > 0) { g.globalAlpha = s.results; rr(16, 266, Wp - 32, 60, 14, "#ffffff", "#e5e5ea", 1); tx("بو خالد", Wp - 34, 286, 16, "#1c1c1e", 700); tx("+971 50 *** 4417", Wp - 34, 308, 12.5, "#6e6e73", 400, "right", "ltr"); g.globalAlpha = 1; }
  if (s.done > 0) { // DocResult
    const k = Math.min(1, s.done); g.fillStyle = `rgba(242,242,247,${k})`; g.fillRect(0, 44, Wp, 800);
    g.globalAlpha = k; const y = 230 - (1 - k) * 30;
    g.fillStyle = GREEN; g.beginPath(); g.arc(Wp / 2, y, 40, 0, 7); g.fill(); tx("✓", Wp / 2, y + 2, 40, "#fff", 700, "center", "ltr");
    tx("تم استلام المسباح", Wp / 2, y + 78, 23, "#1c1c1e", 700, "center");
    tx(SERIAL, Wp / 2, y + 124, 34, TEAL, 700, "center", "ltr"); tx("كهرمان عسلي · 33 حبة · بو خالد", Wp / 2, y + 162, 14, "#6e6e73", 400, "center");
    rr(32, y + 206, Wp - 64, 52, 14, "#ffffff", TEAL, 2); tx("عرض سند الاستلام", Wp / 2, y + 232, 17, TEAL, 700, "center");
    const p2 = Math.sin(Math.min(1, s.press - 1 < 0 ? 0 : s.press - 1) * Math.PI);
    rr(32 + p2 * 4, y + 272 + p2 * 2, Wp - 64 - p2 * 8, 52 - p2 * 4, 14, "#25d366"); tx("أرسل للعارض واتساب  💬", Wp / 2, y + 298, 17, "#ffffff", 700, "center");
    g.globalAlpha = 1;
  }
};
// WhatsApp chat with the owner: the house text «intake_receipt» (src/house-text.ts)
const drawWaIntake = (g: Ctx, sent: number) => {
  g.setTransform(2, 0, 0, 2, 0, 0); const { tx, rr } = kit(g);
  g.fillStyle = "#efe7de"; g.fillRect(0, 0, Wp, 844);
  for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(0,0,0,.03)"; g.beginPath(); g.arc((i * 97) % Wp, (i * 151) % 844, 6, 0, 7); g.fill(); }
  rr(0, 0, Wp, 96, 0, "#f6f6f6"); tx("9:41", 34, 22, 15, "#1c1c1e", 700, "left", "ltr");
  g.fillStyle = "#cfd8dc"; g.beginPath(); g.arc(Wp - 66, 64, 20, 0, 7); g.fill(); tx("بو خالد", Wp - 96, 58, 18, "#1c1c1e", 700); tx("متصل", Wp - 96, 78, 12, "#6e6e73"); tx("‹", Wp - 20, 64, 26, "#0a84ff", 400, "center");
  const k = Math.min(1, sent * 3), by = 330 - (1 - k) * 40; g.globalAlpha = k;
  rr(40, by, Wp - 56, 300, 16, "#d9fdd3");
  rr(50, by + 10, Wp - 76, 70, 10, "rgba(0,0,0,.05)"); rr(Wp - 74, by + 20, 40, 50, 6, "#e5484d"); tx("PDF", Wp - 54, by + 45, 11, "#ffffff", 700, "center", "ltr");
  tx("سند استلام " + SERIAL, Wp - 84, by + 34, 14.5, "#1c1c1e", 700); tx("صفحة واحدة · PDF", Wp - 84, by + 58, 12, "#6e6e73");
  const cap = ["مرحباً بو خالد،", `تم استلام مسباحك رقم ${SERIAL}`, `لدى ${HOUSE} بتاريخ 10 ديسمبر.`, "مرفق إيصال الاستلام، ويمكنك متابعة", "حالة المسباح من الرابط داخل الإيصال."];
  cap.forEach((c, i) => tx(c, Wp - 30, by + 108 + i * 30, 15, "#1c1c1e", i === 1 ? 700 : 400));
  tx("9:41", 70, by + 282, 11, "#6e6e73", 400, "left", "ltr");
  if (sent > 0.6) tx("✓✓", 104, by + 282, 12, sent > 0.9 ? "#53bdeb" : "#8e8e93", 700, "left", "ltr");
  g.globalAlpha = 1; rr(12, 776, Wp - 24, 48, 24, "#ffffff"); tx("رسالة", Wp - 40, 800, 15, "#8e8e93");
};
// ---------------- the misbaha page with «مسار المسباح» (src/rosary-path.tsx) ----------------
const STEPS = ["استلام", "بيع", "دفع المشتري", "استلم المشتري", "تسوية المالك", "إغلاق الحالة"];
const DATES = ["10 ديس", "14 ديس", "15 ديس", "16 ديس", "17 ديس", ""];
const DOCS = [true, true, true, false, false, false];
const STAT: [string, string, string][] = [["مستلمة", "#e6f4f1", TEAL], ["مباعة - بانتظار دفع المشتري", "#fff4e5", "#c93400"], ["دفع المشتري", "#e9f7ee", GREEN], ["دفع المشتري", "#e9f7ee", GREEN], ["تمت التسوية مع المالك", "#e9f7ee", GREEN], ["اكتملت · مغلقة", "#e9f7ee", GREEN]];
const NEXT = ["أضف إلى جلسة", "سجّل دفعة المشتري", "سجّل التسليم للمشتري", "سوِّ مع المالك", "أغلق الحالة", ""];
const drawPath = (g: Ctx, done: number, pop: number) => {
  g.setTransform(2, 0, 0, 2, 0, 0); const { tx, rr } = kit(g);
  g.fillStyle = "#f2f2f7"; g.fillRect(0, 0, Wp, 844); tx("9:41", 34, 22, 15, "#1c1c1e", 700, "left", "ltr");
  tx("‹ المسابيح", Wp - 20, 64, 16, TEAL);
  photo(g, Wp - 116, 92, 96);
  tx(SERIAL, Wp - 132, 112, 28, "#1c1c1e", 700, "right", "ltr"); tx("كهرمان عسلي · 33 حبة", Wp - 132, 144, 14, "#6e6e73");
  const n = Math.max(1, Math.min(6, Math.floor(done))), [sl, sb, sc] = STAT[n - 1];
  g.font = FONT(700, 12); const sw = g.measureText(sl).width + 24; rr(Wp - 132 - sw, 162, sw, 26, 13, sb); tx(sl, Wp - 132 - sw / 2, 175, 12, sc, 700, "center");
  // card
  const y0 = 230; rr(12, y0, Wp - 24, 300, 22, "#ffffff");
  tx(`${SERIAL} · ${sl}`, Wp - 30, y0 + 26, 12, "#6e6e73", 400, "right");
  tx("مسار المسباح", Wp - 30, y0 + 50, 19, "#1c1c1e", 700);
  // ring
  const rc = { x: 56, y: y0 + 44 }, R = 21, kk = Math.min(6, done) / 6;
  g.lineWidth = 4; g.strokeStyle = "#e5e5ea"; g.beginPath(); g.arc(rc.x, rc.y, R, 0, 7); g.stroke();
  g.strokeStyle = done >= 6 ? GREEN : TEAL; g.lineCap = "round"; g.beginPath(); g.arc(rc.x, rc.y, R, -Math.PI / 2, -Math.PI / 2 + kk * Math.PI * 2); g.stroke(); g.lineCap = "butt";
  tx(`${n}/6`, rc.x, rc.y + 1, 13, "#1c1c1e", 700, "center", "ltr");
  // nodes, right to left
  const gap = (Wp - 24 - 40) / 6, ny = y0 + 130;
  for (let i = 0; i < 6; i++) {
    const x = Wp - 12 - 20 - gap * (i + 0.5);
    if (i > 0) { const on = i < n; g.strokeStyle = on ? GREEN : "#d1d1d6"; g.lineWidth = 3; g.beginPath(); g.moveTo(x + gap - 19, ny); g.lineTo(x + 19, ny); g.stroke(); }
    const isDone = i < n, isCur = i === n, popK = i === n - 1 ? 1 + 0.35 * Math.sin(Math.min(1, pop) * Math.PI) : 1;
    g.save(); g.translate(x, ny); g.scale(popK, popK);
    if (isDone) { g.fillStyle = GREEN; g.beginPath(); g.arc(0, 0, 17, 0, 7); g.fill(); tx("✓", 0, 1, 18, "#fff", 700, "center", "ltr"); }
    else { g.fillStyle = "#fff"; g.strokeStyle = isCur ? TEAL : "#d1d1d6"; g.lineWidth = isCur ? 3 : 1.5; g.beginPath(); g.arc(0, 0, 17, 0, 7); g.fill(); g.stroke();
      if (isCur) { g.fillStyle = TEAL; g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill(); } else tx(String(i + 1), 0, 1, 13, "#8e8e93", 700, "center", "ltr"); }
    g.restore();
    const lab = STEPS[i].split(" "); lab.forEach((w, j) => tx(w, x, ny + 34 + j * 15, 11.5, isCur ? TEAL : isDone ? "#1c1c1e" : "#8e8e93", isDone || isCur ? 700 : 400, "center"));
    const yb = ny + 34 + lab.length * 15;
    if (isDone && DATES[i]) tx(DATES[i], x, yb + 2, 10, "#8e8e93", 400, "center");
    if (isDone && DOCS[i]) tx("السند", x, yb + 17, 10, TEAL, 700, "center");
  }
  tx("«استلم المشتري» و«تسوية المالك» بأي ترتيب.", Wp / 2, y0 + 232, 11, "#8e8e93", 400, "center");
  if (n < 6) { rr(28, y0 + 248, Wp - 56, 40, 12, TEAL); tx(NEXT[n - 1], Wp / 2, y0 + 268, 15, "#fff", 700, "center"); }
  else { rr(28, y0 + 248, Wp - 56, 40, 12, "#e9f7ee"); tx("✓ اكتملت الحالة", Wp / 2, y0 + 268, 15, GREEN, 700, "center"); }
  // the sale card under it (faded)
  rr(12, 548, Wp - 24, 150, 22, "#ffffff"); tx("البيع", Wp - 30, 574, 16, "#1c1c1e", 700);
  [["المالك", "بو خالد"], ["سعر البيع", n >= 2 ? "2,100 د.إ" : "—"], ["الحد الأدنى", "1,500 د.إ"]].forEach(([l, v], i) => { tx(l, Wp - 30, 606 + i * 30, 13.5, "#6e6e73"); tx(v, 30, 606 + i * 30, 14, "#1c1c1e", 700, "left"); });
};

async function main() {
  await (document as any).fonts.ready; await loadUiAssets();
  const scale = parseFloat(new URLSearchParams(location.search).get("s") || "1");
  const e = new Engine(document.getElementById("c") as HTMLCanvasElement, scale);
  const set = buildSet(); const x7 = addEp7(set, { desk: false }); const x10 = addEp10(set); e.scene.add(set.root); set.root.updateMatrixWorld(true);
  (x7.board.mesh.parent as THREE.Object3D).visible = false; x7.deskPhone.visible = false; set.papers.position.z -= 0.42; set.papers.position.x -= 0.25;
  (set.screens.laptop.parent!.parent as THREE.Object3D).visible = false; // no laptop in this episode
  drawNote(x10.note.g, 1, 1, 0); x10.note.tex.needsUpdate = true;
  const BUSY = { lit: new THREE.Vector3(1.38, 1.15, 0.86), shade: new THREE.Vector3(0.5, 0.4, 0.5), tint: new THREE.Vector3(1.0, 0.9, 0.78) };
  const CLEAN = { lit: new THREE.Vector3(1.4, 1.38, 1.34), shade: new THREE.Vector3(0.66, 0.68, 0.86), tint: new THREE.Vector3(1.0, 0.97, 0.95) };
  const light = (k: { lit: THREE.Vector3; shade: THREE.Vector3; tint: THREE.Vector3 }) => { TONE.uLitCol.value.copy(k.lit); TONE.uShadeCol.value.copy(k.shade); CHAR.uCharTint.value.copy(k.tint); };

  const cards = { owner: new Card(e.scene), assist: new Card(e.scene, 2, 0.93), cust: new Card(e.scene, 2, 0.98) };
  cards.owner.rim = { col: "#fff1d6", dx: -4, dy: -3 }; cards.assist.rim = { col: "#ffcf8a", dx: -4, dy: -3 }; cards.cust.rim = { col: "#fff1d6", dx: -4, dy: -3 };
  const fx = Array.from({ length: 2 }, () => new Card(e.scene, 1, 0.35, false)); fx.forEach((f) => { f.mesh.castShadow = false; f.shadow.visible = false; });
  const SD = V(0.42, 0, -2.22), OC = V(1.95, 0, -0.22), OW = V(1.35, 0, -1.25), CU = V(1.35, 0, -0.55);
  const TG = x10.tagPos;
  KEYS = [
    // 1 — hook: a slow travel over the desk of tagged misbahas, landing on the tag «؟؟»
    { t: 0, pos: V(TG[5].x - 0.12, 1.16, TG[5].z + 0.4), look: V(TG[5].x + 0.22, 0.83, TG[5].z - 0.02), fov: 46, cInf: 5, creep: 0 },
    { t: 0.05, dur: B.SAL - 0.15, pos: V(TG[2].x + 0.04, 1.06, TG[2].z + 0.3), look: V(TG[2].x, 0.83, TG[2].z - 0.02), fov: 40, cInf: 9 },
    // Salloum holds it up
    { t: B.SAL, cut: true, pos: V(0.4, 1.42, -0.7), look: V(0.42, 1.18, -2.22), fov: 44, cInf: 10, creep: 0.05 },
    // 2 — Abu Rashid at his clean table
    { t: B.OWNER1, cut: true, pos: V(1.55, 1.48, 1.5), look: V(1.95, 1.12, -0.2), fov: 42, cInf: 6, creep: 0.04 },
    { t: B.PHONE, cut: true, pos: V(1.85, 1.32, 1.0), look: V(1.95, 1.3, -0.2), fov: 38, cInf: 26, creep: 0 },
    // 3 — the misbaha's owner reads the receipt
    { t: B.CUST, cut: true, pos: V(1.2, 1.4, 0.8), look: V(1.35, 1.14, -0.55), fov: 40, cInf: 12, creep: 0.05 },
    { t: B.PATH, cut: true, pos: V(1.85, 1.32, 1.0), look: V(1.95, 1.3, -0.2), fov: 38, cInf: 26, creep: 0 },
    // 4 — the two of them
    { t: B.TWO, cut: true, pos: V(0.6, 1.48, 0.75), look: V(0.92, 1.18, -1.7), fov: 46, cInf: 7, creep: 0.03 },
    { t: T0.o3 - 0.1, cut: true, pos: V(1.25, 1.5, -0.2), look: V(1.35, 1.32, -1.25), fov: 38, cInf: 11, creep: 0.06 },
  ];
  (window as any).KEYS = KEYS;
  const $ = (id: string) => document.getElementById(id)!;
  const capEl = $("cap"), capWho = $("capwho"), capTxt = $("captxt");
  const phoneEl = $("phone"), phoneC = $("phonec") as HTMLCanvasElement, PG = phoneC.getContext("2d")!, finger = $("finger"), flash = $("flash");
  const pose = (who: Who, o: GulfOpts) => (p: any) => drawGulf(p, who, o);
  const typed = (s: string, k: number) => s.slice(0, Math.round(s.length * clamp01(k)));
  const STEPCAP = ["استلمناه.. والسند عند صاحبه ✓", "انباع في البث 🎥", "المشتري دفع 💵", "استلم المشتري 📦", "حق بو خالد وصله 🤝", "الحالة مقفلة ✅"];

  (window as any).renderAt = (t: number) => {
    const cam = camAt(t);
    e.cam.position.copy(cam.pos); e.cam.up.set(0, 1, 0); e.cam.lookAt(cam.look); e.cam.fov = cam.fov; e.cam.updateProjectionMatrix();
    e.lens.focus = Math.max(0.3, cam.pos.distanceTo(cam.look)); e.lens.cInf = cam.cInf;
    light(t < B.OWNER1 ? BUSY : CLEAN);
    // ---- Salloum ----
    {
      let o: GulfOpts = { expr: "nervous", talk: talkOf("s1", t), blink: blinkOf(5, t), facing: 1, headTilt: 6, L: { a: "hip" }, R: { a: "hold_up" }, propR: "rosary" };
      let show = (t >= B.SAL && t < B.OWNER1) || t >= B.TWO;
      if (t >= B.TWO) o = { ...o, talk: talkOf("s2", t), expr: t < T0.s2 + VD.s2.dur ? "shock" : "smile", headTilt: 0, facing: 1, look: 1, R: { a: "hold_up" }, propR: "rosary" };
      if (t >= T0.o3 - 0.1) show = false;
      cards.assist.draw(pose(ASSIST, o)); cards.assist.place(SD.x, 0, SD.z, e.cam, show);
    }
    // ---- Abu Rashid ----
    {
      let at = OC, o: GulfOpts = { expr: "smile", talk: talkOf("o1", t), blink: blinkOf(3, t), facing: 0, L: { a: "hip" }, R: { a: t < T0.o1 + 1.2 ? "explain" : "phone" }, propR: t < T0.o1 + 1.2 ? null : "phone" };
      let show = t >= B.OWNER1 && t < B.PHONE;
      if (t >= B.TWO) { at = OW; show = true; o = { ...o, talk: talkOf("o3", t), expr: t >= T0.o3 ? "laugh" : "smile", facing: -1, look: -1, R: { a: t >= T0.o3 ? "fist" : "phone" }, propR: t >= T0.o3 ? null : "phone" }; }
      cards.owner.draw(pose(OWNER, o)); cards.owner.place(at.x, 0, at.z, e.cam, show);
    }
    // ---- Bu Khalid, the misbaha's owner ----
    {
      const o: GulfOpts = { expr: t < T0.c1 + 1.6 ? "smile" : "grin", talk: talkOf("c1", t), blink: blinkOf(7, t), facing: 0, L: { a: t < T0.c1 + 1.6 ? "hip" : "hands_up", k: 0.5 } as any, R: { a: "phone" }, propR: "phone" };
      cards.cust.draw(pose(CUSTOMER, o)); cards.cust.place(CU.x, 0, CU.z, e.cam, t >= B.CUST && t < B.PATH);
    }
    fx.forEach((f) => f.place(0, -50, 0, e.cam, false));
    if (t >= T0.c1 + 1.6 && t < B.PATH) { fx[0].draw((p: any) => fxSparkle(p, t * 3, "#fde68a")); fx[0].mesh.scale.setScalar(0.7); fx[0].place(CU.x - 0.25, 1.35, CU.z + 0.1, e.cam, true); }
    e.render();

    // ---- the phone ----
    const ph1 = t >= B.PHONE && t < B.CUST, ph2 = t >= B.PATH && t < B.TWO;
    let fX = -1, fY = -1, sc = 1, ty = 0, op = 0;
    if (ph1) {
      op = eo(P(t, B.PHONE, B.PHONE + 0.25)); sc = lerp(0.9, 1, op);
      if (t < B.CHAT) drawIntake(PG, { chip: t >= B.CHIP ? 1 : 0, search: typed("بو خالد", P(t, B.TYPE, B.TYPE + 0.7)), results: eo(P(t, B.RES, B.RES + 0.15)), picked: t >= B.PICK ? 1 : 0, shot: eo(P(t, B.THUMB, B.THUMB + 0.2)), kind: t >= B.KIND ? 1 : 0,
        price: typed("1,500", P(t, B.PRICE, B.PRICE + 0.55)), count: typed("33", P(t, B.COUNT, B.COUNT + 0.25)), press: P(t, B.SAVE, B.SAVE + 0.25) + (t >= B.WA_TAP ? P(t, B.WA_TAP, B.WA_TAP + 0.25) : 0), done: eo(P(t, B.DONE, B.DONE + 0.3)), t });
      else drawWaIntake(PG, P(t, B.CHAT + 0.1, B.SENT + 0.4));
      const zc = eo(P(t, B.CHAT, B.CHAT + 0.4)); sc *= 1 + 0.38 * zc; ty = -120 * zc;
      if (t >= B.CHIP - 0.35 && t < B.CHIP + 0.15) { fX = 340; fY = 157; }
      else if (t >= B.TYPE && t < B.TYPE + 0.7) { fX = 250 + 30 * Math.sin(t * 18); fY = 237; }
      else if (t >= B.PICK - 0.3 && t < B.PICK + 0.15) { fX = 250; fY = 296; }
      else if (t >= B.PHOTO - 0.35 && t < B.PHOTO + 0.15) { fX = 280; fY = 350; }
      else if (t >= B.KIND - 0.3 && t < B.KIND + 0.15) { fX = 88; fY = 418; }
      else if (t >= B.PRICE && t < B.COUNT + 0.25) { fX = 120 + 30 * Math.sin(t * 18); fY = t < B.COUNT ? 567 : 659; }
      else if (t >= B.SAVE - 0.4 && t < B.DONE + 0.2) { fX = 195; fY = 750; }
      else if (t >= B.WA_TAP - 0.4 && t < B.WA_TAP + 0.25) { fX = 195; fY = 528; }
    } else if (ph2) {
      op = eo(P(t, B.PATH, B.PATH + 0.25));
      const k = (t - B.STEP) / B.STEP_DT, done = t < B.STEP ? 1 : Math.min(6, 2 + Math.floor(k)), pop = t < B.STEP ? P(t, B.PATH + 0.3, B.PATH + 0.6) : k - Math.floor(k);
      drawPath(PG, done, done >= 6 && k > 5 ? 1 : pop * 2.5);
      const zin = glide(P(t, B.PATH + 0.1, B.PATH + 0.9)); sc = lerp(0.95, 1.4, zin); ty = lerp(0, 175, zin);
      const st = $("stepcap"); st.style.opacity = String(op * (1 - P(t, B.TWO - 0.2, B.TWO))); st.textContent = STEPCAP[done - 1];
      st.style.transform = `translateX(-50%) scale(${1 + 0.12 * Math.sin(Math.min(1, pop * 2.5) * Math.PI)})`;
    }
    if (!ph2) $("stepcap").style.opacity = "0";
    if (ph1) { sc *= 1.2; ty += 50; }
    phoneEl.style.opacity = String(op); phoneEl.style.transform = `translate(-50%,-50%) scale(${sc}) translateY(${ty}px)`;
    capEl.style.top = ph2 ? "1650px" : "1150px";
    if (fX >= 0) { finger.style.opacity = "1"; finger.style.left = `${(fX / 390) * 600 - 46}px`; finger.style.top = `${(fY / 844) * 1298 - 20}px`; } else finger.style.opacity = "0";
    flash.style.opacity = String(0.85 * (1 - P(t, B.PHOTO, B.PHOTO + 0.25)) * (t >= B.PHOTO ? 1 : 0));
    // captions
    const L = LINES.find((l) => t >= T0[l.id] - 0.05 && t < T0[l.id] + VD[l.id].dur + 0.2);
    if (L && t < CLIP_AT) { capEl.style.opacity = "1"; const parts = L.text.split("|").map((x) => x.trim()); const k2 = (t - T0[L.id]) / VD[L.id].dur; capTxt.textContent = parts[Math.min(parts.length - 1, Math.floor(clamp01(k2) * parts.length))]; capWho.textContent = L.who; capWho.style.background = L.id[0] === "s" ? "#c2410c" : L.id[0] === "c" ? "#5a3a22" : "#0f766e"; }
    else capEl.style.opacity = "0";
    // the hook for auction-house owners
    const hk = $("hook"), hkk = eo(P(t, 0.05, 0.35)) * (1 - P(t, B.OWNER1 - 0.25, B.OWNER1)); hk.style.opacity = String(hkk); hk.style.transform = `translateX(-50%) scale(${lerp(0.85, 1, eo(P(t, 0.05, 0.35)))})`;
    const hk2 = $("hook2"), h2 = eo(P(t, B.PHONE + 0.1, B.PHONE + 0.4)) * (1 - P(t, B.CHIP + 0.6, B.CHIP + 1.0)); hk2.style.opacity = String(h2);
  };
  (window as any).TOTAL = TOTAL; (window as any).CLIP_AT = CLIP_AT; (window as any).CTA_AT = CTA_AT; (window as any).T0 = T0; (window as any).B = B;
  (window as any).ready = true;
}
main();
