// AL CONTROL — «استلام المسابيح.. صار أسهل مع الكنترول»: the house's consign link. Same office set and cast as the
// earlier episodes (أبو راشد the house, بو خالد the misbaha owner). Every screen follows the real app: the «رابط العرض»
// chip on the rosaries list (src/consign.tsx; long press opens the share sheet), the public form at /c/<house>
// (app/c/[slug].tsx), «طلبات العرض» with قبول / رفض and «إرسال الكود بالواتساب» (app/requests.tsx acceptText).
// Names, numbers, the drop-off place and the link slug are illustrative. Narrator: Khalifa (Emirati). No music.
import * as THREE from "three";
import { Engine, Card } from "./engine";
import { buildSet } from "./world";
import { addEp7 } from "./world7";
import { addEp10 } from "./world10";
import { TONE, CHAR } from "./lib/shade";
import { drawGulf, OWNER, CUSTOMER, Who, GulfOpts, fxSparkle } from "./lib/gulf";
import { loadUiAssets, misbahaIcon, FONT } from "./ui";
import VO from "./vo13.json";

const VD = VO as Record<string, { dur: number; env: number[] }>;
export const T0: Record<string, number> = { n1: 0.45, n2: 4.55, n3: 8.0, n4: 12.85, n5: 17.55, n6: 23.4 };
const B = {
  PH1: 4.3, HOLD: 4.85, SHEET: 5.4, WA: 6.05, GCHAT: 6.35, LSENT: 6.7,
  CUST: 7.9, PH2: 8.6, PHOTO: 9.0, THUMB: 9.15, DEAL: 9.6, PRICE: 9.9, SPEC: 10.6, AGREE: 11.2, SEND: 11.5, DONE: 11.75,
  OWN2: 12.8, PH3: 13.5, CARD: 13.9, ACCEPT: 16.6, OKMSG: 16.85, WA_TAP: 17.75, CUSTCHAT: 18.35, CUST3: 21.4, END: 23.15,
};
export const TOTAL = 29.4;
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


const TEAL = "#0f766e", GREEN = "#248a3d", WA = "#25d366";
const HOUSE = "مزاد أبو راشد", URL = "alcontrol.tech/c/abu-rashid", REQ = "CR-2026-0047", CODE = "R7K2PA";
type Ctx = CanvasRenderingContext2D;
const Wp = 390;
const kit = (g: Ctx) => {
  const tx = (str: string, x: number, y: number, px: number, col = "#1c1c1e", w = 400, al: CanvasTextAlign = "right", dir: CanvasDirection = "rtl") => { g.font = FONT(w, px); g.fillStyle = col; g.textAlign = al; g.direction = dir; g.textBaseline = "middle"; g.fillText(str, x, y); };
  const rr = (x: number, y: number, w: number, h: number, r: number, f: string, st?: string, lw = 2) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = f; g.fill(); if (st) { g.strokeStyle = st; g.lineWidth = lw; g.stroke(); } };
  return { tx, rr };
};
const photo = (g: Ctx, x: number, y: number, s: number, alt = 0) => {
  const gr = g.createRadialGradient(x + s * 0.5, y + s * 0.4, 2, x + s * 0.5, y + s * 0.5, s * 0.75); gr.addColorStop(0, alt ? "#5b4636" : "#6b4a30"); gr.addColorStop(1, "#24170f");
  g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, s, s, 10); g.fill();
  misbahaIcon(g, x + s / 2, y + s / 2, s * (alt ? 0.26 : 0.3), "#ffd9a0", "#d9822b", "#5a2a0c");
};
const status = (g: Ctx) => { const { tx } = kit(g); tx("9:41", 34, 22, 15, "#1c1c1e", 700, "left", "ltr"); };

