// AL CONTROL — the iOS app announcement (≤ 19 s). أبو راشد with his iPhone; the app's real home screen (al-control-ios:
// app/(app)/index.tsx — «مرحباً …», «مدير المزاد», «بحث سريع: كود، فاتورة، اسم، جوال», the shortcut icons from src/nav.ts,
// dashboard cards from src/tiles.ts, the tab bar from app/(app)/_layout.tsx). No App Store button. Figures illustrative.
import * as THREE from "three";
import { Engine, Card } from "./engine";
import { buildSet } from "./world";
import { addEp7 } from "./world7";
import { drawGulf, OWNER, GulfOpts } from "./lib/gulf";
import { loadUiAssets, FONT } from "./ui";
import VO from "./vo11.json";

const VD = VO as Record<string, { dur: number; env: number[] }>;
export const T0: Record<string, number> = { n1: 0.35 };
T0.n2 = T0.n1 + VD.n1.dur + 0.35;
const S2 = T0.n2 - 0.2, S3 = T0.n2 + VD.n2.dur + 0.3;
T0.o1 = S3 + 0.3;
export const CLIP_AT = T0.o1 + VD.o1.dur + 0.5;
export const TOTAL = CLIP_AT + 106 / 30 + 0.4;
const B = { PUSH: 0.1, SCREEN: 1.9, S2, S3, CTA1: T0.o1 + 1.05, CTA2: T0.o1 + 2.65 };

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const P = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const eo = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const talkOf = (id: string, t: number) => { const a = VD[id], s = t - T0[id]; if (!a || s < 0 || s > a.dur) return 0; const i = Math.floor(s * 30); return clamp01((a.env[Math.min(i, a.env.length - 1)] ?? 0) * 1.1); };

// ---------------- the iPhone app's home screen ----------------
const TEAL = "#0f766e";
const drawHome = (g: CanvasRenderingContext2D, t: number, scroll: number) => {
  g.setTransform(2, 0, 0, 2, 0, 0); const W = 390;
  const tx = (s: string, x: number, y: number, px: number, col = "#1c1c1e", w = 400, al: CanvasTextAlign = "right", dir: CanvasDirection = "rtl") => { g.font = FONT(w, px); g.fillStyle = col; g.textAlign = al; g.direction = dir; g.textBaseline = "middle"; g.fillText(s, x, y); };
  const rr = (x: number, y: number, w: number, h: number, r: number, f: string, st?: string) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = f; g.fill(); if (st) { g.strokeStyle = st; g.lineWidth = 1.5; g.stroke(); } };
  g.fillStyle = "#f2f2f7"; g.fillRect(0, 0, W, 844);
  tx("9:41", 34, 22, 15, "#1c1c1e", 700, "left", "ltr");
  g.save(); g.translate(0, -scroll);
  tx("مرحباً بو راشد", W - 16, 82, 28, "#1c1c1e", 700); tx("مدير المزاد", W - 16, 114, 14, "#6e6e73");
  g.fillStyle = "#ffffff"; g.beginPath(); g.arc(36, 96, 20, 0, 7); g.fill(); tx("✉", 36, 97, 17, TEAL, 400, "center", "ltr");
  rr(16, 140, W - 32, 44, 12, "#ffffff", "#e5e5ea"); tx("بحث سريع: كود، فاتورة، اسم، جوال", W - 32, 162, 14, "#8e8e93");
  const Q: [string, string][] = [["المزاد", "#d70015"], ["الجلسات", "#5856d6"], ["الفواتير", "#34c759"], ["المسابيح", "#af52de"], ["العملاء", "#30b0c7"], ["التقارير", "#ff9500"], ["تذكيرات الدفع", "#ff2d55"], ["الإعدادات", "#8e8e93"]];
  Q.forEach(([l, c], i) => { const col = i % 4, row = Math.floor(i / 4), cx = W - 16 - (W - 32) / 8 - col * ((W - 32) / 4), cy = 230 + row * 86;
    rr(cx - 26, cy - 26, 52, 52, 14, c); g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.arc(cx, cy, 9, 0, 7); g.fill(); tx(l, cx, cy + 42, 12, "#1c1c1e", 500, "center"); });
  const tiles: [string, string, string][] = [["مبيعات اليوم", "3", "4,200 د.إ"], ["فواتير غير مسددة", "5", "6,350 د.إ"], ["مسابيح في المخزون", "42", "مستلمة لم تُبع"], ["الجلسة القادمة", "الخميس", "9:00 م · 18 مسباح"], ["عارضون بانتظار الدفع", "4", "3,100 د.إ"], ["مبيعات الشهر", "48", "62,400 د.إ"]];
  tiles.forEach(([a, b, c], i) => { const col = i % 2, row = Math.floor(i / 2), x = col ? 16 : W / 2 + 4, y = 420 + row * 122, w = W / 2 - 20;
    rr(x, y, w, 110, 16, "#ffffff"); tx(a, x + w - 14, y + 24, 13, "#1c1c1e", 600); tx(b, x + w - 14, y + 62, 26, TEAL, 700, "right", /^[0-9]/.test(b) ? "ltr" : "rtl"); tx(c, x + w - 14, y + 92, 12, "#6e6e73"); });
  g.restore();
  // tab bar
  g.fillStyle = "rgba(249,249,249,.96)"; g.fillRect(0, 760, W, 84); g.fillStyle = "#e5e5ea"; g.fillRect(0, 760, W, 1);
  ["الرئيسية", "المزاد", "الفواتير", "المسابيح", "المزيد"].forEach((l, i) => { const x = W - 39 - i * 78, on = i === 0;
    rr(x - 11, 774, 22, 20, 6, on ? TEAL : "#c7c7cc"); tx(l, x, 808, 11, on ? TEAL : "#8e8e93", on ? 700 : 400, "center"); });
  void t;
};

