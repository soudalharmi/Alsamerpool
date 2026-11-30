// Our own Gulf cast for the AL CONTROL short, drawn with the bridge short's toon kit (toon.ts): bean heads, plum
// thick-thin ink, painted crescents, ink-dot hands, deadpan faces. New pieces: kandura (with the Emirati neck tassel),
// ghutra + agal, gahfiya cap, bisht, trimmed beards, glasses, and held props (gift box, phone, papers, photos, pen).
// Design canvas 600 x 1000, soles at y = 975 (same contract as toon.ts / the card shader zones).
import {
  Pen, INK, SKIN, P2, Expr, Blob, blobPts, headBlob, thickAngle, mul, shade, mix, faceFront, rnd, rad, rotAbout, curve, lerp2,
  SH_SKIN, SH_CLOTH, SH_FELT, ellPts, rrect, taper,
} from "./toon";

export type Head = "ghutra" | "gahfiya" | "cap";
export type Who = {
  name: string; seed: number; robe: string; head: Head; headCol?: string; beard?: string; beardStyle?: "short" | "full";
  moustache?: string; glasses?: "round" | "rect"; bisht?: string; skin?: string; a?: number; torso?: number; legs?: number; robeW?: number;
  shirt?: string; pants?: string; tassel?: boolean; bag?: string;
  /** episode 7: Salloum's detective costume (trench coat colour; deerstalker hat drawn unless GulfOpts.hatOff) */
  coat?: string; deer?: string;
};

export const OWNER: Who = { name: "abu_rashid", seed: 21, robe: "#f7f5ee", head: "ghutra", headCol: "#fbfaf6", beard: "#2b1d1a", beardStyle: "short", moustache: "#2b1d1a", skin: "#f3c9a0", tassel: true };
export const ASSIST: Who = { name: "salloum", seed: 34, robe: "#e9dcc2", head: "gahfiya", headCol: "#fbfaf6", moustache: "#3a2720", glasses: "round", skin: "#f7d2ad", a: 124, torso: 1.12, legs: 1.15, robeW: 1.08, tassel: true };
export const CUSTOMER: Who = { name: "bu_khalid", seed: 52, robe: "#f4f2ea", head: "ghutra", headCol: "#fbfaf6", beard: "#b9b4ad", beardStyle: "full", moustache: "#a8a29b", bisht: "#5a3a22", skin: "#e9bd92", tassel: false };
export const DRIVER: Who = { name: "faisal", seed: 67, robe: "", head: "cap", headCol: "#f08a2c", shirt: "#1f8f86", pants: "#3a4152", skin: "#d9a477", bag: "#f2b23a" };
/** Salloum as «المحقق» (episode 7) */
export const ASSIST_DET: Who = { ...ASSIST, coat: "#b98a4e", deer: "#8a6a45" };
export const ACCOUNT: Who = { name: "yousef", seed: 78, robe: "#d9dcdf", head: "ghutra", headCol: "#fbfaf6", moustache: "#2b1d1a", glasses: "rect", skin: "#efc59c", tassel: true };

export type Pose = "down" | "hip" | "offer" | "explain" | "phone" | "facepalm" | "hands_up" | "write" | "hold_up" | "shrug" | "hug" | "type" | "point" | "cross" | "fist" | "ear" | "lens" | "pocket";
export type ArmSpec = { a: Pose; b?: Pose; k?: number };
export type Prop = null | "box" | "box_open" | "phone" | "papers" | "photos" | "pen" | "pile" | "calc" | "magnifier" | "rosary" | "rosary2" | "notebook" | "hat" | "finger" | "finjan";
export type GulfOpts = {
  expr?: Expr; talk?: number; blink?: number; look?: number; facing?: -1 | 0 | 1; light?: number; tilt?: number; headTilt?: number;
  L?: ArmSpec; R?: ArmSpec; propL?: Prop; propR?: Prop; walk?: number; walking?: boolean; bounce?: number; glassesOff?: number;
  /** episode 7: hat lift 0..1 (1 = off), phone at the ear in the right hand, magnifier over the right eye */
  hatLift?: number; earPhone?: boolean; lensEye?: boolean;
};

const DEF_LIGHT = rad(-120);
const LIDK = (b?: number) => b ?? 0;