// ---- 1. the rosaries list header: «رابط العرض» (src/consign.tsx CopyLinkButton; long press = share sheet) ----
type LinkSt = { press: number; sheet: number; pick: number; chat: number; sent: number; t: number };
const drawLink = (g: Ctx, s: LinkSt) => {
  g.setTransform(2, 0, 0, 2, 0, 0); const { tx, rr } = kit(g);
  if (s.chat <= 0) {
    g.fillStyle = "#f2f2f7"; g.fillRect(0, 0, Wp, 844); status(g);
    tx("المسابيح", Wp - 20, 76, 30, "#1c1c1e", 700);
    g.fillStyle = TEAL; g.beginPath(); g.arc(36, 76, 17, 0, 7); g.fill(); tx("+", 36, 75, 24, "#fff", 700, "center", "ltr");
    // inbox + link chip (right to left)
    g.fillStyle = "rgba(15,118,110,.08)"; g.beginPath(); g.arc(Wp - 40, 128, 20, 0, 7); g.fill(); tx("📥", Wp - 40, 129, 17, "#000", 400, "center", "ltr");
    const pr = 1 - 0.06 * Math.sin(Math.min(1, s.press) * Math.PI);
    g.save(); g.translate(Wp - 125, 128); g.scale(pr, pr); rr(-55, -20, 110, 40, 20, "rgba(15,118,110,.08)"); tx("⧉  رابط العرض", 0, 1, 14, TEAL, 700, "center"); g.restore();
    rr(16, 160, Wp - 32, 42, 12, "#e3e3e8"); tx("🔍  ابحث بالكود أو الاسم", Wp - 32, 181, 14, "#8e8e93");
    const rows: [string, string, string, string][] = [["K7M2QX", "كهرمان عسلي · 33 حبة", "مستلمة", "#e6f4f1"], ["X2HD8N", "مرجان أحمر · 45 حبة", "في البث", "#fde8e8"], ["P4TE9L", "يسر · 99 حبة", "مستلمة", "#e6f4f1"], ["M8QW2J", "كوك · 33 حبة", "مباعة", "#fff4e5"]];
    rows.forEach(([c, d, st, bg], i) => { const y = 218 + i * 84; rr(16, y, Wp - 32, 74, 16, "#fff"); photo(g, Wp - 88, y + 9, 56, i % 2); tx(c, Wp - 100, y + 26, 16, "#1c1c1e", 700, "right", "ltr"); tx(d, Wp - 100, y + 50, 13, "#6e6e73"); g.font = FONT(700, 11); const w = g.measureText(st).width + 18; rr(30, y + 25, w, 24, 12, bg); tx(st, 30 + w / 2, y + 37, 11, "#1c1c1e", 700, "center"); });
    if (s.sheet > 0) {
      g.fillStyle = `rgba(0,0,0,${0.35 * s.sheet})`; g.fillRect(0, 0, Wp, 844);
      const y0 = 844 - 330 * eo(s.sheet); rr(0, y0, Wp, 360, 22, "#f2f2f7");
      rr(16, y0 + 18, Wp - 32, 64, 14, "#ffffff"); rr(Wp - 76, y0 + 28, 44, 44, 10, TEAL); tx("🔗", Wp - 54, y0 + 50, 20, "#fff", 400, "center", "ltr");
      tx("اعرض مسباحك على " + HOUSE, Wp - 88, y0 + 40, 13.5, "#1c1c1e", 700); tx(URL, Wp - 88, y0 + 63, 12, "#6e6e73", 400, "right", "ltr");
      const apps: [string, string, string][] = [["واتساب", WA, "✆"], ["الرسائل", "#34c759", "✉"], ["إنستغرام", "#d62976", "◎"], ["نسخ", "#8e8e93", "⧉"]];
      apps.forEach(([n, c, ic], i) => { const x = Wp - 60 - i * 86, y = y0 + 140; rr(x - 30, y - 30, 60, 60, 15, c); if (i === 0 && s.pick > 0) { g.strokeStyle = `rgba(37,211,102,${s.pick})`; g.lineWidth = 4; g.beginPath(); g.roundRect(x - 35, y - 35, 70, 70, 18); g.stroke(); }
        tx(ic, x, y, 26, "#fff", 700, "center", "ltr"); tx(n, x, y + 48, 12, "#1c1c1e", 400, "center"); });
    }
  } else { // WhatsApp: the customers' group
    g.fillStyle = "#efe7de"; g.fillRect(0, 0, Wp, 844);
    for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(0,0,0,.03)"; g.beginPath(); g.arc((i * 97) % Wp, (i * 151) % 844, 6, 0, 7); g.fill(); }
    rr(0, 0, Wp, 96, 0, "#f6f6f6"); status(g);
    g.fillStyle = "#cde9e4"; g.beginPath(); g.arc(Wp - 66, 64, 20, 0, 7); g.fill(); tx("📿", Wp - 66, 65, 18, "#000", 400, "center", "ltr");
    tx("زبائن المزاد", Wp - 96, 58, 18, "#1c1c1e", 700); tx("256 عضو", Wp - 96, 78, 12, "#6e6e73"); tx("‹", Wp - 20, 64, 26, "#0a84ff", 400, "center");
    const k = eo(s.sent * 2.5), by = 420 - (1 - k) * 40; g.globalAlpha = k;
    rr(60, by, Wp - 76, 196, 16, "#d9fdd3"); rr(70, by + 10, Wp - 96, 92, 10, "rgba(0,0,0,.05)"); rr(Wp - 74, by + 22, 40, 40, 10, TEAL); tx("🔗", Wp - 54, by + 42, 18, "#fff", 400, "center", "ltr");
    tx(HOUSE, Wp - 84, by + 34, 14.5, "#1c1c1e", 700); tx("اعرض مسباحك على الدار", Wp - 84, by + 56, 12.5, "#6e6e73"); tx(URL, Wp - 84, by + 80, 12, "#0a84ff", 400, "right", "ltr");
    tx("اللي عنده مسباح يبي يعرضه 👇", Wp - 30, by + 128, 15, "#1c1c1e", 700); tx(URL, Wp - 30, by + 156, 13.5, "#0a84ff", 400, "right", "ltr");
    tx("9:41", 80, by + 180, 11, "#6e6e73", 400, "left", "ltr"); if (s.sent > 0.6) tx("✓✓", 114, by + 180, 12, s.sent > 0.9 ? "#53bdeb" : "#8e8e93", 700, "left", "ltr");
    g.globalAlpha = 1; rr(12, 776, Wp - 24, 48, 24, "#ffffff"); tx("رسالة", Wp - 40, 800, 15, "#8e8e93");
  }
};

