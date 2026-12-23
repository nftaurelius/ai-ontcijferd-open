// Speelt een ronde in een echte browser en neemt schermafbeeldingen.
// node test/beelden.mjs [laptop|telefoon] [vlot|gewoon|beginner] [zaad] [seconden,...]
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const [scherm = "laptop", aard = "gewoon", zaad = "11", lijst = "0,10,30,60,90,105,120"] = process.argv.slice(2);
const map = new URL("../beelden/", import.meta.url).pathname; mkdirSync(map, { recursive: true });
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await b.newPage(scherm === "telefoon" ? { deviceScaleFactor: +(process.env.SCHERP || 1), viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { deviceScaleFactor: +(process.env.SCHERP || 1), viewport: { width: 1366, height: 768 } });
p.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !m.text().includes("ReadPixels")) console.log("console:", m.text().slice(0, 300)); }); p.on("pageerror", (e) => console.log("FOUT", e.message));
await p.goto("file://" + new URL("../../site/public/hap/app/index.html", import.meta.url).pathname); await p.waitForFunction(() => window.hap); await p.evaluate(() => { const w = hap.beeld; w.meet = () => {}; w.kwaliteit = 0; w.maat(w.b, w.h); }); // volle kwaliteit, ook op een trage testmachine
await p.evaluate((z) => { hap.nieuw(z); hap.vooruit(0.3); }, +zaad);
let nu = 0;
for (const s of lijst.split(",").map(Number)) {
  if (s > nu) { await p.evaluate(([d, a]) => { if (!hap.actief) { hap.bot(a); hap.actief = 1; } hap.vooruit(d); }, [s - nu, aard]); nu = s; }
  if (s >= 120) await p.evaluate(() => { while (!hap.spel.klaar) hap.vooruit(0.3); hap.vooruit(2.5); });
  const info = await p.evaluate(() => ({ t: hap.spel.tijd.toFixed(1), stap: hap.spel.beest.stap, vol: hap.spel.vol.toFixed(2), happen: hap.spel.happen, tris: (hap.beeld.lens.info ?? hap.beeld.r.info.render).triangles, calls: (hap.beeld.lens.info ?? hap.beeld.r.info.render).calls }));
  await p.waitForTimeout(400); await p.screenshot({ path: `${map}${scherm}-${s}.png` }); console.log(s, JSON.stringify(info));
}
await b.close();
