// Hoeveel rekentijd kost één beeld op de processor (zonder de grafische kaart)? En hoelang duurt het opstarten?
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }); const p = await b.newPage({ viewport: { width: 320, height: 240 } });
await p.goto("file://" + new URL("../../site/public/hap/app/index.html", import.meta.url).pathname); await p.waitForFunction(() => window.hap); await p.evaluate(() => hap.nieuw());
console.log(JSON.stringify(await p.evaluate(() => {
  const uit = {}, r = hap.beeld.r, echt = r.render; let t = performance.now(); hap.nieuw(4); uit.nieuweRonde = +(performance.now() - t).toFixed(1);
  hap.bot("vlot"); hap.vooruit(0.1, false); const meet = (n, f) => { const l = []; for (let i = 0; i < n; i++) { const a = performance.now(); f(); l.push(performance.now() - a); } l.sort((x, y) => x - y); return `mediaan ${l[n >> 1].toFixed(2)} ms, p99 ${l[Math.floor(n * 0.99)].toFixed(2)} ms`; };
  r.render = () => {};
  for (const s of [5, 35, 70, 105]) { while (hap.spel.tijd < s) hap.vooruit(0.5, false); uit[s + " s spelregels"] = meet(200, () => hap.spel.stapje(1 / 60, { x: 0.5, z: 0.5 })); uit[s + " s beeldvoorbereiding"] = meet(200, () => hap.beeld.teken(1 / 60, hap.spel, false)); r.render = echt; hap.beeld.teken(0.016, hap.spel, false); uit[s + " s driehoeken/tekenopdrachten"] = (hap.beeld.lens.info || r.info.render).triangles + " / " + (hap.beeld.lens.info || r.info.render).calls; r.render = () => {}; }
  return uit;
}), null, 1)); await b.close();
