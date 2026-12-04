// Episode 7 additions to the office set: a wall rack of hanging misbahas behind the owner (dozens that look alike),
// misbahas and velvet boxes on the desk, cardboard boxes, a drawer chest under the window, a desk phone, and
// Salloum's evidence board on an easel (canvas texture redrawn per frame). Same toon materials as world.ts.
import * as THREE from "three";
import { twoTone } from "./lib/shade";
import type { Set } from "./world";

const lam = (col: THREE.ColorRepresentation, map?: THREE.Texture) => twoTone(new THREE.MeshLambertMaterial({ color: col, map: map ?? null }));
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D, ry = 0) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.y = ry; b.castShadow = b.receiveShadow = true; parent.add(b); return b;
};

// misbaha colours: mostly ambers and browns (so they look alike), a few reds, blacks, greens
const COLS = ["#e8962a", "#d9822b", "#f0a83a", "#c8742a", "#b5651d", "#e39b3d", "#9c2a2a", "#2b2b31", "#2f6b4f", "#d98c2f", "#c97f30", "#f2b04a"];

type Bead = { p: THREE.Vector3; r: number; c: string };
/** a hanging misbaha: a teardrop loop from a peg, the imam bead and a tassel */
const hanging = (out: Bead[], tassels: THREE.Vector3[], x: number, y: number, z: number, col: string, len = 0.3, wid = 0.085) => {
  for (let i = 0; i < 33; i++) {
    const a = (i / 33) * Math.PI * 2, s = Math.sin(a / 2);
    out.push({ p: new THREE.Vector3(x + Math.sin(a) * wid * (0.35 + 0.65 * s), y - len * (1 - Math.cos(a)) * 0.5 - 0.004 * Math.cos(a * 3), z + 0.01 * s), r: 0.0105, c: col });
  }
  out.push({ p: new THREE.Vector3(x, y - len - 0.02, z + 0.012), r: 0.014, c: col });
  tassels.push(new THREE.Vector3(x, y - len - 0.075, z + 0.012));
};
/** a misbaha lying on the desk (loose loop) */
const lying = (out: Bead[], x: number, y: number, z: number, col: string, rot: number, rx = 0.11, rz = 0.07) => {
  for (let i = 0; i < 33; i++) {
    const a = (i / 33) * Math.PI * 2, wob = 1 + 0.12 * Math.sin(a * 3 + rot * 5);
    const lx = Math.cos(a) * rx * wob, lz = Math.sin(a) * rz * wob;
    out.push({ p: new THREE.Vector3(x + lx * Math.cos(rot) - lz * Math.sin(rot), y, z + lx * Math.sin(rot) + lz * Math.cos(rot)), r: 0.0105, c: col });
  }
};

export type Ep7 = { board: { g: CanvasRenderingContext2D; tex: THREE.CanvasTexture; mesh: THREE.Mesh }; drawer: THREE.Object3D; deskPhone: THREE.Object3D; rack: THREE.Vector3 };

