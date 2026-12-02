// «المحقق» (detective) additions on top of the office + episode 7 set: night outside, a green banker's lamp on the
// desk with a warm light pool and a soft volumetric beam, three case folders (redrawn per frame for the stamps), and the
// noir light: the key light comes from the lamp side, shadows go deep blue, characters stay readable (warm key).
import * as THREE from "three";
import { twoTone, TONE, CHAR } from "./lib/shade";
import { NOINK } from "./lib/ink";
import type { Set } from "./world";

const lam = (col: THREE.ColorRepresentation, map?: THREE.Texture) => twoTone(new THREE.MeshLambertMaterial({ color: col, map: map ?? null }));
const radial = (inner: string, outer: string) => {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, inner); gr.addColorStop(1, outer);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const glowMat = (tex: THREE.Texture, op = 1) => new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: true });

export type Ep9 = { folders: { g: CanvasRenderingContext2D; tex: THREE.CanvasTexture; mesh: THREE.Mesh }[]; noir: (k: number) => void; lampGlow: THREE.Object3D };

export function addEp9(set: Set): Ep9 {
  const root = set.root;
  const DESK = new THREE.Vector3(0.2, 0.82, -1.6);
  // ---- banker's lamp (left end of the desk) ----
  const lamp = new THREE.Group(); lamp.position.set(DESK.x - 0.72, DESK.y, DESK.z - 0.18); lamp.rotation.y = 0.35; root.add(lamp);
  const brass = lam("#c99a3a");
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.025, 24), brass); base.position.y = 0.012; lamp.add(base);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 10), brass); pole.position.y = 0.18; lamp.add(pole);
  const shadeGeo = new THREE.CylinderGeometry(0.035, 0.11, 0.09, 24, 1, true, 0, Math.PI * 2);
  const shade = new THREE.Mesh(shadeGeo, lam("#1f6b45")); shade.position.set(0, 0.36, 0.05); shade.rotation.x = 0.25; shade.material.side = THREE.DoubleSide; lamp.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(4.5, 3.4, 1.9) })); bulb.position.set(0, 0.33, 0.06); bulb.layers.set(NOINK); lamp.add(bulb);
  // light pool on the desk + glow around the bulb + a faint beam
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1), glowMat(radial("rgba(255,190,110,0.55)", "rgba(255,160,80,0)"))); pool.rotation.x = -Math.PI / 2;
  pool.position.set(DESK.x - 0.35, DESK.y + 0.012, DESK.z); pool.layers.set(NOINK); root.add(pool);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), glowMat(radial("rgba(255,210,140,0.75)", "rgba(255,170,90,0)"))); halo.position.set(0, 0.33, 0.07); halo.layers.set(NOINK); lamp.add(halo);
  const beamC = document.createElement("canvas"); beamC.width = 64; beamC.height = 256; { const g = beamC.getContext("2d")!; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,200,130,0.35)"); gr.addColorStop(1, "rgba(255,170,90,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); }
  const beamT = new THREE.CanvasTexture(beamC); beamT.colorSpace = THREE.SRGBColorSpace;
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.62, 32, 1, true), glowMat(beamT, 0.55)); beam.position.set(0, 0.03, 0.12); beam.rotation.x = 0.0; (beam.material as THREE.Material).side = THREE.DoubleSide; beam.layers.set(NOINK); lamp.add(beam);
  // wall glow behind the board (the lamp's spill)
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.4), glowMat(radial("rgba(255,180,110,0.28)", "rgba(255,150,80,0)"))); spill.position.set(-1.6, 1.6, -3.98); spill.layers.set(NOINK); root.add(spill);
  // ---- three case folders on the desk (top texture: label + stamp, redrawn per frame) ----
  const folders: Ep9["folders"] = [];
  for (let i = 0; i < 3; i++) {
    const c = document.createElement("canvas"); c.width = 480; c.height = 640;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.32), [lam("#c9a46a"), lam("#c9a46a"), lam("#ffffff", tex), lam("#b38f57"), lam("#c9a46a"), lam("#c9a46a")]);
    m.position.set(DESK.x - 0.2 + i * 0.29, DESK.y + 0.008 + i * 0.002, DESK.z + 0.12); m.rotation.y = (i - 1) * 0.12; m.castShadow = m.receiveShadow = true; root.add(m);
    folders.push({ g: c.getContext("2d")!, tex, mesh: m });
  }
  // ---- night outside + noir light ----
  root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.layers.mask !== 1 && (m.material as THREE.MeshBasicMaterial)?.map && (m.geometry as THREE.PlaneGeometry).parameters?.width === 9) (m.material as THREE.MeshBasicMaterial).color.setRGB(0.1, 0.14, 0.3); });
  const base0 = { lit: TONE.uLitCol.value.clone(), shade: TONE.uShadeCol.value.clone(), lift: TONE.uShadeLift.value.clone(), lam: TONE.uLambert.value, tint: CHAR.uCharTint.value.clone(), cs: CHAR.uCharShade.value, sun: set.sun.position.clone(), si: set.sun.intensity };
  const noir = (k: number) => {
    TONE.uLitCol.value.lerpVectors(base0.lit, new THREE.Vector3(1.32, 1.02, 0.72), k);
    TONE.uShadeCol.value.lerpVectors(base0.shade, new THREE.Vector3(0.13, 0.14, 0.25), k);
    TONE.uShadeLift.value.lerpVectors(base0.lift, new THREE.Vector3(0.015, 0.018, 0.04), k);
    TONE.uLambert.value = base0.lam + (0.55 - base0.lam) * k;
    CHAR.uCharTint.value.lerpVectors(base0.tint, new THREE.Vector3(1.0, 0.86, 0.72), k);
    CHAR.uCharShade.value = base0.cs + (0.62 - base0.cs) * k;
    set.sun.position.lerpVectors(base0.sun, new THREE.Vector3(-3.2, 5.5, 3.2), k);
    pool.visible = halo.visible = beam.visible = spill.visible = k > 0.5;
  };
  return { folders, noir, lampGlow: halo };
}

