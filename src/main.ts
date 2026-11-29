// «مسباح واحد.. وراها ألف سالفة!» — AL CONTROL animated short (1080x1920, 30 fps).
// One deterministic frame function: window.renderAt(t). Timeline, cameras, cast and overlays all live here; the look
// (ink, lens blur, grade, toon cards) comes from the bridge short's modules in src/lib.
import * as THREE from "three";
import { Engine, Card, W, H } from "./engine";
import { buildSet } from "./world";
import { drawGulf, OWNER, ASSIST, CUSTOMER, DRIVER, ACCOUNT, Who, GulfOpts, fxPaper, fxSparkle, fxQuestion, fxBang, fxSweat } from "./lib/gulf";
import { Expr } from "./lib/toon";
import { loadUiAssets, drawIntake, drawBoard, drawAssistant, drawReports, drawLive, drawDelivery } from "./ui";
import VO from "./vo.json";

// =====================================================================================================
// TIMELINE — voice line starts (s). Every beat below is placed relative to these.
// =====================================================================================================
export const T0: Record<string, number> = {
  c1: 0.45, o1: 3.35, a1: 6.25, o2: 9.2, o3: 12.5, a2: 18.5, o4: 20.75, o5: 23.5, a3: 29.05, o6: 30.95, o7: 34.25, a4: 36.45, n1: 38.15,
};
export const STORY_TOTAL = 45.3;
/** v2 edit (TikTok, ~30 s): [outStart, outEnd, storyStart, speed]. Hook on Salloum's chaos, the owner's sigh,
 *  a tape-rewind back to the customer walking in, then the same day done right with Al-Control. */
export const EDL: [number, number, number, number][] = [
  [0.0, 3.0, 6.15, 1],      // hook: «لحظة! هذا مسباح منو؟»
  [3.0, 5.72, 9.15, 1],     // «يا ساتر! كل يوم نفس السالفة!»
  [5.72, 6.35, 11.87, -8.8],// ⏪ rewind
  [6.35, 9.25, 0.4, 1],     // the customer walks in
  [9.25, 15.2, 12.45, 1],   // owner's POV: intake + code
  [15.2, 21.7, 22.45, 1],   // live stream -> record the sale -> invoice
  [21.7, 24.7, 28.95, 1],   // «يعني خلصنا من الحسبة؟» «وأخيراً!»
  [24.7, 29.6, 40.1, 1],    // papers swirl into the logo, end card
];
export const TOTAL = 29.6;
export const REWIND: [number, number] = [5.72, 6.35];
const storyAt = (out: number) => { for (const [a, b, s0, v] of EDL) if (out >= a && out < b) return s0 + (out - a) * v; const L = EDL[EDL.length - 1]; return L[2] + (out - L[0]); };
/** voice lines placed on the output timeline (sounds/vo/*.wav); nx = «الكنترول.. أنت تتحكم بالمزاد!» */
export const VO_OUT: Record<string, number> = { a1: 0.1, o2: 3.05, c1: 6.4, o3: 9.3, o5: 16.25, a3: 21.8, o6: 23.7, nx: 26.1 };
const B = {
  ENTER0: 0.0, ENTER1: 1.5, BOXOPEN: 2.05,
  PAPERHIT: 10.0, WHIP0: 11.85, WHIP1: 12.45,
  PHOTO: 13.2, TYPE0: 13.9, TYPE1: 16.0, SAVE: 16.45, CODE: 16.65, PULL: 18.4,
  LIVE0: 22.45, LIVE_HI: 23.0, BOARD: 24.55, BUYER0: 24.75, BUYER1: 25.5, PRICE0: 25.6, PRICE1: 26.3, REC: 26.55, INVOICE: 27.2,
  TWO: 28.95, HURRAY: 30.95, DRIVER: 32.0, DELIVERED: 32.8, ACC: 33.2, AI: 34.25, ASK1: 35.2, SENT: 35.35, ANSWER: 35.75,
  SHOCK: 36.45, DRIVER_POV: 32.45, FINAL: 38.1, SWIRL: 39.6, LOGO: 41.4,
};
const LINES: { id: string; who: string; text: string }[] = [
  { id: "c1", who: "بو خالد", text: "عندي لك هالمسباح، | أبغيك تعرضه في مزادك." },
  { id: "o1", who: "أبو راشد", text: "أبشر، | خلنا نسجله ونجهزه للمزاد." },
  { id: "a1", who: "سلّوم", text: "لحظة! | هذا مسباح منو؟ | وكم كان طالب فيه؟" },
  { id: "o2", who: "أبو راشد", text: "يا ساتر! | كل يوم نفس السالفة!" },
  { id: "o3", who: "أبو راشد", text: "من اليوم ما في أوراق | ولا ضياع معلومات، | كل قطعة لها كودها | وبياناتها في الكنترول!" },
  { id: "a2", who: "سلّوم", text: "حتى أنا ما أقدر أضيعها؟" },
  { id: "o4", who: "أبو راشد", text: "إنت بالذات لا تسأل!" },
  { id: "o5", who: "أبو راشد", text: "انباع المسباح! | أسجل المشتري وسعر البيع، | والكنترول يرتب لي | الفاتورة والحسابات!" },
  { id: "a3", who: "سلّوم", text: "يعني خلصنا من الحسبة؟" },
  { id: "o6", who: "أبو راشد", text: "وأخيراً!" },
  { id: "o7", who: "أبو راشد", text: "كم أرباحنا هالشهر؟" },
  { id: "a4", who: "سلّوم", text: "حتى هذي يعرفها؟!" },
  { id: "n1", who: "", text: "لا تخلي إدارة مزادك | تصير شغلك الشاغل. | مع الكنترول، | كل شغلك في مكان واحد. | الكنترول.. | أنت تتحكم بالمزاد!" },
];
const SPEAKER: Record<string, Who | null> = { c: CUSTOMER, o: OWNER, a: ASSIST, n: null };

