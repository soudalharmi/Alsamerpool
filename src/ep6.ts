// AL CONTROL — Episode 6: «أنا لي فلوس ولا عليّ فلوس؟!» (المقاصة). Same engine, set, cast and look as episode 5.
import * as THREE from "three";
import { Engine, Card, W, H } from "./engine";
import { buildSet } from "./world";
import { drawGulf, OWNER, ASSIST, CUSTOMER, Who, GulfOpts, fxPaper, fxQuestion, fxSweat, fxText } from "./lib/gulf";
import { loadUiAssets, drawNetting, drawLive } from "./ui";
import VO from "./vo6.json";

// =====================================================================================================
// TIMELINE (s)
// =====================================================================================================
export const T0: Record<string, number> = { c1: 0.5, a1: 5.1, o1: 9.85, o2: 13.1, a2: 22.2, o3: 26.0, n1: 30.4 };
export const TOTAL = 38.86;
/** the user's logo clip (assets/end_logo.mov, 3.56 s) replaces the end card from here; frames after it are not rendered */
export const CLIP_AT = 35.3;
const B = {
  HANDOVER: 1.6, LIVE: 2.9, WIN: 3.6, BOTH: 4.4,           // scene 1
  CHAOS: 5.0, OWNER_Q: 9.75,                               // scene 2
  SOLVE: 12.85, POV: 14.1, TICK_A: 14.7, TICK_B: 15.2, SUM: 15.7, // scene 3
  OFFSET: 16.5, MEET: 17.3, CANCEL: 17.9, RESULT: 18.5, FLIP: 19.35, FLIP_END: 21.35, PRESS: 21.5, DONE: 21.7,
  REACT: 22.1, TWO: 25.9, SETTLE: 28.3,                    // scene 4
  END: 30.2, TAG: 35.4, CTA: 36.2,                         // scene 5
};
const LINES: { id: string; who: string; text: string }[] = [
  { id: "c1", who: "بو خالد", text: "أنا عندي مسباح بعتّه عندكم، | وبالمزاد خذت لي واحد ثاني!" },
  { id: "a1", who: "سلّوم", text: "لحظة! | لازم نعطيه فلوس المسباح اللي باعه، | ونحسب عليه المسباح اللي اشتراه!" },
  { id: "o1", who: "أبو راشد", text: "زين، والحين كم نعطيه؟ | وكم ياخذ منا؟!" },
  { id: "o2", who: "أبو راشد", text: "لا تحاتي! | الكنترول عنده نظام المقاصة، | يحسب لك اللي لك واللي عليك، | ويطلع لك الفرق النهائي!" },
  { id: "a2", who: "سلّوم", text: "يعني ما بنحول له كامل المبلغ | ونطالبه بالمبلغ الثاني؟!" },
  { id: "o3", who: "أبو راشد", text: "بالضبط! | بس نسوي المقاصة، | ونسوي التسوية على الفرق!" },
  { id: "n1", who: "", text: "لا تعقد حساباتك! | مع المقاصة في الكنترول، | اللي لك واللي عليك محسوب، | والفرق واضح!" },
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
  const set = buildSet(); e.scene.add(set.root); set.root.updateMatrixWorld(true);
  const screenTex = (mesh: THREE.Mesh, w: number, h: number) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    (mesh.material as THREE.MeshBasicMaterial).map = t; (mesh.material as THREE.MeshBasicMaterial).needsUpdate = true;
    return { g: c.getContext("2d")!, t };
  };
  const LAP = screenTex(set.screens.laptop, 2400, 1500), PHN = screenTex(set.screens.phone, 540, 1080);
  LAP.g.setTransform(1.5, 0, 0, 1.5, 0, 0);
  const frameRegion = (mesh: THREE.Mesh, x0: number, y0: number, x1: number, y1: number, wFrac: number, fov = 34) => {
    const gw = (mesh.geometry as THREE.PlaneGeometry).parameters.width, gh = (mesh.geometry as THREE.PlaneGeometry).parameters.height;
    const lx = (((x0 + x1) / 2) / 1600 - 0.5) * gw, ly = (0.5 - ((y0 + y1) / 2) / 1000) * gh, rw = ((x1 - x0) / 1600) * gw;
    const c = mesh.localToWorld(new THREE.Vector3(lx, ly, 0)), n = new THREE.Vector3(0, 0, 1).applyQuaternion(mesh.getWorldQuaternion(new THREE.Quaternion()));
    const hf = 2 * Math.atan(Math.tan((fov * Math.PI) / 360) * (W / H)), d = rw / wFrac / (2 * Math.tan(hf / 2));
    return { pos: c.clone().addScaledVector(n, d).add(V(0, 0.02, 0)), look: c };
  };
  const rAll = frameRegion(set.screens.laptop, 0, 0, 1600, 1000, 1.0), rWide = frameRegion(set.screens.laptop, 0, 0, 1600, 1000, 0.62);
  const rCards = frameRegion(set.screens.laptop, 40, 190, 1210, 520, 0.97), rSum = frameRegion(set.screens.laptop, 40, 545, 1210, 910, 0.97);
  const phn = (() => { const c = new THREE.Vector3(), q = new THREE.Quaternion(); set.screens.phone.getWorldPosition(c); set.screens.phone.getWorldQuaternion(q); const n = new THREE.Vector3(0, 0, 1).applyQuaternion(q); return { pos: c.clone().addScaledVector(n, 0.42), look: c }; })();

  const cards = { owner: new Card(e.scene), assist: new Card(e.scene, 2, 0.93), cust: new Card(e.scene, 2, 0.98) };
  const fx = Array.from({ length: 12 }, () => new Card(e.scene, 1, 0.35, false));
  fx.forEach((f) => { f.mesh.castShadow = false; f.shadow.visible = false; });

  const OD = V(0.5, 0, -2.15), CU = V(1.35, 0, -0.55), SA = V(-1.15, 0, -1.0);
  KEYS = [
    // 1 — hook: the customer, close (title sticker), then what he did: sold one, bought one
    { t: 0, pos: V(1.2, 1.38, 0.75), look: V(1.35, 1.12, -0.55), fov: 34, cInf: 12, creep: 0.05 },
    { t: B.HANDOVER, cut: true, pos: V(0.6, 1.5, 1.6), look: V(0.9, 1.08, -1.2), fov: 40, cInf: 6, creep: 0.03 },
    { t: B.LIVE, cut: true, pos: phn.pos, look: phn.look, fov: 30, cInf: 0, creep: 0.02 },
    { t: B.BOTH, cut: true, pos: V(0.1, 1.5, 2.6), look: V(0.15, 1.1, -1.1), fov: 44, cInf: 4, creep: 0.03 },
    // 2 — Salloum's calculator chaos, then the owner
    { t: B.CHAOS, cut: true, pos: V(-0.6, 1.28, 0.6), look: V(-1.15, 1.0, -1.0), fov: 38, roll: 0.07, cInf: 12, creep: 0.045 },
    { t: B.OWNER_Q, cut: true, pos: V(0.56, 1.5, 0.35), look: V(0.5, 1.3, -2.15), fov: 34, roll: -0.03, cInf: 13, creep: 0.06 },
    // 3 — «لا تحاتي!», then his point of view on the netting screen
    { t: B.SOLVE, cut: true, pos: V(0.6, 1.47, 0.5), look: V(0.5, 1.3, -2.15), fov: 36, cInf: 11, creep: 0.05 },
    { t: B.POV, cut: true, pos: rWide.pos, look: rWide.look, fov: 34, cInf: 3 },
    { t: B.POV + 0.05, dur: 0.5, pos: rCards.pos, look: rCards.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.SUM - 0.1, dur: 0.5, pos: rAll.pos, look: rAll.look, fov: 34, cInf: 0, creep: 0.004 },
    { t: B.FLIP_END - 0.2, dur: 0.5, pos: rSum.pos, look: rSum.look, fov: 34, cInf: 0, creep: 0.004 },
    // 4 — Salloum's reaction, then the two of them
    { t: B.REACT, cut: true, pos: V(-0.6, 1.3, 0.25), look: V(-1.15, 1.02, -1.0), fov: 36, roll: 0.05, cInf: 13, creep: 0.05 },
    { t: B.TWO, cut: true, pos: V(0.15, 1.5, 3.3), look: V(0.15, 1.1, -1.2), fov: 52, cInf: 5, creep: 0.03 },
    // 5 — final
    { t: B.END, cut: true, pos: V(0.3, 1.55, 3.6), look: V(0.3, 1.12, -1.2), fov: 55, cInf: 6, creep: 0.03 },
  ];
  KICKS.push([B.WIN, 0.006], [B.CHAOS + 1.5, 0.012], [B.OWNER_Q + 0.1, 0.014], [B.REACT + 0.1, 0.02]);

  const $ = (id: string) => document.getElementById(id)!;
  const capEl = $("cap"), capWho = $("capwho"), capTxt = $("captxt");
  const chunks: { t0: number; t1: number; who: string; s: string; id: string }[] = [];
  for (const L of LINES) {
    const parts = L.text.split("|").map((x) => x.trim()), tot = parts.reduce((a, b) => a + b.length, 0), d = vo[L.id].dur * 0.96;
    let acc = 0; parts.forEach((s) => { const a = T0[L.id] + (acc / tot) * d; acc += s.length; chunks.push({ t0: a, t1: T0[L.id] + (acc / tot) * d, who: L.who, s, id: L.id }); });
  }
  // the owner standing beside the logo on the end card (same drawing, flat)
  const endOwner = document.getElementById("endowner") as HTMLCanvasElement;
  const pose = (who: Who, o: GulfOpts) => (p: any) => drawGulf(p, who, o);

  (window as any).renderAt = (t: number) => {
    const cam = camAt(t), k = kickAt(t);
    e.cam.position.copy(cam.pos); e.cam.up.set(Math.sin(cam.roll + k), Math.cos(cam.roll + k), 0);
    e.cam.lookAt(cam.look); e.cam.fov = cam.fov; e.cam.updateProjectionMatrix();
    e.lens.focus = Math.max(0.3, cam.pos.distanceTo(cam.look)); e.lens.cInf = cam.cInf;
    set.door.rotation.y = 0;
    drawNetting(LAP.g, { tickA: P(t, B.TICK_A, B.TICK_A + 0.05), tickB: P(t, B.TICK_B, B.TICK_B + 0.05), sum: P(t, B.SUM, B.SUM + 0.4), press: P(t, B.PRESS, B.PRESS + 0.22), done: P(t, B.DONE, B.DONE + 0.1), t });
    LAP.t.needsUpdate = true;
    drawLive(PHN.g, Math.max(0, t - B.LIVE + 1.2), P(t, B.WIN, B.WIN + 0.1), ["bu_khalid", "١٥٠٠"], [["q8_amber", "٧٠٠"], ["yaqoot", "٩٠٠"], ["nasser.q", "١٢٠٠"], ["jassim", "١٣٠٠"], ["abu_fahad", "١٤٠٠"]]);
    PHN.t.needsUpdate = true;
    const insert = t >= B.POV && t < B.REACT;
    // ---- owner ----
    {
      const tO = talking("o", t);
      let o: GulfOpts = { expr: "smile", talk: tO, blink: blinkOf(3, t), facing: 0 };
      if (t < B.CHAOS) o = { ...o, expr: "smile_closed", facing: 1, R: { a: "down", b: "offer", k: P(t, B.HANDOVER, B.HANDOVER + 0.3) * (1 - P(t, B.LIVE - 0.2, B.LIVE)) } };
      else if (t < B.SOLVE) o = { ...o, expr: t < B.OWNER_Q ? "nervous" : "pained", L: { a: "hip", b: "shrug", k: P(t, B.OWNER_Q, B.OWNER_Q + 0.3) }, R: { a: "hip", b: "shrug", k: P(t, B.OWNER_Q, B.OWNER_Q + 0.3) } };
      else if (t < B.REACT) o = { ...o, expr: "grin", R: { a: "down", b: "explain", k: P(t, B.SOLVE + 0.2, B.SOLVE + 0.5) }, L: { a: "hip" } };
      else if (t < B.END) o = { ...o, expr: t > T0.o3 ? "grin" : "smile", R: { a: "point", k: 1, b: "point" }, L: { a: "hip" }, facing: -1 };
      else o = { ...o, expr: "smile", L: { a: "cross" }, R: { a: "cross" }, talk: 0 };
      const show = !insert && !(t >= B.LIVE && t < B.BOTH) && !(t >= B.CHAOS && t < B.OWNER_Q) && !(t >= B.REACT && t < B.TWO) && t < B.END + 0.01;
      cards.owner.draw(pose(OWNER, o)); cards.owner.place(OD.x, 0, OD.z, e.cam, show || t >= B.END);
    }
    // ---- Salloum ----
    {
      const tA = talking("a", t);
      let o: GulfOpts = { expr: "neutral", talk: tA, blink: blinkOf(5, t) };
      if (t < B.CHAOS) o = { ...o, expr: "smile_closed", L: { a: "hug" }, R: { a: "hug" }, propL: "papers", facing: 1 };
      else if (t < B.REACT) o = { ...o, expr: t < B.CHAOS + 2.6 ? "nervous" : "dazed", L: { a: "hold_up" }, propL: "calc", R: { a: "write", b: "shrug", k: P(t, B.CHAOS + 2.6, B.CHAOS + 2.9) }, propR: t < B.CHAOS + 2.75 ? "papers" : null, tilt: -3 + 2 * Math.sin(t * 6) * P(t, B.CHAOS + 2.6, B.CHAOS + 3) };
      else if (t < B.TWO) o = { ...o, expr: t < T0.a2 + 1.6 ? "shock" : "relief_open", L: { a: "hands_up", b: "hug", k: P(t, T0.a2 + 1.6, T0.a2 + 2.0) }, R: { a: "hands_up", b: "hug", k: P(t, T0.a2 + 1.6, T0.a2 + 2.0) }, glassesOff: 0.5 * (1 - P(t, T0.a2 + 1.6, T0.a2 + 2)) };
      else if (t < B.END) o = { ...o, expr: "relief", L: { a: "hug" }, R: { a: "hug" }, propL: "papers", facing: 1 };
      else o = { ...o, expr: "smile_closed", L: { a: "hug" }, R: { a: "hug" }, propL: "papers", talk: 0 };
      const show = !insert && !(t >= B.LIVE && t < B.BOTH) && !(t >= B.OWNER_Q && t < B.REACT) && t < B.END + 10;
      const sax = t >= B.TWO ? -0.85 : SA.x;
      cards.assist.draw(pose(ASSIST, o)); cards.assist.place(sax, 0, SA.z, e.cam, show && !(t < B.BOTH && t < B.HANDOVER));
    }
    // ---- the customer (بو خالد) ----
    {
      const tC = talking("c", t);
      let o: GulfOpts = { expr: "smile_closed", talk: tC, blink: blinkOf(7, t), facing: -1 };
      if (t < B.HANDOVER) o = { ...o, expr: "grin", R: { a: "explain" }, L: { a: "down" } };
      else if (t < B.LIVE) o = { ...o, L: { a: "offer" }, R: { a: "offer" }, propL: "box" };
      else if (t < B.CHAOS) o = { ...o, expr: "grin", L: { a: "hip" }, R: { a: "phone", b: "fist", k: P(t, B.BOTH, B.BOTH + 0.3) }, propR: "phone" };
      else if (t < B.REACT) o = { ...o, expr: "nervous", L: { a: "hip" }, R: { a: "hip" } };
      else o = { ...o, expr: t > B.SETTLE ? "laugh" : "smile", L: { a: "hip" }, R: { a: "hip" } };
      const show = !insert && !(t >= B.LIVE && t < B.BOTH) && !(t >= B.REACT && t < B.TWO);
      cards.cust.draw(pose(CUSTOMER, o)); cards.cust.place(t >= B.TWO ? 1.15 : CU.x, 0, CU.z, e.cam, show);
    }
    // ---- effects ----
    fx.forEach((f) => f.place(0, -50, 0, e.cam, false));
    let fi = 0;
    const fxAt = (draw: (p: any) => void, x: number, y: number, z: number, sc = 1) => { const f = fx[fi++]; if (!f) return; f.draw(draw); f.mesh.scale.setScalar(sc); f.place(x, y, z, e.cam, true); };
    if (t > B.CHAOS + 0.3 && t < B.OWNER_Q) {
      const n = ["2,000", "1,500", "+", "−", "؟"];
      for (let i = 0; i < 5; i++) { // numbers and invoices spin around Salloum, faster and faster
        const a = i * 1.25 + (t - B.CHAOS) * (1.1 + 0.3 * (t - B.CHAOS)), r = 0.6;
        const x = SA.x + Math.cos(a) * r, y = 1.2 + 0.32 * Math.sin(a * 1.4 + i), z = SA.z - 0.1 + Math.sin(a) * 0.35;
        if (i < 2) fxAt((p) => fxText(p, n[i], i === 0 ? "#34c759" : "#ff5a5a", 200), x, y, z, 0.75);
        else if (i < 4) fxAt((p) => fxText(p, n[i], "#ffd34d", 260), x, y, z, 0.6);
        else fxAt((p) => fxQuestion(p), x, y + 0.2, z, 0.7);
        fxAt((p) => fxPaper(p, i + 3), SA.x + Math.cos(a + 0.6) * r * 1.1, 0.75 + 0.25 * Math.sin(a), SA.z - 0.1 + Math.sin(a + 0.6) * 0.35, 0.7);
      }
    }
    if (t > B.OWNER_Q && t < B.SOLVE) fxAt((p) => fxSweat(p), OD.x - 0.25, 1.62, OD.z + 0.2, 0.5);
    e.render();

    // ---- overlays ----
    const ch = chunks.find((c) => t >= c.t0 - 0.05 && t < c.t1 + 0.15);
    if (ch && t < CLIP_AT) {
      capEl.style.opacity = "1"; capTxt.textContent = ch.s; capWho.textContent = ch.who; capWho.style.display = ch.who ? "inline-block" : "none";
      capWho.style.background = ch.id[0] === "o" ? "#0f766e" : ch.id[0] === "a" ? "#c2410c" : ch.id[0] === "c" ? "#6b4a2a" : "#333";
    } else capEl.style.opacity = "0";
    const ttl = $("title"), tk0 = eo(P(t, 0.05, 0.35)) * (1 - P(t, 2.6, 2.95)); ttl.style.opacity = String(tk0); ttl.style.transform = `translate(-50%,${(1 - eo(P(t, 0.05, 0.35))) * -40}px) rotate(-2deg)`;
    // what he did: two stickers (sold → he is owed / bought → he owes)
    const sold = $("sold"), bought = $("bought");
    const sk = eo(P(t, B.HANDOVER + 0.4, B.HANDOVER + 0.7)), bk = eo(P(t, B.WIN + 0.1, B.WIN + 0.4)), sOut = P(t, B.CHAOS - 0.2, B.CHAOS);
    sold.style.opacity = String(sk * (1 - sOut)); bought.style.opacity = String(bk * (1 - sOut));
    const both = eo(P(t, B.BOTH, B.BOTH + 0.4));
    sold.style.transform = `translate(-50%,-50%) translate(${lerp(0, 230, both)}px,${lerp(0, -40, both)}px) scale(${lerp(0.7, 1, sk) * lerp(1, 0.85, both)}) rotate(-4deg)`;
    bought.style.transform = `translate(-50%,-50%) translate(${lerp(0, -230, both)}px,${lerp(0, -40, both)}px) scale(${lerp(0.7, 1, bk) * lerp(1, 0.85, both)}) rotate(4deg)`;
    // ---- the offset (المقاصة), explained visually ----
    const ofs = $("offset"), ok = eo(P(t, B.OFFSET, B.OFFSET + 0.35)), oOut = P(t, B.FLIP_END - 0.25, B.FLIP_END);
    ofs.style.opacity = String(ok * (1 - oOut)); ofs.style.transform = `translate(-50%,-50%) scale(${lerp(0.85, 1, ok)})`;
    $("dim").style.opacity = String(0.55 * ok * (1 - oOut));
    const flip = eo(P(t, B.FLIP, B.FLIP + 0.4));
    // bar lengths (px per AED); before the flip: له 2,000 (green) / عليه 1,500 (red); after: له 1,500 / عليه 2,000
    const K = 0.3, owed = lerp(2000, 1500, flip), owes = lerp(1500, 2000, flip);
    const meet = eo(P(t, B.MEET - 0.5, B.MEET)) * (1 - eo(P(t, B.FLIP - 0.05, B.FLIP + 0.2))) + eo(P(t, B.FLIP + 0.3, B.FLIP + 0.6));
    const cancel = eo(P(t, B.CANCEL, B.CANCEL + 0.45)) * (1 - P(t, B.FLIP - 0.05, B.FLIP)) + eo(P(t, B.FLIP + 0.6, B.FLIP + 0.85));
    const green = $("bGreen"), red = $("bRed"), over = $("bOver"), rest = $("bRest");
    const gW = owed * K, rW = owes * K, cW = Math.min(owed, owes) * K;
    green.style.width = gW + "px"; red.style.width = rW + "px";
    green.style.transform = `translateY(${lerp(-90, 0, meet)}px)`; red.style.transform = `translateY(${lerp(90, 0, meet)}px)`;
    green.style.opacity = String(1 - 0.85 * cancel * (owed <= owes ? 1 : 0)); red.style.opacity = String(1 - 0.85 * cancel * (owes <= owed ? 1 : 0));
    over.style.width = cW + "px"; over.style.opacity = String(meet > 0.95 ? cancel : 0);
    $("gLab").textContent = `له ${Math.round(owed).toLocaleString("en-US")} د.إ`; $("rLab").textContent = `عليه ${Math.round(owes).toLocaleString("en-US")} د.إ`;
    const rk = eo(P(t, B.RESULT, B.RESULT + 0.35)) * (1 - P(t, B.FLIP - 0.1, B.FLIP)) + eo(P(t, B.FLIP + 0.8, B.FLIP + 1.0));
    rest.style.opacity = String(rk);
    rest.textContent = flip < 0.5 ? "المزاد يدفع للعميل 500 د.إ" : "العميل يدفع للمزاد 500 د.إ";
    rest.style.background = flip < 0.5 ? "#248a3d" : "#d70015";
    $("flipq").style.opacity = String(eo(P(t, B.FLIP - 0.1, B.FLIP + 0.2)));
    // settlement on the difference
    const st = $("settle"), sk2 = eo(P(t, B.SETTLE, B.SETTLE + 0.35)), stOut = P(t, B.END - 0.2, B.END);
    st.style.opacity = String(sk2 * (1 - stOut)); st.style.transform = `translate(-50%,-50%) scale(${lerp(0.7, 1, sk2)}) rotate(-3deg)`;
    // flash on the cut to the screen and at the logo
    $("flash").style.opacity = String(Math.max(0, 0.5 * (1 - Math.abs(t - B.POV) / 0.15)));
    // end card: owner beside the logo
    const end = $("end"), ek = 0; end.style.opacity = "0";
    if (ek > 0) {
      const g = endOwner.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 600, 1000);
      drawGulf(new (require_pen())(g), OWNER, { expr: t > B.TAG ? "grin" : "smile", L: { a: "cross" }, R: { a: "cross" }, blink: blinkOf(3, t) });
      endOwner.style.transform = `translateX(${(1 - eo(P(t, B.END + 0.4, B.END + 1.0))) * -200}px)`;
    }
    const lg = $("endlogo"); lg.style.clipPath = `inset(0 0 0 ${100 - eo(P(t, B.END + 0.5, B.END + 1.3)) * 100}%)`;
    const tg = $("endtag"), tk = eo(P(t, B.TAG, B.TAG + 0.4)); tg.style.opacity = String(tk); tg.style.transform = `translateY(${(1 - tk) * 30}px)`;
    const cta = $("endcta"), qk = eo(P(t, B.CTA, B.CTA + 0.4)); cta.style.opacity = String(qk); cta.style.transform = `translateY(${(1 - qk) * 30}px)`;
  };
  (window as any).TOTAL = TOTAL; (window as any).CLIP_AT = CLIP_AT; (window as any).T0 = T0; (window as any).B = B;
  (window as any).ready = true;
}
import { Pen } from "./lib/toon";
const require_pen = () => Pen;
main();
