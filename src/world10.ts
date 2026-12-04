// Episode 10 «البائع التقليدي ضد مستخدم الكنترول»: on the owner's desk (Salloum's paper corner) misbahas each with a
// handwritten paper tag on a string, and a ledger notebook (canvas, redrawn while he writes); on the live-corner table a
// clean velvet tray with misbahas in a neat row (Abu Rashid's side).
import * as THREE from "three";
import { twoTone } from "./lib/shade";
import type { Set } from "./world";

const lam = (col: THREE.ColorRepresentation, map?: THREE.Texture) => twoTone(new THREE.MeshLambertMaterial({ color: col, map: map ?? null }));
type Bead = { p: THREE.Vector3; r: number; c: string };
const loop = (out: Bead[], x: number, y: number, z: number, col: string, rot: number, rx = 0.085, rz = 0.055) => {
  for (let i = 0; i < 33; i++) {
    const a = (i / 33) * Math.PI * 2, wob = 1 + 0.1 * Math.sin(a * 3 + rot * 5), lx = Math.cos(a) * rx * wob, lz = Math.sin(a) * rz * wob;
    out.push({ p: new THREE.Vector3(x + lx * Math.cos(rot) - lz * Math.sin(rot), y, z + lx * Math.sin(rot) + lz * Math.cos(rot)), r: 0.0095, c: col });
  }
};
export const TAGS: [string, string][] = [["بو سعيد", "٩٠٠"], ["ناصر", "١٢٠٠"], ["؟؟", "٧٥٠"], ["أم خالد", "٢٠٠٠"], ["جاسم", "١٥٠٠ ؟"], ["مسعود", "٨٥٠"], ["عبدالله", "١١٠٠"]];

export type Ep10 = { note: { g: CanvasRenderingContext2D; tex: THREE.CanvasTexture; mesh: THREE.Mesh }; tagPos: THREE.Vector3[]; tray: THREE.Vector3; notePos: THREE.Vector3 };

export function addEp10(set: Set): Ep10 {
  const root = set.root, beads: Bead[] = [];
  const DY = 0.826;
  // ---- tagged misbahas along the front of the desk ----
  const cols = ["#e8962a", "#9c2a2a", "#d9822b", "#2f6b4f", "#f0a83a", "#c8742a", "#2b2b31"];
  const tagPos: THREE.Vector3[] = [];
  const P: [number, number, number][] = [[-0.62, -1.3, 0.4], [-0.38, -1.36, 1.3], [-0.12, -1.28, 2.1], [0.6, -1.3, 0.9], [0.84, -1.36, 2.6], [-0.85, -1.42, 1.8], [1.02, -1.25, 0.2]];
  P.forEach(([x, z, r], i) => {
    loop(beads, x, DY, z - 0.06, cols[i], r);
    // paper tag on a short string, lying flat, slightly rotated
    const c = document.createElement("canvas"); c.width = 256; c.height = 160; const g = c.getContext("2d")!;
    g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, 256, 160); g.strokeStyle = "rgba(120,90,50,.5)"; g.lineWidth = 6; g.strokeRect(3, 3, 250, 154);
    g.fillStyle = "#fff"; g.beginPath(); g.arc(30, 80, 12, 0, 7); g.fill(); g.strokeStyle = "#8a6a45"; g.lineWidth = 3; g.stroke();
    g.font = "700 46px Plex, sans-serif"; g.textAlign = "center"; g.direction = "rtl"; g.fillStyle = "#1f3a8a"; g.fillText(TAGS[i][0], 140, 66);
    g.font = "700 50px Plex, sans-serif"; g.fillStyle = "#b42318"; g.fillText(TAGS[i][1], 140, 128);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.069), lam("#ffffff", tx)); tag.rotation.x = -Math.PI / 2; tag.rotation.z = (i % 2 ? 0.25 : -0.2);
    const tp = new THREE.Vector3(x + 0.06, DY + 0.004, z + 0.06); tag.position.copy(tp); tag.receiveShadow = true; root.add(tag); tagPos.push(tp);
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 0.06, 4), lam("#c8b07a")); str.rotation.z = Math.PI / 2; str.rotation.y = 0.6; str.position.set(x + 0.02, DY + 0.004, z + 0.01); root.add(str);
  });
  // ---- the ledger notebook (open), in front of where Salloum stands ----
  const nc = document.createElement("canvas"); nc.width = 900; nc.height = 1200;
  const ntex = new THREE.CanvasTexture(nc); ntex.colorSpace = THREE.SRGBColorSpace; ntex.anisotropy = 8;
  const note = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), lam("#ffffff", ntex)); note.rotation.x = -Math.PI / 2; note.rotation.z = Math.PI - 0.08; // reads from the seller's side (behind the desk)
  const notePos = new THREE.Vector3(0.3, DY + 0.006, -1.82); note.position.copy(notePos); note.receiveShadow = true; root.add(note);
  // loose papers around it
  for (let i = 0; i < 5; i++) { const pm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.003, 0.27), lam("#f6f1e4")); pm.position.set([-0.75, -0.5, 0.72, 0.95, -0.2][i], DY + 0.002 + i * 0.002, -1.98 - (i % 2) * 0.04); pm.rotation.y = (i - 2) * 0.25; pm.receiveShadow = true; root.add(pm); }
  // ---- Abu Rashid's clean tray (live-corner table): misbahas in a neat row ----
  const tray = new THREE.Vector3(1.95, 0.795, 0.35);
  ["#e8962a", "#d9822b", "#f0a83a", "#c8742a"].forEach((c, i) => loop(beads, tray.x - 0.18 + i * 0.12, tray.y, tray.z, c, Math.PI / 2, 0.05, 0.035));
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), lam("#ffffff"), beads.length);
  const m4 = new THREE.Matrix4(), col = new THREE.Color();
  beads.forEach((b, i) => { m4.makeScale(b.r, b.r, b.r).setPosition(b.p); im.setMatrixAt(i, m4); im.setColorAt(i, col.set(b.c)); });
  im.castShadow = true; im.receiveShadow = true; root.add(im);
  return { note: { g: nc.getContext("2d")!, tex: ntex, mesh: note }, tagPos, tray, notePos };
}