// =====================================================================================================
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const P = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const eo = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const vo = VO as Record<string, { dur: number; env: number[] }>;
/** mouth opening for a voice line at time t (0 when silent) */
const talkOf = (id: string, t: number) => {
  const a = vo[id], s = t - T0[id]; if (!a || s < 0 || s > a.dur) return 0;
  const i = Math.floor(s * 30), e = a.env[Math.min(i, a.env.length - 1)] ?? 0, e2 = a.env[Math.min(i + 1, a.env.length - 1)] ?? 0;
  return clamp01(lerp(e, e2, s * 30 - i) * 1.1);
};
const talking = (prefix: string, t: number) => Object.keys(T0).filter((k) => k[0] === prefix).reduce((m, k) => Math.max(m, talkOf(k, t)), 0);
/** blinks: 4 frames every 1.6-3 s, per character */
const blinkOf = (seed: number, t: number) => { const per = 1.6 + (seed % 7) * 0.2, ph = (t + seed * 0.37) % per; return ph < 4 / 30 ? 1 : ph < 6 / 30 ? 0.5 : 0; };

// =====================================================================================================
// CAMERA: keys glide with a symmetric smootherstep (18-40 f); every hold creeps in; cuts on big jumps
// =====================================================================================================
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
  // creeping push-in toward the look point during holds (~0.1 %/f)
  const c = Math.min(0.25, creep * Math.max(0, t - from));
  cur.pos.lerp(cur.look, c * 0.35);
  return cur;
};
const KICKS: [number, number][] = [];
const kickAt = (t: number) => KICKS.reduce((s, [k, a]) => { const f = Math.round((t - k) * 30); return f >= 0 && f < 8 ? s + a * (f % 2 ? -1 : 1) * (1 - f / 8) : s; }, 0);

