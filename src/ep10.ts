// AL CONTROL — «خلك مع الكنترول.. وريح بالك»: the traditional seller (سلّوم: paper tags, a ledger, a pen) against the
// Al Control user (أبو راشد: records each sale on his phone — he picks the buyer and types the price himself; nothing is
// read from TikTok). Same engine, office set and cast as episodes 5–9. The phone shows the app's real «تسجيل البيع» form.
import * as THREE from "three";
import { Engine, Card, W, H } from "./engine";
import { buildSet } from "./world";
import { addEp7 } from "./world7";
import { addEp10, drawNote } from "./world10";
import { TONE, CHAR } from "./lib/shade";
import { drawGulf, OWNER, ASSIST, Who, GulfOpts, fxSparkle } from "./lib/gulf";
import { loadUiAssets, misbahaIcon, FONT } from "./ui";
import VO from "./vo10.json";

const VD = VO as Record<string, { dur: number; env: number[] }>;
// =====================================================================================================
// TIMELINE (s)
// =====================================================================================================
export const T0: Record<string, number> = { s1: 0.6 };
const B = {
  // v2: about 35 s — one opening move, short handwriting, a quicker match cut and phone flow
  TRACK: 0, RISE: 3.2, OTS: 4.2, NAME: 4.4, PRICE: 6.1, PRICE_CU: 6.2, MATCH: 8.1,
  PULL: 9.3, TAP1: 10.2, DONE1: 10.45, INV: 11.0, WA_TAP: 11.75, SHARE: 11.95, WA_PICK: 12.6, CHAT: 12.8, SENT: 13.45,
  OWNER1: 14.4, PHONE2: 17.2, TYPE2: 17.45, PICK2: 18.5, PRICE2: 18.8, TAP2: 19.6, DONE2: 19.85,
  CALM: 20.6, WALK: 23.4, TWO: 25.0, LOOK: 0, CU_S: 0, END4: 0,
};
T0.o1 = B.TWO + 0.4;
B.LOOK = T0.o1 + VD.o1.dur + 0.35; B.CU_S = B.LOOK; B.END4 = B.LOOK + 3.2;
export const CLIP_AT = B.END4;
export const CTA_AT = CLIP_AT + 106 / 30;
export const TOTAL = CTA_AT + 2.6; // the logo's last frame holds with the slogan
const LINES = [
  { id: "s1", who: "سلّوم", text: "مبروك ما شريت!" },
  { id: "o1", who: "أبو راشد", text: "مب قلت لك خلك مع الكنترول | وريح بالك؟" },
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

// ---------------- the phone: the app's «تسجيل البيع» (record a sale) form ----------------
const TEAL = "#0f766e";
type PhoneSt = { serial: string; title: string; c: [string, string, string]; search: string; results: number; picked: number; buyer: [string, string]; price: string; preview: number; press: number; done: number; t: number };
// after the sale (real flow): the rosary page shows the sale and its invoice with the green «واتساب» button
// (components/whatsapp-send-button.tsx); it hands the invoice PDF to the phone's share menu; WhatsApp → the buyer;
// the caption is the house text for the buyer invoice (lib/whatsapp/templates.ts «buyer_invoice»). Names illustrative.
type WaSt = { mode: "rosary" | "share" | "chat"; press: number; sheet: number; pick: number; sent: number; t: number };
const INV_NO = "INV-2026-0213";
const drawWa = (g: CanvasRenderingContext2D, s: WaSt) => {
  g.setTransform(2, 0, 0, 2, 0, 0); const Wp = 390;
  const tx = (str: string, x: number, y: number, px: number, col = "#1c1c1e", w = 400, al: CanvasTextAlign = "right", dir: CanvasDirection = "rtl") => { g.font = FONT(w, px); g.fillStyle = col; g.textAlign = al; g.direction = dir; g.textBaseline = "middle"; g.fillText(str, x, y); };
  const rr = (x: number, y: number, w: number, h: number, r: number, f: string, st?: string, lw = 2) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = f; g.fill(); if (st) { g.strokeStyle = st; g.lineWidth = lw; g.stroke(); } };
  if (s.mode !== "chat") {
    g.fillStyle = "#f2f2f7"; g.fillRect(0, 0, Wp, 844); tx("9:41", 34, 22, 15, "#1c1c1e", 700, "left", "ltr");
    tx("‹ المسابيح", Wp - 20, 66, 16, TEAL); tx("K7M2QX", Wp - 20, 108, 28, "#1c1c1e", 700, "right", "ltr");
    rr(20, 94, 160, 30, 15, "#fff4e5"); tx("مباعة - بانتظار دفع المشتري", 100, 109, 11.5, "#c93400", 700, "center");
    rr(16, 150, Wp - 32, 330, 22, "#ffffff"); tx("البيع", Wp - 34, 182, 19, "#1c1c1e", 700);
    const rows: [string, string, boolean?][] = [["المشتري", "بو فهد"], ["سعر البيع", "1,500 د.إ"], ["العمولة", "150 د.إ"], ["الفاتورة", INV_NO, true]];
    rows.forEach(([l, v, link], i) => { const y = 226 + i * 50; tx(l, Wp - 34, y, 15, "#6e6e73"); tx(v, 34, y, 16, link ? TEAL : "#1c1c1e", 700, "left", /^[A-Z0-9]/.test(v) ? "ltr" : "rtl"); if (i < 3) { g.fillStyle = "#e5e5ea"; g.fillRect(34, y + 25, Wp - 68, 1.5); } });
    const pr = Math.sin(Math.min(1, s.press) * Math.PI);
    rr(34 + pr * 4, 418 + pr * 2, Wp - 68 - pr * 8, 46 - pr * 4, 12, "#25d366"); tx("واتساب  💬", Wp / 2, 441, 17, "#ffffff", 700, "center");
    if (s.mode === "share") { // the phone's share menu
      g.fillStyle = `rgba(0,0,0,${0.35 * s.sheet})`; g.fillRect(0, 0, Wp, 844);
      const y0 = 844 - 330 * s.sheet; rr(0, y0, Wp, 360, 22, "#f2f2f7");
      rr(16, y0 + 18, Wp - 32, 64, 14, "#ffffff"); rr(Wp - 76, y0 + 28, 44, 44, 8, "#e5484d"); tx("PDF", Wp - 54, y0 + 50, 12, "#ffffff", 700, "center", "ltr");
      tx(`${INV_NO}.pdf`, Wp - 88, y0 + 42, 15, "#1c1c1e", 700, "right", "ltr"); tx("مستند PDF", Wp - 88, y0 + 64, 13, "#6e6e73");
      const apps: [string, string][] = [["واتساب", "#25d366"], ["الرسائل", "#34c759"], ["البريد", "#0a84ff"], ["الملفات", "#5ac8fa"]];
      apps.forEach(([n, c], i) => { const x = Wp - 60 - i * 86, y = y0 + 140; const hl = i === 0 ? s.pick : 0;
        rr(x - 30, y - 30, 60, 60, 15, c); if (hl > 0) { g.strokeStyle = `rgba(37,211,102,${hl})`; g.lineWidth = 4; g.beginPath(); g.roundRect(x - 35, y - 35, 70, 70, 18); g.stroke(); }
        tx(i === 0 ? "✆" : i === 1 ? "✉" : i === 2 ? "@" : "▤", x, y, 26, "#ffffff", 700, "center", "ltr"); tx(n, x, y + 48, 12, "#1c1c1e", 400, "center"); });
    }
  } else { // WhatsApp chat with the buyer: the invoice PDF and its caption
    g.fillStyle = "#efe7de"; g.fillRect(0, 0, Wp, 844);
    for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(0,0,0,.03)"; g.beginPath(); g.arc((i * 97) % Wp, (i * 151) % 844, 6, 0, 7); g.fill(); }
    rr(0, 0, Wp, 96, 0, "#f6f6f6"); tx("9:41", 34, 22, 15, "#1c1c1e", 700, "left", "ltr");
    g.fillStyle = "#cfd8dc"; g.beginPath(); g.arc(Wp - 66, 64, 20, 0, 7); g.fill(); tx("بو فهد", Wp - 96, 58, 18, "#1c1c1e", 700); tx("متصل", Wp - 96, 78, 12, "#6e6e73"); tx("‹", Wp - 20, 64, 26, "#0a84ff", 400, "center");
    const k = Math.min(1, s.sent * 3), by = 360 - (1 - k) * 40;
    g.globalAlpha = k;
    rr(70, by, Wp - 86, 300, 16, "#d9fdd3");
    rr(80, by + 10, Wp - 106, 76, 10, "rgba(0,0,0,.05)"); rr(Wp - 74, by + 22, 40, 52, 6, "#e5484d"); tx("PDF", Wp - 54, by + 48, 11, "#ffffff", 700, "center", "ltr");
    tx(`${INV_NO}.pdf`, Wp - 84, by + 36, 14.5, "#1c1c1e", 700, "right", "ltr"); tx("صفحة واحدة · PDF", Wp - 84, by + 60, 12, "#6e6e73");
    const cap = ["مرحباً بو فهد،", "مبروك فوزك بالمسباح رقم K7M2QX", "المبلغ المستحق: 1,500.00 د.إ", "آخر موعد للدفع: 7 ديسمبر", "مرفق الفاتورة."];
    cap.forEach((c, i) => tx(c, Wp - 30, by + 112 + i * 30, 15, "#1c1c1e", i === 2 ? 700 : 400));
    tx("9:41", 100, by + 282, 11, "#6e6e73", 400, "left", "ltr");
    if (s.sent > 0.6) tx("✓✓", 134, by + 282, 12, s.sent > 0.9 ? "#53bdeb" : "#8e8e93", 700, "left", "ltr");
    g.globalAlpha = 1;
    rr(12, 776, Wp - 24, 48, 24, "#ffffff"); tx("رسالة", Wp - 40, 800, 15, "#8e8e93");
  }
};
const drawPhone = (g: CanvasRenderingContext2D, s: PhoneSt) => {
  g.setTransform(2, 0, 0, 2, 0, 0); const Wp = 390;
  const tx = (str: string, x: number, y: number, px: number, col = "#1c1c1e", w = 400, al: CanvasTextAlign = "right", dir: CanvasDirection = "rtl") => { g.font = FONT(w, px); g.fillStyle = col; g.textAlign = al; g.direction = dir; g.textBaseline = "middle"; g.fillText(str, x, y); };
  const rr = (x: number, y: number, w: number, h: number, r: number, f: string, st?: string, lw = 2) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = f; g.fill(); if (st) { g.strokeStyle = st; g.lineWidth = lw; g.stroke(); } };
  g.fillStyle = "#f2f2f7"; g.fillRect(0, 0, Wp, 844);
  tx("9:41", 34, 22, 15, "#1c1c1e", 700, "left", "ltr");
  // sheet header
  rr(0, 46, Wp, 70, 0, "rgba(255,255,255,.92)"); tx("تسجيل البيع", Wp / 2, 82, 19, "#1c1c1e", 700, "center"); tx("إلغاء", 26, 82, 17, TEAL, 400, "left");
  // the rosary
  rr(16, 132, Wp - 32, 96, 18, "#ffffff");
  rr(Wp - 100, 142, 76, 76, 14, "#f4efe6"); misbahaIcon(g, Wp - 62, 172, 22, ...s.c);
  tx(s.serial, Wp - 116, 168, 20, TEAL, 700, "right", "ltr"); tx(s.title, Wp - 116, 198, 15, "#6e6e73");
  // buyer
  tx("المشتري", Wp - 24, 256, 15, "#6e6e73", 700);
  if (s.picked > 0) {
    rr(16, 272, Wp - 32, 64, 16, "#ffffff", TEAL, 2.5);
    tx(s.buyer[0], Wp - 36, 294, 18, "#1c1c1e", 700); tx(s.buyer[1], Wp - 36, 318, 14, "#6e6e73", 400, "right", "ltr"); tx("تغيير", 36, 304, 15, TEAL, 400, "left");
  } else {
    rr(16, 272, Wp - 32, 52, 14, "#ffffff", s.search ? TEAL : "#e5e5ea", 2);
    if (s.search) tx(s.search + (Math.floor(s.t * 2.2) % 2 ? "" : "|"), Wp - 32, 298, 18, "#1c1c1e", 700); else tx("ابحث باسم تيك توك أو رقم الجوال", Wp - 32, 298, 15, "#8e8e93");
    if (s.results > 0) { g.globalAlpha = s.results; rr(16, 330, Wp - 32, 58, 14, "#ffffff"); tx(s.buyer[0], Wp - 36, 350, 17, "#1c1c1e", 700); tx(s.buyer[1], Wp - 36, 372, 13, "#6e6e73", 400, "right", "ltr"); g.globalAlpha = 1; }
  }
  // price
  const py = s.picked > 0 || s.results > 0 ? 412 : 350;
  tx("سعر البيع (د.إ)", Wp - 24, py, 15, "#6e6e73", 700);
  rr(16, py + 16, Wp - 32, 60, 14, "#ffffff", s.price && s.preview < 1 ? TEAL : "#e5e5ea", 2);
  if (s.price) tx(s.price, 34, py + 47, 26, "#1c1c1e", 700, "left", "ltr");
  // preview (what the app shows under the price)
  if (s.preview > 0) {
    g.globalAlpha = s.preview; const n = parseInt(s.price.replace(/,/g, "")) || 0, com = Math.floor((n * 0.1) / 10) * 10;
    rr(16, py + 90, Wp - 32, 56, 14, "rgba(15,118,110,.08)");
    tx(`العمولة ${com.toLocaleString("en-US")} د.إ`, Wp - 32, py + 118, 15, "#1c1c1e", 700); tx(`صافي المالك ${(n - com).toLocaleString("en-US")} د.إ`, 32, py + 118, 15, "#1c1c1e", 700, "left");
    g.globalAlpha = 1;
  }
  // confirm
  const by = 720, pr = Math.sin(Math.min(1, s.press) * Math.PI);
  rr(16 + pr * 4, by + pr * 3, Wp - 32 - pr * 8, 58 - pr * 6, 16, TEAL); tx("تأكيد البيع", Wp / 2, by + 29, 19, "#ffffff", 700, "center");
  if (s.done > 0) {
    g.globalAlpha = Math.min(1, s.done * 1.5); rr(16, 560 - (1 - Math.min(1, s.done)) * 30, Wp - 32, 64, 18, "#248a3d");
    tx("✓ تم تسجيل البيع", Wp / 2, 592 - (1 - Math.min(1, s.done)) * 30, 20, "#ffffff", 700, "center"); g.globalAlpha = 1;
  }
};