/** arm keypoints for a named pose (side -1 = screen left, +1 = screen right), in design units */
const armPose = (pose: Pose, side: number, S: P2, g: { tcx: number; T: number; HH: number; hc: number; chin: number; W: number }): [P2, P2] => {
  const { tcx, T, HH, hc, chin, W } = g, s = side;
  switch (pose) {
    case "down": return [[tcx + s * (T + 10), S[1] + 0.46 * HH], [tcx + s * (T + 14), chin + 1.02 * HH]];
    case "hip": return [[tcx + s * (T + 0.32 * HH), S[1] + 0.32 * HH], [tcx + s * (T - 6), S[1] + 0.62 * HH]];
    case "offer": return [[tcx + s * (T + 12), S[1] + 0.52 * HH], [tcx + s * 0.34 * T, S[1] + 0.86 * HH]];
    case "type": return [[tcx + s * (T + 6), S[1] + 0.45 * HH], [tcx + s * 0.45 * T, S[1] + 0.68 * HH]];
    case "hug": return [[tcx + s * (T + 18), S[1] + 0.34 * HH], [tcx - s * 0.18 * T, S[1] + 0.42 * HH]];
    case "explain": return [[tcx + s * (T + 0.3 * HH), S[1] + 0.12 * HH], [tcx + s * (T + 0.52 * HH), S[1] - 0.2 * HH]];
    case "point": return [[tcx + s * (T + 0.36 * HH), S[1] + 0.05 * HH], [tcx + s * (T + 0.78 * HH), S[1] - 0.06 * HH]];
    case "phone": return [[tcx + s * (T + 10), S[1] + 0.44 * HH], [tcx + s * 0.25 * T, S[1] + 0.3 * HH]];
    case "facepalm": return [[tcx + s * (T + 0.28 * HH), S[1] - 0.05 * HH], [tcx + s * 0.12 * W, hc - 0.12 * HH]];
    case "hands_up": return [[tcx + s * (T + 0.28 * HH), S[1] - 0.18 * HH], [tcx + s * (T + 0.36 * HH), S[1] - 0.66 * HH]];
    case "write": return [[tcx + s * (T + 8), S[1] + 0.42 * HH], [tcx - s * 0.05 * T, S[1] + 0.62 * HH]];
    case "hold_up": return [[tcx + s * (T + 0.3 * HH), S[1] + 0.06 * HH], [tcx + s * (T + 0.22 * HH), S[1] - 0.42 * HH]];
    case "shrug": return [[tcx + s * (T + 0.3 * HH), S[1] + 0.32 * HH], [tcx + s * (T + 0.6 * HH), S[1] + 0.12 * HH]];
    case "cross": return [[tcx + s * (T + 14), S[1] + 0.36 * HH], [tcx - s * 0.55 * T, S[1] + 0.36 * HH]];
    case "fist": return [[tcx + s * (T + 0.32 * HH), S[1] + 0.1 * HH], [tcx + s * (T + 0.1 * HH), S[1] - 0.3 * HH]];
    case "ear": return [[tcx + s * (T + 0.3 * HH), S[1] + 0.2 * HH], [300 + s * 0.56 * W, hc + 0.12 * HH]];
    case "lens": return [[tcx + s * (T + 0.26 * HH), S[1] + 0.22 * HH], [300 + s * 0.2 * W, hc + 0.42 * HH]];
    case "pocket": return [[tcx + s * (T + 12), S[1] + 0.4 * HH], [tcx + s * 0.62 * T, S[1] + 0.72 * HH]];
  }
};
const blendArm = (spec: ArmSpec, side: number, S: P2, g: Parameters<typeof armPose>[3]): [P2, P2] => {
  const A = armPose(spec.a, side, S, g);
  if (!spec.b || !spec.k) return A;
  const B = armPose(spec.b, side, S, g), k = spec.k;
  return [lerp2(A[0], B[0], k), lerp2(A[1], B[1], k)];
};