/** the ledger page: earlier lines, then the new line written stroke by stroke; a hand with a pen follows the writing */
export const NOTE_LINES: [string, string][] = [["بو سعيد", "٩٠٠"], ["ناصر", "١٢٠٠"], ["أم خالد", "٢٠٠٠"], ["مسعود", "٨٥٠"]];
export const drawNote = (g: CanvasRenderingContext2D, kName: number, kPrice: number, t: number) => {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = "#fbf6e9"; g.fillRect(0, 0, 900, 1200);
  g.strokeStyle = "rgba(70,110,170,.35)"; g.lineWidth = 3; for (let y = 160; y < 1200; y += 110) { g.beginPath(); g.moveTo(40, y); g.lineTo(860, y); g.stroke(); }
  g.strokeStyle = "rgba(200,60,60,.5)"; g.beginPath(); g.moveTo(330, 40); g.lineTo(330, 1180); g.stroke();
  g.font = "700 56px Plex, sans-serif"; g.textBaseline = "alphabetic"; g.direction = "rtl"; g.textAlign = "right"; g.fillStyle = "#3a2a14"; g.fillText("مبيعات البث", 840, 120);
  const row = (i: number, name: string, price: string, kn = 1, kp = 1) => {
    const y = 250 + i * 110;
    g.save(); g.beginPath(); g.rect(340, y - 90, 520 * 1, 110); g.clip();
    g.font = "700 64px Plex, sans-serif"; g.textAlign = "right"; g.fillStyle = "#1f3a8a";
    const w = g.measureText(name).width; g.beginPath(); g.rect(840 - w * kn, y - 90, w * kn + 4, 110); g.clip(); g.fillText(name, 840, y); g.restore();
    g.save(); g.font = "700 66px Plex, sans-serif"; g.textAlign = "right"; g.fillStyle = "#b42318";
    const w2 = g.measureText(price).width; g.beginPath(); g.rect(300 - w2 * kp, y - 90, w2 * kp + 4, 110); g.clip(); g.fillText(price, 300, y); g.restore();
    return [840 - w * kn, 300 - w2 * kp, y] as const;
  };
  NOTE_LINES.forEach(([n, p], i) => row(i, n, p));
  // crossed-out mistake + scribbles: the manual mess
  g.strokeStyle = "#1f3a8a"; g.lineWidth = 6; g.beginPath(); g.moveTo(560, 610); g.lineTo(830, 640); g.stroke();
  const [xn, xp, y] = row(4, "بو فهد", "١٥٠٠", kName, kPrice);
  // the hand + pen at the writing point
  const writing = kName > 0 && kName < 1 ? 0 : kPrice > 0 && kPrice < 1 ? 1 : -1;
  const px = writing === 0 ? xn : writing === 1 ? xp : kPrice >= 1 ? xp - 30 : 860, py = (writing >= 0 ? y - 20 : y - 60) + 6 * Math.sin(t * 30);
  g.save(); g.translate(px, py); g.scale(0.62, 0.62);
  g.strokeStyle = "#241726"; g.lineWidth = 10; g.lineCap = "round";
  g.fillStyle = "#1c1c22"; g.beginPath(); g.moveTo(-6, 0); g.lineTo(6, 0); g.lineTo(150, -150); g.lineTo(138, -162); g.closePath(); g.fill();
  g.fillStyle = "#f7d2ad"; g.beginPath(); g.ellipse(120, -90, 85, 60, -0.7, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#e9dcc2"; g.beginPath(); g.moveTo(150, -40); g.lineTo(420, 120); g.lineTo(420, 320); g.lineTo(90, 30); g.closePath(); g.fill(); g.stroke();
  g.restore();
};
