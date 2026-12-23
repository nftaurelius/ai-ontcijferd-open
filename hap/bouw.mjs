// Bouwt Hap tot één zelfstandig HTML-bestand: node bouw.mjs
import { build } from "esbuild";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const hier = path.dirname(fileURLToPath(import.meta.url));
// Proefbouw: HAP_SERVER=ws://localhost:8787 node bouw.mjs /pad/naar/proef.html
const doel = process.argv[2] ? path.resolve(process.argv[2]) : path.join(hier, "../site/public/hap/app/index.html");
// Versie, datum en het adres voor samen spelen staan op één plek; de site leest hetzelfde bestand.
const config = JSON.parse(await readFile(path.join(hier, "../site/src/tools/hap/config.json"), "utf8"));
const server = process.env.HAP_SERVER ?? config.samenSpelen.adres;
const { outputFiles } = await build({ entryPoints: [path.join(hier, "src/main.js")], bundle: true, minify: true, format: "iife", target: "es2020", write: false, legalComments: "none", charset: "utf8", define: { __HAP_SERVER__: JSON.stringify(server) } });
const licentie = (await readFile(path.join(hier, "node_modules/three/LICENSE"), "utf8")).trim();
const kop = `/*!\nHap, een spel van AI Ontcijferd (aiontcijferd.be). Code: MIT, Copyright (c) 2026 Duncan Panis. Teksten: CC BY 4.0.\nLeesbare broncode: map hap/ in de repo.\n\nBevat three.js (threejs.org):\n${licentie}\n*/\n`;
const code = kop + outputFiles[0].text.replace(/<\/script/gi, "<\\/script").replace(/<!--/g, "<\\!--");
let html = await readFile(path.join(hier, "src/index.html"), "utf8");
html = html.replace("/*STIJL*/", () => "");
const stijl = await readFile(path.join(hier, "src/stijl.css"), "utf8");
html = html.replace("<style>\n\n</style>", () => `<style>\n${stijl}</style>`).replace("/*CODE*/", () => code).replace("/*CONFIG*/", () => JSON.stringify(config).replace(/<\//g, "<\\/"));
if (server) html = html.replace("default-src 'none';", () => `default-src 'none'; connect-src ${server};`); // zonder server blijft alle netwerkverkeer verboden
await mkdir(path.dirname(doel), { recursive: true });
await writeFile(doel, html);
const kb = Buffer.byteLength(html) / 1024;
console.log(`${path.relative(path.join(hier, ".."), doel)}: ${kb.toFixed(0)} KB`);
if (kb > 3000) { console.error("Te groot: de grens is 3 MB."); process.exit(1); }