// ---------------- props ----------------
const drawProp = (p: Pen, prop: Prop, h: P2, u: number, side: number) => {
  const [x, y] = h;
  if (prop === "phone") {
    // realistic size: ~7.5 x 15.5 cm (u ~ 2.4 design units ~ 5 mm)
    p.poly(rrect(x - 7.5 * u, y - 17 * u, x + 7.5 * u, y + 11 * u, 2.5 * u), "#1c1c22", 1.8 * u);
    p.poly(rrect(x - 5.8 * u, y - 15 * u, x + 5.8 * u, y + 9 * u, 1.5 * u), "#9fe3d9", 0);
    p.ell(x + 2 * u, y + 6 * u, 6.5 * u, 6.5 * u, "#d9a477", 1.8 * u);
  } else if (prop === "calc") { // pocket calculator with a tiny display
    p.poly(rrect(x - 16 * u, y - 30 * u, x + 16 * u, y + 12 * u, 3.5 * u), "#3a3d47", 2 * u);
    p.poly(rrect(x - 12 * u, y - 26 * u, x + 12 * u, y - 15 * u, 1.5 * u), "#b9e3a6", 1.2 * u);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) p.ell(x - 8 * u + c * 8 * u, y - 7 * u + r * 7 * u, 2.6 * u, 2.2 * u, c === 2 && r === 2 ? "#ff9f0a" : "#e5e5ea", 0.8 * u);
    p.ell(x + 2 * u, y + 8 * u, 6.5 * u, 6.5 * u, SKIN_HAND, 2.2 * u);
  } else if (prop === "pen") {
    p.band([[x, y], [x + side * 14 * u, y - 26 * u]], "#2d6cdf", 3 * u, 1.2 * u, "round");
    p.dot(x, y, 5.5 * u);
  } else if (prop === "magnifier") {
    p.band([[x, y], [x + side * 4 * u, y - 22 * u]], "#5a3a22", 5 * u, 1.4 * u, "round");
    p.ell(x + side * 6 * u, y - 40 * u, 17 * u, 17 * u, "#dff3f7", 4.5 * u); p.ell(x + side * 1 * u, y - 45 * u, 5 * u, 4 * u, "#ffffff", 0);
    p.ell(x, y, 6.5 * u, 6.5 * u, SKIN_HAND, 2.2 * u);
  } else if (prop === "rosary" || prop === "rosary2") {
    const c = prop === "rosary" ? "#f2a530" : "#9c2a2a", c2 = prop === "rosary" ? "#ffd479" : "#d0574f";
    for (let i = 0; i < 17; i++) { const a = (i / 16) * Math.PI; p.ell(x + Math.cos(a) * 13 * u, y + 4 * u + Math.sin(a) * 30 * u, 4.2 * u, 4.2 * u, i % 2 ? c : c2, 1.3 * u); }
    p.ell(x, y + 38 * u, 3.5 * u, 6 * u, c, 1.3 * u); p.poly([[x - 4 * u, y + 43 * u], [x + 4 * u, y + 43 * u], [x + 6 * u, y + 58 * u], [x - 6 * u, y + 58 * u]], "#5a3a22", 1.3 * u);
    p.ell(x, y, 6.5 * u, 6.5 * u, SKIN_HAND, 2.2 * u);
  } else if (prop === "notebook") {
    p.poly(rrect(x - 15 * u, y - 34 * u, x + 15 * u, y + 6 * u, 2 * u), "#2f5f57", 2 * u);
    p.poly(rrect(x - 11 * u, y - 30 * u, x + 12 * u, y + 2 * u, 1 * u), "#fbfaf6", 0);
    for (let i = 0; i < 4; i++) p.stroke([[x - 8 * u, y - 24 * u + i * 7 * u], [x + 9 * u, y - 24 * u + i * 7 * u]], 1.4 * u, "#9aa3ad");
    p.ell(x, y, 6.5 * u, 6.5 * u, SKIN_HAND, 2.2 * u);
  } else if (prop === "hat") {
    p.ell(x, y - 16 * u, 26 * u, 17 * u, DEER, 2.2 * u, 180, 360); p.poly([[x - 40 * u, y - 16 * u], [x + 40 * u, y - 16 * u], [x + 30 * u, y - 9 * u], [x - 30 * u, y - 9 * u]], mul(DEER, [0.85, 0.85, 0.85]), 2 * u);
    p.ell(x, y, 6.5 * u, 6.5 * u, SKIN_HAND, 2.2 * u);
  } else if (prop === "finjan") { // small Arabic coffee cup held at the fingertips
    p.poly([[x - 11 * u, y - 22 * u], [x + 11 * u, y - 22 * u], [x + 8 * u, y - 4 * u], [x - 8 * u, y - 4 * u]], "#f4f1ea", 2 * u);
    p.band([[x - 10 * u, y - 18 * u], [x + 10 * u, y - 18 * u]], "#d6a640", 2.5 * u, 0.6 * u);
    p.ell(x, y - 22 * u, 11 * u, 3 * u, "#c9a25a", 1.4 * u);
    p.ell(x, y, 6.5 * u, 6.5 * u, SKIN_HAND, 2.2 * u);
  } else if (prop === "finger") {
    p.band([[x, y - 2 * u], [x + side * 1 * u, y - 22 * u]], SKIN_HAND, 5 * u, 1.8 * u, "round");
    p.ell(x, y, 7 * u, 7 * u, SKIN_HAND, 2.2 * u);
  } else if (prop === "photos") {
    for (const [dx, dy, r] of [[-10, -6, -10], [8, -2, 9]] as const) {
      const cx = x + dx * u, cy = y + dy * u - 18 * u, a = rad(r);
      const R = (pts: P2[]) => pts.map((q) => rotAbout(q, a, [cx, cy]));
      p.poly(R(rrect(cx - 16 * u, cy - 19 * u, cx + 16 * u, cy + 19 * u, 1.5 * u)), "#fbfaf6", 2 * u);
      p.poly(R(rrect(cx - 13 * u, cy - 16 * u, cx + 13 * u, cy + 9 * u, 1 * u)), dx < 0 ? "#f0c27a" : "#9fb7c9", 0);
      p.ell(cx, cy - 4 * u, 6 * u, 7 * u, null, 2.4 * u, 0, 360, r);
    }
    p.dot(x, y, 5.5 * u);
  }
};