// ---- 2. the public form (app/c/[slug].tsx) ----
type FormSt = { scroll: number; shot: number; deal: number; price: string; spec: number; agree: number; press: number; done: number; t: number };
const drawForm = (g: Ctx, s: FormSt) => {
  g.setTransform(2, 0, 0, 2, 0, 0); const { tx, rr } = kit(g);
  g.fillStyle = "#f2f2f7"; g.fillRect(0, 0, Wp, 844);
  g.save(); g.translate(0, -s.scroll);
  g.fillStyle = TEAL; g.fillRect(0, 0, Wp, 214);
  g.fillStyle = "rgba(255,255,255,.15)"; g.beginPath(); g.roundRect(Wp / 2 - 32, 56, 64, 64, 16); g.fill(); tx("م", Wp / 2, 89, 28, "#fff", 700, "center");
  tx(HOUSE, Wp / 2, 146, 20, "#fff", 700, "center"); tx("اعرض مسباحك على الدار", Wp / 2, 174, 14, "rgba(255,255,255,.85)", 400, "center");
  rr(16, 200, Wp - 32, 104, 16, "#fff"); tx("١. بياناتك", Wp - 32, 224, 17, "#1c1c1e", 700);
  rr(28, 240, Wp - 56, 26, 8, "#f6f6f8"); tx("بو خالد", Wp - 40, 253, 14, "#1c1c1e", 700); rr(28, 272, Wp - 56, 26, 8, "#f6f6f8"); tx("+971 50 *** 4417", Wp - 40, 285, 13, "#1c1c1e", 400, "right", "ltr");
  rr(16, 316, Wp - 32, 312, 16, "#fff"); tx("٢. المسباح", Wp - 32, 340, 17, "#1c1c1e", 700);
  if (s.shot > 0) { g.globalAlpha = s.shot; photo(g, Wp - 120, 360, 88); g.globalAlpha = 1; }
  else { g.setLineDash([6, 5]); rr(Wp - 120, 360, 88, 88, 10, "#fafafa", "#c7c7cc", 1.5); g.setLineDash([]); }
  g.setLineDash([6, 5]); rr(Wp - 220, 360, 88, 88, 10, "#fafafa", "#c7c7cc", 1.5); g.setLineDash([]); tx("+", Wp - 176, 403, 30, "#c7c7cc", 400, "center", "ltr");
  tx("يجب أن يظهر المسباح كاملاً.", Wp - 32, 466, 12, "#8e8e93");
  const cw = (Wp - 32 - 34) / 2; [["من الصفر", 0], ["أمر بيع (حد أدنى)", 1]].forEach(([l, i]) => { const on = i === 1 && s.deal > 0, x = Wp - 28 - cw - (i as number) * (cw + 10);
    rr(x, 484, cw, 40, 12, on ? "rgba(15,118,110,.1)" : "#fff", on ? TEAL : "#d1d1d6", on ? 2.5 : 1.5); tx(l as string, x + cw / 2, 504, 14, on ? TEAL : "#1c1c1e", 700, "center"); });
  tx("الحد الأدنى للبيع (د.إ) *", Wp - 32, 546, 13, "#6e6e73", 700);
  rr(28, 560, Wp - 56, 44, 12, "#fff", s.price && s.spec === 0 ? TEAL : "#e5e5ea", 2); if (s.price) tx(s.price, 44, 582, 20, "#1c1c1e", 700, "left", "ltr");
  tx("لا يُباع المسباح بأقل من هذا السعر إلا بموافقتك.", Wp - 32, 616, 11.5, "#8e8e93");
  rr(16, 640, Wp - 32, 184, 16, "#fff"); tx("٣. تفاصيل المسباح (اختياري)", Wp - 32, 664, 17, "#1c1c1e", 700);
  const specs: [string, string][] = [["الخامة", "كهرمان"], ["عدد الحبات", "33"], ["اللون", "عسلي"], ["الوزن", ""]];
  specs.forEach(([k, v], i) => { const col = i % 2, row = Math.floor(i / 2), w = (Wp - 56 - 10) / 2, x = Wp - 28 - w - col * (w + 10), y = 684 + row * 66;
    tx(k, x + w - 4, y + 10, 12, "#6e6e73", 700); rr(x, y + 22, w, 36, 10, "#fff", "#e5e5ea", 1.5); const k2 = clamp01(s.spec * 4 - i); if (v && k2 > 0) tx(v.slice(0, Math.ceil(v.length * k2)), x + w - 12, y + 40, 14, "#1c1c1e", 700); });
  rr(16, 838, Wp - 32, 52, 14, "#fff"); rr(Wp - 52, 852, 24, 24, 6, s.agree > 0 ? TEAL : "#fff", s.agree > 0 ? undefined : "#c7c7cc", 1.5); if (s.agree > 0) tx("✓", Wp - 40, 865, 15, "#fff", 700, "center", "ltr");
  tx(`قرأت شروط ${HOUSE} وأوافق عليها`, Wp - 62, 864, 12.5, "#1c1c1e");
  const pr = Math.sin(Math.min(1, s.press) * Math.PI); rr(16 + pr * 4, 904 + pr * 3, Wp - 32 - pr * 8, 54 - pr * 6, 14, TEAL); tx("أرسل الطلب", Wp / 2, 931, 18, "#fff", 700, "center");
  g.restore(); status(g);
  if (s.done > 0) {
    const k = Math.min(1, s.done); g.fillStyle = `rgba(242,242,247,${k})`; g.fillRect(0, 0, Wp, 844); g.globalAlpha = k; const y = 280 - (1 - k) * 30;
    rr(20, y - 70, Wp - 40, 330, 20, "#fff"); g.fillStyle = GREEN; g.beginPath(); g.arc(Wp / 2, y, 36, 0, 7); g.fill(); tx("✓", Wp / 2, y + 2, 36, "#fff", 700, "center", "ltr");
    tx("وصل طلبك", Wp / 2, y + 66, 22, "#1c1c1e", 700, "center"); tx(`رقم الطلب ${REQ}`, Wp / 2, y + 100, 15, "#1c1c1e", 400, "center");
    ["الدار تراجع الطلب وترد عليك على واتساب.", "لا تسلّم المسباح قبل موافقة الدار،", "وعند الموافقة يصلك كود المسباح."].forEach((l, i) => tx(l, Wp / 2, y + 140 + i * 24, 13, "#6e6e73", 400, "center"));
    g.globalAlpha = 1;
  }
};

