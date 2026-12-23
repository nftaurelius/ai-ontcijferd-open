// De beesten naast elkaar in het dorp, en de nieuwe gebouwen. node test/ontmoeting.mjs
import { createRequire } from "node:module"; const { chromium } = createRequire(import.meta.url)("playwright"), map = new URL("../beelden/", import.meta.url).pathname;
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: 1200, height: 675 } }); p.on("pageerror", (e) => console.log("FOUT", e.message)); p.on("console", (m) => { if (m.type() === "error") console.log(m.text().slice(0, 500)); });
await p.goto("file://" + new URL("../../site/public/hap/app/index.html", import.meta.url).pathname); await p.waitForFunction(() => window.hap); await p.evaluate(() => { hap.beeld.meet = () => {}; });
const zet = (stappen, x, z) => p.evaluate(([st, x, z]) => { hap.nieuw(5); hap.vooruit(0.05, false); const s = hap.spel; s.tijd = 40; s.beesten.forEach((b, i) => { b.stap = st[i]; b.r = 0.3 * 1.6 ** b.stap; b.brein = null; b.stuur = { x: 0, z: 0 }; b.koers = 0.3 - i * 0.25; }); const r = s.beest.r; [[0, 0], [2.9, -1.2], [-2.8, 0.6], [2.4, 2.3]].forEach(([dx, dz], i) => { const b = s.beesten[i]; b.x = x + dx * r; b.z = z + dz * r; }); s.dingen = s.dingen.filter((d) => s.beesten.every((b) => Math.hypot(d.x - b.x, d.z - b.z) > b.r * 1.6 + d.s.rad)); s.baas = false; hap.beeld.nieuw(s); hap.bot(null); const e = s.stapje; s.stapje = () => {}; hap.vooruit(1.1); hap.vooruit(0.01); }, [stappen, x, z]);
await p.keyboard.down("ArrowDown"); await p.waitForTimeout(100); await p.keyboard.up("ArrowDown");
await zet([4, 5, 3, 4], 0, 14); await p.screenshot({ path: map + "ontmoeting.png" });
await zet([6, 6, 6, 6], -14, -118); await p.screenshot({ path: map + "kasteel.png" });
await zet([6, 5, 5, 5], 72, -24); await p.screenshot({ path: map + "sluis.png" });
await zet([6, 5, 5, 5], -132, 4); await p.screenshot({ path: map + "watertoren.png" });
await b.close();