/** two-handed props held between the hands (box, paper stack, pile) */
const drawHeld = (p: Pen, prop: Prop, a: P2, b: P2, u: number) => {
  const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
  if (prop === "box" || prop === "box_open") {
    for (const hh of [a, b]) p.ell(hh[0], hh[1], 6.5 * u, 6.5 * u, SKIN_HAND, 2.2 * u); // hands under the box corners
    const w = 28 * u, h = 22 * u;
    if (prop === "box_open") { // lid tipped back, amber misbaha glowing inside
      p.poly([[cx - w, cy - h], [cx + w, cy - h], [cx + w * 0.9, cy - h - 30 * u], [cx - w * 0.9, cy - h - 30 * u]], "#1f5a45", 2.4 * u);
      p.poly([[cx - w * 0.8, cy - h - 4 * u], [cx + w * 0.8, cy - h - 4 * u], [cx + w * 0.72, cy - h - 26 * u], [cx - w * 0.72, cy - h - 26 * u]], "#efe6d2", 0);
      for (let i = 0; i < 11; i++) { const t = (i / 10) * Math.PI; p.ell(cx + Math.cos(t) * 22 * u, cy - h - 12 * u - Math.sin(t) * 7 * u, 4.2 * u, 4.2 * u, "#f59e0b", 1.4 * u); }
    }
    p.poly([[cx - w, cy - h], [cx + w, cy - h], [cx + w, cy + h], [cx - w, cy + h]], "#24694f", 2.6 * u);
    p.band([[cx - w, cy - h + 5 * u], [cx + w, cy - h + 5 * u]], "#d9b45a", 2.5 * u, 0.8 * u);
    p.ell(cx, cy - h + 5 * u, 4 * u, 3.5 * u, "#e8c45a", 1.4 * u);
  } else if (prop === "papers" || prop === "pile") {
    const n = prop === "pile" ? 7 : 3;
    for (let i = 0; i < n; i++) {
      const o = (i - n / 2) * 2.5 * u, r = rad((rnd(i, 3) - 0.5) * 16);
      const pts = rrect(cx - 30 * u, cy - 34 * u - i * 6 * u, cx + 30 * u, cy + 8 * u - i * 6 * u, 1.5 * u).map((q) => rotAbout(q, r, [cx + o, cy]));
      p.poly(pts, "#fbfaf6", 2 * u);
      p.stroke([[cx - 20 * u + o, cy - 24 * u - i * 6 * u], [cx + 14 * u + o, cy - 24 * u - i * 6 * u]], 2 * u, "#9aa3ad");
      p.stroke([[cx - 20 * u + o, cy - 14 * u - i * 6 * u], [cx + 18 * u + o, cy - 14 * u - i * 6 * u]], 2 * u, "#9aa3ad");
    }
  }
  if (prop !== "box" && prop !== "box_open") for (const h of [a, b]) p.ell(h[0], h[1], 6.5 * u, 6.5 * u, SKIN_HAND, 2.2 * u);
};
let SKIN_HAND = "#f3c9a0", DEER = "#8a6a45";
export const setHandSkin = (c: string) => { SKIN_HAND = c; };

// ---------------- headwear ----------------
/** ghutra: draped side panels behind the head (to the shoulders) */
const ghutraBehind = (p: Pen, who: Who, H: Blob, cx: number, hc: number, chin: number, light: number, thick: number, ow: number, u: number) => {
  const col = who.headCol ?? "#fbfaf6", W = 2 * H.a;
  const drape = (s: number): P2[] => [
    [cx + s * 0.55 * W, hc - 0.55 * H.b], [cx + s * 0.62 * W, hc + 0.1 * H.b], [cx + s * 0.66 * W, chin + 0.42 * H.b],
    [cx + s * 0.46 * W, chin + 0.62 * H.b], [cx + s * 0.4 * W, chin + 0.2 * H.b], [cx + s * 0.4 * W, hc - 0.4 * H.b],
  ];
  for (const s of [-1, 1]) {
    const d = drape(s);
    p.gradFill(d, col, mul(col, SH_CLOTH), light, 0.3);
    p.poly(d, null, ow * 0.9);
    p.stroke([[cx + s * 0.5 * W, hc], [cx + s * 0.55 * W, chin + 0.45 * H.b]], 1.6 * u, mul(col, [0.75, 0.75, 0.82]));
  }
};
/** ghutra cap over the crown + forehead fold, and the black agal */
const ghutraOn = (p: Pen, who: Who, hp: P2[], H: Blob, cx: number, hc: number, light: number, ow: number, u: number, thick: number) => {
  const col = who.headCol ?? "#fbfaf6", crown = hc - H.b, cut = crown + 0.62 * H.b;
  // side panels framing the face (over the head's edges, down past the jaw)
  for (const s of [-1, 1]) {
    const side: P2[] = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8; side.push([cx + s * (0.74 * H.a + 0.12 * H.a * Math.sin(t * Math.PI * 0.5)), cut - 4 * u + t * (1.42 * H.b)]); }
    side.push([cx + s * 1.2 * H.a, hc + 0.62 * H.b], [cx + s * 1.18 * H.a, cut - 6 * u]);
    p.gradFill(side, col, mul(col, SH_CLOTH), light, 0.25);
    p.poly(side, null, ow * 0.85);
  }
  // crown cap with a curved lower edge (lowest at the forehead centre)
  const arc = hp.filter(([, y]) => y < cut).map(([x, y]) => [cx + (x - cx) * 1.1, hc + (y - hc) * 1.1 - 3 * u] as P2);
  arc.sort((a, b) => Math.atan2(a[1] - hc, a[0] - cx) - Math.atan2(b[1] - hc, b[0] - cx));
  const edge: P2[] = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16, x = cx + (1.12 - 2.24 * t) * H.a; edge.push([x, cut - 2 * u + 9 * u * Math.sin(t * Math.PI)]); }
  const cap: P2[] = [...arc.filter(([x]) => true), ...edge.reverse().reverse()];
  const capPts = [...arc];
  // walk: arc runs left->top->right (atan2 order), then the edge back from right to left
  const ordered: P2[] = [...capPts, ...edge];
  p.shadedFill(ordered, col, mul(col, SH_FELT), light, H.a, 0.35);
  p.inkRing(ordered, ow * 0.9, thick, 0.35);
  void cap;
  // forehead fold
  p.stroke(edge.map(([x, y]) => [x, y - 7 * u] as P2).slice(2, 15), 1.6 * u, mul(col, [0.72, 0.72, 0.82]));
  // agal: two black rings seen from the front
  const ay = crown + 0.26 * H.b;
  for (const k of [0, 1]) {
    const y = ay + k * 7 * u;
    p.ell(cx, y, 0.86 * H.a, 9 * u, null, 0);
    p.band(ellPts(cx, y, 0.86 * H.a, 8 * u, 180, 360, 0, 24), "#141216", 6.5 * u, 1.2 * u, "round");
  }
  p.stroke(ellPts(cx, ay - 1.5 * u, 0.8 * H.a, 6 * u, 200, 340, 0, 16), 1.2 * u, "#5a5560");
};
const gahfiyaOn = (p: Pen, who: Who, hp: P2[], H: Blob, cx: number, hc: number, light: number, ow: number, u: number, thick: number) => {
  const col = who.headCol ?? "#fbfaf6", crown = hc - H.b, cut = crown + 0.38 * H.b;
  const arc = hp.filter(([, y]) => y < cut).map(([x, y]) => [cx + (x - cx) * 1.04, hc + (y - hc) * 1.04] as P2);
  arc.sort((a, b) => Math.atan2(a[1] - hc, a[0] - cx) - Math.atan2(b[1] - hc, b[0] - cx));
  p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
  p.clip(arc, () => { for (let i = 0; i < 26; i++) p.dot(cx - 0.8 * H.a + (i % 9) * 0.2 * H.a + (Math.floor(i / 9) % 2) * 0.1 * H.a, crown + 10 * u + Math.floor(i / 9) * 9 * u, 1.6 * u, "#d7d3c8"); });
  p.poly(arc, null, ow * 0.9);
};

