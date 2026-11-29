import { loadUiAssets, drawIntake, drawBoard, drawAssistant, drawReports, drawLive, drawDelivery } from "../src/ui";
(async () => {
  await loadUiAssets();
  const c = document.createElement("canvas"); c.width = 3200; c.height = 3000; document.body.appendChild(c);
  const g = c.getContext("2d")!; g.fillStyle = "#333"; g.fillRect(0, 0, 3200, 3000);
  const at = (x: number, y: number, fn: () => void) => { g.save(); g.translate(x, y); fn(); g.restore(); };
  at(0, 0, () => drawIntake(g, { photo: 1, typing: 0.7, press: 0, saved: 0, t: 0 }));
  at(1600, 0, () => drawIntake(g, { photo: 1, typing: 1, press: 1, saved: 1, t: 0 }));
  at(0, 1000, () => drawBoard(g, { buyer: 1, price: 0.6, press: 0, sold: 0, invoice: 0, t: 0 }));
  at(1600, 1000, () => drawAssistant(g, { typed: 1, sent: 1, think: 1, answer: 1, t: 0 }));
  at(0, 2000, () => drawReports(g));
  at(1600, 2000, () => { drawLive(g, 3, 1); g.translate(560, 0); drawDelivery(g, 1); });
  (window as any).done = true;
})();
