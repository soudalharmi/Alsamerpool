import { Pen } from "../src/lib/toon";
import { drawGulf, OWNER, ASSIST, CUSTOMER, DRIVER, ACCOUNT, Who, GulfOpts } from "../src/lib/gulf";
const list: [Who, GulfOpts][] = [
  [OWNER, { expr: "smile", R: { a: "explain" } }],
  [ASSIST, { expr: "nervous", L: { a: "hold_up" }, propL: "photos", R: { a: "write" }, propR: "pen", talk: 0.6 }],
  [CUSTOMER, { expr: "smile_closed", L: { a: "offer" }, R: { a: "offer" }, propL: "box_open" }],
  [DRIVER, { expr: "grin", R: { a: "phone" }, propR: "phone" }],
  [ACCOUNT, { expr: "neutral", L: { a: "cross" }, R: { a: "cross" } }],
  [OWNER, { expr: "pained", R: { a: "facepalm" } , L: {a:"hip"}}],
  [ASSIST, { expr: "shock", L: { a: "hands_up" }, R: { a: "hands_up" }, glassesOff: 0.6, talk: 0.9 }],
  [OWNER, { expr: "laugh", L: { a: "hands_up" }, R: { a: "hands_up" }, talk: 0.5 }],
];
(async () => {
  await (document as any).fonts.ready;
  const c = document.createElement("canvas"); c.width = 2400; c.height = 2000; document.body.appendChild(c);
  const g = c.getContext("2d")!; g.fillStyle = "#cfe3f2"; g.fillRect(0, 0, 2400, 2000);
  list.forEach(([w, o], i) => { g.save(); g.translate((i % 4) * 600, Math.floor(i / 4) * 1000); drawGulf(new Pen(g), w, o); g.restore(); });
  (window as any).done = true;
})();
