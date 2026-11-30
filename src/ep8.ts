// AL CONTROL — «عقل المزاد»: the AI assistant ad. Same engine, office set, cast (أبو راشد, سلّوم) and look as episodes 5–7.
// Story: information overload around the owner → everything freezes, the room turns digital → he asks مساعد الكنترول
// three questions by voice (top buyer this month, buyers late in paying, pieces sold + profit) → back in the office, relaxed.
// The questions use the assistant's real tools (top_customers, buyers_who_owe, sales_summary/report); answers are illustrative.
import * as THREE from "three";
import { Engine, Card, W, H } from "./engine";
import { buildSet } from "./world";
import { addEp7 } from "./world7";
import { TONE } from "./lib/shade";
import { drawGulf, OWNER, ASSIST, Who, GulfOpts, fxText, fxQuestion, fxSparkle, fxSweat } from "./lib/gulf";
import { loadUiAssets, drawAssist8, aiMark, misbahaIcon, Msg8 } from "./ui";
import VO from "./vo8.json";

// =====================================================================================================
// TIMELINE (s)
// =====================================================================================================
// v3: tighter (Q2 condensed), hook text, call to action after the logo. Times follow the recorded lines.
const VD = (VO as Record<string, { dur: number }>);
export const T0: Record<string, number> = { o1: 4.4 };
T0.ai = T0.o1 + VD.o1.dur + 0.6;
const FREEZE = T0.o1 + VD.o1.dur + 0.1, CONV = T0.ai + VD.ai.dur - 0.05;
const POV0 = CONV + 1.85;
T0.q1 = POV0 + 0.45;
const Q1SENT = T0.q1 + VD.q1.dur + 0.05, Q1HOLO = Q1SENT + 0.35, Q1ANS = Q1HOLO + 1.65;
T0.q2 = Q1ANS + 1.15;
const Q2SENT = T0.q2 + VD.q2.dur + 0.05, Q2HOLO = Q2SENT + 0.3, Q2ANS = Q2HOLO + 1.0;
T0.q3 = Q2ANS + 0.95;
const Q3SENT = T0.q3 + VD.q3.dur + 0.05, Q3HOLO = Q3SENT + 0.3, Q3ANS = Q3HOLO + 1.9;
const OFFICE = Q3ANS + 1.2;
T0.a1 = OFFICE + 0.75;
T0.o2 = T0.a1 + VD.a1.dur + 0.3;
export const CLIP_AT = T0.o2 + 2.23 + 1.05;
T0.n1 = CLIP_AT + 0.2;
/** after the logo clip: its last frame holds while the narrator says «جرّب الكنترول.. مجاناً!» */
export const CTA_AT = CLIP_AT + 106 / 30 + 0.1;
export const TOTAL = CTA_AT + 2.2;
const B = {
  ECU: 0, LOW: 0.8, TOP: 1.9, DUTCH: 2.9, EYES: 3.7,
  FREEZE, CONV, ORB: CONV + 0.8, PUSH: CONV + 1.1, POV0,
  Q1: T0.q1, Q1POV: T0.q1 + 1.0, Q1SENT, Q1HOLO, Q1ANS,
  Q2: T0.q2, Q2POV: T0.q2, Q2SENT, Q2HOLO, Q2ANS,
  Q3: T0.q3, Q3POV: T0.q3 + 1.0, Q3SENT, Q3HOLO, Q3ANS,
  OFFICE, SAL: T0.a1 - 0.05, SIP: T0.o2 - 0.25, ASKED: T0.o2 + 2.23, REACT: T0.o2 + 2.8, WIDE: 99,
};
/** each hologram: [start, analysis seconds, end]; question 2 goes straight to its result card */
const HOLO: [number, number, number][] = [[Q1HOLO, 0.75, Q1ANS], [Q2HOLO, 0, Q2ANS], [Q3HOLO, 0.6, Q3ANS]];
const ANALYZE = 0;
const LINES: { id: string; who: string; text: string }[] = [
  { id: "o1", who: "أبو راشد", text: "يا جماعة! | أنا صاحب مزاد، مب كمبيوتر!" },
  { id: "ai", who: "مساعد الكنترول", text: "ومن قال إنك لازم تحسب | كل شي بروحك؟" },
  { id: "q1", who: "أبو راشد", text: "منو أكثر مزاود اشترى مني هالشهر؟" },
  { id: "q2", who: "أبو راشد", text: "زين.. منو المشترين المتأخرين في الدفع؟" },
  { id: "q3", who: "أبو راشد", text: "وكم عدد القطع اللي بعناها هالشهر، | وكم أرباحنا؟" },
  { id: "a1", who: "سلّوم", text: "بو راشد، كيف عرفت كل هالمعلومات؟" },
  { id: "o2", who: "أبو راشد", text: "ما عرفت… | سألت!" },
];
// what the assistant shows (illustrative); status labels are the app's own tool labels
const QA = [
  { q: "منو أكثر مزاود اشترى مني هالشهر؟", status: "أعمل على طلبك…", a: "أكثر مشترٍ هالشهر **مشتري ١**: اشترى **7 مسابيح** بمجموع **12,400 د.إ**." },
  { q: "منو المشترين المتأخرين في الدفع؟", status: "أراجع المشترين…", a: "عندك **3 مشترين** عليهم فواتير غير مدفوعة، الأكبر أولاً: **مشتري ٤** 2,300 د.إ (متأخرة)، **مشتري ٢** 1,150 د.إ (متأخرة)، مشتري ٥ 600 د.إ." },
  { q: "كم عدد القطع اللي بعناها هالشهر وكم أرباحنا؟", status: "أحسب المبيعات…", a: "هالشهر بعنا **48 قطعة**، وصافي الربح **9,850 د.إ**." },
];

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const P = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const eo = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const vo = VO as Record<string, { dur: number; env: number[] }>;
const talkOf = (id: string, t: number) => {
  const a = vo[id], s = t - T0[id]; if (!a || s < 0 || s > a.dur) return 0;
  const i = Math.floor(s * 30), e = a.env[Math.min(i, a.env.length - 1)] ?? 0, e2 = a.env[Math.min(i + 1, a.env.length - 1)] ?? 0;
  return clamp01(lerp(e, e2, s * 30 - i) * 1.1);
};
const talking = (ids: string[], t: number) => ids.reduce((m, k) => Math.max(m, talkOf(k, t)), 0);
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
const KICKS: [number, number][] = [];
const kickAt = (t: number) => KICKS.reduce((s, [k, a]) => { const f = Math.round((t - k) * 30); return f >= 0 && f < 8 ? s + a * (f % 2 ? -1 : 1) * (1 - f / 8) : s; }, 0);