// =====================================================================================================
async function main() {
  await (document as any).fonts.ready; await loadUiAssets();
  const scale = parseFloat(new URLSearchParams(location.search).get("s") || "1");
  const e = new Engine(document.getElementById("c") as HTMLCanvasElement, scale);
  const set = buildSet(); e.scene.add(set.root);
  set.root.updateMatrixWorld(true);
  // live screens
  const screenTex = (mesh: THREE.Mesh, w: number, h: number) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    (mesh.material as THREE.MeshBasicMaterial).map = t; (mesh.material as THREE.MeshBasicMaterial).needsUpdate = true;
    return { g: c.getContext("2d")!, t };
  };
  const LAP = screenTex(set.screens.laptop, 2400, 1500), PHN = screenTex(set.screens.phone, 540, 1080), MON = screenTex(set.screens.monitor, 1600, 1000);
  drawReports(MON.g); MON.t.needsUpdate = true;
  LAP.g.setTransform(1.5, 0, 0, 1.5, 0, 0);
  // screen-filling camera for a screen mesh: width fraction of the frame, at a given fov
  const frameScreen = (mesh: THREE.Mesh, wFrac: number, fov: number, up = 0) => {
    const c = new THREE.Vector3(), n = new THREE.Vector3(0, 0, 1), q = new THREE.Quaternion();
    mesh.getWorldPosition(c); mesh.getWorldQuaternion(q); n.applyQuaternion(q);
    const gw = (mesh.geometry as THREE.PlaneGeometry).parameters.width;
    const hf = 2 * Math.atan(Math.tan((fov * Math.PI) / 360) * (W / H));
    const d = gw / wFrac / (2 * Math.tan(hf / 2));
    return { pos: c.clone().addScaledVector(n, d).add(V(0, up + 0.06, 0)), look: c.clone().add(V(0, up, 0)) };
  };
  const frameRegion = (mesh: THREE.Mesh, x0: number, y0: number, x1: number, y1: number, wFrac: number, fov = 34) => {
    const gw = (mesh.geometry as THREE.PlaneGeometry).parameters.width, gh = (mesh.geometry as THREE.PlaneGeometry).parameters.height;
    const lx = (((x0 + x1) / 2) / 1600 - 0.5) * gw, ly = (0.5 - ((y0 + y1) / 2) / 1000) * gh, rw = ((x1 - x0) / 1600) * gw;
    const c = mesh.localToWorld(new THREE.Vector3(lx, ly, 0)), n = new THREE.Vector3(0, 0, 1).applyQuaternion(mesh.getWorldQuaternion(new THREE.Quaternion()));
    const hf = 2 * Math.atan(Math.tan((fov * Math.PI) / 360) * (W / H)), d = rw / wFrac / (2 * Math.tan(hf / 2));
    return { pos: c.clone().addScaledVector(n, d).add(V(0, 0.02, 0)), look: c };
  };
  const rPhoto = frameRegion(set.screens.laptop, 40, 190, 560, 750, 0.92), rFields = frameRegion(set.screens.laptop, 600, 190, 1210, 760, 0.95);
  const rSave = frameRegion(set.screens.laptop, 600, 560, 1210, 900, 0.95), rCard = frameRegion(set.screens.laptop, 40, 190, 1210, 500, 0.97);
  const rRec = frameRegion(set.screens.laptop, 40, 520, 1210, 960, 0.97);
  const lapIns = frameScreen(set.screens.laptop, 1.0, 34, -0.0);
  const lapZoom = frameScreen(set.screens.laptop, 1.45, 34, -0.02);
  const lapWide = frameScreen(set.screens.laptop, 0.62, 34, -0.04);
  const phnIns = frameScreen(set.screens.phone, 0.62, 30);
  const monIns = frameScreen(set.screens.monitor, 0.75, 34);

  // the delivery employee's phone (real size), held at chest height and tilted toward his eyes
  const DRV = V(4.0, 0, -0.35), eye = V(3.98, 1.5, -0.33);
  const dPhone = new THREE.Group(); e.scene.add(dPhone);
  const dBody = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.158, 0.009), new THREE.MeshLambertMaterial({ color: 0x1c1c22 })); dBody.position.z = -0.005; dPhone.add(dBody);
  const dScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.14), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); dScreen.layers.set(3); dPhone.add(dScreen);
  const DPH = screenTex(dScreen, 540, 1080);
  dPhone.position.copy(eye).add(V(0.22, -0.33, 0.12)); dPhone.lookAt(eye); dPhone.rotateZ(0.06);
  const dLook = dPhone.position.clone(), dCam = eye.clone().lerp(dLook, 0.05);
  // ---------------- cast ----------------
  const cards: Record<string, Card> = {
    owner: new Card(e.scene), assist: new Card(e.scene, 2, 0.93), cust: new Card(e.scene, 2, 0.98), driver: new Card(e.scene, 2, 0.97), acc: new Card(e.scene, 2, 0.98),
  };
  const fx = Array.from({ length: 12 }, () => new Card(e.scene, 1, 0.35, false));
  fx.forEach((f) => { f.mesh.castShadow = false; f.shadow.visible = false; });

  // ---------------- cameras ----------------
  const OD = V(0.5, 0, -2.15); // owner behind the desk
  KEYS = [
    // 1 — the customer walks in (wide, slow push)
    { t: 0, pos: V(-0.4, 1.6, 3.4), look: V(1.1, 1.2, -1.3), fov: 44, cInf: 0, creep: 0.02 },
    { t: 1.6, dur: 1.2, pos: V(0.0, 1.45, 2.6), look: V(0.85, 1.08, -1.3), fov: 42, cInf: 5 },
    // owner answers (MS, background soft)
    { t: 3.25, dur: 0.75, pos: V(0.55, 1.52, 0.75), look: V(0.5, 1.42, -2.15), fov: 36, cInf: 10 },
    // 2 — Salloum's paper chaos (close, dutch)
    { t: 6.1, cut: true, pos: V(-0.55, 1.28, 0.55), look: V(-1.2, 1.02, -1.0), fov: 38, roll: 0.07, cInf: 12, creep: 0.04 },
    { t: 9.1, cut: true, pos: V(0.56, 1.5, 0.35), look: V(0.5, 1.3, -2.15), fov: 34, roll: -0.03, cInf: 13, creep: 0.06 },
    // 3 — whip into the laptop, the intake form
    { t: B.WHIP0 - 0.15, dur: 0.5, pos: V(0.62, 1.5, -0.3), look: V(0.9, 1.0, -1.6), fov: 34, cInf: 6 },
    { t: B.WHIP0 + 0.35, cut: true, pos: lapWide.pos, look: lapWide.look, fov: 34, cInf: 3 },
    { t: B.WHIP0 + 0.4, dur: 0.6, pos: lapIns.pos, look: lapIns.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.PHOTO - 0.3, dur: 0.5, pos: rPhoto.pos, look: rPhoto.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.TYPE0 - 0.25, dur: 0.55, pos: rFields.pos, look: rFields.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.SAVE - 0.4, dur: 0.45, pos: rSave.pos, look: rSave.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.PULL, cut: true, pos: V(-0.33, 1.5, 2.3), look: V(-0.33, 1.38, -2.1), fov: 46, cInf: 8 },
    { t: T0.o4 - 0.1, dur: 0.5, pos: V(0.55, 1.55, -0.2), look: V(0.5, 1.52, -2.15), fov: 32, cInf: 13, creep: 0.05 },
    // 4 — the live stream on the phone, then the live board on the laptop
    { t: B.LIVE0, cut: true, pos: phnIns.pos, look: phnIns.look, fov: 30, cInf: 0, creep: 0.01 },
    { t: T0.o5, cut: true, pos: V(0.6, 1.45, 0.3), look: V(0.5, 1.27, -2.15), fov: 34, cInf: 12 },
    { t: B.BOARD, cut: true, pos: lapWide.pos, look: lapWide.look, fov: 34, cInf: 3 },
    { t: B.BOARD + 0.05, dur: 0.5, pos: rCard.pos, look: rCard.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.BUYER0 - 0.15, dur: 0.5, pos: rRec.pos, look: rRec.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.TWO, cut: true, pos: V(-0.33, 1.45, 2.3), look: V(-0.33, 1.18, -2.1), fov: 46, cInf: 8 },
    // 5 — the delivery employee, the accountant, the AI assistant
    { t: B.DRIVER, cut: true, pos: V(2.9, 1.45, 1.2), look: V(3.95, 1.25, -0.35), fov: 36, cInf: 10, creep: 0.05 },
    { t: B.DRIVER_POV, cut: true, pos: dCam, look: dLook, fov: 34, cInf: 12, creep: 0.03 },
    { t: B.ACC, cut: true, pos: V(-2.05, 1.5, 1.45), look: V(-3.1, 1.25, -0.55), fov: 40, cInf: 6, creep: 0.05 },
    { t: B.AI, cut: true, pos: lapWide.pos, look: lapWide.look, fov: 34, cInf: 3 },
    { t: B.AI + 0.05, dur: 0.5, pos: lapIns.pos, look: lapIns.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.SENT - 0.2, dur: 0.6, pos: lapZoom.pos, look: lapZoom.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.SHOCK, cut: true, pos: V(-1.0, 1.4, -0.75), look: V(-1.1, 1.33, -2.05), fov: 34, roll: 0.06, cInf: 14 },
    // 6 — the final wide, papers swirl, logo
    { t: B.FINAL, cut: true, pos: V(-0.25, 1.7, 3.9), look: V(-0.25, 1.2, -0.9), fov: 50, cInf: 2, creep: 0.02 },
  ];
  KICKS.push([B.PAPERHIT, 0.02], [B.REC + 0.15, 0.008], [B.SHOCK + 0.05, 0.025], [B.CODE, 0.006]);

  // ---------------- overlays (DOM) ----------------
  const $ = (id: string) => document.getElementById(id)!;
  const capEl = $("cap"), capWho = $("capwho"), capTxt = $("captxt");
  const chunks: { t0: number; t1: number; who: string; s: string; id: string }[] = [];
  const OFF: Record<string, number> = {}; for (const k in VO_OUT) if (T0[k] !== undefined) OFF[k] = VO_OUT[k] - T0[k];
  for (const L of LINES) {
    if (OFF[L.id] === undefined) continue;
    const parts = L.text.split("|").map((x) => x.trim()), tot = parts.reduce((a, b) => a + b.length, 0), d = vo[L.id].dur * 0.96;
    let acc = 0; parts.forEach((s) => { const a = T0[L.id] + (acc / tot) * d; acc += s.length; chunks.push({ t0: a + OFF[L.id], t1: T0[L.id] + (acc / tot) * d + OFF[L.id], who: L.who, s, id: L.id }); });
  }
  const dpc = document.createElement("canvas"); dpc.width = 540; dpc.height = 1080; $("dphone").appendChild(dpc);

  // ---------------- per-frame ----------------
  const pose = (who: Who, o: GulfOpts) => (p: any) => drawGulf(p, who, o);
  const renderStory = (t: number, out: number) => {
    const cam = camAt(t), k = kickAt(t);
    e.cam.position.copy(cam.pos); e.cam.up.set(Math.sin(cam.roll + k), Math.cos(cam.roll + k), 0);
    e.cam.lookAt(cam.look); e.cam.fov = cam.fov; e.cam.updateProjectionMatrix();
    e.lens.focus = Math.max(0.3, cam.pos.distanceTo(cam.look)); e.lens.cInf = cam.cInf;
    // door opens for the customer
    set.door.rotation.y = -1.25 * eo(P(t, -0.2, 0.6)) * (1 - P(t, 3, 4));
    set.ring.visible = true;
    // ---- laptop screen state ----
    if (t < B.BOARD - 0.5) drawIntake(LAP.g, { photo: P(t, B.PHOTO, B.PHOTO + 0.35), typing: P(t, B.TYPE0, B.TYPE1), press: P(t, B.SAVE, B.SAVE + 0.22), saved: P(t, B.SAVE + 0.2, B.SAVE + 0.5), t });
    else if (t < B.AI - 0.2) drawBoard(LAP.g, { buyer: P(t, B.BUYER0, B.BUYER1), price: P(t, B.PRICE0, B.PRICE1), press: P(t, B.REC, B.REC + 0.22), sold: P(t, B.REC + 0.2, B.REC + 0.3), invoice: P(t, B.INVOICE, B.INVOICE + 0.3), t });
    else drawAssistant(LAP.g, { typed: P(t, B.AI + 0.15, B.ASK1), sent: P(t, B.SENT, B.SENT + 0.1), think: P(t, B.SENT + 0.1, B.SENT + 0.2), answer: P(t, B.ANSWER, B.ANSWER + 0.9), t });
    LAP.t.needsUpdate = true;
    drawLive(PHN.g, Math.max(0, t - B.LIVE0 + 0.3), P(t, B.LIVE_HI, B.LIVE_HI + 0.1)); PHN.t.needsUpdate = true;

    // ---- cast ----
    const tO = talking("o", t), tA = talking("a", t), tC = talking("c", t);
    // owner
    {
      let o: GulfOpts = { expr: "smile", talk: tO, blink: blinkOf(3, t), facing: 0 };
      if (t < T0.o1) o = { ...o, expr: "smile_closed", facing: 1 };
      else if (t < 6.1) o = { ...o, expr: "smile", R: { a: "down", b: "explain", k: P(t, 4.6, 5.0) }, facing: t > 5 ? -1 : 0 };
      else if (t < B.WHIP0) o = { ...o, expr: t < B.PAPERHIT ? "stern" : "pained", L: { a: "hip", b: "facepalm", k: P(t, B.PAPERHIT + 0.15, B.PAPERHIT + 0.4) }, R: { a: "hip" } };
      else if (t < T0.o4) o = { ...o, expr: "grin", R: { a: "explain" }, L: { a: "type" } };
      else if (t < B.LIVE0) o = { ...o, expr: "neutral", blink: 0.5, facing: 0, L: { a: "cross" }, R: { a: "cross" } };
      else if (t < B.TWO) o = { ...o, expr: "grin", R: { a: "phone", b: "hands_up", k: P(t, T0.o5, T0.o5 + 0.3) }, propR: "phone", L: { a: "down", b: "hands_up", k: P(t, T0.o5, T0.o5 + 0.3) } };
      else if (t < B.DRIVER) o = { ...o, expr: t > B.HURRAY ? "laugh" : "smile", L: { a: "hip", b: "hands_up", k: P(t, B.HURRAY, B.HURRAY + 0.25) }, R: { a: "hip", b: "hands_up", k: P(t, B.HURRAY, B.HURRAY + 0.25) } };
      else if (t < B.FINAL) o = { ...o, expr: "smile", L: { a: "type" }, R: { a: "type" }, facing: 1 };
      else o = { ...o, expr: "smile", L: { a: "cross" }, R: { a: "cross" }, talk: 0 };
      const insert = (t >= B.WHIP0 + 0.35 && t < B.PULL) || (t >= B.BOARD && t < B.TWO) || (t >= B.AI && t < B.SHOCK);
      const show = !insert && !(t >= B.LIVE0 && t < T0.o5) && !(t >= B.DRIVER && t < B.AI) && !(t >= B.SHOCK && t < B.FINAL);
      const pos = t >= B.FINAL ? V(0.5, 0, -0.15) : OD;
      cards.owner.draw(pose(OWNER, o)); cards.owner.place(pos.x, 0, pos.z, e.cam, show);
    }
    // Salloum
    {
      let o: GulfOpts = { expr: "neutral", talk: tA, blink: blinkOf(5, t) };
      let pos = V(-1.25, 0, -1.0);
      if (t < 6.1) o = { ...o, expr: "smile_closed", L: { a: "hug" }, R: { a: "hug" }, propL: "papers", facing: 1 };
      else if (t < B.WHIP0) {
        const ph = P(t, 7.9, 8.2);
        o = { ...o, expr: "nervous", L: { a: "hold_up", b: "shrug", k: ph }, propL: ph < 0.5 ? "photos" : null, R: { a: "write", b: "shrug", k: ph }, propR: ph < 0.5 ? "pen" : null, tilt: -3 * ph };
      } else if (t < B.LIVE0) { pos = V(-1.15, 0, -2.05); o = { ...o, expr: t < T0.o4 ? "smile" : "nervous", tilt: t < T0.o4 ? -6 : 2, R: { a: "down", b: "point", k: P(t, T0.a2, T0.a2 + 0.3) * (1 - P(t, T0.o4, T0.o4 + 0.2)) }, facing: 1 }; }
      else if (t < B.DRIVER) { pos = V(-1.15, 0, -2.0); o = { ...o, expr: t > B.HURRAY ? "grin" : "relief", L: { a: "hug" }, R: { a: "hug" }, propL: "pile", facing: 1 }; }
      else if (t < B.FINAL) { pos = V(-1.15, 0, -2.05); o = { ...o, expr: t >= B.SHOCK ? "shock" : "neutral", L: { a: "down", b: "hands_up", k: P(t, B.SHOCK, B.SHOCK + 0.2) }, R: { a: "down", b: "hands_up", k: P(t, B.SHOCK, B.SHOCK + 0.2) }, glassesOff: P(t, B.SHOCK, B.SHOCK + 0.3) * 0.6 }; }
      else { pos = V(-0.95, 0, -0.2); o = { ...o, expr: "dazed", talk: 0, L: { a: "hug" }, R: { a: "hug" }, propL: "pile", tilt: 4 * Math.sin(t * 3) }; }
      const insert = (t >= B.WHIP0 + 0.35 && t < B.PULL) || (t >= B.BOARD && t < B.TWO) || (t >= B.AI && t < B.SHOCK);
      const show = !insert && !(t >= B.LIVE0 && t < T0.o5) && !(t >= B.DRIVER && t < B.SHOCK);
      cards.assist.draw(pose(ASSIST, o)); cards.assist.place(pos.x, 0, pos.z, e.cam, show);
    }
    // the customer
    {
      const w = P(t, B.ENTER0, B.ENTER1), x = lerp(4.3, 1.35, eo(w)), z = lerp(-0.35, -0.55, eo(w));
      const opening = t > B.BOXOPEN;
      const o: GulfOpts = { expr: "smile_closed", talk: tC, blink: blinkOf(7, t), walking: w < 1, walk: t * 1.6, facing: -1,
        L: { a: w < 1 ? "down" : "offer" }, R: { a: w < 1 ? "down" : "offer" }, propL: w < 1 ? null : opening ? "box_open" : "box" };
      cards.cust.draw(pose(CUSTOMER, o)); cards.cust.place(x, 0, z, e.cam, t < 6.1);
    }
    // the delivery employee and the accountant
    cards.driver.draw(pose(DRIVER, { expr: t > B.DELIVERED ? "grin" : "smile", blink: blinkOf(9, t), R: { a: "phone" }, propR: "phone", facing: -1 }));
    cards.driver.place(DRV.x, 0, DRV.z, e.cam, t >= B.DRIVER && t < B.DRIVER_POV);
    dPhone.visible = t >= B.DRIVER_POV && t < B.ACC;
    if (dPhone.visible) { drawDelivery(DPH.g, P(t, B.DELIVERED, B.DELIVERED + 0.1)); DPH.t.needsUpdate = true; }
    cards.acc.draw(pose(ACCOUNT, { expr: "smile_closed", blink: blinkOf(11, t), L: { a: "type" }, R: { a: "type" }, facing: 1 }));
    cards.acc.place(-2.95, 0, -0.8, e.cam, t >= B.ACC && t < B.AI);

    // ---- 2D effect cards in the 3D scene ----
    fx.forEach((f) => f.place(0, -50, 0, e.cam, false));
    let fi = 0;
    const fxAt = (draw: (p: any) => void, x: number, y: number, z: number, sc = 1) => { const f = fx[fi++]; if (!f) return; f.draw(draw); f.mesh.scale.setScalar(sc); f.place(x, y, z, e.cam, true); };
    if (t > B.BOXOPEN && t < 4.2) fxAt((p) => fxSparkle(p, t * 2), 1.35, 0.55, -0.4, 1.1);
    if (t > 6.6 && t < B.WHIP0) {
      for (let i = 0; i < 6; i++) { // papers flying around Salloum, faster and faster
        const a = i * 1.05 + (t - 6.6) * (1.2 + 0.25 * (t - 6.6)), r = 0.55 + 0.12 * Math.sin(i * 2 + t);
        fxAt((p) => fxPaper(p, i), -1.15 + Math.cos(a) * r, 0.75 + 0.3 * Math.sin(a * 1.3 + i) + (Math.sin(a) > 0.2 ? -0.35 : 0.35), -1.15 + Math.sin(a) * r * 0.45, 0.9);
      }
      if (t > 7.0 && t < 9.1) fxAt((p) => fxQuestion(p), -1.2, 1.75, -1.0, 0.9);
    }
    if (t > B.PAPERHIT - 0.35 && t < B.PAPERHIT + 0.9) { // a sheet flies into the owner's face, then slides off
      const u = P(t, B.PAPERHIT - 0.35, B.PAPERHIT), d = P(t, B.PAPERHIT + 0.35, B.PAPERHIT + 0.9);
      fxAt((p) => fxPaper(p, 3), lerp(-0.6, 0.3, eo(u)), lerp(1.4, 1.45, u) - d * 0.7, lerp(-1.4, -1.95, u), 0.75);
    }
    if (t > T0.o4 && t < B.LIVE0) fxAt((p) => fxSweat(p), -0.95, 1.35, -1.95, 0.5);
    if (t > B.SHOCK && t < B.FINAL) fxAt((p) => fxBang(p), -1.45, 1.3, -2.0, 0.8);
    if (t > B.FINAL) { // papers lift off the pile and swirl around the room, then fly to the centre (the logo)
      const conv = P(t, B.LOGO - 0.9, B.LOGO);
      for (let i = 0; i < 10; i++) {
        const lift = P(t, B.SWIRL - 0.6 + i * 0.06, B.SWIRL + 0.3 + i * 0.06), a = i * 0.63 + (t - B.SWIRL) * 2.2;
        let x = lerp(-0.95, -0.25 + Math.cos(a) * 1.3, eo(lift)), y = lerp(0.95, 1.4 + 0.4 * Math.sin(a * 1.7 + i), eo(lift)), z = lerp(-0.2, -0.4 + Math.sin(a) * 0.9, eo(lift));
        x = lerp(x, e.cam.position.x * 0.5 - 0.15, conv); y = lerp(y, 1.35, conv); z = lerp(z, 0.8, conv);
        if (t > B.SWIRL - 0.6) fxAt((p) => fxPaper(p, i + 20), x, y, z, 0.7 * (1 - conv * 0.6));
      }
    }
    e.render();

    // ---- overlays ----
    const ch = chunks.find((c) => out >= c.t0 - 0.05 && out < c.t1 + 0.15);
    if (ch) {
      capEl.style.opacity = "1"; capTxt.textContent = ch.s; capWho.textContent = ch.who; capWho.style.display = ch.who ? "inline-block" : "none";
      const col = ch.id[0] === "o" ? "#0f766e" : ch.id[0] === "a" ? "#c2410c" : ch.id[0] === "c" ? "#6b4a2a" : "#333";
      capWho.style.background = col;
    } else capEl.style.opacity = "0";
    const ttl = $("title"), tk0 = eo(P(out, 0.05, 0.35)) * (1 - P(out, 2.6, 2.95)); ttl.style.opacity = String(tk0); ttl.style.transform = `translate(-50%,${(1 - eo(P(out, 0.05, 0.35))) * -40}px) rotate(-2deg)`;
    // ⏪ rewind look
    const rw = $("rew"), rk = out >= REWIND[0] && out < REWIND[1] ? 1 : 0; rw.style.opacity = String(rk); $("rewtag").style.opacity = String(eo(P(out, REWIND[0], REWIND[0] + 0.12)) * (1 - P(out, REWIND[1] + 0.25, REWIND[1] + 0.5)));
    $("rewtag").style.transform = `translate(-50%,-50%) rotate(-4deg) scale(${lerp(0.7, 1, eo(P(out, REWIND[0], REWIND[0] + 0.15)))})`;
    (document.getElementById("c") as HTMLElement).style.filter = rk ? "saturate(.35) contrast(1.1) brightness(1.05)" : "none";
    // code chip (K7M2QX) after «حفظ واستلام»
    const code = $("code"), ck = eo(P(t, B.CODE, B.CODE + 0.3)), cOut = P(t, B.PULL - 0.25, B.PULL);
    code.style.opacity = String(ck * (1 - cOut)); code.style.transform = `translate(-50%,-50%) scale(${lerp(0.6, 1, ck) + 0.04 * Math.sin(ck * Math.PI)}) rotate(-3deg)`;
    // invoice card after «تسجيل البيع»
    const inv = $("inv"), ik = eo(P(t, B.INVOICE, B.INVOICE + 0.3)), iOut = P(t, B.TWO - 0.2, B.TWO);
    inv.style.opacity = String(ik * (1 - iOut)); inv.style.transform = `translate(-50%,-50%) scale(${lerp(0.6, 1, ik)}) rotate(3deg)`;
    // delivery employee's phone
    $("dphone").style.opacity = "0";
    // AI result highlight
    const air = $("airesult"), ak = eo(P(t, B.ANSWER + 0.5, B.ANSWER + 0.8)), aUp = eo(P(t, B.SHOCK - 0.1, B.SHOCK + 0.3)), aOut = P(t, B.FINAL - 0.25, B.FINAL);
    air.style.opacity = String(ak * (1 - aOut)); air.style.transform = `translate(-50%,${-50 - aUp * 150}%) scale(${lerp(0.7, 1, ak) * lerp(1, 0.82, aUp)}) rotate(${-2 * aUp}deg)`;
    // whip flash
    $("flash").style.opacity = String(Math.max(0, 0.55 * (1 - Math.abs(out - 9.25) / 0.18), 0.5 * (1 - Math.abs(t - B.LOGO) / 0.25), 0.4 * (1 - Math.abs(out - REWIND[1]) / 0.12)));
    // end card
    const end = $("end"), ek = P(t, B.LOGO, B.LOGO + 0.6);
    end.style.opacity = String(ek);
    const lg = $("endlogo"); lg.style.transform = `scale(${lerp(0.85, 1, eo(ek)) * (1 + 0.012 * Math.max(0, t - B.LOGO))})`; lg.style.clipPath = `inset(0 0 0 ${100 - eo(P(t, B.LOGO + 0.1, B.LOGO + 0.9)) * 100}%)`;
    const tg = $("endtag"), tk = eo(P(t, T0.n1 + 4.7, T0.n1 + 5.2)); tg.style.opacity = String(tk); tg.style.transform = `translateY(${(1 - tk) * 30}px)`;
    const cta = $("endcta"), qk = eo(P(t, T0.n1 + 5.6, T0.n1 + 6.1)); cta.style.opacity = String(qk); cta.style.transform = `translateY(${(1 - qk) * 30}px)`;
  };
  (window as any).renderAt = (out: number) => renderStory(storyAt(out), out);
  (window as any).EDL = EDL; (window as any).VO_OUT = VO_OUT;
  (window as any).TOTAL = TOTAL; (window as any).T0 = T0; (window as any).B = B;
  (window as any).ready = true;
}
main();
