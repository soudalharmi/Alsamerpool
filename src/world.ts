// The auction-house office: one 3D toon set used from every angle (so the story stays consistent).
// Same recipe as the bridge short: Lambert materials through twoTone (shade.ts), Canvas2D painted textures with
// seams painted in, black world ink from the InkPass, self-lit things (sky backdrop, screens, ring light) on NOINK.
import * as THREE from "three";
import { twoTone, TONE, CHAR, untone } from "./lib/shade";
import { NOINK } from "./lib/ink";

const TEX: Record<string, THREE.CanvasTexture> = {};
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const canvasTex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) => {
  if (TEX[key]) return TEX[key];
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return (TEX[key] = t);
};
const speckle = (g: CanvasRenderingContext2D, w: number, h: number, n: number, cols: string[], r0: number, r1: number, seed = 1) => {
  for (let i = 0; i < n; i++) { g.globalAlpha = 0.06 + 0.08 * rnd(seed + i * 3); g.fillStyle = cols[i % cols.length]; g.beginPath(); g.arc(rnd(seed + i) * w, rnd(seed + i * 7) * h, r0 + rnd(i + seed * 2) * (r1 - r0), 0, 7); g.fill(); }
  g.globalAlpha = 1;
};

// ---------------- painted textures ----------------
const plaster = () => canvasTex("plaster", 512, 512, (g) => {
  g.fillStyle = "#e9d9bd"; g.fillRect(0, 0, 512, 512);
  speckle(g, 512, 512, 900, ["#d8c3a1", "#f3e6cf", "#cdb592"], 6, 40);
}, [3, 2]);
const woodPanel = () => canvasTex("woodpanel", 512, 256, (g) => {
  g.fillStyle = "#8a5a35"; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 40; i++) { g.strokeStyle = i % 2 ? "#7a4d2c" : "#9a6a42"; g.globalAlpha = 0.5; g.lineWidth = 2 + rnd(i) * 3; g.beginPath(); const y = rnd(i * 5) * 256; g.moveTo(0, y); g.bezierCurveTo(170, y + 8, 340, y - 8, 512, y + 4); g.stroke(); }
  g.globalAlpha = 1; g.fillStyle = "#4a2c18"; for (let x = 0; x < 512; x += 128) g.fillRect(x, 0, 4, 256);
}, [4, 1]);
const tiles = () => canvasTex("tiles", 512, 512, (g) => {
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    g.fillStyle = ["#d9c3a2", "#d3bb97", "#ddc8a8"][(i * 3 + j) % 3]; g.fillRect(i * 128, j * 128, 128, 128);
    speckle(g, 128, 128, 0, [], 1, 2);
  }
  g.strokeStyle = "#a88c69"; g.lineWidth = 4; for (let k = 0; k <= 512; k += 128) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 512); g.moveTo(0, k); g.lineTo(512, k); g.stroke(); }
  speckle(g, 512, 512, 300, ["#c4a982", "#e6d4b6"], 4, 18, 9);
}, [5, 5]);
const rug = () => canvasTex("rug", 1024, 640, (g) => {
  g.fillStyle = "#8e2430"; g.fillRect(0, 0, 1024, 640);
  g.fillStyle = "#1f2f57"; g.fillRect(40, 40, 944, 560);
  g.fillStyle = "#8e2430"; g.fillRect(80, 80, 864, 480);
  g.strokeStyle = "#e0b85a"; g.lineWidth = 10; g.strokeRect(60, 60, 904, 520); g.strokeRect(100, 100, 824, 440);
  g.fillStyle = "#e0b85a";
  for (let i = 0; i < 3; i++) { const cx = 512, cy = 320, r = 150 - i * 45; g.beginPath(); g.moveTo(cx, cy - r); g.lineTo(cx + r * 1.4, cy); g.lineTo(cx, cy + r); g.lineTo(cx - r * 1.4, cy); g.closePath(); g.fillStyle = ["#e0b85a", "#1f2f57", "#f2e3c3"][i]; g.fill(); }
  for (let k = 0; k < 18; k++) { g.fillStyle = "#f2e3c3"; g.beginPath(); g.arc(130 + k * 45, 70, 7, 0, 7); g.arc(130 + k * 45, 570, 7, 0, 7); g.fill(); }
});
const leather = () => canvasTex("leather", 256, 256, (g) => { g.fillStyle = "#5b3524"; g.fillRect(0, 0, 256, 256); speckle(g, 256, 256, 200, ["#4a2a1c", "#6d4130"], 4, 20); });
const velvet = (col: string) => canvasTex("velvet" + col, 128, 128, (g) => { g.fillStyle = col; g.fillRect(0, 0, 128, 128); speckle(g, 128, 128, 80, ["#000000", "#ffffff"], 6, 20); });
/** outside the arched window: afternoon sky, Gulf skyline, a palm */
const backdrop = () => canvasTex("backdrop", 1024, 1024, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 1024);
  gr.addColorStop(0, "#5e93d9"); gr.addColorStop(0.55, "#a9c9ec"); gr.addColorStop(0.8, "#f6d9a6"); gr.addColorStop(1, "#f0c27a");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = "rgba(255,255,255,.85)";
  for (const [x, y, r] of [[200, 240, 60], [270, 225, 75], [340, 250, 55], [700, 180, 50], [760, 170, 65]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  const tower = (x: number, w: number, h: number, col: string, tip = false) => {
    g.fillStyle = col; g.fillRect(x, 1024 - h, w, h);
    if (tip) { g.beginPath(); g.moveTo(x, 1024 - h); g.lineTo(x + w / 2, 1024 - h - 120); g.lineTo(x + w, 1024 - h); g.fill(); }
    g.fillStyle = "rgba(255,240,200,.55)"; for (let yy = 1024 - h + 20; yy < 1000; yy += 34) for (let xx = x + 10; xx < x + w - 12; xx += 22) g.fillRect(xx, yy, 10, 14);
  };
  tower(60, 110, 420, "#8aa2c4"); tower(190, 80, 560, "#7f97bb", true); tower(300, 140, 360, "#93aacb"); tower(620, 90, 640, "#7a93b8", true); tower(730, 150, 400, "#8fa6c8"); tower(900, 100, 500, "#8299bd");
  g.fillStyle = "#c79a5b"; g.fillRect(0, 900, 1024, 124);
  // palm
  g.strokeStyle = "#6b4a2a"; g.lineWidth = 12; g.beginPath(); g.moveTo(860, 1024); g.quadraticCurveTo(870, 900, 850, 800); g.stroke();
  g.fillStyle = "#3f7d3a";
  for (let i = 0; i < 9; i++) { const a = -Math.PI + (i / 8) * Math.PI; g.beginPath(); g.ellipse(850 + Math.cos(a) * 45, 800 + Math.sin(a) * 20, 55, 11, a, 0, 7); g.fill(); }
});