// the floating information (scene 1): misbahas, sales, bidders, quantities, revenue, sums
type Bit = { kind: "m" | "t"; s?: string; col?: string; c?: [string, string, string] };
const BITS: Bit[] = [
  { kind: "m", c: ["#ffe3a3", "#f59e0b", "#7c2d12"] }, { kind: "t", s: "12,400 د.إ", col: "#ffd34d" }, { kind: "t", s: "مزاود ١٢" }, { kind: "t", s: "×33", col: "#5eead4" },
  { kind: "t", s: "+1,500", col: "#34c759" }, { kind: "m", c: ["#ffb3a8", "#c0392b", "#5a1010"] }, { kind: "t", s: "2,220 − 220 = ؟", col: "#ffffff" }, { kind: "t", s: "فاتورة 0157" },
  { kind: "t", s: "مزاود ٣" }, { kind: "m", c: ["#d9f2e3", "#2f6b4f", "#123a28"] }, { kind: "t", s: "15%", col: "#ff9f0a" }, { kind: "t", s: "−600", col: "#ff5a5a" },
  { kind: "t", s: "عدد 45", col: "#5eead4" }, { kind: "m", c: ["#ffd9a0", "#d9822b", "#5a2a0c"] }, { kind: "t", s: "مزاود ٢٧" }, { kind: "t", s: "3,100 د.إ", col: "#ffd34d" },
  { kind: "t", s: "؟", col: "#ffd34d" }, { kind: "m", c: ["#e5e5ea", "#2b2b31", "#000000"] }, { kind: "t", s: "9 ملم", col: "#5eead4" }, { kind: "t", s: "+850", col: "#34c759" },
  { kind: "t", s: "مزاود ٨" }, { kind: "t", s: "∑ ؟", col: "#ffffff" },
  { kind: "t", s: "10 ملم", col: "#5eead4" }, { kind: "t", s: "12 ملم", col: "#5eead4" }, { kind: "m", c: ["#ffe3a3", "#f59e0b", "#7c2d12"] }, { kind: "t", s: "عدد 33", col: "#5eead4" },
  { kind: "t", s: "+2,750", col: "#34c759" }, { kind: "t", s: "مزاود ١٩" }, { kind: "t", s: "8 ملم", col: "#5eead4" }, { kind: "t", s: "7,900 د.إ", col: "#ffd34d" },
];