async function main() {
  await (document as any).fonts.ready; await loadUiAssets();
  const scale = parseFloat(new URLSearchParams(location.search).get("s") || "1");
  const e = new Engine(document.getElementById("c") as HTMLCanvasElement, scale);
  const set = buildSet(); const x7 = addEp7(set, { desk: true }); e.scene.add(set.root); set.root.updateMatrixWorld(true);
  (x7.board.mesh.parent as THREE.Object3D).visible = false;
  const owner = new Card(e.scene); owner.rim = { col: "#fff1d6", dx: -4, dy: -3 };
  const OC = V(1.95, 0, -0.22);
  type Key = { t: number; dur?: number; cut?: boolean; pos: THREE.Vector3; look: THREE.Vector3; fov: number; cInf: number };
  const KEYS: Key[] = [
    { t: 0, pos: V(1.55, 1.5, 1.7), look: V(1.95, 1.22, -0.2), fov: 44, cInf: 6 },
    { t: B.PUSH, dur: B.SCREEN - B.PUSH + 0.2, pos: V(2.0, 1.22, 0.55), look: V(2.08, 1.13, -0.2), fov: 30, cInf: 16 },
    { t: B.S3, cut: true, pos: V(1.62, 1.45, 1.45), look: V(2.2, 1.24, -0.2), fov: 44, cInf: 8 },
  ];
  const camAt = (t: number) => {
    let pos = KEYS[0].pos.clone(), look = KEYS[0].look.clone(), fov = KEYS[0].fov, cInf = KEYS[0].cInf;
    for (const k of KEYS.slice(1)) { if (t < k.t) break; const g = k.cut ? 1 : glide((t - k.t) / (k.dur ?? 0.8)); pos.lerp(k.pos, g); look.lerp(k.look, g); fov = lerp(fov, k.fov, g); cInf = lerp(cInf, k.cInf, g); }
    return { pos, look, fov, cInf };
  };
  const $ = (id: string) => document.getElementById(id)!;
  const phone = $("phone"), PG = ($("phonec") as HTMLCanvasElement).getContext("2d")!;

  (window as any).renderAt = (t: number) => {
    const c = camAt(t);
    e.cam.position.copy(c.pos); e.cam.up.set(0, 1, 0); e.cam.lookAt(c.look); e.cam.fov = c.fov; e.cam.updateProjectionMatrix();
    e.lens.focus = Math.max(0.3, c.pos.distanceTo(c.look)); e.lens.cInf = c.cInf;
    const o: GulfOpts = { expr: t < B.S3 ? "smile_closed" : "grin", talk: talkOf("o1", t), blink: (t % 2.4) < 0.12 ? 1 : 0, facing: 0, L: { a: t >= B.S3 ? "explain" : "hip" }, R: { a: t >= B.S3 ? "hold_up" : "phone" }, propR: "phone" };
    owner.draw((p: any) => drawGulf(p, OWNER, o)); owner.place(OC.x, 0, OC.z, e.cam, !(t >= B.SCREEN + 0.25 && t < B.S3));
    e.render();
    // the phone: grows out of his hand (scene 1), the premium close-up (scene 2), beside him (scene 3)
    drawHome(PG, t, t < B.S2 ? 0 : 140 * glide(P(t, B.S2 + 1.6, B.S2 + 3.0)));
    let op = 0, tf = "";
    if (t >= B.SCREEN && t < B.S2) { const k = eo(P(t, B.SCREEN, B.SCREEN + 0.45)); op = k; tf = `translate(-50%,-50%) scale(${lerp(0.25, 1, k)})`; }
    else if (t >= B.S2 && t < B.S3) { const u = P(t, B.S2, B.S3); op = 1; tf = `translate(-50%,-50%) perspective(1600px) rotateY(${lerp(24, -10, glide(u))}deg) rotateX(${lerp(6, 2, u)}deg) scale(${lerp(0.96, 1.06, u)})`; }
    else if (t >= B.S3 && t < CLIP_AT) { const k = eo(P(t, B.S3, B.S3 + 0.4)); op = k; tf = `translate(-50%,-50%) translate(${lerp(0, 230, k)}px,${lerp(0, -120, k)}px) scale(${lerp(1, 0.52, k)}) rotate(${lerp(0, -4, k)}deg)`; }
    phone.style.opacity = String(op); phone.style.transform = tf;
    $("bg2").style.opacity = String(t >= B.S2 && t < B.S3 ? eo(P(t, B.S2, B.S2 + 0.3)) : 0);
    $("gloss").style.transform = `translateX(${lerp(-900, 900, P(t, B.S2 + 0.3, B.S2 + 1.4))}px) rotate(20deg)`;
    $("t1").style.opacity = String(eo(P(t, 0.5, 0.85)) * (1 - P(t, B.S2 - 0.2, B.S2)));
    $("t2").style.opacity = String(eo(P(t, B.S2 + 0.5, B.S2 + 0.85)) * (1 - P(t, B.S3 - 0.15, B.S3)));
    $("cta1").style.opacity = String(eo(P(t, B.CTA1, B.CTA1 + 0.3))); $("cta1").style.transform = `translateX(${(1 - eo(P(t, B.CTA1, B.CTA1 + 0.3))) * 80}px)`;
    $("cta2").style.opacity = String(eo(P(t, B.CTA2, B.CTA2 + 0.3))); $("cta2").style.transform = `translateX(${(1 - eo(P(t, B.CTA2, B.CTA2 + 0.3))) * 80}px)`;
    $("ctas").style.opacity = t < CLIP_AT ? "1" : "0";
  };
  (window as any).TOTAL = TOTAL; (window as any).CLIP_AT = CLIP_AT; (window as any).T0 = T0; (window as any).B = B; (window as any).ready = true;
}
main();