/** a case folder's cover: number, title, an evidence clip, and the red «CASE CLOSED» stamp (s 0..1 slams it on) */
export const drawFolder = (g: CanvasRenderingContext2D, i: number, s: number) => {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = "#d8b67a"; g.fillRect(0, 0, 480, 640);
  g.fillStyle = "#c9a46a"; g.fillRect(0, 0, 480, 70); g.fillStyle = "#e7cd98"; g.fillRect(300, 0, 150, 70);
  g.font = "700 52px Plex, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.direction = "rtl"; g.fillStyle = "#3a2a14";
  g.fillText(`القضية ${["١", "٢", "٣"][i]}`, 240, 200);
  g.font = "400 34px Plex, sans-serif"; g.fillText(["أكثر مزاود؟", "المتأخرين في الدفع؟", "القطع والأرباح؟"][i], 240, 270);
  g.strokeStyle = "rgba(58,42,20,.35)"; g.lineWidth = 4; for (let y = 340; y < 560; y += 50) { g.beginPath(); g.moveTo(80, y); g.lineTo(400, y); g.stroke(); }
  if (s > 0) {
    const k = Math.min(1, s), sc = 1 + 1.4 * Math.pow(1 - k, 3);
    g.save(); g.translate(240, 430); g.rotate(-0.22); g.scale(sc, sc); g.globalAlpha = Math.min(1, k * 1.4);
    g.strokeStyle = "#c0161f"; g.lineWidth = 12; g.beginPath(); g.roundRect(-200, -70, 400, 140, 18); g.stroke();
    g.font = "700 64px Plex, sans-serif"; g.direction = "ltr"; g.fillStyle = "#c0161f"; g.fillText("CASE CLOSED", 0, 4); g.restore();
  }
};

