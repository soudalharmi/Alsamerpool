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
import { loadUiAssets, drawAssist8, aiMark, misbahaIcon, Msg8, setHL8 } from "./ui";
import VO from "./vo9.json";

const VD = VO as Record<string, { dur: number; env: number[] }>;
// =====================================================================================================
// TIMELINE (s) — derived from the recorded lines
// =====================================================================================================
export const T0: Record<string, number> = { o1: 0.3 };
const CASE1 = T0.o1 + VD.o1.dur + 0.2; T0.c1 = CASE1 + 0.15;
const LENS = T0.c1 + 2.0;
const CASE2 = T0.c1 + VD.c1.dur + 0.3; T0.c2 = CASE2 + 0.15;
const CASE3 = T0.c2 + VD.c2.dur + 0.3; T0.c3 = CASE3 + 0.15;
const POINT = T0.c3 + VD.c3.dur + 0.1;        // Salloum points to the laptop (no line)
const AI = POINT + 0.9;
// v3: each interaction = question held (the first one longer, so the method is learnt), processing, then the answer
// revealed while the assistant reads it (Ahmed), held a moment after; his face between interactions
const IQ = [1.3, 1.0, 1.0], IP = [0.6, 0.5, 0.5], I_REV = 0.5, I_FACE = 0;
const ANS = [0, 1, 2].map((i) => IQ[i] + IP[i]);
const REACT = [0, 1, 2].map((i) => ANS[i] + VD["v" + (i + 1)].dur + 0.25);
const ILEN = [0, 1, 2].map((i) => REACT[i] + (i < 2 ? I_FACE : 0));
const SEQ = [AI + 0.55]; SEQ.push(SEQ[0] + ILEN[0]); SEQ.push(SEQ[1] + ILEN[1]);
SEQ.forEach((s, i) => { T0["v" + (i + 1)] = s + ANS[i] + 0.05; });
const CLOSED = SEQ[2] + ILEN[2];
const WIDE6 = CLOSED + 1.25;
T0.s2 = WIDE6 + 0.15;
T0.o2 = T0.s2 + VD.s2.dur + 0.2;
const ASKED = T0.o2 + 2.23;
export const CLIP_AT = ASKED + 0.95;
T0.n1 = CLIP_AT + 0.2;
/** the logo clip's last frame (logo + slogan) holds so the slogan can be read */
export const CTA_AT = CLIP_AT + 106 / 30 + 0.1;
export const TOTAL = CTA_AT + 1.9;
const B = {
  CU: T0.o1 - 0.05, CASE1, LENS, CASE2, EX2: T0.c2 + 1.4, CASE3, OVER: T0.c3 + 1.8, POINT, AI,
  SEQ0: SEQ[0], SEQ1: SEQ[1], SEQ2: SEQ[2], CLOSED, WIDE6, SAL2: T0.s2 - 0.05, SIP: T0.o2 - 0.25, ASKED, REACT: ASKED + 0.55,
  SAL1: 999, PAUSE: 999, POINT2: 999, POINT3: POINT,
};
const LINES: { id: string; who: string; text: string }[] = [
  { id: "o1", who: "أبو راشد", text: "عندي ثلاث قضايا.. | لازم أحلّها!" },
  { id: "c1", who: "أبو راشد", text: "القضية الأولى.. | منو أكثر مزاود اشترى مني هالشهر؟" },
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

  const OB = V(-1.4, 0, -1.5), OD = V(0.5, 0, -2.15), SP = V(-0.45, 0, -1.25), S6 = V(-1.0, 0, -1.25);
  cards.owner.rim = { col: "#ffcf8a", dx: -5, dy: -3 }; cards.assist.rim = { col: "#ffcf8a", dx: -5, dy: -3 };
  const brdShot = (d: number, side = 0, up = 0) => ({ pos: BRD.clone().addScaledVector(BN, d).add(V(side, up, 0)), look: BRD.clone() });
  const ev1 = brdShot(1.0, -0.15, 0.05), ev1b = brdShot(0.78, 0.2, 0.0), ev2 = brdShot(0.95, 0.3, 0.05), ev2b = brdShot(0.8, -0.2, 0.0);
  const rChat = frameRegion(16, 520, 516, 680, 0.92), rChat2 = frameRegion(16, 530, 516, 690, 0.95);
  KEYS = [
    // 1 — the mystery: a slow track through the dark office to him at the board (medium, not a close-up)
    { t: 0, pos: V(2.3, 1.85, 2.2), look: V(-1.0, 1.3, -1.9), fov: 54, cInf: 5, creep: 0 },
    { t: 0.05, dur: B.CASE1 - 0.15, pos: V(0.3, 1.52, 0.25), look: V(-1.2, 1.28, -1.7), fov: 42, cInf: 7 },
    // 2 — case one: over his shoulder to the board, then the evidence itself (strings being drawn)
    { t: B.CASE1, cut: true, pos: V(-0.55, 1.6, -0.35), look: BRD.clone().add(V(0.15, -0.05, 0)), fov: 46, cInf: 6, creep: 0.04 },
    { t: B.LENS, cut: true, pos: ev1.pos, look: ev1.look, fov: 40, cInf: 3, creep: 0 },
    { t: B.LENS + 0.05, dur: B.CASE2 - B.LENS - 0.1, pos: ev1b.pos, look: ev1b.look, fov: 38, cInf: 3 },
    // 3 — case two: the invoices close, then him (medium) with the magnifier
    { t: B.CASE2, cut: true, pos: ev2.pos.clone().add(V(0.5, 0, 0)), look: ev2.look.clone().add(V(0.5, 0, 0)), fov: 40, cInf: 3, creep: 0 },
    { t: B.CASE2 + 0.02, dur: 0.4, pos: ev2.pos, look: ev2.look, fov: 40, cInf: 3 },
    { t: B.CASE2 + 0.45, dur: B.EX2 - B.CASE2 - 0.45, pos: ev2b.pos, look: ev2b.look, fov: 38, cInf: 3 },
    { t: B.EX2, cut: true, pos: V(-0.5, 1.47, -0.15), look: V(-1.45, 1.3, -1.6), fov: 44, roll: 0.02, cInf: 9, creep: 0.04 },
    // 4 — case three: the desk from above under the lamp (push-in), then him (medium) in the paper storm
    { t: B.CASE3, cut: true, pos: V(0.15, 2.05, -0.7), look: V(0.15, 0.84, -1.55), fov: 48, cInf: 6, creep: 0 },
    { t: B.CASE3 + 0.05, dur: B.OVER - B.CASE3 - 0.1, pos: V(0.17, 1.7, -0.95), look: V(0.17, 0.84, -1.58), fov: 46, cInf: 6 },
    { t: B.OVER, cut: true, pos: V(0.8, 1.5, -0.2), look: V(0.42, 1.25, -2.1), fov: 44, cInf: 9, creep: 0.04 },
    // the smarter way: both of them; Salloum points at the laptop
    { t: B.POINT, cut: true, pos: V(0.35, 1.55, 1.35), look: V(0.0, 1.1, -1.8), fov: 50, cInf: 5, creep: 0.03 },
    { t: B.AI, dur: 0.6, pos: V(0.95, 1.3, -1.05), look: V(1.05, 1.0, -1.6), fov: 40, cInf: 4 },
    { t: B.AI + 0.6, cut: true, pos: rPanel.pos, look: rPanel.look, fov: 34, cInf: 0, creep: 0.003 },
    // 5 — the assistant: each question held on screen, the processing line, the answer held; then his face
    ...SEQ.flatMap((s, i) => [
      { t: s, cut: true, pos: rChat.pos, look: rChat.look, fov: 34, cInf: 0, creep: 0.003 },
      { t: s + ANS[i] - 0.05, dur: 0.5, pos: rChat2.pos, look: rChat2.look, fov: 34, cInf: 0, creep: 0.003 },
      ...(i < 2 ? [{ t: s + REACT[i], cut: true, pos: [V(0.95, 1.45, -0.55), V(0.2, 1.42, -0.6)][i], look: V(0.55, 1.36, -2.15), fov: 40, cInf: 11, creep: 0.04 }] : []),
    ] as Key[]),
    // 6 — case closed: the stamps, the solved board (wide), Salloum's question, «ما عرفت… سألت!», his face
    { t: B.CLOSED, cut: true, pos: V(0.18, 1.85, -0.95), look: V(0.2, 0.83, -1.5), fov: 54, cInf: 4, creep: 0.04 },
    { t: B.WIDE6, cut: true, pos: V(-0.1, 1.6, 1.75), look: V(-0.55, 1.15, -1.8), fov: 54, cInf: 5, creep: 0.03 },
    { t: B.SAL2, cut: true, pos: V(-0.25, 1.5, 1.25), look: V(-0.25, 1.12, -1.8), fov: 52, cInf: 7, creep: 0.03 },
    { t: B.SIP, cut: true, pos: V(0.58, 1.36, -0.8), look: V(0.5, 1.12, -2.15), fov: 40, cInf: 11, creep: 0.05 },
    { t: B.REACT, cut: true, pos: V(-0.82, 1.42, 0.05), look: V(-1.0, 1.28, -1.25), fov: 40, roll: 0.03, cInf: 11, creep: 0.06 },
  ];
  KEYS.sort((a, b) => a.t - b.t); (window as any).KEYS = KEYS;
  KICKS.push([B.CASE2, 0.015], [B.CASE3, 0.012], [B.AI + 0.6, 0.015], [B.CLOSED + 0.3, 0.015], [B.CLOSED + 0.7, 0.015], [B.CLOSED + 1.1, 0.015], [B.REACT, 0.02]);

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
    const mode = t >= B.CLOSED ? 3 : t >= B.CASE2 ? 2 : 1;
    drawCaseBoard(x7.board.g, mode, mode === 1 ? P(t, B.CASE1 + 0.2, B.CASE2 - 0.3) : mode === 2 ? P(t, B.CASE2 + 0.3, B.EX2) : 1, misb); x7.board.tex.needsUpdate = true;
    x9.folders.forEach((f, i) => { drawFolder(f.g, i, P(t, B.CLOSED + 0.3 + i * 0.4, B.CLOSED + 0.42 + i * 0.4)); f.tex.needsUpdate = true; });
    // laptop: the assistant, one exchange at a time
    const seq = SEQ.findIndex((s, i) => t >= s && t < s + ILEN[i]), inSeq = seq >= 0 ? t - SEQ[seq] : -1;
    const msgs: Msg8[] = []; let status: string | null = null;
    const cur = seq >= 0 ? seq : t >= SEQ[2] ? 2 : -1;
    if (cur >= 0) {
      const s0 = SEQ[cur], qa = QA[cur];
      msgs.push({ role: "user", text: qa.q });
      if (t >= s0 + IQ[cur] && t < s0 + ANS[cur]) status = qa.status;
      if (t >= s0 + ANS[cur]) msgs.push({ role: "ai", text: qa.a, k: P(t, s0 + ANS[cur], s0 + ANS[cur] + I_REV) });
      setHL8(eo(P(t, s0 + ANS[cur] + I_REV, s0 + ANS[cur] + I_REV + 0.35)));
    } else setHL8(0);
    drawAssist8(LAP.g, { msgs, status, rec: 0, t, open: eo(P(t, B.AI + 0.45, B.AI + 0.8)), dark: true }); LAP.t.needsUpdate = true;
    const pov = (t >= B.AI + 0.6 && t < B.SEQ0) || (seq >= 0 && inSeq < REACT[seq]);
    // ---- the owner (أبو راشد), the detective ----
    {
      const tO = talking(["o1", "c1", "c2", "c3", "o2"], t);
      let o: GulfOpts = { expr: "stern", talk: tO, blink: blinkOf(3, t), facing: -1 };
      let at = OB, y = 0, show = true;
      if (t < B.CASE1) o = { ...o, expr: t < T0.o1 ? "neutral" : "stern", R: { a: "hip" }, propR: "magnifier", L: { a: "hip" }, facing: t < T0.o1 ? -1 : 0, headTilt: -3 };
      else if (t < B.CASE2) { o = { ...o, expr: "stern", R: { a: "hip", b: "explain", k: P(t, T0.c1 + 1.0, T0.c1 + 1.3) }, propR: "magnifier", L: { a: "hip" }, facing: -1, look: -1 }; show = t < B.LENS; }
      else if (t < B.CASE3) { o = { ...o, expr: "nervous", R: { a: "lens" }, lensEye: true, L: { a: "hip" }, facing: -1 }; show = t >= B.EX2; }
      else if (t < B.POINT) { at = OD; o = { ...o, expr: "pained", L: { a: "facepalm", b: "hands_up", k: P(t, B.OVER + 0.9, B.OVER + 1.2) }, R: { a: "hip", b: "hands_up", k: P(t, B.OVER + 0.9, B.OVER + 1.2) }, facing: 0 }; show = t >= B.OVER; }
      else if (t < B.CLOSED) {
        at = OD; const lit = t >= B.POINT + 0.5;
        o = { ...o, expr: t < B.AI ? (lit ? "smile" : "dazed") : seq === 0 ? "smile" : seq === 1 ? "grin" : "laugh", L: { a: "hip" }, R: { a: t < B.AI ? "hip" : "type", b: "fist", k: seq === 2 && inSeq >= REACT[2] ? 1 : 0 }, facing: t < B.AI ? -1 : 1, look: t < B.AI ? -1 : 1, talk: 0 };
      } else {
        at = OD; y = -0.14; const sip = t > T0.o2 + 1.2 && t < B.ASKED - 0.1;
        o = { ...o, expr: t < T0.o2 ? "smile_closed" : sip ? "smile_closed" : t < B.ASKED ? "smile" : "grin", headTilt: t >= B.ASKED ? 6 : 0, L: { a: "hip" }, R: { a: sip ? "fist" : "phone" }, propR: "finjan", facing: -1, talk: sip ? 0 : tO };
        show = t >= B.WIDE6 && t < B.REACT;
      }
      if (pov) show = false;
      cards.owner.draw(pose(OWNER, o)); cards.owner.place(at.x, y, at.z, e.cam, show);
    }
    // ---- Salloum ----
    {
      const tA = talking(["s2"], t);
      let o: GulfOpts = { expr: "smile", talk: tA, blink: blinkOf(5, t), facing: 1, L: { a: "hug" }, R: { a: "hug" }, propL: "papers" };
      let at = SP, show = false;
      if (t >= B.POINT - 0.4 && t < B.AI + 0.6) { const w = P(t, B.POINT - 0.4, B.POINT + 0.2); at = V(lerp(-1.6, SP.x, w), 0, SP.z); o = { ...o, walking: w > 0 && w < 1, walk: t * 1.6, expr: "grin", R: { a: "hug", b: "point", k: P(t, B.POINT + 0.2, B.POINT + 0.45) }, L: { a: "hip" }, propL: null }; show = true; }
      else if (t >= B.WIDE6) {
        at = S6;
        o = { ...o, expr: t < T0.s2 ? "smile" : t < B.SIP ? "relief_open" : t < B.REACT ? "neutral" : "dazed", L: { a: t < B.ASKED ? "hands_up" : "hug" }, R: { a: t < B.ASKED ? "hands_up" : "hug" }, propL: t < B.ASKED ? null : "papers", headTilt: t >= B.REACT ? -8 : 0, glassesOff: t >= B.REACT ? eo(P(t, B.REACT + 0.1, B.REACT + 0.3)) * 0.7 : 0 };
        show = !(t >= B.SIP && t < B.REACT);
      }
      if (pov) show = false;
      cards.assist.draw(pose(ASSIST, o)); cards.assist.place(at.x, 0, at.z, e.cam, show);
    }
    // ---- effects ----
    fx.forEach((f) => f.place(0, -50, 0, e.cam, false));
    let fi = 0;
    const fxAt = (draw: (p: any) => void, x: number, y: number, z: number, sc = 1) => { const f = fx[fi++]; if (!f) return; f.draw(draw); f.mesh.scale.setScalar(sc); f.place(x, y, z, e.cam, true); };
    if (t >= B.CASE1 + 1.2 && t < B.LENS) for (let i = 0; i < 3; i++) { const s = P(t, B.CASE1 + 1.2 + i * 0.25, B.LENS + i * 0.1); if (s > 0) fxAt((p) => fxPaper(p, i + 2), OB.x - 0.2 + Math.sin(i * 2.2) * 0.4, 1.0 + 0.7 * s, OB.z - 0.1, 0.42); }
    if (t >= B.CASE3 && t < B.POINT) for (let i = 0; i < 6; i++) {
      const s = P(t, B.CASE3 + 0.3 + i * 0.2, B.CASE3 + 1.6 + i * 0.2); if (s <= 0) continue;
      fxAt((p) => fxPaper(p, i + 5), 0.2 + Math.sin(i * 2.4) * 0.6 * s, 0.85 + 0.8 * s - 0.45 * s * s, -1.6 + 0.35 * s, 0.5);
    }
    if (t >= B.OVER && t < B.POINT) fxAt((p) => fxSweat(p), OD.x - 0.25, 1.62, OD.z + 0.2, 0.5);
    if (t >= B.POINT + 0.4 && t < B.AI + 0.6) fxAt((p) => fxSparkle(p, t * 3, "#fde68a"), SP.x, 1.25, SP.z + 0.05, 0.7);
    if (seq >= 0 && inSeq >= REACT[seq]) fxAt((p) => fxSparkle(p, t * 3, "#fde68a"), OD.x, 1.05, OD.z + 0.1, 0.8);
    if (t >= B.ASKED && t < B.REACT) fxAt((p) => fxSparkle(p, t * 3, "#fde68a"), OD.x, 1.05, OD.z + 0.1, 0.9);
    if (t >= B.REACT && t < CLIP_AT) fxAt((p) => fxQuestion(p), S6.x + 0.28, 1.9, S6.z + 0.1, 0.4 * eo(P(t, B.REACT + 0.1, B.REACT + 0.25)));
    e.render();

    // ---- overlays ----
    const ch = chunks.find((c) => t >= c.t0 - 0.05 && t < c.t1 + 0.15);
    if (ch && t < CLIP_AT) {
      capEl.style.opacity = "1"; capTxt.textContent = ch.s; capWho.textContent = ch.who; capWho.style.display = "inline-block";
      capWho.style.background = ch.id[0] === "s" ? "#c2410c" : "#0f766e";
    } else capEl.style.opacity = "0";
    const ttl = $("ttl"), tk = eo(P(t, 0.05, 0.5)) * (1 - P(t, B.CASE1 - 0.4, B.CASE1 - 0.1)); ttl.style.opacity = String(tk); ttl.style.letterSpacing = `${lerp(30, 6, eo(P(t, 0.25, 1.6)))}px`;
    // the case stamp: at each case on the board, and again over its question on the screen
    const ct = $("case"), cases: [number, number, string][] = [[B.CASE1, 1.3, "القضية ١"], [B.CASE2, 1.3, "القضية ٢"], [B.CASE3, 1.3, "القضية ٣"], [SEQ[0], REACT[0], "القضية ١"], [SEQ[1], REACT[1], "القضية ٢"], [SEQ[2], REACT[2], "القضية ٣"]];
    const ci = cases.findIndex(([s, d]) => t >= s && t < s + d);
    if (ci >= 0) { const [s, d, label] = cases[ci], u = t - s; ct.textContent = label; ct.style.opacity = String(eo(P(u, 0, 0.15)) * (1 - P(u, d - 0.25, d))); ct.style.transform = `translate(-50%,0) scale(${lerp(1.3, 1, eo(P(u, 0, 0.2)))})`; }
    else ct.style.opacity = "0";
    $("vig").style.opacity = pov ? "0.35" : "1";
    $("digital").style.opacity = String(0.6 * Math.max(0, 1 - Math.abs(t - B.AI - 0.35) / 0.35));
    const sc = $("scan"), sk = P(t, B.AI, B.AI + 0.6); sc.style.opacity = String(sk > 0 && sk < 1 ? 1 : 0); sc.style.top = `${lerp(-220, 1920, sk)}px`;
    $("flash").style.opacity = String(Math.max(0, 0.45 * (1 - Math.abs(t - B.AI - 0.6) / 0.12), 0.2 * (1 - Math.abs(t - B.CASE2) / 0.1)));
    // the processing line, large (the panel's own status line is small)
    const pr = $("proc"), pk = cur >= 0 && t >= SEQ[cur] + IQ[cur] && t < SEQ[cur] + ANS[cur] ? 1 : 0; pr.style.opacity = String(pk);
    if (pk) { $("proctxt").textContent = QA[cur].status; const g = ($("procmk") as HTMLCanvasElement).getContext("2d")!; g.clearRect(0, 0, 120, 120); aiMark(g, 60, 60, 60, t, true); }
  };
  (window as any).TOTAL = TOTAL; (window as any).CLIP_AT = CLIP_AT; (window as any).CTA_AT = CTA_AT; (window as any).T0 = T0; (window as any).B = B;
  (window as any).ready = true;
}
main();