// ---- 3. «طلبات العرض» (app/requests.tsx) ----
type InbSt = { tab: 0 | 1; card: number; press: number; waPress: number; t: number };
const drawInbox = (g: Ctx, s: InbSt) => {
  g.setTransform(2, 0, 0, 2, 0, 0); const { tx, rr } = kit(g);
  g.fillStyle = "#f2f2f7"; g.fillRect(0, 0, Wp, 844); status(g);
  tx("‹", Wp - 20, 64, 26, TEAL, 400, "center"); tx("طلبات العرض", Wp - 20, 104, 28, "#1c1c1e", 700);
  rr(16, 128, Wp - 32, 108, 16, "#fff"); tx("رابط عرض المسابيح", Wp - 30, 150, 15, "#1c1c1e", 700); rr(30, 136, 96, 30, 15, "rgba(15,118,110,.08)"); tx("⧉ رابط العرض", 78, 151, 12, TEAL, 700, "center");
  tx(URL, 30, 178, 12, "#6e6e73", 400, "left", "ltr"); tx("الرابط مفتوح ويستقبل الطلبات", Wp - 30, 212, 13, "#1c1c1e"); rr(30, 199, 46, 26, 13, TEAL); g.fillStyle = "#fff"; g.beginPath(); g.arc(63, 212, 11, 0, 7); g.fill();
  const tabs = s.tab === 0 ? ["جديدة (1)", "بانتظار الوصول", "مرفوضة", "مستلمة"] : ["جديدة", "بانتظار الوصول (1)", "مرفوضة", "مستلمة"]; let cx = Wp - 16;
  tabs.forEach((c, i) => { g.font = FONT(700, 12.5); const w = g.measureText(c).width + 22, on = i === s.tab; rr(cx - w, 250, w, 32, 16, on ? TEAL : "#fff", on ? undefined : "#d1d1d6", 1.2); tx(c, cx - w / 2, 266, 12.5, on ? "#fff" : "#1c1c1e", 700, "center"); cx -= w + 6; });
  if (s.tab === 1) tx(`قُبل الطلب وحُجز له الكود ${CODE}.`, Wp - 20, 302, 13, GREEN, 700);
  if (s.card <= 0) return;
  const k = eo(s.card), y = 318 + (1 - k) * 50; g.globalAlpha = k;
  rr(16, y, Wp - 32, s.tab === 0 ? 352 : 362, 18, "#fff", s.tab === 0 ? "rgba(15,118,110,.35)" : undefined, 2);
  tx("كهرمان ٣٣ حبة", Wp - 32, y + 26, 18, "#1c1c1e", 700); tx(`${REQ} · 10 ديسمبر`, Wp - 32, y + 50, 12, "#6e6e73", 400, "right");
  if (s.tab === 1) { rr(30, y + 14, 104, 26, 13, "#fff4e5"); tx("بانتظار الوصول", 82, y + 27, 11.5, "#c93400", 700, "center"); }
  photo(g, Wp - 132, y + 68, 100); photo(g, Wp - 240, y + 68, 100, 1);
  tx("بو خالد · ", Wp - 32, y + 196, 14, "#1c1c1e"); tx("+971 50 *** 4417", Wp - 102, y + 196, 14, "#1c1c1e", 400, "right", "ltr");
  tx("أمر بيع · الحد الأدنى 1,500 د.إ", Wp - 32, y + 222, 14, "#6e6e73");
  tx("الخامة: كهرمان · عدد الحبات: 33 · اللون: عسلي", Wp - 32, y + 246, 13, "#6e6e73");
  if (s.tab === 0) {
    const pr = Math.sin(Math.min(1, s.press) * Math.PI), bw = (Wp - 32 - 40) / 2;
    rr(Wp - 30 - bw + pr * 3, y + 276 + pr * 2, bw - pr * 6, 50 - pr * 4, 14, "#34c759"); tx("قبول", Wp - 30 - bw / 2, y + 301, 17, "#fff", 700, "center");
    rr(30, y + 276, bw, 50, 14, "#fff", "#e5484d", 1.5); tx("رفض", 30 + bw / 2, y + 301, 17, "#e5484d", 700, "center");
  } else {
    rr(30, y + 270, Wp - 60, 46, 14, TEAL); tx("وصل المسباح: استلام", Wp / 2, y + 293, 16, "#fff", 700, "center");
    const pr = Math.sin(Math.min(1, s.waPress) * Math.PI); rr(Wp - 220 + pr * 2, y + 324, 190 - pr * 4, 30, 15, `rgba(37,211,102,${0.14 + 0.2 * pr})`); tx("💬 إرسال الكود بالواتساب", Wp - 125, y + 339, 13, GREEN, 700, "center");
    tx("إلغاء القبول", 34, y + 339, 13, "#e5484d", 700, "left");
  }
  g.globalAlpha = 1;
};
// ---- 4. the owner's phone: WhatsApp from the house, with the code and the drop-off place (app/requests.tsx acceptText) ----
const drawCustWa = (g: Ctx, s: { msg: number; hl: number }) => {
  g.setTransform(2, 0, 0, 2, 0, 0); const { tx, rr } = kit(g);
  g.fillStyle = "#efe7de"; g.fillRect(0, 0, Wp, 844);
  for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(0,0,0,.03)"; g.beginPath(); g.arc((i * 97) % Wp, (i * 151) % 844, 6, 0, 7); g.fill(); }
  rr(0, 0, Wp, 96, 0, "#f6f6f6"); status(g);
  g.fillStyle = TEAL; g.beginPath(); g.arc(Wp - 66, 64, 20, 0, 7); g.fill(); tx("م", Wp - 66, 65, 17, "#fff", 700, "center");
  tx(HOUSE, Wp - 96, 58, 18, "#1c1c1e", 700); tx("حساب تجاري", Wp - 96, 78, 12, "#6e6e73"); tx("‹", Wp - 20, 64, 26, "#0a84ff", 400, "center");
  const k = eo(s.msg), by = 330 - (1 - k) * 40; g.globalAlpha = k;
  rr(16, by, Wp - 70, 236, 16, "#ffffff");
  const L: [string, number, string?][] = [["مرحباً بو خالد،", 400], [`قبلت ${HOUSE} مسباحك`, 400], [`«كهرمان ٣٣ حبة» (طلب ${REQ}).`, 400], [`كود مسباحك ${CODE}.`, 700, "code"], ["اكتبه على الكيس أو الملصق.", 400], ["سلّمه في: دبي، القوز · 4م – 10م", 700, "loc"]];
  L.forEach(([l, w, tag], i) => { const y = by + 30 + i * 32; if (tag && s.hl > 0) { rr(24, y - 14, Wp - 86, 28, 8, tag === "code" ? `rgba(15,118,110,${0.14 * s.hl})` : `rgba(255,149,0,${0.16 * s.hl})`); } tx(l, Wp - 70, y, 15, tag === "code" && s.hl > 0 ? TEAL : "#1c1c1e", w); });
  tx("9:42", 30, by + 220, 11, "#6e6e73", 400, "left", "ltr");
  g.globalAlpha = 1; rr(12, 776, Wp - 24, 48, 24, "#ffffff"); tx("رسالة", Wp - 40, 800, 15, "#8e8e93");
};

