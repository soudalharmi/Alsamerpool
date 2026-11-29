import * as THREE from "three";
import { Engine, Card } from "../src/engine";
import { buildSet } from "../src/world";
import { drawGulf, OWNER, ASSIST, CUSTOMER } from "../src/lib/gulf";
(async () => {
  await (document as any).fonts.ready;
  const canvas = document.getElementById("c") as HTMLCanvasElement;
  const scale = parseFloat(new URLSearchParams(location.search).get("s") || "1");
  const e = new Engine(canvas, scale);
  const set = buildSet(); e.scene.add(set.root);
  const a = new Card(e.scene), b = new Card(e.scene), c = new Card(e.scene, 2, 0.94);
  (window as any).renderAt = (t: number) => {
    e.cam.position.set(1.2 + t * 0.1, 1.45, 2.8); e.cam.lookAt(0.3, 1.1, -1.2); e.cam.fov = 40; e.cam.updateProjectionMatrix();
    a.draw((p) => drawGulf(p, OWNER, { expr: "smile", R: { a: "explain" }, talk: 0.5 * (1 + Math.sin(t * 9)) / 2 }));
    b.draw((p) => drawGulf(p, CUSTOMER, { expr: "smile_closed", L: { a: "offer" }, R: { a: "offer" }, propL: "box_open" }));
    c.draw((p) => drawGulf(p, ASSIST, { expr: "nervous", L: { a: "hold_up" }, propL: "photos", R: { a: "write" }, propR: "pen" }));
    a.place(0.25, 0, -2.1, e.cam); b.place(1.3, 0, -0.6, e.cam); c.place(-1.0, 0, -1.0, e.cam);
    e.lens.focus = 3.6; e.lens.cInf = 10;
    e.render();
  };
  (window as any).ready = true;
})();
