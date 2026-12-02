// Renderer + post chain (same order as the bridge short): world ink -> lens blur (pre, main) -> bloom -> Neutral tone
// map -> grade. Character cards are camera-facing Lambert billboards lit by cardShade, drawn every frame on Canvas2D.
import * as THREE from "three";
import { EffectComposer, RenderPass, EffectPass, BloomEffect, ToneMappingEffect, ToneMappingMode, BlendFunction } from "postprocessing";
import { InkPass, NOINK, noInkFallback } from "./lib/ink";
import { LensBlur } from "./lib/lensblur";
import { GradeEffect, GRADES } from "./lib/grade";
import { cardShade, blobMaterial, CARD_K } from "./lib/cardshade";
import { Pen } from "./lib/toon";

export const SU = 0.00216; // metres per design unit (1000 units = 2.16 m), as in the bridge short
export const W = 1080, H = 1920;

export class Engine {
  renderer: THREE.WebGLRenderer; scene = new THREE.Scene(); cam: THREE.PerspectiveCamera; composer: EffectComposer;
  lens: LensBlur; grade: GradeEffect; bloom: BloomEffect; ink: InkPass;
  constructor(canvas: HTMLCanvasElement, scale = 1) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: false, stencil: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
    r.setPixelRatio(1); r.setSize(Math.round(W * scale), Math.round(H * scale), false);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NoToneMapping;
    this.renderer = r;
    this.cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 200);
    this.scene.background = new THREE.Color(0x2a2030);
    this.composer = new EffectComposer(r, { frameBufferType: THREE.HalfFloatType, multisampling: 2 });
    this.composer.addPass(new RenderPass(this.scene, this.cam));
    this.ink = new InkPass(this.scene, this.cam, { widthNear: 4.6, widthFar: 3.0, distNear: 1.5, distFar: 12, fadeNear: 40, fadeFar: 80 });
    this.composer.addPass(this.ink);
    this.lens = new LensBlur({ maxCoC: 24, nearScale: 1.2 });
    this.composer.addPass(new EffectPass(this.cam, this.lens.pre));
    this.composer.addPass(new EffectPass(this.cam, this.lens.main));
    this.bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.55, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
    this.grade = new GradeEffect(GRADES.golden, 0.85);
    this.composer.addPass(new EffectPass(this.cam, this.bloom, new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), this.grade));
    this.composer.setSize(Math.round(W * scale), Math.round(H * scale));
    CARD_K.uPx.value = (H * scale) / 1920;
  }
  render() { noInkFallback(this.scene); this.composer.render(); }
}

/** a character / effect card: 600 x 1000 design units drawn on a 2x canvas, feet at the origin */
export class Card {
  mesh: THREE.Mesh; tex: THREE.CanvasTexture; g: CanvasRenderingContext2D; c: HTMLCanvasElement; shadow: THREE.Mesh; k: number;
  constructor(scene: THREE.Object3D, k = 2, scaleM = 1, lit = true) {
    this.k = k;
    const c = document.createElement("canvas"); c.width = 600 * k; c.height = 1000 * k; this.c = c;
    this.g = c.getContext("2d")!;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; this.tex = t;
    const w = 600 * SU * scaleM, h = 1000 * SU * scaleM;
    const geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2 - 25 * SU * scaleM, 0);
    const m = lit ? cardShade(new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide }))
      : new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, m);
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
    this.mesh.castShadow = true; this.mesh.layers.set(NOINK);
    // soft contact shadow under the feet (multiplies the floor)
    const sc = document.createElement("canvas"); sc.width = sc.height = 128; const sg = sc.getContext("2d")!;
    const gr = sg.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, "rgba(150,132,165,1)"); gr.addColorStop(1, "rgba(255,255,255,1)");
    sg.fillStyle = gr; sg.fillRect(0, 0, 128, 128);
    const st = new THREE.CanvasTexture(sc);
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.75 * scaleM, 0.32 * scaleM), blobMaterial(st));
    this.shadow.rotation.x = -Math.PI / 2; this.shadow.position.y = 0.012; this.shadow.layers.set(NOINK);
    scene.add(this.mesh, this.shadow);
  }
  /** optional rim light (episode 9): a thin warm edge on the lamp side, made from the drawing's own silhouette */
  rim: { col: string; dx: number; dy: number } | null = null;
  private tmp: HTMLCanvasElement | null = null;
  draw(fn: (p: Pen) => void) {
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.c.width, this.c.height);
    if (!this.rim) { g.setTransform(this.k, 0, 0, this.k, 0, 0); fn(new Pen(g)); this.tex.needsUpdate = true; return; }
    if (!this.tmp) { this.tmp = document.createElement("canvas"); this.tmp.width = this.c.width; this.tmp.height = this.c.height; }
    const tg = this.tmp.getContext("2d")!; tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalCompositeOperation = "source-over"; tg.clearRect(0, 0, this.tmp.width, this.tmp.height);
    tg.setTransform(this.k, 0, 0, this.k, 0, 0); fn(new Pen(tg)); tg.setTransform(1, 0, 0, 1, 0, 0);
    // silhouette in the rim colour, offset toward the light, under the drawing
    g.drawImage(this.tmp, this.rim.dx * this.k, this.rim.dy * this.k);
    g.globalCompositeOperation = "source-in"; g.fillStyle = this.rim.col; g.fillRect(0, 0, this.c.width, this.c.height);
    g.globalCompositeOperation = "source-over"; g.drawImage(this.tmp, 0, 0);
    this.tex.needsUpdate = true;
  }
  place(x: number, y: number, z: number, cam: THREE.Camera, visible = true, yawOff = 0) {
    this.mesh.visible = this.shadow.visible = visible;
    this.mesh.position.set(x, y, z); this.shadow.position.set(x, y + 0.012, z + 0.02);
    this.shadow.visible = visible && y < 0.05;
    this.mesh.rotation.y = Math.atan2(cam.position.x - x, cam.position.z - z) + yawOff;
  }
}