// ---------------- the body ----------------
export const drawGulf = (p: Pen, who: Who, o: GulfOpts = {}) => {
  const { expr = "neutral", talk = 0, blink = 0, look = 0, facing = 0, light = DEF_LIGHT, tilt = 0, headTilt = 0, walk = 0, walking = false, bounce = 0 } = o;
  const a = who.a ?? 118, H = headBlob(who.seed, a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoK = who.torso ?? 1.1, legsK = who.legs ?? 1.4, sole = 975, thick = thickAngle(light), ow = 5 * u;
  const two = Math.PI * 2, bob = (walking ? 0.015 * Math.cos(2 * two * walk) : 0) * (1 + torsoK + legsK) * HH - bounce * 18 * u;
  const hipY = sole - legsK * HH + bob, chin = hipY - torsoK * HH + 0.12 * HH, hc = chin - H.b;
  const skin = who.skin ?? SKIN, tcx = 300 + 3 * u * facing, T = 0.42 * W * (who.robeW ?? 1);
  const robe = who.robe, shirt = !robe;
  // ---- feet (sandals / shoes) ----
  p.rot = null;
  for (const s of [-1, 1]) {
    const up = walking ? Math.max(0, Math.sin(two * (walk + (s > 0 ? 0.5 : 0)))) * 26 * u : 0;
    const fx = 300 + s * 20 * u, fy = sole - 5 * u - up;
    if (shirt) p.stroke([[fx - s * 4 * u, hipY + 0.1 * HH], [fx, fy - 4 * u]], 6 * u, mix(who.pants!, INK, 0.45));
    p.poly(ellPts(fx + s * 6 * u, fy, 14 * u, 6 * u), shirt ? "#2b2b31" : "#7a5236", 2 * u);
    if (!shirt) p.stroke([[fx - 4 * u, fy - 4 * u], [fx + 10 * u * s, fy - 5 * u]], 2.2 * u, "#4a3020");
  }
  // ---- upper body rotates about the hips ----
  const A = tilt + (walking ? 1.2 * Math.sin(two * walk) : 0);
  p.rot = A ? [rad(A), 300, hipY] : null;
  const S = (s: number): P2 => [tcx + s * 0.86 * T, chin + 0.16 * HH];
  const g = { tcx, T, HH, hc, chin, W };
  const L = blendArm(o.L ?? { a: "down" }, -1, S(-1), g), R = blendArm(o.R ?? { a: "down" }, 1, S(1), g);
  const sleeve = shirt ? who.shirt! : (who.coat ?? robe), sleeveCol = shade(sleeve, 0.93);
  const frontPose = (sp?: ArmSpec) => !!sp && ["offer", "type", "hug", "phone", "facepalm", "write", "cross", "fist"].includes(sp.k && sp.b ? (sp.k > 0.5 ? sp.b : sp.a) : sp.a);
  const drawArm = (s: number, pts: [P2, P2]) => {
    p.line(curve(S(s), pts[0], pts[1]), sleeveCol, 9 * u);
    p.dot(pts[1][0], pts[1][1], 5.8 * u, mix(skin, INK, 0.0)); p.ell(pts[1][0], pts[1][1], 6.5 * u, 6.5 * u, skin, 2.2 * u);
  };
  if (!frontPose(o.L)) drawArm(-1, L);
  if (!frontPose(o.R)) drawArm(1, R);
  // robe / shirt body
  const hem = sole - (shirt ? legsK * 0.62 : 0.1) * HH + bob * 0.4;
  const sway = walking ? 6 * u * Math.sin(two * walk) : 0;
  const body: P2[] = [];
  const top = chin - 0.02 * HH;
  // shoulders arc
  for (let i = 0; i <= 10; i++) { const t = Math.PI + (i / 10) * Math.PI; body.push([tcx + Math.cos(t) * T, top + 0.2 * HH + Math.sin(t) * 0.2 * HH]); }
  body.push([tcx + T * 1.06 + sway * 0.3, hipY - 0.1 * HH], [tcx + T * 1.12 + sway, hem]);
  for (let i = 1; i < 10; i++) { const t = i / 10; body.push([tcx + T * 1.12 + sway - t * 2 * T * 1.12, hem + Math.sin(t * Math.PI) * 6 * u]); }
  body.push([tcx - T * 1.12 + sway, hem], [tcx - T * 1.06 + sway * 0.3, hipY - 0.1 * HH]);
  const bodyCol = shirt ? who.shirt! : robe;
  p.gradFill(body, bodyCol, mul(bodyCol, SH_CLOTH), light, 0.3);
  p.clip(body, () => {
    if (shirt) {
      p.band([[tcx - 1.2 * T, hipY - 0.02 * HH], [tcx + 1.2 * T, hipY - 0.02 * HH]], who.pants!, 0.5 * HH, 0);
      p.poly([[tcx - 12 * u, top + 2 * u], [tcx, top + 22 * u], [tcx + 12 * u, top + 2 * u]], shade(bodyCol, 0.8), 1.6 * u);
      if (who.bag) p.band([[tcx - T * 0.9, top + 0.1 * HH], [tcx + T * 0.95, hipY]], "#3a3226", 6 * u, 1.2 * u);
    } else {
      // kandura: neck opening + seam, soft vertical folds
      p.stroke([[tcx, top + 8 * u], [tcx, top + 0.42 * HH]], 1.8 * u, mul(bodyCol, [0.7, 0.7, 0.78]));
      for (const s of [-1, 1]) p.stroke([[tcx + s * 0.55 * T, hipY], [tcx + s * 0.62 * T, hem - 8 * u]], 1.4 * u, mul(bodyCol, [0.8, 0.8, 0.88]));
    }
  });
  p.inkRing(body, ow, thick);
  if (who.coat) { // detective trench coat over the kandura: lapels open on the kandura, belt, two rows of buttons
    const cHem = hem - 0.32 * HH, cc = who.coat;
    for (const s of [-1, 1]) {
      const pan: P2[] = [[tcx + s * 0.08 * T, top + 0.02 * HH], [tcx + s * 1.1 * T, top + 0.12 * HH], [tcx + s * 1.16 * T, hipY - 0.1 * HH], [tcx + s * 1.2 * T + sway, cHem], [tcx + s * 0.02 * T + sway, cHem], [tcx + s * 0.06 * T, hipY - 0.3 * HH], [tcx + s * 0.3 * T, top + 0.34 * HH]];
      p.gradFill(pan, cc, mul(cc, SH_CLOTH), light, 0.3); p.poly(pan, null, ow * 0.85);
      p.poly([[tcx + s * 0.08 * T, top + 0.02 * HH], [tcx + s * 0.46 * T, top + 0.08 * HH], [tcx + s * 0.36 * T, top + 0.3 * HH], [tcx + s * 0.3 * T, top + 0.34 * HH]], shade(cc, 0.86), 2 * u);
      for (let i = 0; i < 2; i++) p.ell(tcx + s * 0.22 * T, hipY - 0.26 * HH + i * 0.16 * HH, 3.2 * u, 3.2 * u, "#4a3020", 1 * u);
    }
    p.band([[tcx - 1.18 * T, hipY - 0.06 * HH], [tcx + 1.18 * T, hipY - 0.06 * HH]], shade(cc, 0.8), 9 * u, 1.6 * u);
    p.poly(rrect(tcx - 8 * u, hipY - 0.06 * HH - 7 * u, tcx + 8 * u, hipY - 0.06 * HH + 7 * u, 1.5 * u), "#d9b45a", 1.6 * u);
  }
  if (who.bisht) { // open cloak over the shoulders with gold trim
    for (const s of [-1, 1]) {
      const pan: P2[] = [[tcx + s * 0.2 * T, top + 0.02 * HH], [tcx + s * 1.18 * T, top + 0.16 * HH], [tcx + s * 1.26 * T + sway, hem + 4 * u], [tcx + s * 0.42 * T + sway, hem + 4 * u], [tcx + s * 0.3 * T, hipY - 0.2 * HH]];
      p.gradFill(pan, who.bisht, mul(who.bisht, SH_CLOTH), light, 0.3);
      p.poly(pan, null, ow * 0.9);
      p.stroke([[tcx + s * 0.22 * T, top + 0.04 * HH], [tcx + s * 0.31 * T, hipY - 0.2 * HH], [tcx + s * 0.43 * T + sway, hem]], 3.2 * u, "#e0b85a");
    }
  }
  if (who.tassel && robe && !who.coat) { // the Emirati kandura tassel (farukha)
    const t0: P2 = [tcx + 6 * u, top + 10 * u], t1: P2 = [tcx + 8 * u, top + 0.5 * HH];
    p.stroke([t0, t1], 2.2 * u, mul(bodyCol, [0.82, 0.82, 0.86]));
    p.poly([[t1[0] - 4 * u, t1[1]], [t1[0] + 4 * u, t1[1]], [t1[0] + 6 * u, t1[1] + 16 * u], [t1[0] - 6 * u, t1[1] + 16 * u]], shade(bodyCol, 0.96), 1.6 * u);
  }
  // arms in front + held props
  if (frontPose(o.L)) drawArm(-1, L);
  if (frontPose(o.R)) drawArm(1, R);
  const two_hand = (pr?: Prop) => pr === "box" || pr === "box_open" || pr === "papers" || pr === "pile";
  setHandSkin(skin);
  if (two_hand(o.propL) || two_hand(o.propR)) drawHeld(p, (o.propL ?? o.propR)!, L[1], R[1], u);
  if (o.propL && !two_hand(o.propL)) drawProp(p, o.propL, L[1], u, -1);
  if (o.propR && !two_hand(o.propR)) drawProp(p, o.propR, R[1], u, 1);
  // ---- head ----
  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  if (who.head === "ghutra") ghutraBehind(p, who, H, 300, hc, chin, light, thick, ow, u);
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  if (who.beard) {
    const mx = 300 + 8 * u * facing, my = hc + 20 * u;
    p.clip(hp, () => {
      const y0 = hc + (who.beardStyle === "full" ? 0.2 : 0.36) * H.b;
      p.poly([[300 - 2 * H.a, y0], [300 + 2 * H.a, y0], [300 + 2 * H.a, hc + 2 * H.b], [300 - 2 * H.a, hc + 2 * H.b]], who.beard!, 0);
      for (const s of [-1, 1]) p.poly([[300 + s * 0.78 * H.a, hc - 0.25 * H.b], [300 + s * 1.2 * H.a, hc - 0.25 * H.b], [300 + s * 1.2 * H.a, y0 + 4 * u], [300 + s * 0.8 * H.a, y0 + 4 * u]], who.beard!, 0);
      p.ell(mx, my - 1 * u, (who.beardStyle === "full" ? 16 : 19) * u, (who.beardStyle === "full" ? 10 : 12) * u, skin, 0);
      p.ell(300 + 4 * u * facing, hc - 0.02 * H.b, 0.7 * H.a, 0.48 * H.b, skin, 0);
    });
  }
  p.inkRing(hp, ow, thick);
  if (who.head === "ghutra") ghutraOn(p, who, hp, H, 300, hc, light, ow, u, thick);
  else if (who.head === "gahfiya") gahfiyaOn(p, who, hp, H, 300, hc, light, ow, u, thick);
  if (who.deer && (o.hatLift ?? 0) < 1) { // deerstalker (check cloth, front and back peaks, ear flaps tied on top)
    DEER = who.deer; const lift = (o.hatLift ?? 0) * 0.7 * HH, crown = hc - H.b - lift, dc = who.deer;
    const dome = ellPts(300, crown + 0.42 * H.b, 1.08 * H.a, 0.62 * H.b, 180, 360, 0, 24);
    for (const s of [-1, 1]) p.poly([[300 + s * 0.7 * H.a, crown + 0.42 * H.b], [300 + s * 1.42 * H.a, crown + 0.5 * H.b], [300 + s * 1.3 * H.a, crown + 0.6 * H.b], [300 + s * 0.8 * H.a, crown + 0.56 * H.b]], shade(dc, 0.82), ow * 0.8);
    p.shadedFill(dome, dc, mul(dc, SH_FELT), light, H.a, 0.35);
    p.clip(dome, () => { for (let i = -6; i <= 6; i++) { p.stroke([[300 + i * 0.18 * H.a, crown - 0.3 * H.b], [300 + i * 0.18 * H.a, crown + 0.5 * H.b]], 1.3 * u, shade(dc, 0.72)); p.stroke([[300 - 1.2 * H.a, crown + i * 0.12 * H.b], [300 + 1.2 * H.a, crown + i * 0.12 * H.b]], 1.3 * u, shade(dc, 0.72)); } });
    p.inkRing(dome, ow * 0.9, thick, 0.35);
    p.band([[300 - 1.06 * H.a, crown + 0.42 * H.b], [300 + 1.06 * H.a, crown + 0.42 * H.b]], shade(dc, 0.7), 7 * u, 1.4 * u);
    p.ell(300, crown - 0.18 * H.b, 7 * u, 5 * u, shade(dc, 0.8), 1.6 * u);
  }
  else { // baseball cap (driver)
    const col = who.headCol!, crown = hc - H.b, cut = crown + 0.32 * HH;
    const arc = hp.filter(([, y]) => y < cut).map(([x, y]) => [300 + (x - 300) * 1.03, hc + (y - hc) * 1.03] as P2);
    arc.sort((q, r) => Math.atan2(q[1] - hc, q[0] - 300) - Math.atan2(r[1] - hc, r[0] - 300));
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35); p.poly(arc, null, ow);
    p.ell(300 + 4 * u, cut + 1.5 * u, 34 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180);
  }
  const brim = who.head === "ghutra";
  faceFront(p, 300, hc + (brim ? 6 * u : 0), W, expr, facing, look, LIDK(blink), brim, skin, who.moustache, false, talk);
  if (who.glasses) {
    const gy = hc + (brim ? 6 * u : 0), fx = 300 + 7 * u * facing, slide = (o.glassesOff ?? 0) * 14 * u;
    for (const s of [-1, 1]) {
      const x = fx + s * 13 * u;
      if (who.glasses === "round") p.ell(x, gy + slide, 12 * u, 12 * u, null, 2.6 * u);
      else p.poly(rrect(x - 13 * u, gy - 9 * u + slide, x + 13 * u, gy + 9 * u + slide, 3 * u), null, 2.6 * u);
    }
    p.stroke([[fx - 2 * u, gy - 2 * u + slide], [fx + 2 * u, gy - 2 * u + slide]], 2.4 * u);
  }
  if (o.earPhone) { // phone held flat against the right ear, in front of the ghutra
    const [x, y] = R[1];
    p.poly(rrect(x - 7 * u, y - 30 * u, x + 7 * u, y + 2 * u, 2.5 * u), "#1c1c22", 1.8 * u);
    p.ell(x + 3 * u, y + 4 * u, 7 * u, 7 * u, skin, 2.2 * u);
  }
  if (o.lensEye) { // magnifier over the right eye: one huge eye behind the glass
    const ex = 300 + 13 * u + 7 * u * facing, ey = hc + (brim ? 6 * u : 0), [x, y] = R[1];
    p.band([[x, y], [ex + 6 * u, ey + 26 * u]], "#5a3a22", 5 * u, 1.4 * u, "round");
    p.ell(ex, ey, 27 * u, 27 * u, "#e8f7fa", 5.5 * u);
    p.ell(ex, ey, 17 * u, 19 * u, "#ffffff", 2.2 * u); p.ell(ex + 2 * u * facing + 3 * u, ey + 2 * u, 9 * u, 9 * u, "#3a2720", 0); p.dot(ex + 6 * u, ey - 3 * u, 3 * u, "#ffffff");
    p.ell(x, y, 6.5 * u, 6.5 * u, skin, 2.2 * u);
  }
  p.rot = null;
};