export function addEp7(set: Set, opts: { desk?: boolean } = {}): Ep7 {
  const withDesk = opts.desk !== false;
  const root = set.root;
  const wood = lam("#6e4326"), woodDark = lam("#4f2f1b"), brass = lam("#d6a640");
  const beads: Bead[] = [], tassels: THREE.Vector3[] = [];
  // ---- rack on the back wall behind the owner: 3 rows x 8 misbahas ----
  const rack = new THREE.Group(); root.add(rack);
  const RX = 0.25, RY = 1.78, RZ = -3.96;
  box(2.3, 1.45, 0.04, lam("#5b3524"), RX, RY, RZ, rack);
  box(2.42, 0.07, 0.08, woodDark, RX, RY + 0.76, RZ + 0.03, rack); box(2.42, 0.07, 0.08, woodDark, RX, RY - 0.76, RZ + 0.03, rack);
  for (let r = 0; r < 3; r++) {
    const y = RY + 0.58 - r * 0.47;
    box(2.2, 0.03, 0.05, brass, RX, y + 0.02, RZ + 0.04, rack);
    for (let k = 0; k < 8; k++) {
      const x = RX - 0.98 + k * 0.28, col = COLS[Math.floor(rnd(r * 8 + k + 3) * COLS.length)];
      hanging(beads, tassels, x, y, RZ + 0.06, col, 0.27 + rnd(r * 8 + k) * 0.06);
    }
  }
  // ---- on the desk: loose misbahas, velvet boxes (one open), a desk phone ----
  const desk = new THREE.Vector3(0.2, 0.825, -1.6);
  [[-0.05, 0.05, "#e8962a", 0.3], [0.22, -0.18, "#c8742a", 1.2], [0.02, -0.25, "#9c2a2a", 2.2], [0.38, 0.12, "#f0a83a", 0.7], [-0.32, -0.2, "#2f6b4f", 1.8], [0.5, -0.28, "#d9822b", 2.8]]
    .forEach(([x, z, c, r]) => { if (withDesk) lying(beads, desk.x + (x as number), desk.y, desk.z + (z as number), c as string, r as number); });
  const velvet = ["#24694f", "#8e2430", "#1f2f57"];
  velvet.forEach((c, i) => {
    const b = box(0.22, 0.07, 0.16, lam(c), desk.x - 0.62 + i * 0.05, desk.y + 0.035 + i * 0.07, desk.z - 0.25, root, 0.2 - i * 0.25);
    void b;
  });
  const open = new THREE.Group(); open.position.set(desk.x - 0.25, desk.y, desk.z + 0.3); open.rotation.y = 0.4; root.add(open);
  box(0.24, 0.05, 0.17, lam("#1f2f57"), 0, 0.025, 0, open); box(0.24, 0.15, 0.012, lam("#1f2f57"), 0, 0.12, -0.09, open).rotation.x = -0.35;
  box(0.21, 0.01, 0.14, lam("#efe6d2"), 0, 0.052, 0, open);
  if (withDesk) lying(beads, desk.x - 0.25, desk.y + 0.06, desk.z + 0.3, "#f2b04a", 0.4, 0.07, 0.045);
  open.visible = withDesk;
  const deskPhone = new THREE.Group(); deskPhone.position.set(desk.x - 0.15, desk.y + 0.006, desk.z + 0.12); deskPhone.rotation.y = -0.35; root.add(deskPhone);
  box(0.08, 0.01, 0.16, lam("#1c1c22"), 0, 0, 0, deskPhone);
  const scr = box(0.07, 0.002, 0.145, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 1.3, 1.2) }), 0, 0.006, 0, deskPhone); scr.castShadow = false;
  // ---- cardboard boxes stacked by the shelves and by the desk ----
  const card = lam("#c9a06a");
  [[1.55, 0.2, -3.2, 0.4, 0.4, 0.4, 0.2], [1.6, 0.58, -3.25, 0.34, 0.36, 0.34, -0.15], [2.05, 0.18, -3.0, 0.36, 0.36, 0.36, 0.5], [-1.2, 0.17, -2.9, 0.34, 0.34, 0.34, 0.3], [-1.0, 0.5, -3.0, 0.3, 0.3, 0.3, -0.2]]
    .forEach(([x, y, z, w, h, d, r]) => { box(w, h, d, card, x, y, z, root, r); box(w + 0.005, 0.03, 0.06, lam("#a77d4b"), x, y + h / 2, z, root, r); });
  // ---- drawer chest under the window (the top drawer slides out in the montage) ----
  const chest = new THREE.Group(); chest.position.set(-1.9, 0, -3.62); root.add(chest);
  box(1.2, 0.82, 0.5, wood, 0, 0.41, 0, chest);
  for (let i = 1; i < 3; i++) { box(1.08, 0.22, 0.03, lam("#7a4a28"), 0, 0.68 - i * 0.26, 0.26, chest); box(0.16, 0.03, 0.03, brass, 0, 0.68 - i * 0.26, 0.285, chest); }
  const drawer = new THREE.Group(); drawer.position.set(0, 0, 0); chest.add(drawer);
  box(1.08, 0.22, 0.03, lam("#7a4a28"), 0, 0.68, 0.26, drawer); box(0.16, 0.03, 0.03, brass, 0, 0.68, 0.285, drawer);
  box(1.0, 0.02, 0.44, lam("#6e4326"), 0, 0.58, 0.04, drawer);
  for (const s of [-1, 1]) box(0.02, 0.18, 0.44, lam("#6e4326"), s * 0.5, 0.67, 0.04, drawer);
  for (let i = 0; i < 4; i++) box(0.22, 0.004, 0.28, lam("#fbfaf6"), -0.3 + i * 0.2, 0.6 + i * 0.006, 0.04, drawer, (rnd(i) - 0.5) * 0.5);
  // ---- evidence board on an easel (left of the desk) ----
  const easel = new THREE.Group(); easel.position.set(-2.05, 0, -2.05); easel.rotation.y = 0.62; root.add(easel);
  for (const s of [-1, 1]) { const l = box(0.04, 2.0, 0.04, woodDark, s * 0.6, 1.0, 0.05, easel); l.rotation.z = -s * 0.06; }
  const back = box(0.04, 1.9, 0.04, woodDark, 0, 0.95, -0.35, easel); back.rotation.x = -0.2;
  box(1.36, 0.95, 0.04, wood, 0, 1.5, 0.0, easel);
  box(1.3, 0.05, 0.1, woodDark, 0, 1.0, 0.04, easel);
  const c = document.createElement("canvas"); c.width = 1300; c.height = 900;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const bm = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 0.886), lam("#ffffff", tex)); bm.position.set(0, 1.5, 0.022); bm.receiveShadow = true; easel.add(bm);
  // ---- all beads in one instanced mesh, tassels as small cones ----
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), lam("#ffffff"), beads.length);
  const m4 = new THREE.Matrix4(), col = new THREE.Color();
  beads.forEach((b, i) => { m4.makeScale(b.r, b.r, b.r).setPosition(b.p); im.setMatrixAt(i, m4); im.setColorAt(i, col.set(b.c)); });
  im.castShadow = true; im.receiveShadow = true; root.add(im);
  const tm = new THREE.InstancedMesh(new THREE.ConeGeometry(0.018, 0.09, 8), lam("#4a2f1c"), tassels.length);
  tassels.forEach((p, i) => { m4.makeTranslation(p.x, p.y, p.z); tm.setMatrixAt(i, m4); });
  root.add(tm);
  return { board: { g: c.getContext("2d")!, tex, mesh: bm }, drawer, deskPhone, rack: new THREE.Vector3(RX, RY, RZ) };
}