/** the investigation board per case: 1 = bidder records + strings, 2 = unpaid invoices, 3 = organised (all solved) */
export const drawCaseBoard = (g: CanvasRenderingContext2D, mode: number, k: number, misbaha: (g: CanvasRenderingContext2D, x: number, y: number, r: number, ...c: string[]) => void) => {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = "#a77a4a"; g.fillRect(0, 0, 1300, 900);
  for (let i = 0; i < 500; i++) { const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12345.678; g.fillStyle = i % 2 ? "rgba(70,45,20,.2)" : "rgba(255,235,200,.12)"; g.fillRect((a - Math.floor(a)) * 1300, (b - Math.floor(b)) * 900, 5, 5); }
  const paper = (x: number, y: number, w: number, h: number, r: number, draw: () => void) => { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(-w / 2 + 8, -h / 2 + 10, w, h); g.fillStyle = "#fbf7ee"; g.fillRect(-w / 2, -h / 2, w, h); draw(); g.restore(); };
  const T = (s: string, x: number, y: number, px: number, col = "#241726", w = 700) => { g.font = `${w} ${px}px Plex, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.direction = "rtl"; g.fillStyle = col; g.fillText(s, x, y); };
  const pin = (x: number, y: number) => { g.fillStyle = "#c0161f"; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.6)"; g.beginPath(); g.arc(x - 4, y - 4, 4, 0, 7); g.fill(); };
  const head = (s: string) => paper(650, 80, 700, 100, -0.015, () => T(s, 0, 4, 52));
  const strings = (pins: [number, number][], pairs: [number, number][], kk: number) => {
    g.strokeStyle = "#c0161f"; g.lineWidth = 6; g.lineCap = "round";
    pairs.forEach(([a, b], i) => { const q = Math.max(0, Math.min(1, kk * pairs.length - i)); if (q <= 0) return; const [x0, y0] = pins[a], [x1, y1] = pins[b]; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q); g.stroke(); });
  };
  if (mode === 1 || mode === 3) {
    head(mode === 3 ? "القضايا الثلاث: انحلّت ✓" : "القضية ١: منو أكثر مزاود؟");
    const P: [number, number, number][] = [[230, 330, -0.06], [650, 300, 0.04], [1070, 330, 0.08], [330, 640, 0.05], [790, 650, -0.05], [1130, 640, -0.08]];
    const pins = P.map(([x, y]) => [x, y - 115] as [number, number]);
    if (mode === 1) strings(pins, [[0, 1], [1, 2], [0, 3], [1, 4], [2, 5], [3, 4], [4, 5], [0, 4]], k);
    P.forEach(([x, y, r], i) => paper(x, y, 250, 230, r, () => {
      T(`مزاود ${["١", "٢", "٣", "٤", "٥", "٦"][i]}`, 0, -70, 36);
      for (let j = 0; j < 4; j++) { g.fillStyle = "rgba(36,23,38,.35)"; g.fillRect(-95, -25 + j * 30, 120 + ((i * 3 + j) % 4) * 15, 9); T(["؟", "×2", "١٢٠٠", "؟"][(i + j) % 4], 80, -20 + j * 30, 24, "#c0161f"); }
      if (mode === 3) { g.strokeStyle = "#1f8a4c"; g.lineWidth = 12; g.beginPath(); g.moveTo(-40, 70); g.lineTo(-10, 100); g.lineTo(50, 40); g.stroke(); }
    }));
    pins.forEach(([x, y]) => pin(x, y));
  } else if (mode === 2) {
    head("القضية ٢: منو المتأخرين في الدفع؟");
    const P: [number, number, number, [string, string, string]][] = [[250, 360, -0.07, ["#ffe3a3", "#f59e0b", "#7c2d12"]], [650, 340, 0.05, ["#ffb3a8", "#c0392b", "#5a1010"]], [1050, 360, 0.08, ["#d9f2e3", "#2f6b4f", "#123a28"]], [450, 680, 0.06, ["#e5e5ea", "#2b2b31", "#000000"]], [880, 690, -0.05, ["#ffd9a0", "#d9822b", "#5a2a0c"]]];
    const pins = P.map(([x, y]) => [x, y - 125] as [number, number]);
    strings(pins, [[0, 1], [1, 2], [0, 3], [1, 4], [3, 4], [2, 4]], k);
    P.forEach(([x, y, r, c], i) => paper(x, y, 230, 260, r, () => {
      g.fillStyle = "#efe6d2"; g.fillRect(-95, -110, 190, 150); misbaha(g, 0, -55, 48, ...c);
      T(`فاتورة ٠${i + 2}`, 0, 70, 30); T("مدفوعة؟", 0, 108, 28, "#c0161f");
    }));
    pins.forEach(([x, y]) => pin(x, y));
  }
};