// ---------------- material helpers ----------------
const lam = (col: THREE.ColorRepresentation, map?: THREE.Texture, liftK = 1) => twoTone(new THREE.MeshLambertMaterial({ color: col, map: map ?? null }), liftK);
const basic = (col: THREE.ColorRepresentation, map?: THREE.Texture) => new THREE.MeshBasicMaterial({ color: col, map: map ?? null, toneMapped: true });

export type Screens = { laptop: THREE.Mesh; phone: THREE.Mesh; monitor: THREE.Mesh; driverPhone?: THREE.Mesh };
export type Set = { root: THREE.Group; sun: THREE.DirectionalLight; screens: Screens; door: THREE.Object3D; ring: THREE.Mesh; papers: THREE.Group; anchors: Record<string, THREE.Vector3> };

const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D, ry = 0) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.y = ry; b.castShadow = b.receiveShadow = true; parent.add(b); return b;
};
const cyl = (r0: number, r1: number, h: number, m: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D, seg = 20) => {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; parent.add(c); return c;
};

export function buildSet(): Set {
  const root = new THREE.Group();
  // lighting: warm afternoon sun through the window = light 0 (the only shadow caster)
  const sun = new THREE.DirectionalLight(0xffffff, 1.0);
  sun.position.set(-5.5, 8, 7.5); sun.target.position.set(0.6, 0, -1.6);
  sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536);
  const sc = sun.shadow.camera as THREE.OrthographicCamera; sc.left = -7; sc.right = 7; sc.top = 7; sc.bottom = -7; sc.near = 1; sc.far = 30;
  sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03;
  root.add(sun, sun.target);
  root.add(new THREE.AmbientLight(0xffffff, 0.0));
  // two-tone palette for an interior: warm key, violet-blue shade (lighting.md), slightly lifted shadows
  TONE.uLitCol.value.set(1.42, 1.33, 1.17); TONE.uShadeCol.value.set(0.78, 0.74, 0.95); TONE.uShadeLift.value.set(0.04, 0.04, 0.08);
  TONE.uLambert.value = 0.3; TONE.uSat.value = 1.08; TONE.uBounce.value.set(0.08, 0.05, 0.02);
  CHAR.uCharTint.value.set(1, 0.95, 0.9); CHAR.uCharShade.value = 0.88; CHAR.uGrad.value = 0.06; CHAR.uBodyGrad.value = 0.18; CHAR.uSideTint.value.set(0.9, 0.88, 0.98);

  const W = 10, D = 8, Hh = 3.6;
  // floor + rug
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D + 4), lam("#ffffff", tiles())); floor.rotation.x = -Math.PI / 2; floor.position.z = 0; floor.receiveShadow = true; root.add(floor);
  const rugM = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.02, 2.6), lam("#ffffff", rug())); rugM.position.set(0.2, 0.01, 0.4); rugM.receiveShadow = true; root.add(rugM);
  // back wall with an arched window opening (shape with a hole)
  const wallShape = new THREE.Shape(); wallShape.moveTo(-W / 2, 0); wallShape.lineTo(W / 2, 0); wallShape.lineTo(W / 2, Hh); wallShape.lineTo(-W / 2, Hh); wallShape.closePath();
  const win = new THREE.Path(); const wx = -1.9, ww = 1.7, wy0 = 0.95, wy1 = 2.55;
  win.moveTo(wx - ww / 2, wy0); win.lineTo(wx + ww / 2, wy0); win.lineTo(wx + ww / 2, wy1); win.absarc(wx, wy1, ww / 2, 0, Math.PI, false); win.lineTo(wx - ww / 2, wy0);
  wallShape.holes.push(win);
  const wallG = new THREE.ShapeGeometry(wallShape);
  const uv = wallG.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + W / 2) / W, uv.getY(i) / Hh);
  const back = new THREE.Mesh(wallG, lam("#ffffff", plaster())); back.position.z = -D / 2; back.receiveShadow = true; root.add(back);
  const backThick = new THREE.Mesh(new THREE.ExtrudeGeometry(wallShape, { depth: 0.25, bevelEnabled: false }), lam("#e4d2b3")); backThick.position.z = -D / 2 - 0.26; root.add(backThick);
  // window frame (dark wood) + sill + mashrabiya-style mullions
  const wood = lam("#6e4326"), woodDark = lam("#4f2f1b");
  const frame = new THREE.Mesh(new THREE.TorusGeometry(ww / 2 + 0.04, 0.06, 8, 32, Math.PI), wood); frame.position.set(wx, wy1, -D / 2 + 0.02); root.add(frame);
  for (const s of [-1, 1]) box(0.12, wy1 - wy0, 0.12, wood, wx + s * (ww / 2 + 0.04), (wy0 + wy1) / 2, -D / 2 + 0.02, root);
  box(ww + 0.4, 0.1, 0.35, wood, wx, wy0 - 0.05, -D / 2 + 0.12, root);
  box(0.05, wy1 - wy0 + ww / 2, 0.05, woodDark, wx, (wy0 + wy1 + ww / 2) / 2, -D / 2 + 0.03, root);
  box(ww, 0.05, 0.05, woodDark, wx, 1.75, -D / 2 + 0.03, root);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), basic(untone("#ffffff"), backdrop())); sky.position.set(wx, 2.0, -D / 2 - 3.2); sky.layers.set(NOINK); root.add(sky);
  // wainscot band + skirting on the back wall
  const wains = new THREE.Mesh(new THREE.PlaneGeometry(W, 0.9), lam("#ffffff", woodPanel())); wains.position.set(0, 0.45, -D / 2 + 0.015); root.add(wains);
  box(W, 0.06, 0.06, woodDark, 0, 0.92, -D / 2 + 0.04, root);
  // side walls
  const sideM = lam("#ffffff", plaster());
  const left = new THREE.Mesh(new THREE.PlaneGeometry(D + 4, Hh), sideM); left.rotation.y = Math.PI / 2; left.position.set(-W / 2, Hh / 2, 0); left.receiveShadow = true; root.add(left);
  const right = new THREE.Mesh(new THREE.PlaneGeometry(D + 4, Hh), sideM); right.rotation.y = -Math.PI / 2; right.position.set(W / 2, Hh / 2, 0); right.receiveShadow = true; root.add(right);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D + 4), lam("#efe3cc")); ceil.rotation.x = Math.PI / 2; ceil.position.y = Hh; root.add(ceil);
  // door in the right wall (customer enters) — hinged panel
  const doorFrame = new THREE.Group(); root.add(doorFrame);
  box(0.12, 2.3, 0.14, woodDark, W / 2 - 0.05, 1.15, -1.0, doorFrame); box(0.12, 2.3, 0.14, woodDark, W / 2 - 0.05, 1.15, 0.2, doorFrame);
  box(0.12, 0.14, 1.34, woodDark, W / 2 - 0.05, 2.33, -0.4, doorFrame);
  const doorPivot = new THREE.Group(); doorPivot.position.set(W / 2 - 0.08, 0, 0.15); root.add(doorPivot);
  const doorPanel = box(0.06, 2.2, 1.12, lam("#7a4a28", woodPanel()), 0, 1.1, -0.56, doorPivot);
  box(0.04, 0.05, 0.16, lam("#d9b45a"), -0.06, 1.05, -0.95, doorPivot);
  void doorPanel;
  // ---------- furniture ----------
  // owner's desk + laptop + papers
  const deskM = lam("#7a4a28", woodPanel());
  const desk = new THREE.Group(); desk.position.set(0.2, 0, -1.6); root.add(desk);
  box(2.2, 0.08, 0.95, deskM, 0, 0.78, 0, desk);
  box(2.1, 0.7, 0.06, deskM, 0, 0.4, 0.42, desk);
  for (const s of [-1, 1]) box(0.08, 0.74, 0.9, deskM, s * 1.04, 0.37, 0, desk);
  // laptop at the left end of the desk, turned a little toward the room (keeps the owner's face clear)
  // screen faces the owner (behind the desk, to its left); the room and the camera see the back of the lid
  const lapRig = new THREE.Group(); lapRig.position.set(0.85, 0, 0.02); lapRig.rotation.y = Math.atan2(-0.55, -0.57); desk.add(lapRig);
  const lapBase = box(0.62, 0.03, 0.42, lam("#3a3d44"), 0, 0.835, 0.08, lapRig);
  void lapBase;
  const lapLid = new THREE.Group(); lapLid.position.set(0, 0.85, -0.13); lapLid.rotation.x = -0.22; lapRig.add(lapLid);
  box(0.62, 0.42, 0.02, lam("#3a3d44"), 0, 0.21, -0.012, lapLid);
  const laptop = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.3625), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
  laptop.position.set(0, 0.21, 0.0); laptop.layers.set(NOINK); lapLid.add(laptop);
  const papers = new THREE.Group(); desk.add(papers); papers.position.set(-0.6, 0.83, 0.1);
  for (let i = 0; i < 6; i++) { const pm = box(0.3, 0.004, 0.4, lam("#fbfaf6"), (rnd(i) - 0.5) * 0.2, i * 0.006, (rnd(i + 9) - 0.5) * 0.15, papers, (rnd(i + 3) - 0.5) * 0.6); pm.castShadow = false; }
  // desk lamp + dallah + finjan cups on the side table
  const brass = lam("#d6a640"), white = lam("#f4f1ea");
  const side = new THREE.Group(); side.position.set(-2.6, 0, -2.6); root.add(side);
  cyl(0.45, 0.45, 0.06, deskM, 0, 0.62, 0, side, 28); cyl(0.05, 0.08, 0.6, woodDark, 0, 0.31, 0, side);
  const dallah = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.11, 0], [0.13, 0.06], [0.09, 0.14], [0.07, 0.2], [0.1, 0.24], [0.06, 0.32], [0.02, 0.36], [0, 0.37]].map(([x, y]) => new THREE.Vector2(x, y)), 24), brass);
  dallah.position.set(-0.1, 0.65, 0); dallah.castShadow = true; side.add(dallah);
  const spout = cyl(0.015, 0.025, 0.22, brass, 0.06, 0.88, 0, side); spout.rotation.z = -0.9;
  for (let i = 0; i < 3; i++) cyl(0.035, 0.025, 0.05, white, 0.18 + i * 0.09, 0.68, 0.12, side, 14);
  // shelves with misbaha boxes (back wall, right)
  const shelf = new THREE.Group(); shelf.position.set(2.6, 0, -3.75); root.add(shelf);
  for (const y of [0.9, 1.45, 2.0, 2.55]) box(2.2, 0.05, 0.4, deskM, 0, y, 0, shelf);
  for (const s of [-1, 1]) box(0.06, 2.6, 0.4, deskM, s * 1.1, 1.3, 0, shelf);
  box(2.2, 0.85, 0.38, deskM, 0, 0.45, 0, shelf);
  const boxCols = ["#24694f", "#8e2430", "#1f2f57", "#5a3a22"];
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) {
    const bx = box(0.32, 0.12, 0.24, lam(boxCols[(r + k) % 4], velvet(boxCols[(r + k) % 4])), -0.75 + k * 0.5, 0.99 + r * 0.55, 0.02, shelf);
    bx.rotation.y = (rnd(r * 4 + k) - 0.5) * 0.3;
    box(0.33, 0.015, 0.03, brass, -0.75 + k * 0.5, 0.99 + r * 0.55 + 0.04, 0.13, shelf);
  }
  // potted palm (front left)
  const pot = cyl(0.26, 0.2, 0.5, lam("#c96f3f"), -3.9, 0.25, 1.4, root);
  void pot;
  const leafM = lam("#3f8a46");
  for (let i = 0; i < 9; i++) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.09, 1.1, 5), leafM);
    const a = (i / 9) * Math.PI * 2; leaf.position.set(-3.9 + Math.cos(a) * 0.25, 1.0, 1.4 + Math.sin(a) * 0.25);
    leaf.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); leaf.castShadow = true; root.add(leaf);
  }
  // owner's chair
  const chairM = lam("#ffffff", leather());
  const chair = new THREE.Group(); chair.position.set(0.25, 0, -2.45); root.add(chair);
  box(0.6, 0.1, 0.55, chairM, 0, 0.5, 0, chair); box(0.6, 0.75, 0.1, chairM, 0, 0.95, -0.25, chair); cyl(0.04, 0.04, 0.45, lam("#2b2b31"), 0, 0.25, 0, chair, 10);
  // live-stream corner (front right): tripod + phone + ring light + display table with a velvet tray
  const live = new THREE.Group(); live.position.set(2.7, 0, 0.9); root.add(live);
  const tri = lam("#2b2b31");
  for (let i = 0; i < 3; i++) { const l = cyl(0.015, 0.015, 1.5, tri, 0, 0.7, 0, live, 8); const a = (i / 3) * Math.PI * 2; l.position.set(Math.cos(a) * 0.18, 0.72, Math.sin(a) * 0.18); l.rotation.set(Math.sin(a) * 0.14, 0, -Math.cos(a) * 0.14); }
  cyl(0.018, 0.018, 0.2, tri, 0, 1.5, -0.03, live, 8);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.025, 10, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.1, 1.9), toneMapped: true }));
  ring.position.set(0, 1.78, 0); ring.rotation.y = -0.6; ring.layers.set(NOINK); live.add(ring);
  const phoneBody = box(0.09, 0.17, 0.012, lam("#1c1c22"), 0, 1.78, 0.0, live, -0.6);
  void phoneBody;
  const phone = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.16), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
  phone.position.set(-0.004, 1.78, 0.008); phone.rotation.y = -0.6; phone.layers.set(NOINK); live.add(phone);
  const table = new THREE.Group(); table.position.set(-0.75, 0, -0.55); live.add(table);
  cyl(0.38, 0.38, 0.05, deskM, 0, 0.74, 0, table, 28); cyl(0.05, 0.12, 0.72, woodDark, 0, 0.36, 0, table, 12);
  box(0.5, 0.03, 0.32, lam("#5b1e2c", velvet("#5b1e2c")), 0, 0.78, 0, table);
  // accountant's desk + monitor (left)
  const acc = new THREE.Group(); acc.position.set(-3.4, 0, -0.2); acc.rotation.y = 0.9; root.add(acc);
  box(1.4, 0.06, 0.7, deskM, 0, 0.76, 0, acc); for (const s of [-1, 1]) box(0.06, 0.74, 0.66, deskM, s * 0.67, 0.37, 0, acc);
  box(0.06, 0.25, 0.06, lam("#2b2b31"), 0, 0.92, -0.2, acc); box(0.62, 0.4, 0.04, lam("#2b2b31"), 0, 1.2, -0.2, acc);
  const monitor = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.3625), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
  monitor.position.set(0, 1.2, -0.175); monitor.layers.set(NOINK); acc.add(monitor);
  // pendant lamps (bloom on the bulbs)
  for (const x of [-1.6, 1.8]) {
    cyl(0.006, 0.006, 0.9, tri, x, Hh - 0.45, -0.6, root, 6);
    const shade_ = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 20, 1, true), lam("#2f5f57")); shade_.position.set(x, Hh - 0.95, -0.6); root.add(shade_);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.6, 1.8) })); bulb.position.set(x, Hh - 1.04, -0.6); bulb.layers.set(NOINK); root.add(bulb);
  }
  const anchors: Record<string, THREE.Vector3> = {
    owner: new THREE.Vector3(0.25, 0, -2.2), desk: new THREE.Vector3(0.2, 0.8, -1.6), door: new THREE.Vector3(4.6, 0, -0.4),
    customer: new THREE.Vector3(1.5, 0, -0.5), assistant: new THREE.Vector3(-1.1, 0, -1.0), live: new THREE.Vector3(2.7, 1.6, 0.9),
    acc: new THREE.Vector3(-3.4, 0, -0.2), window: new THREE.Vector3(wx, 1.8, -D / 2),
  };
  root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.layers.mask === 1) { m.receiveShadow = true; } });
  return { root, sun, screens: { laptop, phone, monitor }, door: doorPivot, ring, papers, anchors };
}
