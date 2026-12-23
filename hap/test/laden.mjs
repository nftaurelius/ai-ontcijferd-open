// Waar gaat de laadtijd heen? Splitst rekenwerk (modellen, texturen, dorp) van het eerste beeld. node test/laden.mjs
import { build } from "esbuild"; import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"), src = new URL("../src/", import.meta.url).pathname;
const { outputFiles } = await build({ stdin: { contents: `export * as V from "${src}vormen.js"; export * as S from "${src}stoffen.js"; export { Spel } from "${src}spel.js"; export { Weergave } from "${src}weergave.js"; export { Beest } from "${src}beest.js";`, resolveDir: src }, bundle: true, write: false, format: "iife", globalName: "G", minify: true });
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: 640, height: 400 } }); p.on("pageerror", (e) => console.log("FOUT", e.message));
await p.setContent("<canvas id=d></canvas>"); await p.addScriptTag({ content: outputFiles[0].text });
console.log(await p.evaluate(() => { const r = {}, t = (n, f) => { const a = performance.now(), u = f(); r[n] = Math.round(performance.now() - a); return u; };
  t("modellen", () => G.V.maakVormen()); for (const s of Object.keys(G.S.SOORT)) t("textuur " + s, () => { const c = G.S.doek(G.S.PX, G.S.SOORT[s][1]); c.getContext("2d").getImageData(0, 0, 1, 1); });
  t("beest", () => new G.Beest()); const q = t("dorp", () => new G.Spel(3)); const w = t("weergave (alles samen, zonder tekenen)", () => new G.Weergave(document.getElementById("d"))); w.maat(640, 400); w.nieuw(q); t("eerste beeld", () => { w.teken(0.01, q, true); w.r.getContext().finish(); }); t("tweede beeld", () => { w.teken(0.01, q, true); w.r.getContext().finish(); }); return r; })); await b.close();
