// AL CONTROL — Episode 7: «قضية المسباح المفقود». Same engine, set, cast and look as episodes 5 and 6.
// Story: an owner calls asking why his misbaha is not in the auction yet; the house owner cannot tell which one it is;
// Salloum turns detective; then they simply search the owner's phone number in Al-Control (real search page and
// rosary page) and find it with its number, photo, specs and minimum price.
import * as THREE from "three";
import { Engine, Card, W, H } from "./engine";
import { buildSet } from "./world";
import { addEp7 } from "./world7";
import { drawGulf, OWNER, ASSIST_DET, CUSTOMER, Who, GulfOpts, fxPaper, fxQuestion, fxSweat, fxText, fxBang, fxSparkle } from "./lib/gulf";
import { loadUiAssets, drawSearch7, drawOwner7, drawEvidence7 } from "./ui";
import { Pen } from "./lib/toon";
import VO from "./vo7.json";

// =====================================================================================================
// TIMELINE (s)
// =====================================================================================================
export const T0: Record<string, number> = { p1: 0.55, o1: 5.55, o2: 9.15, a1: 13.35, o3: 20.45, a2: 23.8, o4: 29.2, a3: 33.35, n1: 38.0 };
/** the user's logo clip (assets/end_logo.mov) starts on the narrator's «الكنترول..» (4.29 s into n1) */
export const CLIP_AT = 42.29;
export const TOTAL = CLIP_AT + 106 / 30;
const B = {
  PICK_UP: 0.5, FREEZE: 5.55,                                     // scene 1
  POVRACK: 9.15, BACKOWNER: 11.0, DOOR: 12.6, DETCLOSE: 13.3,     // scene 2
  M1: 16.35, M2: 17.35, M3: 18.35, M4: 19.35, TWO: 20.35,         // scene 3
  FINGER: 23.8, POV: 26.75, TYPE: 26.95, RES: 27.85, PICK: 28.5, DETAIL: 28.95, PRICE: 30.1, RELIEF: 31.3, // scene 4
  HAT: 33.35, POCKET: 34.3, ASK: 34.9, SIDE: 36.55, LIST: 38.0, FINAL: 40.3, // scene 5
};
const LINES: { id: string; who: string; text: string }[] = [
  { id: "p1", who: "راعي المسباح", text: "السلام عليكم، بغيت أسألك.. | مسباحي اللي عطيتك إياه، | ليش لين الحين ما عرضته في المزاد؟" },
  { id: "o1", who: "أبو راشد", text: "مسباحك؟! | هيه.. مسباحك.. | دقيقة بس!" },
  { id: "o2", who: "أبو راشد", text: "يا ساتر.. أي واحد فيهم؟! | وشو كان لونه؟ | وكم كان طالب فيه؟" },
  { id: "a1", who: "سلّوم", text: "لا تحاتي يا مدير.. | هذي قضية، وأنا بحلّها!" },
  { id: "o3", who: "أبو راشد", text: "يا ريّال، نحن ندوّر مسباح | ولا نحل جريمة قتل؟!" },
  { id: "a2", who: "سلّوم", text: "لحظة يا مدير! | ليش نتعب عمرنا؟ | عندنا الكنترول!" },
  { id: "o4", who: "أبو راشد", text: "هيه! هذا هو المسباح! | الحين عرفت وينه | وكم كان طالب فيه!" },
  { id: "a3", who: "سلّوم", text: "القضية انحلّت.. | بس عندي سؤال يا مدير، | ليش ما استخدمت الكنترول من البداية؟!" },
  { id: "n1", who: "", text: "مع الكنترول، | كل مسباح له بياناته.. | وكل معلومة تقدر توصل لها بسهولة." },
];
const N1_SPLIT = 4.29; // the narrator's first part ends here; «الكنترول.. أنت تتحكم بالمزاد» plays over the logo clip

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
const talking = (pre: string, t: number) => Object.keys(T0).filter((k) => k[0] === pre).reduce((m, k) => Math.max(m, talkOf(k, t)), 0);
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
  const set = buildSet(); const x7 = addEp7(set); e.scene.add(set.root); set.root.updateMatrixWorld(true);
  const screenTex = (mesh: THREE.Mesh, w: number, h: number) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    (mesh.material as THREE.MeshBasicMaterial).map = t; (mesh.material as THREE.MeshBasicMaterial).needsUpdate = true;
    return { g: c.getContext("2d")!, t };
  };
  const LAP = screenTex(set.screens.laptop, 2400, 1500);
  LAP.g.setTransform(1.5, 0, 0, 1.5, 0, 0);
  const frameRegion = (mesh: THREE.Mesh, x0: number, y0: number, x1: number, y1: number, wFrac: number, fov = 34) => {
    const gw = (mesh.geometry as THREE.PlaneGeometry).parameters.width, gh = (mesh.geometry as THREE.PlaneGeometry).parameters.height;
    const lx = (((x0 + x1) / 2) / 1600 - 0.5) * gw, ly = (0.5 - ((y0 + y1) / 2) / 1000) * gh, rw = ((x1 - x0) / 1600) * gw;
    const c = mesh.localToWorld(new THREE.Vector3(lx, ly, 0)), n = new THREE.Vector3(0, 0, 1).applyQuaternion(mesh.getWorldQuaternion(new THREE.Quaternion()));
    const hf = 2 * Math.atan(Math.tan((fov * Math.PI) / 360) * (W / H)), d = rw / wFrac / (2 * Math.tan(hf / 2));
    return { pos: c.clone().addScaledVector(n, d).add(V(0, 0.02, 0)), look: c };
  };
  const L = set.screens.laptop;
  const rWide = frameRegion(L, 0, 0, 1600, 1000, 0.62), rBox = frameRegion(L, 520, 100, 1210, 290, 0.97), rRes = frameRegion(L, 40, 290, 1210, 980, 0.97);
  const rRow = frameRegion(L, 50, 670, 1210, 830, 0.97), rFacts = frameRegion(L, 40, 60, 1210, 960, 0.97), rPrice = frameRegion(L, 510, 500, 1210, 680, 0.97);
  const rOwn = frameRegion(L, 40, 100, 1210, 960, 0.97);

  const cards = { owner: new Card(e.scene), assist: new Card(e.scene, 2, 0.93) };
  const fx = Array.from({ length: 14 }, () => new Card(e.scene, 1, 0.35, false));
  fx.forEach((f) => { f.mesh.castShadow = false; f.shadow.visible = false; });

  const OD = V(0.5, 0, -2.15);
  const PH = new THREE.Vector3(); x7.deskPhone.getWorldPosition(PH);
  KEYS = [
    // 1 — the desk phone rings (title), the owner answers; the question freezes him
    { t: 0, pos: V(PH.x + 0.25, PH.y + 0.32, PH.z + 0.5), look: V(PH.x, PH.y + 0.03, PH.z), fov: 34, cInf: 10, creep: 0.08 },
    { t: B.PICK_UP, cut: true, pos: V(0.58, 1.48, 0.35), look: V(0.5, 1.3, -2.15), fov: 38, cInf: 10, creep: 0.05 },
    { t: B.FREEZE, cut: true, pos: V(0.52, 1.55, -0.75), look: V(0.5, 1.47, -2.15), fov: 34, cInf: 14, creep: 0.09 },
    // 2 — his eyes on the rack: dozens that look alike; then Salloum bursts in as a detective
    { t: B.POVRACK, cut: true, pos: V(-0.75, 1.72, -2.75), look: V(-0.55, 1.66, -3.96), fov: 42, cInf: 3, creep: 0 },
    { t: B.POVRACK + 0.05, dur: 1.75, pos: V(1.2, 1.7, -2.75), look: V(1.05, 1.6, -3.96), fov: 42, cInf: 3, creep: 0 },
    { t: B.BACKOWNER, cut: true, pos: V(0.6, 1.5, -0.1), look: V(0.5, 1.37, -2.15), fov: 36, roll: -0.03, cInf: 13, creep: 0.06 },
    { t: B.DOOR, cut: true, pos: V(1.9, 1.4, -1.35), look: V(4.5, 1.25, -0.4), fov: 44, cInf: 6, creep: 0.04 },
    { t: B.DETCLOSE, cut: true, pos: V(2.85, 1.4, 0.45), look: V(3.75, 1.32, -0.35), fov: 38, roll: 0.04, cInf: 12, creep: 0.06 },
    // 3 — the investigation montage, then the owner watching
    { t: B.M1, cut: true, pos: V(0.4, 1.55, -1.75), look: V(0.45, 1.5, -3.7), fov: 44, roll: -0.05, cInf: 6, creep: 0.08 },
    { t: B.M2, cut: true, pos: V(-0.25, 1.75, -1.3), look: V(-1.6, 1.0, -3.2), fov: 50, roll: 0.06, cInf: 6, creep: 0.08 },
    { t: B.M3, cut: true, pos: V(-1.12, 1.3, 0.55), look: V(-1.15, 1.18, -1.0), fov: 44, cInf: 12, creep: 0.1 },
    { t: B.M4, cut: true, pos: V(-1.0, 1.5, -0.1), look: V(-1.85, 1.35, -1.95), fov: 42, roll: -0.04, cInf: 6, creep: 0.08 },
    { t: B.TWO, cut: true, pos: V(-0.3, 1.6, 2.2), look: V(-0.45, 1.15, -1.8), fov: 52, cInf: 5, creep: 0.03 },
    // 4 — «لحظة!», then his point of view on the laptop: search the phone number → the rosary page
    { t: B.FINGER, cut: true, pos: V(-1.4, 1.42, 0.35), look: V(-1.5, 1.25, -1.4), fov: 42, cInf: 13, creep: 0.06 },
    { t: B.POV, cut: true, pos: rWide.pos, look: rWide.look, fov: 34, cInf: 3 },
    { t: B.POV + 0.05, dur: 0.35, pos: rBox.pos, look: rBox.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.RES - 0.05, dur: 0.45, pos: rRes.pos, look: rRes.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.PICK - 0.15, dur: 0.4, pos: rRow.pos, look: rRow.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.DETAIL, dur: 0.4, pos: rFacts.pos, look: rFacts.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.PRICE, dur: 0.5, pos: rPrice.pos, look: rPrice.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.RELIEF, cut: true, pos: V(0.58, 1.5, 0.2), look: V(0.5, 1.33, -2.15), fov: 36, cInf: 12, creep: 0.05 },
    // 5 — case closed: Salloum to camera, the owner's look, the owner page, the two of them
    { t: B.HAT, cut: true, pos: V(-0.38, 1.38, 1.25), look: V(-0.4, 1.22, -0.45), fov: 38, cInf: 12, creep: 0.05 },
    { t: B.SIDE, cut: true, pos: V(0.56, 1.52, 0.3), look: V(0.5, 1.37, -2.15), fov: 34, roll: 0.03, cInf: 14, creep: 0.07 },
    { t: B.LIST, cut: true, pos: rWide.pos, look: rWide.look, fov: 34, cInf: 3 },
    { t: B.LIST + 0.05, dur: 0.45, pos: rOwn.pos, look: rOwn.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.FINAL, cut: true, pos: V(-0.1, 1.35, 1.7), look: V(-0.1, 0.95, -1.6), fov: 46, cInf: 5, creep: 0.03 },
  ];
  KICKS.push([0.05, 0.01], [0.3, 0.01], [B.FREEZE, 0.025], [B.DOOR + 0.2, 0.03], [B.FINGER + 0.05, 0.02], [B.SIDE + 0.1, 0.012]);

  const $ = (id: string) => document.getElementById(id)!;
  const capEl = $("cap"), capWho = $("capwho"), capTxt = $("captxt");
  const chunks: { t0: number; t1: number; who: string; s: string; id: string }[] = [];
  for (const Ln of LINES) {
    const parts = Ln.text.split("|").map((x) => x.trim()), tot = parts.reduce((a, b) => a + b.length, 0), d = (Ln.id === "n1" ? N1_SPLIT : vo[Ln.id].dur) * 0.96;
    let acc = 0; parts.forEach((s) => { const a = T0[Ln.id] + (acc / tot) * d; acc += s.length; chunks.push({ t0: a, t1: T0[Ln.id] + (acc / tot) * d, who: Ln.who, s, id: Ln.id }); });
  }
  const pose = (who: Who, o: GulfOpts) => (p: any) => drawGulf(p, who, o);
  const callAv = $("callav") as HTMLCanvasElement;

  (window as any).renderAt = (t: number) => {
    const cam = camAt(t), k = kickAt(t);
    e.cam.position.copy(cam.pos); e.cam.up.set(Math.sin(cam.roll + k), Math.cos(cam.roll + k), 0);
    e.cam.lookAt(cam.look); e.cam.fov = cam.fov; e.cam.updateProjectionMatrix();
    e.lens.focus = Math.max(0.3, cam.pos.distanceTo(cam.look)); e.lens.cInf = cam.cInf;
    // set animation: the door bursts open, the drawer slides out, the desk phone buzzes until picked up
    set.door.rotation.y = -1.35 * eo(P(t, B.DOOR + 0.1, B.DOOR + 0.3)) * (1 - P(t, B.M1 - 0.1, B.M1));
    x7.drawer.position.z = 0.36 * eo(P(t, B.M2 + 0.05, B.M2 + 0.3));
    const ringing = t < B.PICK_UP;
    x7.deskPhone.visible = ringing || (t > B.POVRACK && t < B.FINAL + 10);
    x7.deskPhone.rotation.z = ringing ? 0.06 * Math.sin(t * 90) : 0;
    drawEvidence7(x7.board.g, P(t, B.M4, B.M4 + 0.9), t); x7.board.tex.needsUpdate = true;
    if (t >= B.LIST) drawOwner7(LAP.g, { rows: P(t, B.LIST + 0.15, B.LIST + 0.9), t });
    else drawSearch7(LAP.g, { type: P(t, B.TYPE, B.TYPE + 0.75), res: P(t, B.RES, B.RES + 0.3), pick: P(t, B.PICK, B.PICK + 0.3), detail: P(t, B.DETAIL, B.DETAIL + 0.2), t });
    LAP.t.needsUpdate = true;
    const pov = (t >= B.POV && t < B.RELIEF) || (t >= B.LIST && t < B.FINAL);
    // ---- the owner (أبو راشد) ----
    {
      const tO = talking("o", t);
      let o: GulfOpts = { expr: "smile", talk: tO, blink: blinkOf(3, t), facing: 0 };
      if (t < B.FREEZE) o = { ...o, expr: "smile_closed", earPhone: true, R: { a: "ear" }, L: { a: "hip" }, talk: 0 };
      else if (t < B.POVRACK) o = { ...o, expr: t < B.FREEZE + 0.9 ? "shock" : "nervous", earPhone: t < T0.o1 + 3.1, R: { a: t < T0.o1 + 3.1 ? "ear" : "down" }, L: { a: "hip", b: "explain", k: P(t, B.FREEZE + 1.2, B.FREEZE + 1.5) }, look: 0 };
      else if (t < B.TWO) o = { ...o, expr: "pained", L: { a: "facepalm" }, R: { a: "hip" }, facing: -1 };
      else if (t < B.POV) o = { ...o, expr: t < T0.a2 ? "pained" : "dazed", L: { a: "hip", b: "shrug", k: P(t, T0.o3, T0.o3 + 0.3) }, R: { a: "hip", b: "shrug", k: P(t, T0.o3, T0.o3 + 0.3) }, facing: -1 };
      else if (t < B.HAT) o = { ...o, expr: t < T0.o4 + 1.4 ? "relief_open" : "grin", L: { a: "hands_up", b: "hip", k: P(t, T0.o4 + 1.6, T0.o4 + 2) }, R: { a: "hands_up", b: "point", k: P(t, T0.o4 + 1.6, T0.o4 + 2) } };
      else if (t < B.FINAL) o = { ...o, expr: "stern", L: { a: "cross" }, R: { a: "cross" }, facing: -1, headTilt: -5 };
      else o = { ...o, expr: "laugh", L: { a: "hip" }, R: { a: "hip" }, facing: -1, talk: 0 };
      const show = !pov && !(t >= B.POVRACK && t < B.BACKOWNER) && !(t >= B.DOOR && t < B.TWO) && !(t >= B.FINGER && t < B.POV) && !(t >= B.HAT && t < B.SIDE);
      cards.owner.draw(pose(OWNER, o)); cards.owner.place(OD.x, 0, OD.z, e.cam, show && t >= B.PICK_UP);
    }
    // ---- Salloum, the detective ----
    {
      const tA = talking("a", t);
      let o: GulfOpts = { expr: "neutral", talk: tA, blink: blinkOf(5, t) };
      let at = V(-1.15, 0, -1.0), show = true;
      if (t < B.DOOR) show = false;
      else if (t < B.M1) { // doorway entrance, then «هذي قضية»
        const walk = P(t, B.DOOR + 0.35, B.DETCLOSE + 0.2);
        at = V(lerp(4.45, 3.75, walk), 0, lerp(-0.42, -0.35, walk));
        const lens = t > T0.a1 + 1.0 && t < T0.a1 + 2.6;
        o = { ...o, expr: t < T0.a1 ? "stern" : lens ? "grin" : "smile", walking: walk > 0 && walk < 1, walk: t * 1.6, facing: -1,
          R: { a: lens ? "lens" : "hip" }, lensEye: lens, propR: lens ? null : "magnifier", L: { a: "hip", b: "hold_up", k: P(t, T0.a1 + 2.6, T0.a1 + 2.9) }, propL: "notebook" };
      } else if (t < B.M2) { at = V(lerp(0.75, 0.2, P(t, B.M1, B.M2)), 0, -3.45); o = { ...o, expr: "stern", R: { a: "lens" }, lensEye: true, L: { a: "hip" }, facing: 1 }; }
      else if (t < B.M3) { at = V(-1.1, 0, -3.0); o = { ...o, expr: t < B.M2 + 0.45 ? "neutral" : "shock", L: { a: "hands_up" }, R: { a: "hands_up" }, facing: -1, bounce: 0.3 * Math.abs(Math.sin((t - B.M2) * 9)) }; }
      else if (t < B.M4) { const f = Math.floor((t - B.M3) * 4) % 2 ? 1 : -1; o = { ...o, expr: "stern", L: { a: "hold_up" }, R: { a: "hold_up" }, propL: "rosary", propR: "rosary2", facing: f as 1 | -1, headTilt: f * 6, look: f }; }
      else if (t < B.FINGER) { at = V(-1.5, 0, -1.4); o = { ...o, expr: t < B.TWO ? "grin" : "stern", R: { a: "point" }, propR: "pen", L: { a: "write", b: "hip", k: 0 }, propL: "notebook", facing: -1 }; }
      else if (t < B.POV) { at = V(-1.5, 0, -1.4); o = { ...o, expr: t < T0.a2 + 0.9 ? "shock" : "grin", L: { a: "hold_up" }, propL: "finger", R: { a: "hip", b: "point", k: P(t, T0.a2 + 1.9, T0.a2 + 2.2) }, facing: 1 }; }
      else if (t < B.HAT) { at = V(-0.35, 0, -1.55); o = { ...o, expr: "relief", L: { a: "hug" }, R: { a: "hug" }, facing: 1 }; show = t >= B.RELIEF; }
      else if (t < B.SIDE) { // to camera: hat off, magnifier into the pocket, the cheeky question
        at = V(-0.4, 0, -0.45); const off = P(t, B.HAT + 0.1, B.HAT + 0.55), ask = t > B.ASK;
        o = { ...o, expr: ask ? "smile" : "grin", hatLift: off, L: { a: off < 1 ? "hold_up" : "offer", b: off < 1 ? undefined : "hip", k: P(t, B.ASK, B.ASK + 0.3) }, propL: off >= 1 ? "hat" : null,
          R: { a: t < B.POCKET ? "down" : "pocket" }, propR: t < B.POCKET + 0.25 ? "magnifier" : null, headTilt: ask ? 7 : 0, look: ask ? 1 : 0, facing: ask ? 1 : 0 };
      } else if (t < B.FINAL) { show = false; }
      else { at = V(-0.55, 0, -1.3); o = { ...o, expr: "laugh", hatLift: 1, L: { a: "hip" }, R: { a: "offer" }, propR: "hat", facing: 1, talk: 0 }; }
      if (pov) show = false;
      cards.assist.draw(pose(ASSIST_DET, o)); cards.assist.place(at.x, 0, at.z, e.cam, show);
    }
    // ---- effects ----
    fx.forEach((f) => f.place(0, -50, 0, e.cam, false));
    let fi = 0;
    const fxAt = (draw: (p: any) => void, x: number, y: number, z: number, sc = 1) => { const f = fx[fi++]; if (!f) return; f.draw(draw); f.mesh.scale.setScalar(sc); f.place(x, y, z, e.cam, true); };
    if (t < B.PICK_UP) { fxAt((p) => fxText(p, "رنّ!", "#ffd34d", 210), PH.x + 0.12, PH.y + 0.1, PH.z + 0.05, 0.35 + 0.05 * Math.sin(t * 40)); }
    if (t > B.FREEZE + 0.9 && t < B.POVRACK) fxAt((p) => fxSweat(p), OD.x - 0.25, 1.62, OD.z + 0.2, 0.5);
    if (t > B.FREEZE && t < B.FREEZE + 0.9) fxAt((p) => fxBang(p), OD.x + 0.3, 1.75, OD.z + 0.1, 0.55 * eo(P(t, B.FREEZE, B.FREEZE + 0.15)));
    if (t >= B.POVRACK && t < B.BACKOWNER) { // question marks pop over the look-alike misbahas
      for (let i = 0; i < 6; i++) {
        const tk = B.POVRACK + 0.15 + i * 0.27, kk = eo(P(t, tk, tk + 0.15)); if (kk <= 0) continue;
        fxAt((p) => fxQuestion(p), x7.rack.x - 0.85 + i * 0.36, x7.rack.y + (i % 2 ? 0.25 : -0.2), x7.rack.z + 0.2, 0.32 * kk);
      }
    }
    if (t >= B.BACKOWNER && t < B.DOOR) fxAt((p) => fxQuestion(p), OD.x + 0.32, 1.85, OD.z + 0.1, 0.45);
    if (t >= B.M2 && t < B.M3) for (let i = 0; i < 6; i++) { // papers fly out of the drawer
      const a = (t - B.M2) * 2.2 + i * 0.4, s = P(t, B.M2 + 0.15 + i * 0.05, B.M2 + 0.9 + i * 0.05);
      if (s > 0) fxAt((p) => fxPaper(p, i + 1), -1.9 + Math.sin(i * 2.1) * 0.6 * s, 0.75 + 1.1 * s - 0.6 * s * s, -3.25 + 0.7 * s, 0.45 + 0.1 * Math.sin(a));
    }
    if (t >= B.M3 && t < B.M4) fxAt((p) => fxQuestion(p), -1.15, 1.95, -0.95, 0.35);
    if (t >= B.RELIEF && t < B.HAT) fxAt((p) => fxSparkle(p, t * 3), OD.x, 1.3, OD.z + 0.1, 1.0);
    if (t >= B.SIDE && t < B.LIST) fxAt((p) => fxQuestion(p), OD.x + 0.2, 1.72, OD.z + 0.1, 0.4 * eo(P(t, B.SIDE + 0.2, B.SIDE + 0.4)));
    e.render();

    // ---- overlays ----
    const ch = chunks.find((c) => t >= c.t0 - 0.05 && t < c.t1 + 0.15);
    if (ch && t < CLIP_AT) {
      capEl.style.opacity = "1"; capTxt.textContent = ch.s; capWho.textContent = ch.who; capWho.style.display = ch.who ? "inline-block" : "none";
      capWho.style.background = ch.id[0] === "o" ? "#0f766e" : ch.id[0] === "a" ? "#c2410c" : ch.id[0] === "p" ? "#6b4a2a" : "#333";
    } else capEl.style.opacity = "0";
    const ttl = $("title"), tk0 = eo(P(t, 0.05, 0.3)) * (1 - P(t, 2.4, 2.75)); ttl.style.opacity = String(tk0); ttl.style.transform = `translate(-50%,${(1 - eo(P(t, 0.05, 0.3))) * -40}px) rotate(-2deg)`;
    // the caller (راعي المسباح) on the line
    const call = $("call"), ck = eo(P(t, B.PICK_UP + 0.2, B.PICK_UP + 0.5)) * (1 - P(t, B.FREEZE + 3.0, B.FREEZE + 3.3));
    call.style.opacity = String(ck); call.style.transform = `translate(-50%,0) scale(${lerp(0.8, 1, ck)})`;
    if (ck > 0) {
      const g = callAv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 300, 300); g.fillStyle = "#e9dcc2"; g.fillRect(0, 0, 300, 300);
      g.setTransform(0.95, 0, 0, 0.95, -135, -40);
      drawGulf(new Pen(g), CUSTOMER, { expr: t > T0.p1 + 3.2 ? "stern" : "smile_closed", talk: talkOf("p1", t), blink: blinkOf(7, t) });
      $("calltime").textContent = `مكالمة جارية · 00:${String(Math.max(1, Math.floor(t - B.PICK_UP))).padStart(2, "0")}`;
    }
    const det = $("det"), dk = eo(P(t, B.DOOR + 0.3, B.DOOR + 0.55)) * (1 - P(t, B.DETCLOSE + 1.3, B.DETCLOSE + 1.6));
    det.style.opacity = String(dk); det.style.transform = `translate(-50%,0) scale(${lerp(0.6, 1, dk)}) rotate(-3deg)`;
    $("vig").style.opacity = String(t >= B.DOOR && t < B.M1 ? 0.8 : t >= B.M1 && t < B.TWO ? 0.5 : 0);
    $("flash").style.opacity = String(Math.max(0, 0.5 * (1 - Math.abs(t - B.POV) / 0.15), 0.4 * (1 - Math.abs(t - B.LIST) / 0.15), 0.6 * (1 - Math.abs(t - B.DOOR - 0.2) / 0.12)));
  };
  (window as any).TOTAL = TOTAL; (window as any).CLIP_AT = CLIP_AT; (window as any).T0 = T0; (window as any).B = B;
  (window as any).ready = true;
}
main();