async function main() {
  await (document as any).fonts.ready; await loadUiAssets();
  const scale = parseFloat(new URLSearchParams(location.search).get("s") || "1");
  const e = new Engine(document.getElementById("c") as HTMLCanvasElement, scale);
  const set = buildSet(); addEp7(set); e.scene.add(set.root); set.root.updateMatrixWorld(true);
  const BASE = { lit: TONE.uLitCol.value.clone(), shade: TONE.uShadeCol.value.clone(), lift: TONE.uShadeLift.value.clone() };
  const DIGI = { lit: new THREE.Vector3(0.75, 1.05, 1.12), shade: new THREE.Vector3(0.22, 0.36, 0.44), lift: new THREE.Vector3(0.0, 0.03, 0.04) };
  const screenTex = (mesh: THREE.Mesh, w: number, h: number) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    (mesh.material as THREE.MeshBasicMaterial).map = t; (mesh.material as THREE.MeshBasicMaterial).needsUpdate = true;
    return { g: c.getContext("2d")!, t };
  };
  const LAP = screenTex(set.screens.laptop, 2400, 1500);
  LAP.g.setTransform(1.5, 0, 0, 1.5, 0, 0);
  const L = set.screens.laptop;
  const frameRegion = (x0: number, y0: number, x1: number, y1: number, wFrac: number, fov = 34) => {
    const gw = (L.geometry as THREE.PlaneGeometry).parameters.width, gh = (L.geometry as THREE.PlaneGeometry).parameters.height;
    const lx = (((x0 + x1) / 2) / 1600 - 0.5) * gw, ly = (0.5 - ((y0 + y1) / 2) / 1000) * gh, rw = ((x1 - x0) / 1600) * gw;
    const c = L.localToWorld(new THREE.Vector3(lx, ly, 0)), n = new THREE.Vector3(0, 0, 1).applyQuaternion(L.getWorldQuaternion(new THREE.Quaternion()));
    const hf = 2 * Math.atan(Math.tan((fov * Math.PI) / 360) * (W / H)), d = rw / wFrac / (2 * Math.tan(hf / 2));
    return { pos: c.clone().addScaledVector(n, d).add(V(0, 0.01, 0)), look: c };
  };
  const rPanel = frameRegion(16, 16, 516, 984, 0.86), rLow = frameRegion(30, 700, 500, 984, 0.98), rMsgs = frameRegion(20, 560, 512, 880, 1.0);
  const LAPW = new THREE.Vector3(); L.getWorldPosition(LAPW);

  const cards = { owner: new Card(e.scene), assist: new Card(e.scene, 2, 0.93) };
  const fx = Array.from({ length: 6 }, () => new Card(e.scene, 1, 0.35, false));
  fx.forEach((f) => { f.mesh.castShadow = false; f.shadow.visible = false; });
  // floating bits: drawn once (paper style), redrawn once in the teal digital style at the freeze
  const bits = BITS.map(() => new Card(e.scene, 1, 0.2, false));
  const orb = new Card(e.scene, 1, 0.5, false); orb.mesh.castShadow = false; orb.shadow.visible = false;
  bits.forEach((b) => { b.mesh.castShadow = false; b.shadow.visible = false; });
  const drawBits = (digital: boolean) => bits.forEach((c, i) => c.draw((p: any) => {
    const b = BITS[i], g: CanvasRenderingContext2D = p.g;
    if (digital) { g.shadowColor = "rgba(45,212,191,.9)"; g.shadowBlur = 40; }
    if (b.kind === "m") {
      g.fillStyle = digital ? "rgba(6,60,56,.75)" : "#fffdf7"; g.strokeStyle = digital ? "#5eead4" : "#241726"; g.lineWidth = 14;
      g.beginPath(); g.roundRect(110, 280, 380, 420, 50); g.fill(); g.stroke(); g.shadowBlur = 0;
      const c = digital ? ["#ccfbf1", "#2dd4bf", "#0f766e"] as [string, string, string] : b.c!; misbahaIcon(g, 300, 450, 130, ...c);
    } else {
      const s = b.s!; g.font = `bold ${s.length > 8 ? 120 : 190}px Plex, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.direction = "rtl";
      const w = g.measureText(s).width + 80;
      g.fillStyle = digital ? "rgba(6,60,56,.8)" : "#241726"; g.strokeStyle = digital ? "#5eead4" : "#fffdf7"; g.lineWidth = 10;
      g.beginPath(); g.roundRect(300 - w / 2, 400, w, 240, 60); g.fill(); g.stroke(); g.shadowBlur = 0;
      g.fillStyle = digital ? "#ccfbf1" : (b.col ?? "#ffffff"); g.fillText(s, 300, 525);
    }
  }));
  drawBits(false); let bitsDigital = false;

  const OD = V(0.5, 0, -2.15), SA = V(-1.0, 0, -1.25);
  const C = V(OD.x, 1.48, OD.z + 0.62); // the single glowing point everything collapses into
  KEYS = [
    // 1 — the hook: extreme close-up on his face as the first bits slam in, then fast varied angles
    { t: B.ECU, pos: V(0.52, 1.4, -1.42), look: V(0.5, 1.37, -2.15), fov: 30, cInf: 14, creep: 0.14 },
    { t: B.LOW, cut: true, pos: V(1.5, 1.15, -0.95), look: V(0.5, 1.5, -2.15), fov: 40, roll: 0.06, cInf: 10, creep: 0.05 },
    { t: B.LOW + 0.05, dur: 1.25, pos: V(-0.55, 1.2, -0.85), look: V(0.5, 1.5, -2.15), fov: 42, roll: -0.05, cInf: 10 },
    { t: B.TOP, cut: true, pos: V(0.5, 3.1, -1.35), look: V(0.5, 1.0, -2.15), fov: 52, roll: 0.35, cInf: 6, creep: 0.06 },
    { t: B.TOP + 0.05, dur: 1.2, pos: V(0.5, 3.0, -1.4), look: V(0.5, 1.0, -2.15), fov: 50, roll: -0.25, cInf: 6 },
    { t: B.DUTCH, cut: true, pos: V(-0.3, 1.45, -0.95), look: V(0.5, 1.45, -2.15), fov: 36, roll: 0.14, cInf: 12, creep: 0.13 },
    { t: B.EYES, cut: true, pos: V(0.5, 1.36, -1.5), look: V(0.5, 1.34, -2.15), fov: 24, cInf: 16, creep: 0.1 },
    { t: T0.o1, cut: true, pos: V(0.6, 1.2, -1.05), look: V(0.5, 1.55, -2.15), fov: 38, roll: 0.05, cInf: 12, creep: 0.08 },
    // 2 — frozen time: orbit around him while the AI speaks, then everything collapses into one point; push into it
    { t: B.FREEZE, cut: true, pos: V(1.35, 1.5, -0.55), look: V(0.5, 1.4, -2.15), fov: 44, cInf: 6, creep: 0 },
    { t: B.FREEZE + 0.05, dur: 3.3, pos: V(-0.45, 1.62, -0.6), look: V(0.5, 1.4, -2.15), fov: 44, cInf: 6, creep: 0 },
    { t: B.CONV, dur: 0.9, pos: V(0.5, 1.5, 0.15), look: C, fov: 46, cInf: 5, creep: 0 },
    { t: B.PUSH, dur: 1.0, pos: V(C.x, C.y, C.z + 0.22), look: C, fov: 40, cInf: 0, creep: 0 },
    { t: B.POV0, cut: true, pos: rPanel.pos, look: rPanel.look, fov: 34, cInf: 0, creep: 0.004 },
    // 3 — the questions: him asking (a new angle each time), the voice input, then the panel
    { t: B.Q1, cut: true, pos: V(0.56, 1.5, -0.7), look: V(0.5, 1.42, -2.15), fov: 34, cInf: 13, creep: 0.07 },
    { t: B.Q1POV, cut: true, pos: rLow.pos, look: rLow.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.Q1SENT - 0.05, dur: 0.4, pos: rMsgs.pos, look: rMsgs.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.Q1ANS, cut: true, pos: rMsgs.pos, look: rMsgs.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.Q2, cut: true, pos: V(1.3, 1.42, -0.85), look: V(0.6, 1.4, -2.15), fov: 36, roll: -0.03, cInf: 13, creep: 0.07 },
    { t: B.Q2POV, cut: true, pos: rLow.pos, look: rLow.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.Q2SENT - 0.05, dur: 0.4, pos: rMsgs.pos, look: rMsgs.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.Q2ANS, cut: true, pos: rMsgs.pos, look: rMsgs.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.Q3, cut: true, pos: V(0.62, 1.18, -1.0), look: V(0.5, 1.52, -2.15), fov: 38, roll: 0.04, cInf: 12, creep: 0.07 },
    { t: B.Q3POV, cut: true, pos: rLow.pos, look: rLow.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.Q3SENT - 0.05, dur: 0.4, pos: rMsgs.pos, look: rMsgs.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.Q3ANS, cut: true, pos: rMsgs.pos, look: rMsgs.look, fov: 34, cInf: 0, creep: 0.004 },
    // 4 — back in the shop: track Salloum in, his surprise, the coffee, «ما عرفت…» (sip) «سألت!», his face
    { t: B.OFFICE, cut: true, pos: V(-1.7, 1.5, 1.4), look: V(-1.1, 1.1, -1.8), fov: 52, cInf: 5, creep: 0 },
    { t: B.OFFICE + 0.05, dur: 1.0, pos: V(-0.4, 1.5, 1.4), look: V(-0.4, 1.1, -1.8), fov: 52, cInf: 5, creep: 0.02 },
    { t: B.SAL, cut: true, pos: V(-0.85, 1.4, 0.05), look: V(-1.0, 1.25, -1.25), fov: 40, cInf: 12, creep: 0.05 },
    { t: B.SIP, cut: true, pos: V(0.55, 1.34, -0.75), look: V(0.5, 1.12, -2.15), fov: 38, cInf: 12, creep: 0.04 },
    { t: B.ASKED - 0.02, cut: true, pos: V(0.52, 1.38, -1.15), look: V(0.5, 1.22, -2.15), fov: 34, roll: -0.02, cInf: 14, creep: 0.08 },
    { t: B.REACT, cut: true, pos: V(-0.95, 1.42, -0.25), look: V(-1.0, 1.3, -1.25), fov: 34, roll: 0.04, cInf: 13, creep: 0.08 },
  ];
  KICKS.push([0.05, 0.02], [B.LOW, 0.015], [B.TOP, 0.012], [B.DUTCH, 0.015], [B.EYES, 0.02], [T0.o1, 0.03], [T0.o1 + 0.6, 0.02], [B.FREEZE, 0.025], [B.ASKED, 0.012], [B.REACT, 0.025]);

  const $ = (id: string) => document.getElementById(id)!;
  const capEl = $("cap"), capWho = $("capwho"), capTxt = $("captxt");
  const chunks: { t0: number; t1: number; who: string; s: string; id: string }[] = [];
  for (const Ln of LINES) {
    const parts = Ln.text.split("|").map((x) => x.trim()), tot = parts.reduce((a, b) => a + b.length, 0), d = vo[Ln.id].dur * 0.96;
    let acc = 0; parts.forEach((s) => { const a = T0[Ln.id] + (acc / tot) * d; acc += s.length; chunks.push({ t0: a, t1: T0[Ln.id] + (acc / tot) * d, who: Ln.who, s, id: Ln.id }); });
  }
  // the assistant mark in the hologram headers
  document.querySelectorAll(".mk").forEach((el) => { const c = document.createElement("canvas"); c.width = c.height = 192; c.style.cssText = "width:96px;height:96px;border-radius:50%;box-shadow:0 0 50px rgba(45,212,191,.55)"; el.replaceWith(c); c.classList.add("mkc"); });
  const mkcs = Array.from(document.querySelectorAll<HTMLCanvasElement>(".mkc"));
  const pfx = ($("pfx") as HTMLCanvasElement).getContext("2d")!;
  const pose = (who: Who, o: GulfOpts) => (p: any) => drawGulf(p, who, o);
  const sentAt = [B.Q1SENT, B.Q2SENT, B.Q3SENT], ansAt = [B.Q1ANS, B.Q2ANS, B.Q3ANS], qAt = [B.Q1, B.Q2, B.Q3], holoAt = HOLO.map((h) => h[0]);

  (window as any).renderAt = (t: number) => {
    const cam = camAt(t), k = kickAt(t);
    e.cam.position.copy(cam.pos); e.cam.up.set(Math.sin(cam.roll + k), Math.cos(cam.roll + k), 0);
    e.cam.lookAt(cam.look); e.cam.fov = cam.fov; e.cam.updateProjectionMatrix();
    e.lens.focus = Math.max(0.3, cam.pos.distanceTo(cam.look)); e.lens.cInf = cam.cInf;
    // lighting: warm office → cool digital at the freeze → warm again back in the office
    const dg = P(t, B.FREEZE, B.FREEZE + 0.6) * (1 - P(t, B.OFFICE - 0.01, B.OFFICE));
    TONE.uLitCol.value.lerpVectors(BASE.lit, DIGI.lit, dg); TONE.uShadeCol.value.lerpVectors(BASE.shade, DIGI.shade, dg); TONE.uShadeLift.value.lerpVectors(BASE.lift, DIGI.lift, dg);
    // ---- the laptop: the assistant panel ----
    const msgs: Msg8[] = []; let status: string | null = null, rec = 0;
    QA.forEach((qa, i) => {
      if (t >= qAt[i] && t < sentAt[i]) rec = P(t, qAt[i], sentAt[i]);
      if (t >= sentAt[i]) msgs.push({ role: "user", text: qa.q });
      if (t >= sentAt[i] && t < ansAt[i]) status = qa.status;
      if (t >= ansAt[i]) msgs.push({ role: "ai", text: qa.a, k: P(t, ansAt[i], ansAt[i] + 0.7) });
    });
    drawAssist8(LAP.g, { msgs: msgs.slice(-3), status, rec, t, open: eo(P(t, B.POV0 - 0.05, B.POV0 + 0.3)) });
    LAP.t.needsUpdate = true;
    const pov = t >= B.POV0 && t < B.OFFICE && !(t >= B.Q1 && t < B.Q1POV) && !(t >= B.Q2 && t < B.Q2POV) && !(t >= B.Q3 && t < B.Q3POV);
    // ---- the owner (أبو راشد) ----
    {
      const tO = talking(["o1", "q1", "q2", "q3", "o2"], t);
      let o: GulfOpts = { expr: "smile", talk: tO, blink: blinkOf(3, t), facing: 0 };
      let y = 0;
      if (t < T0.o1) o = { ...o, expr: t < B.TOP ? "nervous" : t < B.EYES ? "pained" : "shock", L: { a: "hip", b: "shrug", k: P(t, 2.5, 3.0) }, R: { a: "hip", b: "shrug", k: P(t, 2.5, 3.0) }, look: Math.sin(t * 3) > 0 ? 1 : -1, headTilt: 3 * Math.sin(t * 5) };
      else if (t < B.FREEZE) o = { ...o, expr: "shock", L: { a: "hands_up" }, R: { a: "hands_up" }, bounce: 0.2 * Math.abs(Math.sin((t - T0.o1) * 7)) };
      else if (t < B.PUSH) o = { ...o, expr: "shock", L: { a: "hands_up" }, R: { a: "hands_up" }, blink: 0, talk: 0, bounce: 0.2 * Math.abs(Math.sin((B.FREEZE - T0.o1) * 7)) };
      else if (t < B.OFFICE) { const ask = [B.Q1, B.Q2, B.Q3].findIndex((q) => t >= q && t < q + 1.15); o = { ...o, expr: ask === 1 ? "smile" : ask === 2 ? "grin" : "smile", L: { a: "hip", b: "explain", k: ask === 2 ? 1 : 0 }, R: { a: "type" }, facing: 1, look: 1, headTilt: ask === 1 ? -5 : 0 }; }
      else { // relaxed, seated behind the desk with his coffee
        y = -0.14; const sip = t > T0.o2 + 1.2 && t < B.ASKED - 0.1;
        o = { ...o, expr: t < T0.o2 ? "smile_closed" : sip ? "smile_closed" : t < B.ASKED ? "smile" : "grin", headTilt: t >= B.ASKED ? 6 : 0, L: { a: "hip" }, R: { a: sip ? "fist" : "phone" }, propR: "finjan", facing: -1, talk: sip ? 0 : tO };
      }
      const show = !pov && t >= 0 && !(t >= B.REACT && t < CLIP_AT) && !(t >= B.SAL && t < B.SIP);
      cards.owner.draw(pose(OWNER, o)); cards.owner.place(OD.x, y, OD.z, e.cam, show);
    }
    // ---- Salloum (سلّوم) ----
    {
      const tA = talkOf("a1", t);
      const walk = P(t, B.OFFICE, B.OFFICE + 0.9);
      const at = V(lerp(-2.6, SA.x, walk), 0, lerp(-0.9, SA.z, walk));
      let o: GulfOpts = { expr: "neutral", talk: tA, blink: blinkOf(5, t), facing: 1, walking: walk > 0 && walk < 1, walk: t * 1.6, L: { a: "hug" }, R: { a: "hug" }, propL: "papers" };
      if (t > B.OFFICE + 0.9) o = { ...o, expr: t < T0.a1 ? "shock" : t < B.SIP ? "relief_open" : t < B.REACT ? "neutral" : "dazed", headTilt: t >= B.REACT ? -8 : 0, L: { a: t < B.ASKED ? "hands_up" : "hug" }, R: { a: t < B.ASKED ? "hands_up" : "hug" }, propL: t < B.ASKED ? null : "papers", glassesOff: t >= B.REACT ? eo(P(t, B.REACT + 0.1, B.REACT + 0.3)) * 0.7 : 0 };
      cards.assist.draw(pose(ASSIST, o)); cards.assist.place(at.x, 0, at.z, e.cam, t >= B.OFFICE && !pov);
    }
    // ---- the floating bits ----
    if (t >= B.FREEZE && !bitsDigital) { drawBits(true); bitsDigital = true; } else if (t < B.FREEZE && bitsDigital) { drawBits(false); bitsDigital = false; }
    const tf = Math.min(t, B.FREEZE), phase = 0.7 * tf + 0.11 * tf * tf;
    bits.forEach((c, i) => {
      const born = i < 3 ? 0.04 + i * 0.1 : 0.3 + i * 0.085, pop = eo(P(t, born, born + 0.2));
      const a = i * 2.4 + phase * (0.8 + (i % 4) * 0.12) * (i % 2 ? 1 : -1), r = i < 4 ? lerp(0.3, 0.7 + (i % 5) * 0.15, P(t, 0.8, 1.6)) : 0.7 + (i % 5) * 0.15;
      let p = V(OD.x + Math.cos(a) * r, i < 4 ? lerp(1.25 + (i % 2) * 0.25, 0.75 + ((i * 7) % 11) * 0.13, P(t, 0.8, 1.6)) : 0.75 + ((i * 7) % 11) * 0.13 + 0.08 * Math.sin(tf * 2 + i), OD.z + 0.05 + Math.sin(a) * r * 0.45);
      if (i < 4) { const ecu = 1 - P(t, B.LOW - 0.05, B.LOW); if (ecu > 0) p = p.lerp(V(OD.x + (i % 2 ? 0.105 : -0.105) + 0.015 * Math.sin(t * 9 + i), (i < 2 ? 1.43 : 1.24) + 0.015 * Math.cos(t * 7 + i), OD.z + 0.14), ecu); }
      // after the freeze: a slow drift, then a spiral into the single glowing point
      const conv = glide(P(t, B.CONV + (i % 9) * 0.035, B.CONV + 0.75 + (i % 9) * 0.035));
      if (conv > 0) { const d = p.clone().sub(C), ang = conv * 2.6; const rx = d.x * Math.cos(ang) - d.z * Math.sin(ang), rz = d.x * Math.sin(ang) + d.z * Math.cos(ang); p = V(C.x + rx * (1 - conv), C.y + d.y * (1 - conv), C.z + rz * (1 - conv)); }
      c.mesh.scale.setScalar(Math.max(0.001, pop * (i < 4 ? lerp(0.45, 1, P(t, B.LOW - 0.05, B.LOW)) : 1) * (1 - conv) * (t >= B.FREEZE && t < B.CONV ? 1 + 0.04 * Math.sin(t * 6 + i) : 1)));
      c.place(p.x, p.y, p.z, e.cam, t >= born && conv < 1 && !pov && t < B.POV0);
    });
    // the glowing point: born as the bits arrive, becomes the assistant's mark; the camera flies into it
    const ok = eo(P(t, B.CONV + 0.3, B.ORB + 0.2)), og = P(t, B.ORB, B.POV0);
    orb.draw((p: any) => { const g: CanvasRenderingContext2D = p.g;
      const R0 = 70 + 160 * og, gr = g.createRadialGradient(300, 500, 0, 300, 500, 300); gr.addColorStop(0, "rgba(220,255,250,1)"); gr.addColorStop(0.25, "rgba(94,234,212,.85)"); gr.addColorStop(1, "rgba(20,184,166,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(300, 500, 300, 0, 7); g.fill();
      if (og > 0) { g.globalAlpha = Math.min(1, og * 3); aiMark(g, 300, 500, R0 * 0.75, t, true); g.globalAlpha = 1; } });
    orb.mesh.scale.setScalar(Math.max(0.001, ok * (0.6 + 0.25 * og)));
    orb.place(C.x, C.y - 0.5 * 0.5 * (0.6 + 0.25 * og) * ok + 0.0, C.z, e.cam, ok > 0 && t < B.POV0);
    // ---- effects ----
    fx.forEach((f) => f.place(0, -50, 0, e.cam, false));
    let fi = 0;
    const fxAt = (draw: (p: any) => void, x: number, y: number, z: number, sc = 1) => { const f = fx[fi++]; if (!f) return; f.draw(draw); f.mesh.scale.setScalar(sc); f.place(x, y, z, e.cam, true); };
    if (t > 2.6 && t < B.FREEZE) fxAt((p) => fxSweat(p), OD.x - 0.25, 1.62, OD.z + 0.2, 0.5);
    if (t > T0.o1 && t < B.FREEZE) fxAt((p) => fxText(p, "!!", "#ff5a5a", 260), OD.x + 0.35, 1.85, OD.z + 0.1, 0.45);
    if (t >= B.ASKED && t < B.REACT) fxAt((p) => fxSparkle(p, t * 3, "#fde68a"), OD.x, 1.05, OD.z + 0.1, 0.9);
    if (t >= B.REACT && t < CLIP_AT) fxAt((p) => fxQuestion(p), SA.x + 0.28, 1.9, SA.z + 0.1, 0.4 * eo(P(t, B.REACT + 0.1, B.REACT + 0.25)));
    e.render();

    // ---- overlays ----
    const ch = chunks.find((c) => t >= c.t0 - 0.05 && t < c.t1 + 0.15);
    const holoK = HOLO.reduce((m, [h, , e2]) => Math.max(m, P(t, h, h + 0.2) * (1 - P(t, e2 - 0.12, e2))), 0);
    if (ch && t < CLIP_AT) {
      capEl.style.opacity = "1"; capTxt.textContent = ch.s; capWho.textContent = ch.who; capWho.style.display = ch.who ? "inline-block" : "none";
      capWho.style.background = ch.id === "ai" ? "#14b8a6" : ch.id[0] === "a" ? "#c2410c" : "#0f766e";
    } else capEl.style.opacity = "0";
    $("tint").style.opacity = String(0.9 * dg * (pov ? 0 : 1));
    $("vig").style.opacity = pov || holoK > 0 ? "0" : "1";
    const rays = $("rays"), rk = P(t, B.CONV + 0.3, B.ORB) * (1 - P(t, B.POV0 - 0.05, B.POV0 + 0.1)); rays.style.opacity = String(rk); rays.style.transform = `translate(-50%,-50%) rotate(${t * 25}deg) scale(${1 + P(t, B.PUSH, B.POV0) * 1.5})`;
    const por = $("portal"), pk = P(t, B.POV0 - 0.3, B.POV0); por.style.opacity = String(pk > 0 ? 1 - P(t, B.POV0, B.POV0 + 0.35) : 0); por.style.clipPath = `circle(${pk * 120}% at 50% 45%)`;
    $("digital").style.opacity = String(dg * (pov || holoK > 0 ? 0 : 1) * (0.55 + 0.1 * Math.sin(t * 2)));
    const sc = $("scan"); const sk = P(t, B.FREEZE, B.FREEZE + 0.7); sc.style.opacity = String(sk > 0 && sk < 1 ? 1 : 0); sc.style.top = `${lerp(-220, 1920, sk)}px`;
    $("flash").style.opacity = String(Math.max(0, 0.7 * (1 - Math.abs(t - B.FREEZE) / 0.12), 0.3 * (1 - Math.abs(t - B.LOW) / 0.08), 0.3 * (1 - Math.abs(t - B.TOP) / 0.08), 0.3 * (1 - Math.abs(t - B.DUTCH) / 0.08), 0.3 * (1 - Math.abs(t - B.EYES) / 0.08), ...holoAt.map((h) => 0.35 * (1 - Math.abs(t - h) / 0.12)), ...HOLO.map(([h, an]) => 0.4 * (1 - Math.abs(t - h - an) / 0.1))));
    // the answer lifts out of the panel, large
    const ai = ansAt.findIndex((a, i) => t >= a && t < (i < 2 ? qAt[i + 1] : B.OFFICE)), ansEl = $("ans");
    if (ai >= 0) {
      const u = t - ansAt[ai], k2 = eo(P(u, 0.15, 0.5)), out = P(t, (ai < 2 ? qAt[ai + 1] : B.OFFICE) - 0.2, ai < 2 ? qAt[ai + 1] : B.OFFICE);
      $("anstxt").innerHTML = QA[ai].a.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>"); ansEl.style.opacity = String(k2 * (1 - out));
      ansEl.style.transform = `translate(-50%,-50%) translateY(${(1 - k2) * 380}px) scale(${lerp(0.55, 1, k2)})`; $("dimpov").style.opacity = String(0.55 * k2 * (1 - out));
      const amk = ($("ansmk") as HTMLCanvasElement).getContext("2d")!; amk.clearRect(0, 0, 120, 120); aiMark(amk, 60, 60, 60, t);
    } else { ansEl.style.opacity = "0"; $("dimpov").style.opacity = "0"; }
    // the hook (sound off): «ضايع بين الأرقام؟»
    const hk = $("hook"), hk1 = eo(P(t, 0.05, 0.22)) * (1 - P(t, B.EYES - 0.15, B.EYES)); hk.style.opacity = String(hk1);
    hk.style.transform = `translate(-50%,0) scale(${lerp(1.6, 1, eo(P(t, 0.05, 0.22)))}) rotate(${-3 + 1.2 * Math.sin(t * 14) * (t > 1.9 ? 1 : 0.3)}deg)`;
    // the question chip (what he asked, while he speaks)
    const qEl = $("q"), qi = qAt.findIndex((q, i) => t >= q && t < sentAt[i] + 0.3);
    if (qi >= 0) { qEl.textContent = "🎙 " + QA[qi].q; const qk = eo(P(t, qAt[qi] + 0.1, qAt[qi] + 0.35)) * (1 - P(t, sentAt[qi], sentAt[qi] + 0.3)); qEl.style.opacity = String(pov ? 0 : qk); qEl.style.transform = `translate(-50%,0) scale(${lerp(0.85, 1, qk)})`; }
    else qEl.style.opacity = "0";
    // ---- the holograms: one distinct analysis per question ----
    const holo = $("holo"); holo.style.opacity = String(holoK);
    if (holoK > 0) {
      const hi = HOLO.findIndex(([h, , e2]) => t >= h - 0.05 && t < e2 + 0.05), u = t - holoAt[hi], AN = HOLO[hi][1];
      mkcs.forEach((c) => { const g = c.getContext("2d")!; g.clearRect(0, 0, 192, 192); aiMark(g, 96, 96, 96, t, u < 0.9); });
      // particles streaming toward the centre
      pfx.clearRect(0, 0, 1080, 1920);
      for (let i = 0; i < 90; i++) {
        const a = i * 2.399, ph = (u * 0.6 + (i * 0.137) % 1) % 1, r = 1100 * (1 - ph);
        const x = 540 + Math.cos(a) * r * 0.6, y = 900 + Math.sin(a) * r;
        pfx.fillStyle = `rgba(94,234,212,${0.15 + 0.6 * ph})`; pfx.beginPath(); pfx.arc(x, y, 2 + 3 * ph, 0, 7); pfx.fill();
      }
      const res = eo(P(u, AN, AN + 0.3));
      ["h1", "h2", "h3"].forEach((id, j) => { const el = $(id); el.style.opacity = String(j === hi ? 1 - res : 0); el.style.transform = `translateY(${(1 - eo(P(u, 0, 0.3))) * 60}px) scale(${1 - 0.15 * res})`; el.style.filter = `blur(${res * 8}px)`; });
      ["r1", "r2", "r3"].forEach((id, j) => { const el = $(id); el.style.opacity = String(j === hi ? res : 0); el.style.transform = `translate(-50%,-50%) scale(${lerp(0.7, 1, res) + 0.03 * Math.max(0, u - AN - 0.3)})`; });
      if (hi === 2) { const m1 = eo(P(u, AN, AN + 0.3)), m2 = eo(P(u, AN + 0.45, AN + 0.75));
        $("m1").style.opacity = String(m1); $("m1").style.transform = `translateX(${(1 - m1) * 200}px)`; $("m2").style.opacity = String(m2); $("m2").style.transform = `translateX(${(1 - m2) * -200}px)`;
        $("mv1").textContent = String(Math.round(48 * eo(P(u, AN, AN + 0.4)))); $("mv2").textContent = Math.round(9850 * eo(P(u, AN + 0.45, AN + 0.9))).toLocaleString("en-US"); }
      if (hi === 0) document.querySelectorAll<HTMLElement>("#h1 .brow").forEach((r, i) => {
        const kk = eo(P(u, 0.05 + i * 0.07, 0.3 + i * 0.07)); r.style.opacity = String(kk); r.style.transform = `translateX(${(1 - kk) * -80}px) scale(${i === 0 ? 1 + 0.04 * eo(P(u, 0.7, 0.85)) : 1})`;
        const bar = r.querySelector<HTMLElement>(".bb i")!; bar.style.width = `${+bar.dataset.w! * eo(P(u, 0.2 + i * 0.05, 0.75 + i * 0.05))}%`;
        r.classList.toggle("top", i === 0 && u > 0.7); const cr = r.querySelector<HTMLElement>(".crown"); if (cr) cr.style.opacity = String(eo(P(u, 0.7, 0.85)));
      });
      if (hi === 1) document.querySelectorAll<HTMLElement>("#h2 .inv").forEach((r, i) => {
        // cards drop in shuffled, then sort biggest first; the late ones turn red
        const kk = eo(P(u, 0.05 + i * 0.07, 0.3 + i * 0.07)), from = [2, 0, 1][i], sort = glide(P(u, 0.35, 0.65));
        r.style.opacity = String(kk); r.style.transform = `translateY(${(from - i) * 170 * (1 - sort) + (1 - kk) * 60}px)`;
        r.classList.toggle("late", i < 2 && u > 0.7); (r.querySelector(".b") as HTMLElement).style.opacity = String(eo(P(u, 0.65, 0.8)));
      });
      if (hi === 2) {
        const c = eo(P(u, 0.1, 0.9)); $("k1").textContent = String(Math.round(48 * c)); $("k2").textContent = Math.round(9850 * c).toLocaleString("en-US");
        document.querySelectorAll<HTMLElement>("#h3 .bars div").forEach((b, i) => { b.style.height = `${+b.dataset.h! * eo(P(u, 0.1 + i * 0.08, 0.6 + i * 0.08)) * 0.85}%`; });
      }
    }
  };
  (window as any).TOTAL = TOTAL; (window as any).CLIP_AT = CLIP_AT; (window as any).CTA_AT = CTA_AT; (window as any).T0 = T0; (window as any).B = B;
  (window as any).ready = true;
}
main();