async function main() {
  await (document as any).fonts.ready; await loadUiAssets();
  const scale = parseFloat(new URLSearchParams(location.search).get("s") || "1");
  const e = new Engine(document.getElementById("c") as HTMLCanvasElement, scale);
  const set = buildSet(); const x7 = addEp7(set, { desk: false }); const x10 = addEp10(set); e.scene.add(set.root); set.root.updateMatrixWorld(true);
  (x7.board.mesh.parent as THREE.Object3D).visible = false; x7.deskPhone.visible = false; set.papers.position.z -= 0.42; set.papers.position.x -= 0.25; // no evidence board in this episode
  const BASE = { lit: TONE.uLitCol.value.clone(), shade: TONE.uShadeCol.value.clone(), tint: CHAR.uCharTint.value.clone() };
  const BUSY = { lit: new THREE.Vector3(1.38, 1.15, 0.86), shade: new THREE.Vector3(0.5, 0.4, 0.5), tint: new THREE.Vector3(1.0, 0.9, 0.78) };
  const CLEAN = { lit: new THREE.Vector3(1.4, 1.38, 1.34), shade: new THREE.Vector3(0.66, 0.68, 0.86), tint: new THREE.Vector3(1.0, 0.97, 0.95) };
  const light = (k: { lit: THREE.Vector3; shade: THREE.Vector3; tint: THREE.Vector3 }) => { TONE.uLitCol.value.copy(k.lit); TONE.uShadeCol.value.copy(k.shade); CHAR.uCharTint.value.copy(k.tint); };
  void BASE;

  const cards = { owner: new Card(e.scene), assist: new Card(e.scene, 2, 0.93) };
  cards.owner.rim = { col: "#fff1d6", dx: -4, dy: -3 }; cards.assist.rim = { col: "#ffcf8a", dx: -4, dy: -3 };
  const fx = Array.from({ length: 3 }, () => new Card(e.scene, 1, 0.35, false)); fx.forEach((f) => { f.mesh.castShadow = false; f.shadow.visible = false; });
  const SD = V(0.42, 0, -2.22), OC = V(1.95, 0, -0.22), OW = V(1.35, 0, -1.25);
  const N = x10.notePos, TG = x10.tagPos;
  KEYS = [
    // 1 — the misbahas and their handwritten tags, a slow travel along the desk, rising behind the seller
    { t: 0, pos: V(TG[5].x + 0.05, 1.2, TG[5].z + 0.42), look: V(TG[1].x, 0.83, TG[1].z - 0.05), fov: 50, cInf: 5, creep: 0 },
    { t: 0.05, dur: B.RISE - 0.1, pos: V(TG[2].x + 0.25, 1.2, TG[2].z + 0.45), look: V(TG[3].x - 0.1, 0.83, TG[3].z - 0.1), fov: 50, cInf: 5 },
    { t: B.RISE, dur: 1.0, pos: V(N.x + 0.1, 1.6, N.z - 0.62), look: V(N.x, 0.83, N.z), fov: 42, cInf: 6 },
    // 2 — over his shoulder: the ledger, his hand writing the buyer, then the price (closer)
    { t: B.OTS, dur: 0.6, pos: V(N.x + 0.06, 1.38, N.z - 0.45), look: V(N.x, 0.83, N.z), fov: 40, cInf: 6, creep: 0.02 },
    { t: B.PRICE_CU, dur: 1.2, pos: V(N.x + 0.08, 1.12, N.z - 0.22), look: V(N.x + 0.07, 0.83, N.z - 0.03), fov: 38, cInf: 6, creep: 0.03 },
    // 3 — (phone overlay) then Abu Rashid at his clean table
    { t: B.MATCH, cut: true, pos: V(1.85, 1.32, 1.0), look: V(1.95, 1.3, -0.2), fov: 38, cInf: 26, creep: 0 },
    { t: B.OWNER1, cut: true, pos: V(1.55, 1.48, 1.5), look: V(1.95, 1.12, -0.2), fov: 42, cInf: 6, creep: 0.04 },
    { t: B.PHONE2, cut: true, pos: V(1.85, 1.32, 1.0), look: V(1.95, 1.3, -0.2), fov: 38, cInf: 26, creep: 0 },
    { t: B.CALM, cut: true, pos: V(2.4, 1.62, 2.1), look: V(1.7, 1.05, -0.4), fov: 48, cInf: 5, creep: 0.03 },
    // 4 — both of them: he walks over; the line; the seller looks down at his papers
    { t: B.WALK, cut: true, pos: V(0.75, 1.55, 1.55), look: V(0.85, 1.08, -1.7), fov: 50, cInf: 5, creep: 0.02 },
    { t: B.TWO, cut: true, pos: V(0.95, 1.45, 0.55), look: V(0.85, 1.2, -1.75), fov: 46, cInf: 7, creep: 0.03 },
    { t: B.LOOK, cut: true, pos: V(0.36, 1.42, -1.15), look: V(0.42, 1.25, -2.22), fov: 36, cInf: 12, creep: 0.05 },
    { t: B.LOOK + 1.7, cut: true, pos: V(0.95, 1.45, 0.75), look: V(0.85, 1.2, -1.75), fov: 46, cInf: 7, creep: 0.03 },
  ];

  (window as any).KEYS = KEYS;
  const $ = (id: string) => document.getElementById(id)!;
  const capEl = $("cap"), capWho = $("capwho"), capTxt = $("captxt");
  const phoneEl = $("phone"), phoneC = $("phonec") as HTMLCanvasElement, PG = phoneC.getContext("2d")!, finger = $("finger"), shoulder = $("shoulder");
  const pose = (who: Who, o: GulfOpts) => (p: any) => drawGulf(p, who, o);
  const typed = (s: string, k: number) => s.slice(0, Math.round(s.length * clamp01(k)));

  (window as any).renderAt = (t: number) => {
    const cam = camAt(t);
    e.cam.position.copy(cam.pos); e.cam.up.set(0, 1, 0); e.cam.lookAt(cam.look); e.cam.fov = cam.fov; e.cam.updateProjectionMatrix();
    e.lens.focus = Math.max(0.3, cam.pos.distanceTo(cam.look)); e.lens.cInf = cam.cInf;
    light(t < B.MATCH || t >= B.WALK ? BUSY : CLEAN);
    drawNote(x10.note.g, P(t, B.NAME, B.NAME + 1.5), P(t, B.PRICE, B.PRICE + 1.7), t); x10.note.tex.needsUpdate = true;
    // ---- Salloum, the traditional seller ----
    {
      let o: GulfOpts = { expr: "smile", talk: talkOf("s1", t), blink: blinkOf(5, t), facing: 1, L: { a: "hug" }, R: { a: "write" }, propR: "pen", propL: "papers" };
      let show = t >= B.WALK;
      if (t >= B.LOOK) o = { ...o, expr: t < B.LOOK + 1.7 ? "nervous" : "dazed", headTilt: 9, look: 0, facing: 0, R: { a: "write" }, L: { a: "facepalm", b: "hug", k: t > B.LOOK + 1.7 ? 1 : 0 } };
      else if (t >= T0.o1) o = { ...o, expr: "neutral", facing: 1, look: 1 };
      cards.assist.draw(pose(ASSIST, o)); cards.assist.place(SD.x, 0, SD.z, e.cam, show);
    }
    // ---- Abu Rashid, the Al Control user ----
    {
      let at = OC, o: GulfOpts = { expr: "smile", talk: talkOf("o1", t), blink: blinkOf(3, t), facing: 0, L: { a: "hip" }, R: { a: "phone" }, propR: "phone" };
      let show = t >= B.OWNER1 && t < B.PHONE2 || (t >= B.CALM);
      if (t >= B.CALM && t < B.WALK) o = { ...o, expr: "smile_closed", L: { a: "hip" }, R: { a: "offer" }, propR: null };
      if (t >= B.WALK) { const w = P(t, B.WALK, B.TWO - 0.1); at = V(lerp(OC.x, OW.x, w), 0, lerp(OC.z, OW.z, w)); o = { ...o, walking: w > 0 && w < 1, walk: t * 1.5, expr: t < T0.o1 ? "smile" : "grin", facing: -1, look: -1, L: { a: "hip" }, R: { a: t >= T0.o1 && t < T0.o1 + VD.o1.dur ? "explain" : "phone" }, propR: t >= T0.o1 && t < T0.o1 + VD.o1.dur ? null : "phone" }; }
      if (t >= B.LOOK && t < B.LOOK + 1.7) show = false;
      cards.owner.draw(pose(OWNER, o)); cards.owner.place(at.x, 0, at.z, e.cam, show);
    }
    fx.forEach((f) => f.place(0, -50, 0, e.cam, false));
    if (t >= B.CALM && t < B.WALK) { fx[0].draw((p: any) => fxSparkle(p, t * 3, "#fde68a")); fx[0].mesh.scale.setScalar(0.8); fx[0].place(OC.x, 1.0, OC.z + 0.1, e.cam, true); }
    e.render();

    // ---- the phone ----
    const ph1 = t >= B.MATCH && t < B.OWNER1, ph2 = t >= B.PHONE2 && t < B.CALM;
    if (ph1 || ph2) {
      const st: PhoneSt = ph1
        ? { serial: "K7M2QX", title: "كهرمان عسلي · 33 حبة", c: ["#ffd9a0", "#d9822b", "#5a2a0c"], search: "", results: 0, picked: 1, buyer: ["بو فهد", "@bu_fahad"], price: typed("1,500", P(t, B.MATCH - 0.2, B.MATCH + 1.0)), preview: eo(P(t, B.MATCH + 1.1, B.MATCH + 1.4)), press: P(t, B.TAP1, B.TAP1 + 0.25), done: eo(P(t, B.DONE1, B.DONE1 + 0.3)), t }
        : { serial: "X2HD8N", title: "مرجان أحمر · 45 حبة", c: ["#ffb3a8", "#c0392b", "#5a1010"], search: typed("ناصر", P(t, B.TYPE2, B.TYPE2 + 0.8)), results: eo(P(t, B.TYPE2 + 0.8, B.TYPE2 + 1.0)), picked: t >= B.PICK2 ? 1 : 0, buyer: ["ناصر", "@nasser.q"], price: typed("1,200", P(t, B.PRICE2, B.PRICE2 + 0.6)), preview: eo(P(t, B.PRICE2 + 0.65, B.PRICE2 + 0.9)), press: P(t, B.TAP2, B.TAP2 + 0.25), done: eo(P(t, B.DONE2, B.DONE2 + 0.3)), t };
      if (ph1 && t >= B.INV) drawWa(PG, { mode: t < B.SHARE ? "rosary" : t < B.CHAT ? "share" : "chat", press: P(t, B.WA_TAP, B.WA_TAP + 0.25), sheet: eo(P(t, B.SHARE, B.SHARE + 0.3)), pick: P(t, B.WA_PICK - 0.1, B.WA_PICK + 0.1), sent: P(t, B.CHAT + 0.1, B.SENT + 0.4), t });
      else drawPhone(PG, st);
      // match cut: starts big on the price field, then pulls back to the whole form
      const s0 = ph1 ? B.MATCH : B.PHONE2, pull = ph1 ? glide(P(t, B.PULL - 0.3, B.PULL + 0.6)) : 1, inK = eo(P(t, s0, s0 + 0.25));
      const sc = ph1 ? lerp(2.1, 1, pull) : lerp(0.9, 1, inK);
      phoneEl.style.opacity = String(ph1 ? 1 : inK); const zc = ph1 ? eo(P(t, B.CHAT, B.CHAT + 0.4)) : 0; // zoom on the sent invoice message
      phoneEl.style.transform = `translate(-50%,-50%) scale(${sc * (1 + 0.42 * zc)}) translateY(${ph1 ? (1 - pull) * -150 - 140 * zc : 0}px)`;
      // the finger: types the price, taps the buyer result, presses confirm (phone design units 390 x 844)
      let fx2 = -1, fy = -1;
      const pyF = st.picked > 0 || st.results > 0 ? 412 : 350;
      if (ph1 && t < B.MATCH + 1.0) { fx2 = 120 + 30 * Math.sin(t * 18); fy = pyF + 46; }
      else if (ph1 && t >= B.TAP1 - 0.5 && t < B.DONE1 + 0.3) { fx2 = 195; fy = 749; }
      else if (ph1 && t >= B.WA_TAP - 0.4 && t < B.WA_TAP + 0.3) { fx2 = 195; fy = 441; }
      else if (ph1 && t >= B.WA_PICK - 0.35 && t < B.WA_PICK + 0.2) { fx2 = 330; fy = 844 - 330 + 140; }
      else if (ph2 && t >= B.TYPE2 && t < B.TYPE2 + 0.8) { fx2 = 260 + 30 * Math.sin(t * 18); fy = 298; }
      else if (ph2 && t >= B.PICK2 - 0.3 && t < B.PICK2 + 0.2) { fx2 = 250; fy = 359; }
      else if (ph2 && t >= B.PRICE2 && t < B.PRICE2 + 0.6) { fx2 = 120 + 30 * Math.sin(t * 18); fy = pyF + 46; }
      else if (ph2 && t >= B.TAP2 - 0.4 && t < B.DONE2 + 0.3) { fx2 = 195; fy = 749; }
      if (fx2 >= 0) { finger.style.opacity = "1"; finger.style.left = `${(fx2 / 390) * 600 - 46}px`; finger.style.top = `${(fy / 844) * 1298 - 20}px`; } else finger.style.opacity = "0";
    } else { phoneEl.style.opacity = "0"; finger.style.opacity = "0"; }
    // the seller's shoulder in the over-the-shoulder shots
    shoulder.style.opacity = String(t >= B.OTS - 0.3 && t < B.MATCH ? 1 : 0);
    // captions
    const L = LINES.find((l) => t >= T0[l.id] - 0.05 && t < T0[l.id] + VD[l.id].dur + 0.2);
    if (L && t < CLIP_AT) { capEl.style.opacity = "1"; const parts = L.text.split("|").map((x) => x.trim()); const k2 = (t - T0[L.id]) / VD[L.id].dur; capTxt.textContent = parts[Math.min(parts.length - 1, Math.floor(clamp01(k2) * parts.length))]; capWho.textContent = L.who; capWho.style.background = L.id[0] === "s" ? "#c2410c" : "#0f766e"; }
    else capEl.style.opacity = "0";
    // a whisper of a title on the opening (sound-off): «البيع على الورق…»
    const hk = $("hook"), hkk = eo(P(t, 0.1, 0.4)) * (1 - P(t, B.RISE - 0.2, B.RISE + 0.2)); hk.style.opacity = String(hkk);
    const hk2 = $("hook2"), h2 = eo(P(t, B.MATCH + 0.1, B.MATCH + 0.4)) * (1 - P(t, B.PULL + 0.4, B.PULL + 0.8)); hk2.style.opacity = String(h2);
  };
  (window as any).TOTAL = TOTAL; (window as any).CLIP_AT = CLIP_AT; (window as any).CTA_AT = CTA_AT; (window as any).T0 = T0; (window as any).B = B;
  (window as any).ready = true;
}
main();
