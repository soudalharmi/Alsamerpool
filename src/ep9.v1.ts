// AL CONTROL — «المحقق» (the detective): أبو راشد investigates three "cases" about his auction (top buyer, late payers,
// pieces sold + profit) at a noir evidence board and desk; سلّوم asks why he doesn't just ask الكنترول; the assistant
// answers all three in seconds; the folders get stamped «CASE CLOSED»; «ما عرفت… سألت!». Same engine, cast and set as
// episodes 5–8, relit at night by a desk lamp. Assistant screens are the real ones; answers are illustrative.
import * as THREE from "three";
import { Engine, Card, W, H } from "./engine";
import { buildSet } from "./world";
import { addEp7 } from "./world7";
import { addEp9, drawFolder, drawCaseBoard } from "./world9";
import { drawGulf, OWNER, ASSIST, Who, GulfOpts, fxPaper, fxQuestion, fxSparkle, fxSweat } from "./lib/gulf";
import { loadUiAssets, drawAssist8, aiMark, misbahaIcon, Msg8 } from "./ui";
import VO from "./vo9.json";

const VD = VO as Record<string, { dur: number; env: number[] }>;
// =====================================================================================================
// TIMELINE (s) — derived from the recorded lines
// =====================================================================================================
export const T0: Record<string, number> = { o1: 2.3 };
const CASE1 = T0.o1 + VD.o1.dur + 0.25; T0.c1 = CASE1 + 0.2;
const LENS = T0.c1 + 1.9;
T0.s1 = T0.c1 + VD.c1.dur + 0.35;
const CASE2 = T0.s1 + VD.s1.dur + 0.5; T0.c2 = CASE2 + 0.15;
const CASE3 = T0.c2 + VD.c2.dur + 0.65; T0.c3 = CASE3 + 0.15;
const AI = T0.c3 + VD.c3.dur + 0.6;
const SEQ = [AI + 0.7, AI + 0.7 + 3.3, AI + 0.7 + 6.6];
const CLOSED = SEQ[2] + 3.3;
T0.s2 = CLOSED + 1.8;
T0.o2 = T0.s2 + VD.s2.dur + 0.3;
const ASKED = T0.o2 + 2.23;
export const CLIP_AT = ASKED + 1.1;
T0.n1 = CLIP_AT + 0.2;
export const CTA_AT = CLIP_AT + 106 / 30 + 0.1;
export const TOTAL = CTA_AT + 2.2;
const B = {
  CU: T0.o1 - 0.05, CASE1, LENS, SAL1: T0.s1 - 0.05, PAUSE: T0.s1 + VD.s1.dur, CASE2, EX2: T0.c2 + 1.6, POINT2: T0.c2 + VD.c2.dur + 0.05,
  CASE3, OVER: T0.c3 + 1.7, POINT3: T0.c3 + VD.c3.dur + 0.05, AI, SEQ0: SEQ[0], SEQ1: SEQ[1], SEQ2: SEQ[2],
  CLOSED, WIDE6: CLOSED + 1.6, SAL2: T0.s2 - 0.05, SIP: T0.o2 - 0.25, ASKED, REACT: ASKED + 0.55,
};
const LINES: { id: string; who: string; text: string }[] = [
  { id: "o1", who: "أبو راشد", text: "عندي ثلاث قضايا.. | لازم أحلّها!" },
  { id: "c1", who: "أبو راشد", text: "القضية الأولى.. | منو أكثر مزاود اشترى مني هالشهر؟" },
  { id: "s1", who: "سلّوم", text: "بو راشد، ليش ما تسأل الكنترول؟" },
  { id: "c2", who: "أبو راشد", text: "والقضية الثانية.. | منو المشترين المتأخرين في الدفع؟" },
  { id: "c3", who: "أبو راشد", text: "والقضية الثالثة.. | كم عدد القطع اللي بعناها هالشهر، | وكم أرباحنا؟" },
  { id: "s2", who: "سلّوم", text: "بو راشد، كيف عرفت كل هالمعلومات؟" },
  { id: "o2", who: "أبو راشد", text: "ما عرفت… | سألت!" },
];
const QA = [
  { q: "منو أكثر مزاود اشترى مني هالشهر؟", status: "أعمل على طلبك…", a: "أكثر مشترٍ هالشهر **مشتري ١**: اشترى **7 مسابيح** بمجموع **12,400 د.إ**." },
  { q: "منو المشترين المتأخرين في الدفع؟", status: "أراجع المشترين…", a: "عندك **3 مشترين** عليهم فواتير غير مدفوعة، الأكبر أولاً: **مشتري ٤** 2,300 د.إ (متأخرة)، **مشتري ٢** 1,150 د.إ (متأخرة)، مشتري ٥ 600 د.إ." },
  { q: "كم عدد القطع اللي بعناها هالشهر وكم أرباحنا؟", status: "أحسب المبيعات…", a: "هالشهر بعنا **48 قطعة**، وصافي الربح **9,850 د.إ**." },
];
// inside each 3.3 s sequence: the question is sent (0), status (0.1–0.6), result card (0.6–1.9), answer (1.9–2.8), his face (2.8–3.3)
const S_CARD = 0.6, S_ANS = 1.9, S_REACT = 2.8;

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

