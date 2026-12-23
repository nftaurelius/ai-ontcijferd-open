// De kamer lokaal draaien, met de echte code in de simulator van Cloudflare, plus een gewone webserver voor de proefbouw.
// Eenmalig: npm i --no-save miniflare@4   Daarna: node server/lokaal.mjs [bestand.html]
import { createRequire } from "node:module"; import { createServer } from "node:http"; import { readFileSync } from "node:fs"; import path from "node:path";
const hier = path.dirname(new URL(import.meta.url).pathname), { Miniflare } = createRequire(process.env.MINIFLARE || import.meta.url)("miniflare");
const mf = new Miniflare({ modules: true, script: readFileSync(path.join(hier, "kamer.js"), "utf8"), compatibilityDate: "2026-06-01", port: 8787, host: "127.0.0.1", bindings: { LOKAAL: "ja" }, durableObjects: { KAMER: { className: "Kamer", useSQLite: true } } });
await mf.ready; const doel = process.argv[2] || path.join(hier, "../beelden/proef.html");
createServer((q, a) => { a.setHeader("Content-Type", "text/html; charset=utf-8"); a.end(readFileSync(doel)); }).listen(8080, () => console.log("klaar: http://localhost:8080"));
