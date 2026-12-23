// Een beeldreeks rond een groeisprong, om te zien of die lekker leest.
import { createRequire } from "node:module"; import { writeFileSync, mkdirSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright"); const map = new URL("../beelden/", import.meta.url).pathname; mkdirSync(map, { recursive: true });
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }); const p = await b.newPage({ viewport: { width: 640, height: 400 } });
await p.goto("file://" + new URL("../../site/public/hap/app/index.html", import.meta.url).pathname); await p.waitForFunction(() => window.hap); await p.evaluate(() => { const w = hap.beeld; w.meet = () => {}; w.kwaliteit = 0; w.maat(w.b, w.h); }); // volle kwaliteit, ook op een trage testmachine
const u = await p.evaluate((stap) => {
  hap.nieuw(77); hap.bot("vlot"); while (hap.spel.beest.stap < stap) hap.vooruit(1 / 60, false); { const w = hap.beeld, q = hap.spel.beest; w.kx = q.x; w.kz = q.z; w.kijkV = hap.spel.zicht / 1.6; w.golfT = 0; w.sprong.t = w.klok; } hap.vooruit(0.02);
  const d = document.createElement("canvas"); d.width = 1920; d.height = 1200; const x = d.getContext("2d");
  for (let i = 0; i < 9; i++) { hap.vooruit(0.11); x.drawImage(hap.beeld.r.domElement, (i % 3) * 640, ((i / 3) | 0) * 400, 640, 400); }
  return d.toDataURL("image/jpeg", 0.9);
}, Number(process.argv[2] || 3)); writeFileSync(map + "sprong.jpg", Buffer.from(u.split(",")[1], "base64")); await b.close();