async function main() {
  await (document as any).fonts.ready; await loadUiAssets();
  const scale = parseFloat(new URLSearchParams(location.search).get("s") || "1");
  const e = new Engine(document.getElementById("c") as HTMLCanvasElement, scale);
  const set = buildSet(); const x7 = addEp7(set); const x9 = addEp9(set); e.scene.add(set.root); set.root.updateMatrixWorld(true);
  x9.noir(1);
  const LAP = (() => {
    const c = document.createElement("canvas"); c.width = 2400; c.height = 1500;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = set.screens.laptop.material as THREE.MeshBasicMaterial; m.map = t; m.needsUpdate = true;
    const g = c.getContext("2d")!; g.setTransform(1.5, 0, 0, 1.5, 0, 0); return { g, t };
  })();
  const L = set.screens.laptop;
  const frameRegion = (x0: number, y0: number, x1: number, y1: number, wFrac: number, fov = 34) => {
    const gw = (L.geometry as THREE.PlaneGeometry).parameters.width, gh = (L.geometry as THREE.PlaneGeometry).parameters.height;
    const lx = (((x0 + x1) / 2) / 1600 - 0.5) * gw, ly = (0.5 - ((y0 + y1) / 2) / 1000) * gh, rw = ((x1 - x0) / 1600) * gw;
    const c = L.localToWorld(new THREE.Vector3(lx, ly, 0)), n = new THREE.Vector3(0, 0, 1).applyQuaternion(L.getWorldQuaternion(new THREE.Quaternion()));
    const hf = 2 * Math.atan(Math.tan((fov * Math.PI) / 360) * (W / H)), d = rw / wFrac / (2 * Math.tan(hf / 2));
    return { pos: c.clone().addScaledVector(n, d).add(V(0, 0.01, 0)), look: c };
  };
  const rPanel = frameRegion(16, 16, 516, 984, 0.86), rMsgs = frameRegion(20, 560, 512, 880, 1.0);
  const BRD = new THREE.Vector3(); x7.board.mesh.getWorldPosition(BRD);
  const BN = new THREE.Vector3(0, 0, 1).applyQuaternion(x7.board.mesh.getWorldQuaternion(new THREE.Quaternion()));

  const cards = { owner: new Card(e.scene), assist: new Card(e.scene, 2, 0.93) };
  const fx = Array.from({ length: 10 }, () => new Card(e.scene, 1, 0.35, false));
  fx.forEach((f) => { f.mesh.castShadow = false; f.shadow.visible = false; });

  const OB = V(-1.4, 0, -1.5), OD = V(0.5, 0, -2.15);
  const brdShot = (d: number, side = 0, up = 0) => ({ pos: BRD.clone().addScaledVector(BN, d).add(V(side, up, 0)), look: BRD.clone() });
  const b1 = brdShot(1.25, 0.35, 0.1), b1b = brdShot(0.95, -0.15, 0.05), b2 = brdShot(1.1, -0.35, 0.1), b2b = brdShot(0.85, 0.2, 0.0);
  KEYS = [
    // 1 — the mystery: wide noir establishing → slow push → his face
    { t: 0, pos: V(1.7, 1.95, 1.9), look: V(-0.9, 1.25, -2.0), fov: 52, cInf: 5, creep: 0 },
    { t: 0.05, dur: B.CU - 0.1, pos: V(0.2, 1.62, 0.15), look: V(-1.1, 1.3, -1.9), fov: 46, cInf: 6 },
    { t: B.CU, cut: true, pos: V(-1.0, 1.3, -0.5), look: V(-1.4, 1.27, -1.5), fov: 34, cInf: 14, creep: 0.06 },
    // 2 — case one: the board over his shoulder (rack focus to the records), the magnifier, Salloum
    { t: B.CASE1, cut: true, pos: b1.pos, look: b1.look, fov: 40, cInf: 3, creep: 0 },
    { t: B.CASE1 + 0.05, dur: B.LENS - B.CASE1 - 0.1, pos: b1b.pos, look: b1b.look, fov: 38, cInf: 3 },
    { t: B.LENS, cut: true, pos: V(-1.02, 1.42, -0.72), look: V(-1.4, 1.36, -1.5), fov: 34, roll: -0.03, cInf: 14, creep: 0.06 },
    { t: B.SAL1, cut: true, pos: V(-0.55, 1.5, 1.0), look: V(-0.95, 1.2, -1.5), fov: 46, cInf: 6, creep: 0.03 },
    { t: B.PAUSE, cut: true, pos: V(-1.05, 1.4, -0.6), look: V(-1.4, 1.34, -1.5), fov: 34, cInf: 14, creep: 0.05 },
    // 3 — case two: whip onto the invoices, him examining, Salloum points to the laptop
    { t: B.CASE2, cut: true, pos: b2.pos.clone().add(V(0.6, 0, 0)), look: b2.look.clone().add(V(0.6, 0, 0)), fov: 40, cInf: 3, creep: 0 },
    { t: B.CASE2 + 0.02, dur: 0.35, pos: b2.pos, look: b2.look, fov: 40, cInf: 3 },
    { t: B.CASE2 + 0.4, dur: B.EX2 - B.CASE2 - 0.4, pos: b2b.pos, look: b2b.look, fov: 38, cInf: 3 },
    { t: B.EX2, cut: true, pos: V(-0.75, 1.48, -0.45), look: V(-1.4, 1.3, -1.6), fov: 38, roll: 0.03, cInf: 10, creep: 0.05 },
    { t: B.POINT2, cut: true, pos: V(-0.35, 1.42, 0.05), look: V(-0.6, 1.3, -1.05), fov: 36, cInf: 12, creep: 0.05 },
    // 4 — case three: the desk under the lamp, the folder and the paper storm, Salloum points again
    { t: B.CASE3, cut: true, pos: V(0.15, 1.95, -0.75), look: V(0.15, 0.84, -1.55), fov: 46, cInf: 6, creep: 0.06 },
    { t: B.OVER, cut: true, pos: V(0.56, 1.42, -0.6), look: V(0.5, 1.36, -2.15), fov: 36, cInf: 13, creep: 0.06 },
    { t: B.POINT3, cut: true, pos: V(0.4, 1.55, 1.2), look: V(0.1, 1.1, -1.8), fov: 50, cInf: 5, creep: 0.03 },
    // 5 — the assistant: into the laptop; each answer; his face after each
    { t: B.AI, dur: 0.6, pos: V(0.95, 1.3, -1.05), look: V(1.05, 1.0, -1.6), fov: 40, cInf: 4 },
    { t: B.AI + 0.6, cut: true, pos: rPanel.pos, look: rPanel.look, fov: 34, cInf: 0, creep: 0.004 },
    ...SEQ.flatMap((s, i) => [
      { t: s, cut: true, pos: rMsgs.pos, look: rMsgs.look, fov: 34, cInf: 0, creep: 0.004 },
      { t: s + S_REACT, cut: true, pos: [V(0.56, 1.45, -0.7), V(1.2, 1.42, -0.85), V(0.62, 1.2, -1.0)][i], look: V(0.5, 1.4, -2.15), fov: 36, cInf: 13, creep: 0.06 },
    ] as Key[]),
    // 6 — case closed: the stamps, the warm wide, Salloum's question, «ما عرفت… سألت!»
    { t: B.CLOSED, cut: true, pos: V(0.18, 1.85, -0.95), look: V(0.2, 0.83, -1.5), fov: 54, cInf: 4, creep: 0.05 },
    { t: B.WIDE6, cut: true, pos: V(-0.2, 1.5, 1.6), look: V(-0.3, 1.05, -1.8), fov: 52, cInf: 5, creep: 0.03 },
    { t: B.SAL2, cut: true, pos: V(-0.85, 1.4, 0.05), look: V(-1.0, 1.25, -1.25), fov: 40, cInf: 12, creep: 0.05 },
    { t: B.SIP, cut: true, pos: V(0.55, 1.34, -0.75), look: V(0.5, 1.12, -2.15), fov: 38, cInf: 12, creep: 0.04 },
    { t: B.ASKED - 0.02, cut: true, pos: V(0.52, 1.38, -1.15), look: V(0.5, 1.22, -2.15), fov: 34, cInf: 14, creep: 0.08 },
    { t: B.REACT, cut: true, pos: V(-0.95, 1.42, -0.25), look: V(-1.0, 1.3, -1.25), fov: 34, roll: 0.04, cInf: 13, creep: 0.08 },
  ];
  KEYS.sort((a, b) => a.t - b.t);
  KICKS.push([B.CU, 0.01], [B.CASE2, 0.02], [B.CASE3, 0.015], [B.AI + 0.6, 0.02], [B.CLOSED + 0.3, 0.015], [B.CLOSED + 0.7, 0.015], [B.CLOSED + 1.1, 0.015], [B.REACT, 0.025]);

  const $ = (id: string) => document.getElementById(id)!;
  const capEl = $("cap"), capWho = $("capwho"), capTxt = $("captxt");
  const chunks: { t0: number; t1: number; who: string; s: string; id: string }[] = [];
  for (const Ln of LINES) {
    const parts = Ln.text.split("|").map((x) => x.trim()), tot = parts.reduce((a, b) => a + b.length, 0), d = VD[Ln.id].dur * 0.96;
    let acc = 0; parts.forEach((s) => { const a = T0[Ln.id] + (acc / tot) * d; acc += s.length; chunks.push({ t0: a, t1: T0[Ln.id] + (acc / tot) * d, who: Ln.who, s, id: Ln.id }); });
  }
  const pose = (who: Who, o: GulfOpts) => (p: any) => drawGulf(p, who, o);
  const misb = (g: CanvasRenderingContext2D, x: number, y: number, r: number, ...c: string[]) => misbahaIcon(g, x, y, r, ...(c as [string, string, string]));

  (window as any).renderAt = (t: number) => {
    const cam = camAt(t), k = kickAt(t);
    e.cam.position.copy(cam.pos); e.cam.up.set(Math.sin(cam.roll + k), Math.cos(cam.roll + k), 0);
    e.cam.lookAt(cam.look); e.cam.fov = cam.fov; e.cam.updateProjectionMatrix();
    e.lens.focus = Math.max(0.3, cam.pos.distanceTo(cam.look)); e.lens.cInf = cam.cInf;
    // board and folders
    const mode = t >= B.CLOSED ? 3 : t >= B.CASE2 ? 2 : 1;
    drawCaseBoard(x7.board.g, mode, mode === 1 ? P(t, B.CASE1 + 0.3, B.LENS) : mode === 2 ? P(t, B.CASE2 + 0.4, B.EX2) : 1, misb); x7.board.tex.needsUpdate = true;
    x9.folders.forEach((f, i) => { drawFolder(f.g, i, P(t, B.CLOSED + 0.3 + i * 0.4, B.CLOSED + 0.42 + i * 0.4)); f.tex.needsUpdate = true; });
    x9.folders[2].mesh.rotation.z = 0;
    // laptop: the assistant
    const msgs: Msg8[] = []; let status: string | null = null;
    QA.forEach((qa, i) => {
      if (t >= SEQ[i]) msgs.push({ role: "user", text: qa.q });
      if (t >= SEQ[i] + 0.1 && t < SEQ[i] + S_ANS) status = qa.status;
      if (t >= SEQ[i] + S_ANS) msgs.push({ role: "ai", text: qa.a, k: P(t, SEQ[i] + S_ANS, SEQ[i] + S_ANS + 0.5) });
    });
    drawAssist8(LAP.g, { msgs: msgs.slice(-3), status, rec: 0, t, open: eo(P(t, B.AI + 0.45, B.AI + 0.8)) }); LAP.t.needsUpdate = true;
    const seq = SEQ.findIndex((s) => t >= s && t < s + 3.3), inSeq = seq >= 0 ? t - SEQ[seq] : -1;
    const pov = (t >= B.AI + 0.6 && t < B.SEQ0) || (seq >= 0 && inSeq < S_REACT);
    // ---- the owner (أبو راشد), the detective ----
    {
      const tO = talking(["o1", "c1", "c2", "c3", "o2"], t);
      let o: GulfOpts = { expr: "stern", talk: tO, blink: blinkOf(3, t), facing: -1 };
      let at = OB, y = 0, show = true;
      if (t < B.CASE1) o = { ...o, expr: t < B.CU ? "neutral" : "stern", R: { a: "hip" }, propR: "magnifier", L: { a: "hip" }, facing: -1, headTilt: -4 };
      else if (t < B.CASE2) {
        const lens = t >= B.LENS && t < B.SAL1;
        o = { ...o, expr: t < B.LENS ? "stern" : t < B.SAL1 ? "nervous" : t < B.PAUSE ? "dazed" : "neutral", R: { a: lens ? "lens" : "hip" }, lensEye: lens, propR: lens ? null : "magnifier", L: { a: "hip", b: "facepalm", k: t > B.SAL1 - 0.6 && t < B.SAL1 ? 1 : 0 }, facing: t >= B.PAUSE ? 1 : -1, look: t >= B.PAUSE ? 1 : 0 };
        show = !(t >= B.CASE1 && t < B.LENS);
      } else if (t < B.CASE3) {
        o = { ...o, expr: t < B.POINT2 ? "stern" : "neutral", R: { a: "lens" }, lensEye: t >= B.EX2 && t < B.POINT2, propR: null, L: { a: "hip" }, facing: -1 };
        if (!(t >= B.EX2 && t < B.POINT2)) o = { ...o, R: { a: "hip" }, propR: "magnifier", lensEye: false };
        show = t >= B.EX2 && t < B.POINT2;
      } else if (t < B.AI + 0.6) {
        at = OD; o = { ...o, expr: t < B.OVER ? "nervous" : "pained", L: { a: "facepalm", b: "hands_up", k: P(t, B.OVER + 0.8, B.OVER + 1.1) }, R: { a: "hip", b: "hands_up", k: P(t, B.OVER + 0.8, B.OVER + 1.1) }, facing: 0 };
        show = t >= B.OVER;
      } else if (t < B.CLOSED) {
        at = OD; o = { ...o, expr: seq === 0 ? "smile" : seq === 1 ? "grin" : "laugh", L: { a: "hip" }, R: { a: "type", b: "fist", k: seq === 2 ? 1 : 0 }, facing: 1, look: 1, talk: 0 };
        show = !pov;
      } else {
        at = OD; y = -0.14; const sip = t > T0.o2 + 1.2 && t < B.ASKED - 0.1;
        o = { ...o, expr: t < T0.o2 ? "smile_closed" : sip ? "smile_closed" : t < B.ASKED ? "smile" : "grin", headTilt: t >= B.ASKED ? 6 : 0, L: { a: "hip" }, R: { a: sip ? "fist" : "phone" }, propR: "finjan", facing: -1, talk: sip ? 0 : tO };
        show = t >= B.WIDE6 && !(t >= B.SAL2 && t < B.SIP) && t < B.REACT;
      }
      if (pov) show = false;
      cards.owner.draw(pose(OWNER, o)); cards.owner.place(at.x, y, at.z, e.cam, show);
    }
    // ---- Salloum ----
    {
      const tA = talking(["s1", "s2"], t);
      let o: GulfOpts = { expr: "smile", talk: tA, blink: blinkOf(5, t), facing: -1, L: { a: "hug" }, R: { a: "hug" }, propL: "papers" };
      let at = V(-0.55, 0, -1.05), show = false;
      if (t >= B.SAL1 - 0.3 && t < B.CASE2) { const w = P(t, B.SAL1 - 0.3, B.SAL1 + 0.4); at = V(lerp(0.4, -0.55, w), 0, -1.05); o = { ...o, walking: w > 0 && w < 1, walk: t * 1.6, expr: "smile_closed", R: { a: "explain" }, propL: "papers" }; show = t < B.PAUSE || true; }
      else if (t >= B.POINT2 && t < B.CASE3) { at = V(-0.6, 0, -1.05); o = { ...o, expr: "grin", R: { a: "point" }, L: { a: "hip" }, propL: null, facing: 1 }; show = true; }
      else if (t >= B.POINT3 && t < B.AI + 0.6) { at = V(-0.45, 0, -1.25); o = { ...o, expr: "grin", R: { a: "point" }, L: { a: "hip" }, propL: null, facing: 1 }; show = true; }
      else if (t >= B.WIDE6) {
        at = V(-1.0, 0, -1.25);
        o = { ...o, expr: t < T0.s2 ? "smile" : t < B.SIP ? "relief_open" : t < B.REACT ? "neutral" : "dazed", L: { a: t < B.ASKED ? "hands_up" : "hug" }, R: { a: t < B.ASKED ? "hands_up" : "hug" }, propL: t < B.ASKED ? null : "papers", facing: 1, headTilt: t >= B.REACT ? -8 : 0, glassesOff: t >= B.REACT ? eo(P(t, B.REACT + 0.1, B.REACT + 0.3)) * 0.7 : 0 };
        show = t >= B.WIDE6;
      }
      if (pov) show = false;
      cards.assist.draw(pose(ASSIST, o)); cards.assist.place(at.x, 0, at.z, e.cam, show);
    }
    // ---- effects ----
    fx.forEach((f) => f.place(0, -50, 0, e.cam, false));
    let fi = 0;
    const fxAt = (draw: (p: any) => void, x: number, y: number, z: number, sc = 1) => { const f = fx[fi++]; if (!f) return; f.draw(draw); f.mesh.scale.setScalar(sc); f.place(x, y, z, e.cam, true); };
    if (t >= B.LENS - 0.6 && t < B.SAL1) for (let i = 0; i < 4; i++) { // the records multiply around him
      const s = P(t, B.LENS - 0.6 + i * 0.25, B.LENS + 0.6 + i * 0.25); if (s <= 0) continue;
      fxAt((p) => fxPaper(p, i + 2), OB.x + Math.sin(i * 2.2 + t) * 0.55, 1.0 + 0.6 * s, OB.z + 0.3 + Math.cos(i * 1.7) * 0.2, 0.45);
    }
    if (t >= B.PAUSE && t < B.CASE2) fxAt((p) => fxQuestion(p), OB.x + 0.3, 1.85, OB.z + 0.1, 0.38);
    if (t >= B.CASE3 && t < B.AI + 0.6) for (let i = 0; i < 6; i++) { // the paper storm on the desk
      const s = P(t, B.CASE3 + 0.2 + i * 0.18, B.CASE3 + 1.4 + i * 0.18); if (s <= 0) continue;
      fxAt((p) => fxPaper(p, i + 5), 0.2 + Math.sin(i * 2.4) * 0.6 * s, 0.85 + 0.8 * s - 0.45 * s * s, -1.6 + 0.35 * s, 0.5);
    }
    if (t >= B.OVER && t < B.AI + 0.6) fxAt((p) => fxSweat(p), OD.x - 0.25, 1.62, OD.z + 0.2, 0.5);
    if (seq >= 0 && inSeq >= S_REACT) fxAt((p) => fxSparkle(p, t * 3, "#fde68a"), OD.x, 1.05, OD.z + 0.1, 0.85);
    if (t >= B.ASKED && t < B.REACT) fxAt((p) => fxSparkle(p, t * 3, "#fde68a"), OD.x, 1.05, OD.z + 0.1, 0.9);
    if (t >= B.REACT && t < CLIP_AT) fxAt((p) => fxQuestion(p), -1.0 + 0.28, 1.9, -1.25 + 0.1, 0.4 * eo(P(t, B.REACT + 0.1, B.REACT + 0.25)));
    e.render();

    // ---- overlays ----
    const ch = chunks.find((c) => t >= c.t0 - 0.05 && t < c.t1 + 0.15);
    if (ch && t < CLIP_AT) {
      capEl.style.opacity = "1"; capTxt.textContent = ch.s; capWho.textContent = ch.who; capWho.style.display = "inline-block";
      capWho.style.background = ch.id[0] === "s" ? "#c2410c" : "#0f766e";
    } else capEl.style.opacity = "0";
    const ttl = $("ttl"), tk = eo(P(t, 0.25, 0.9)) * (1 - P(t, B.CU - 0.35, B.CU - 0.05)); ttl.style.opacity = String(tk); ttl.style.letterSpacing = `${lerp(30, 6, eo(P(t, 0.25, 1.6)))}px`;
    // case title cards (sound-off readable)
    const ct = $("case"), cases = [[B.CASE1, "القضية ١"], [B.CASE2, "القضية ٢"], [B.CASE3, "القضية ٣"]] as [number, string][];
    const ci = cases.findIndex(([s]) => t >= s && t < s + 1.3);
    if (ci >= 0) { const u = t - cases[ci][0]; ct.textContent = cases[ci][1]; ct.style.opacity = String(eo(P(u, 0, 0.15)) * (1 - P(u, 1.0, 1.3))); ct.style.transform = `translate(-50%,0) scale(${lerp(1.3, 1, eo(P(u, 0, 0.2)))})`; }
    else ct.style.opacity = "0";
    $("vig").style.opacity = pov ? "0" : "1";
    $("digital").style.opacity = String(0.6 * Math.max(0, 1 - Math.abs(t - B.AI - 0.35) / 0.35));
    const sc = $("scan"), sk = P(t, B.AI, B.AI + 0.6); sc.style.opacity = String(sk > 0 && sk < 1 ? 1 : 0); sc.style.top = `${lerp(-220, 1920, sk)}px`;
    $("flash").style.opacity = String(Math.max(0, 0.5 * (1 - Math.abs(t - B.AI - 0.6) / 0.12), 0.25 * (1 - Math.abs(t - B.CASE2) / 0.1), ...SEQ.map((s) => 0.3 * (1 - Math.abs(t - s - S_CARD) / 0.1))));
    // the question chip while it is sent
    const qEl = $("q");
    if (seq >= 0 && inSeq < S_CARD) { qEl.textContent = "🔍 " + QA[seq].q; const qk = eo(P(inSeq, 0, 0.15)); qEl.style.opacity = String(qk); qEl.style.transform = `translate(-50%,0) scale(${lerp(0.85, 1, qk)})`; } else qEl.style.opacity = "0";
    // result cards and the answer pop-out
    const holo = $("holo"), hk = seq >= 0 ? P(inSeq, S_CARD, S_CARD + 0.2) * (1 - P(inSeq, S_ANS - 0.12, S_ANS)) : 0; holo.style.opacity = String(hk);
    ["r1", "r2", "r3"].forEach((id, j) => { const el = $(id), res = j === seq ? eo(P(inSeq, S_CARD, S_CARD + 0.3)) : 0; el.style.opacity = String(res); el.style.transform = `translate(-50%,-50%) scale(${lerp(0.7, 1, res) + 0.03 * Math.max(0, inSeq - S_CARD - 0.3)})`; });
    if (seq === 2) { const u = inSeq - S_CARD, m1 = eo(P(u, 0, 0.3)), m2 = eo(P(u, 0.4, 0.7));
      $("m1").style.opacity = String(m1); $("m1").style.transform = `translateX(${(1 - m1) * 200}px)`; $("m2").style.opacity = String(m2); $("m2").style.transform = `translateX(${(1 - m2) * -200}px)`;
      $("mv1").textContent = String(Math.round(48 * eo(P(u, 0, 0.4)))); $("mv2").textContent = Math.round(9850 * eo(P(u, 0.4, 0.85))).toLocaleString("en-US"); }
    if (seq >= 0 && hk > 0) { const pf = ($("pfx") as HTMLCanvasElement).getContext("2d")!; pf.clearRect(0, 0, 1080, 1920);
      for (let i = 0; i < 90; i++) { const a = i * 2.399, ph = (inSeq * 0.6 + (i * 0.137) % 1) % 1, r = 1100 * (1 - ph); pf.fillStyle = `rgba(94,234,212,${0.15 + 0.6 * ph})`; pf.beginPath(); pf.arc(540 + Math.cos(a) * r * 0.6, 900 + Math.sin(a) * r, 2 + 3 * ph, 0, 7); pf.fill(); } }
    const ansEl = $("ans");
    if (seq >= 0 && inSeq >= S_ANS && inSeq < S_REACT) {
      const u = inSeq - S_ANS, k2 = eo(P(u, 0.05, 0.35)), out = P(inSeq, S_REACT - 0.15, S_REACT);
      $("anstxt").innerHTML = QA[seq].a.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>"); ansEl.style.opacity = String(k2 * (1 - out));
      ansEl.style.transform = `translate(-50%,-50%) translateY(${(1 - k2) * 380}px) scale(${lerp(0.55, 1, k2)})`; $("dimpov").style.opacity = String(0.55 * k2 * (1 - out));
      const amk = ($("ansmk") as HTMLCanvasElement).getContext("2d")!; amk.clearRect(0, 0, 120, 120); aiMark(amk, 60, 60, 60, t);
    } else { ansEl.style.opacity = "0"; $("dimpov").style.opacity = "0"; }
  };
  (window as any).TOTAL = TOTAL; (window as any).CLIP_AT = CLIP_AT; (window as any).CTA_AT = CTA_AT; (window as any).T0 = T0; (window as any).B = B;
  (window as any).ready = true;
}
main();