async function main() {
  await (document as any).fonts.ready; await loadUiAssets();
  const scale = parseFloat(new URLSearchParams(location.search).get("s") || "1");
  const e = new Engine(document.getElementById("c") as HTMLCanvasElement, scale);
  const set = buildSet(); const x7 = addEp7(set, { desk: false }); addEp10(set); e.scene.add(set.root); set.root.updateMatrixWorld(true);
  (x7.board.mesh.parent as THREE.Object3D).visible = false; x7.deskPhone.visible = false; set.papers.position.z -= 0.42; set.papers.position.x -= 0.25;
  (set.screens.laptop.parent!.parent as THREE.Object3D).visible = false;
  const BUSY = { lit: new THREE.Vector3(1.32, 1.1, 0.84), shade: new THREE.Vector3(0.46, 0.38, 0.5), tint: new THREE.Vector3(1.0, 0.9, 0.8) };
  const CLEAN = { lit: new THREE.Vector3(1.4, 1.38, 1.34), shade: new THREE.Vector3(0.66, 0.68, 0.86), tint: new THREE.Vector3(1.0, 0.97, 0.95) };
  const light = (k: { lit: THREE.Vector3; shade: THREE.Vector3; tint: THREE.Vector3 }) => { TONE.uLitCol.value.copy(k.lit); TONE.uShadeCol.value.copy(k.shade); CHAR.uCharTint.value.copy(k.tint); };
  const cards = { owner: new Card(e.scene), cust: new Card(e.scene, 2, 0.98) };
  cards.owner.rim = { col: "#fff1d6", dx: -4, dy: -3 }; cards.cust.rim = { col: "#fff1d6", dx: -4, dy: -3 };
  const fx = [new Card(e.scene, 1, 0.35, false)]; fx.forEach((f) => { f.mesh.castShadow = false; f.shadow.visible = false; });
  const OC = V(1.95, 0, -0.22), CU = V(1.35, 0, -0.55);
  const PH = { pos: V(1.85, 1.32, 1.0), look: V(1.95, 1.3, -0.2), fov: 38, cInf: 26, creep: 0 };
  KEYS = [
    // 1 — the chaos: a slow push-in on Abu Rashid buried in messages
    { t: 0, pos: V(1.45, 1.5, 1.9), look: V(1.95, 1.15, -0.2), fov: 46, cInf: 5, creep: 0 },
    { t: 0.02, dur: B.PH1 - 0.1, pos: V(1.62, 1.46, 1.25), look: V(1.95, 1.24, -0.2), fov: 41, cInf: 8 },
    { t: B.PH1, cut: true, ...PH },
    // 2 — Bu Khalid opens the link
    { t: B.CUST, cut: true, pos: V(1.05, 1.36, 0.95), look: V(1.35, 1.16, -0.55), fov: 42, cInf: 10, creep: 0.06 },
    { t: B.PH2, cut: true, pos: V(1.2, 1.32, 0.9), look: V(1.35, 1.3, -0.55), fov: 38, cInf: 26, creep: 0 },
    // 3 — back to Abu Rashid, calm now: a new request
    { t: B.OWN2, cut: true, pos: V(2.35, 1.5, 1.55), look: V(1.95, 1.2, -0.2), fov: 42, cInf: 7, creep: 0.05 },
    { t: B.PH3, cut: true, ...PH },
    // 4 — Bu Khalid gets the code
    { t: B.CUST3, cut: true, pos: V(1.08, 1.4, 1.1), look: V(1.35, 1.16, -0.55), fov: 42, cInf: 11, creep: 0.06 },
  ];
  (window as any).KEYS = KEYS;
  const $ = (id: string) => document.getElementById(id)!;
  const phoneEl = $("phone"), PG = ($("phonec") as HTMLCanvasElement).getContext("2d")!, finger = $("finger"), flash = $("flash");
  const EG = ($("ephonec") as HTMLCanvasElement).getContext("2d")!;
  drawInbox(EG, { tab: 1, card: 1, press: 0, waPress: 0, t: 0 });
  const pose = (who: Who, o: GulfOpts) => (p: any) => drawGulf(p, who, o);
  const typed = (s: string, k: number) => s.slice(0, Math.round(s.length * clamp01(k)));
  const bubs = Array.from(document.querySelectorAll<HTMLElement>("#msgs .bub"));
  const STK: [number, number, string][] = [[0.3, B.PH1 - 0.1, "رسائل.. وصور.. وما تخلص 😵"], [B.PH1 + 0.3, B.CUST - 0.15, "رابط واحد 🔗 لكل زبائنك"], [B.PH2 + 0.2, B.OWN2 - 0.15, "صور · مواصفات · سعر"], [B.PH3 + 0.6, B.WA_TAP - 0.1, "طلب جديد.. كامل التفاصيل 📥"], [B.WA_TAP + 0.6, B.END - 0.15, "كود المسباح + مكان التسليم 📍"]];

  (window as any).renderAt = (t: number) => {
    const cam = camAt(t);
    e.cam.position.copy(cam.pos); e.cam.up.set(0, 1, 0); e.cam.lookAt(cam.look); e.cam.fov = cam.fov; e.cam.updateProjectionMatrix();
    e.lens.focus = Math.max(0.3, cam.pos.distanceTo(cam.look)); e.lens.cInf = cam.cInf;
    light(t < B.PH1 ? BUSY : CLEAN);
    { // Abu Rashid
      let o: GulfOpts = { expr: t < 1.6 ? "nervous" : t < 3.0 ? "dazed" : "nervous", blink: blinkOf(3, t), facing: 0, headTilt: 8 * Math.sin(t * 2.2), L: { a: t > 2.2 && t < 3.4 ? "facepalm" : "hip" }, R: { a: "phone" }, propR: "phone" };
      if (t >= B.OWN2) o = { ...o, expr: "smile", headTilt: 0, L: { a: "hip" } };
      cards.owner.draw(pose(OWNER, o)); cards.owner.place(OC.x, 0, OC.z, e.cam, t < B.PH1 || (t >= B.OWN2 && t < B.PH3));
    }
    { // Bu Khalid
      const late = t >= B.CUST3; const o: GulfOpts = { expr: late ? (t < B.CUST3 + 0.4 ? "smile" : "grin") : "smile", blink: blinkOf(7, t), facing: 0, L: { a: late && t > B.CUST3 + 0.5 ? "hands_up" : "hip", k: 0.5 } as any, R: { a: "phone" }, propR: "phone" };
      cards.cust.draw(pose(CUSTOMER, o)); cards.cust.place(CU.x, 0, CU.z, e.cam, (t >= B.CUST && t < B.PH2) || (t >= B.CUST3 && t < B.END + 0.6));
    }
    fx[0].place(0, -50, 0, e.cam, false);
    if (t >= B.CUST3 + 0.5 && t < B.END + 0.6) { fx[0].draw((p: any) => fxSparkle(p, t * 3, "#fde68a")); fx[0].mesh.scale.setScalar(0.7); fx[0].place(CU.x - 0.25, 1.35, CU.z + 0.1, e.cam, true); }
    e.render();

    // ---- the chaos: WhatsApp notifications piling up ----
    const sweep = eo(P(t, B.PH1 - 0.45, B.PH1 + 0.05));
    bubs.forEach((b, i) => { const t0 = 0.35 + i * 0.42, k = eo(P(t, t0, t0 + 0.22)), x0 = parseFloat(b.dataset.x!), y0 = parseFloat(b.dataset.y!), r0 = parseFloat(b.dataset.r!);
      const x = lerp(x0, 540, sweep), y = lerp(y0, 960, sweep), sc = lerp(0.85 + 0.15 * k, 0.2, sweep);
      b.style.opacity = String(k * (1 - sweep)); b.style.transform = `translate(-50%,-50%) translate(${x - 540}px,${y - 960 + (1 - k) * 30}px) rotate(${r0 * (1 - sweep)}deg) scale(${sc})`; });
    const cnt = $("unread"); const n = Math.round(lerp(3, 47, eo(P(t, 0.3, B.PH1 - 0.6)))); cnt.textContent = String(n); $("unreadw").style.opacity = String(eo(P(t, 0.3, 0.6)) * (1 - sweep));

    // ---- the phone ----
    let op = 0, sc = 1, ty = 0, fX = -1, fY = -1, hold = 0;
    const ph1 = t >= B.PH1 && t < B.CUST, ph2 = t >= B.PH2 && t < B.OWN2, ph3 = t >= B.PH3 && t < B.CUST3;
    if (ph1) {
      op = eo(P(t, B.PH1, B.PH1 + 0.3)); sc = lerp(0.7, 1.15, op) * (1 + 0.1 * eo(P(t, B.GCHAT, B.GCHAT + 0.35))); ty = 40 - 30 * eo(P(t, B.GCHAT, B.GCHAT + 0.35));
      drawLink(PG, { press: P(t, B.HOLD, B.HOLD + 0.45), sheet: P(t, B.SHEET, B.SHEET + 0.3), pick: P(t, B.WA - 0.1, B.WA + 0.1), chat: t >= B.GCHAT ? 1 : 0, sent: P(t, B.GCHAT + 0.05, B.LSENT + 0.35), t });
      if (t >= B.HOLD - 0.35 && t < B.SHEET + 0.05) { fX = 265; fY = 128; hold = P(t, B.HOLD, B.SHEET); } else if (t >= B.WA - 0.35 && t < B.WA + 0.15) { fX = 330; fY = 654; }
    } else if (ph2) {
      op = eo(P(t, B.PH2, B.PH2 + 0.3)); sc = lerp(0.85, 1.15, op); ty = 40;
      drawForm(PG, { scroll: 230 * glide(P(t, B.PRICE + 0.4, B.SPEC + 0.3)), shot: eo(P(t, B.THUMB, B.THUMB + 0.2)), deal: t >= B.DEAL ? 1 : 0, price: typed("1,500", P(t, B.PRICE, B.PRICE + 0.45)), spec: P(t, B.SPEC, B.SPEC + 0.45), agree: t >= B.AGREE ? 1 : 0, press: P(t, B.SEND, B.SEND + 0.25), done: eo(P(t, B.DONE, B.DONE + 0.3)), t });
      const sy = 230 * glide(P(t, B.PRICE + 0.4, B.SPEC + 0.3));
      if (t >= B.PHOTO - 0.35 && t < B.PHOTO + 0.1) { fX = 314; fY = 404; }
      else if (t >= B.DEAL - 0.3 && t < B.DEAL + 0.1) { fX = 100; fY = 504; }
      else if (t >= B.PRICE && t < B.PRICE + 0.45) { fX = 120 + 25 * Math.sin(t * 18); fY = 582 - sy; }
      else if (t >= B.SPEC && t < B.SPEC + 0.45) { fX = 250 + 25 * Math.sin(t * 18); fY = 724 - sy; }
      else if (t >= B.AGREE - 0.25 && t < B.AGREE + 0.1) { fX = Wp - 40; fY = 864 - sy; }
      else if (t >= B.SEND - 0.3 && t < B.DONE + 0.15) { fX = 195; fY = 931 - sy; }
    } else if (ph3) {
      op = eo(P(t, B.PH3, B.PH3 + 0.3)); sc = lerp(0.85, 1.15, op); ty = 40;
      if (t < B.CUSTCHAT) {
        drawInbox(PG, { tab: t >= B.OKMSG ? 1 : 0, card: P(t, B.CARD, B.CARD + 0.3), press: P(t, B.ACCEPT, B.ACCEPT + 0.25), waPress: P(t, B.WA_TAP, B.WA_TAP + 0.25), t });
        const z = glide(P(t, B.CARD + 0.35, B.CARD + 1.0)) * (1 - glide(P(t, B.OKMSG + 0.2, B.OKMSG + 0.6))); sc *= 1 + 0.1 * z; ty -= 70 * z;
        if (t >= B.ACCEPT - 0.35 && t < B.ACCEPT + 0.15) { fX = 290; fY = 318 + 301; } else if (t >= B.WA_TAP - 0.35 && t < B.WA_TAP + 0.2) { fX = 265; fY = 318 + 339; }
      } else {
        drawCustWa(PG, { msg: P(t, B.CUSTCHAT + 0.15, B.CUSTCHAT + 0.45), hl: eo(P(t, B.CUSTCHAT + 1.0, B.CUSTCHAT + 1.4)) });
        const z = glide(P(t, B.CUSTCHAT + 0.9, B.CUSTCHAT + 1.6)); sc *= 1 + 0.12 * z; ty -= 20 * z;
      }
    }
    // phone tilt for the whip into the owner's phone (smooth transitions, no hard pops)
    phoneEl.style.opacity = String(op); phoneEl.style.transform = `translate(-50%,-50%) scale(${sc}) translateY(${ty}px)`;
    if (fX >= 0) { finger.style.opacity = "1"; finger.style.left = `${(fX / 390) * 600 - 46}px`; finger.style.top = `${(fY / 844) * 1298 - 20 + hold * 6}px`; } else finger.style.opacity = "0";
    flash.style.opacity = String(0.8 * (1 - P(t, B.PHOTO, B.PHOTO + 0.22)) * (t >= B.PHOTO && t < B.PHOTO + 0.3 ? 1 : 0));
    // the whip: a soft blurred wipe at each change of place
    const wipes = [B.CUST, B.OWN2, B.CUST3]; let wv = 0; wipes.forEach((w) => { wv = Math.max(wv, 1 - Math.abs(t - w) / 0.18); }); $("wipe").style.opacity = String(Math.max(0, wv) * 0.9);
    // stickers
    const st = $("stk"); const cur = STK.find(([a, b]) => t >= a && t < b);
    if (cur) { const k = eo(P(t, cur[0], cur[0] + 0.25)) * (1 - P(t, cur[1] - 0.15, cur[1])); st.style.opacity = String(k); st.textContent = cur[2]; st.style.transform = `translateX(-50%) scale(${lerp(0.86, 1, eo(P(t, cur[0], cur[0] + 0.25)))})`; } else st.style.opacity = "0";
    // ---- the end card ----
    const ek = eo(P(t, B.END, B.END + 0.5)); const end = $("end13"); end.style.opacity = String(ek);
    $("elogo").style.transform = `translateY(${(1 - eo(P(t, B.END + 0.1, B.END + 0.7))) * 40}px) scale(${lerp(0.9, 1, eo(P(t, B.END + 0.1, B.END + 0.7)))})`;
    $("ephone").style.transform = `translateY(${(1 - eo(P(t, B.END + 0.2, B.END + 0.9))) * 260}px) rotate(${-6 + 2 * Math.sin(t * 0.8)}deg)`;
    $("etag").style.opacity = String(eo(P(t, B.END + 0.6, B.END + 1.0)));
    $("ecta").style.opacity = String(eo(P(t, B.END + 1.2, B.END + 1.6))); $("ecta").style.transform = `translateY(${(1 - eo(P(t, B.END + 1.2, B.END + 1.6))) * 30}px)`;
  };
  (window as any).TOTAL = TOTAL; (window as any).T0 = T0; (window as any).B = B; (window as any).ready = true;
}
main();