/** small helpers for scene effects drawn with the same pen */
export const fxPaper = (p: Pen, seed: number) => {
  const r = rad((rnd(seed, 1) - 0.5) * 30);
  const pts = rrect(200, 330, 400, 600, 6).map((q) => rotAbout(q, r, [300, 465]));
  p.poly(pts, "#fbfaf6", 7);
  for (let i = 0; i < 6; i++) {
    const y = 370 + i * 34, w = 120 + rnd(seed, i + 3) * 40;
    p.stroke([rotAbout([235, y], r, [300, 465]), rotAbout([235 + w, y], r, [300, 465])], 9, i === 2 ? "#d64545" : "#9aa3ad");
  }
};
export const fxSparkle = (p: Pen, t: number, col = "#fff3b0") => {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + t, r = 150 + 60 * Math.sin(t * 3 + i), x = 300 + Math.cos(a) * r, y = 500 + Math.sin(a) * r, s = 18 + 10 * Math.sin(t * 4 + i * 2);
    p.poly([[x, y - s * 2], [x + s * 0.5, y - s * 0.5], [x + s * 2, y], [x + s * 0.5, y + s * 0.5], [x, y + s * 2], [x - s * 0.5, y + s * 0.5], [x - s * 2, y], [x - s * 0.5, y - s * 0.5]], col, 5);
  }
};
export const fxSweat = (p: Pen) => { p.poly([[300, 380], [340, 470], [300, 520], [260, 470]], "#9fd4ff", 8); };
export const fxQuestion = (p: Pen) => {
  p.g.font = "bold 520px Plex, sans-serif"; p.g.textAlign = "center"; p.g.textBaseline = "middle";
  p.g.lineWidth = 34; p.g.strokeStyle = INK; p.g.strokeText("؟", 300, 520); p.g.fillStyle = "#ffd34d"; p.g.fillText("؟", 300, 520);
};
export const fxBang = (p: Pen) => {
  p.g.font = "bold 520px Plex, sans-serif"; p.g.textAlign = "center"; p.g.textBaseline = "middle";
  p.g.lineWidth = 34; p.g.strokeStyle = INK; p.g.strokeText("!", 300, 520); p.g.fillStyle = "#ff5a5a"; p.g.fillText("!", 300, 520);
};
export const fxSteam = (p: Pen, t: number) => {
  for (let i = 0; i < 3; i++) { const y = 700 - ((t * 300 + i * 160) % 480); p.ell(300 + Math.sin(t * 5 + i) * 30, y, 46 + i * 6, 36, "#ffffff", 7); }
};
export { taper };

/** a big flat number / symbol sticker card (scene effect) */
export const fxText = (p: Pen, s: string, col = "#ffd34d", px = 230) => {
  p.g.font = `bold ${px}px Plex, sans-serif`; p.g.textAlign = "center"; p.g.textBaseline = "middle"; p.g.direction = "rtl";
  p.g.lineJoin = "round"; p.g.lineWidth = px * 0.16; p.g.strokeStyle = INK; p.g.strokeText(s, 300, 520); p.g.fillStyle = col; p.g.fillText(s, 300, 520);
};
