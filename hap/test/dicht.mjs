// Het beest van dichtbij in verschillende standen, om het ontwerp te beoordelen.
import { createRequire } from "node:module"; import { mkdirSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright"); const map = new URL("../beelden/", import.meta.url).pathname; mkdirSync(map, { recursive: true });
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }); const p = await b.newPage({ viewport: { width: 1200, height: 420 } });
await p.goto("file://" + new URL("../../site/public/hap/app/index.html", import.meta.url).pathname); await p.waitForFunction(() => window.hap); await p.evaluate(() => { const w = hap.beeld; w.meet = () => {}; w.kwaliteit = 0; w.maat(w.b, w.h); }); // volle kwaliteit, ook op een trage testmachine
const beelden = await p.evaluate(() => {
  const uit = document.createElement("canvas"); uit.width = 1600; uit.height = 400; const x = uit.getContext("2d");
  hap.nieuw(5); hap.vooruit(0.2); hap.beeld.maat(400, 400);
  [[0, 0, 0], [0.7, 0.5, 0.5], [-0.8, 1, 1], [3.1, 0, 0]].forEach(([koers, bek, eind], i) => { const s = hap.spel, w = hap.beeld; s.beest.koers = koers; s.beest.bek = bek; for (let k = 0; k < 25; k++) { w.kijkV = 1.2; w.eind = 0; w.beest.knip = 1; w.teken(0.03, { ...s, beest: s.beest, dingen: [], zicht: 1.25, kan: 0, stap: 0, doel: null, vol: 0.4 }, true); } x.drawImage(w.r.domElement, i * 400, 0, 400, 400); });
  return uit.toDataURL("image/png");
});
(await import("node:fs")).writeFileSync(map + "dicht.png", Buffer.from(beelden.split(",")[1], "base64")); await b.close();
