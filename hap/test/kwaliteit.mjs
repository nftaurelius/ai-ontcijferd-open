// Kiest het spel de juiste kwaliteit? Voert verzonnen beeldtijden aan de regeling, zonder te tekenen.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: 320, height: 240 } });
await p.goto("file://" + new URL("../../site/public/hap/app/index.html", import.meta.url).pathname); await p.waitForFunction(() => window.hap); await p.evaluate(() => hap.nieuw());
const u = await p.evaluate(() => { const w = hap.beeld, echt = Object.getPrototypeOf(w).meet, uit = {};
  const proef = (naam, wacht, reeks) => { const s = { kwaliteit: 0, b: 320, h: 240, maat() {} }; for (const dt of reeks) echt.call(s, dt); uit[naam] = [s.kwaliteit, wacht]; };
  const n = (s, fps) => Array(Math.round(s * fps)).fill(1 / fps);
  proef("60 beelden per seconde", 0, n(20, 60)); proef("hapering van 0,75 s bij de start, dan 60", 0, [0.75, 0.3, ...n(20, 60)]); proef("60 met om de 2 s een hapering", 0, Array(10).fill([...n(2, 60), 0.15]).flat()); proef("tabwissel", 0, [...n(3, 60), 5, ...n(3, 60)]);
  proef("30 beelden: één stap omlaag na 2,5 s", 1, n(2.5, 30)); proef("12 beelden: twee stappen omlaag na 2,5 s", 2, n(2.5, 12)); proef("12 beelden, 10 s: laagste stand", 3, n(10, 12)); return uit; });
let fout = 0; for (const [k, [is, moet]] of Object.entries(u)) { if (is !== moet) fout++; console.log(is === moet ? "ok  " : "FOUT", k, is, is === moet ? "" : `(verwacht ${moet})`); } await b.close(); process.exit(fout ? 1 : 0);
