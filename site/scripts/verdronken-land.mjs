// Zet Verdronken Land (repo nftaurelius/verdronken-land, privé) op de site: één zelfstandig HTML-bestand met een Content
// Security Policy die elk netwerkverkeer weigert.
//
//   npm ci && npm run build:online                       (in verdronken-land)
//   node scripts/verdronken-land.mjs <map van verdronken-land> [doelbestand]     (in site/)
//
// Standaard doel: public/verdronken-land/app/index.html. Pas dat bestand nooit met de hand aan. De versie in
// content/experimenten/2026-12-23-verdronken-land/ ligt vast en verandert niet mee.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const site = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const [bron, doel = path.join(site, "public/verdronken-land/app/index.html")] = process.argv.slice(2);
if (!bron) throw new Error("Geef de map van verdronken-land mee");
const lees = (f) => fs.readFileSync(path.join(bron, f), "utf8");

const CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; base-uri 'none'; form-action 'none'";
const vervang = (tekst, oud, nieuw) => {
  if (tekst.split(oud).length !== 2) throw new Error(`Niet precies één keer gevonden: ${oud}`);
  return tekst.replace(oud, () => nieuw);
};

let html = lees("packages/client/dist-online/index.html").replace(/\s*<meta name="claude:search"[^>]*>/, "");
html = vervang(html, "<head>", `<head>
<!--
Verdronken Land, een spel van AI Ontcijferd (aiontcijferd.be). Code: MIT, Copyright (c) 2026 Duncan Panis. Teksten: CC BY 4.0.
Bevat three.js (threejs.org):
${lees("node_modules/three/LICENSE").trim()}
-->`);
html = vervang(html, "<title>Verdronken Land</title>", `<meta http-equiv="Content-Security-Policy" content="${CSP}">
    <meta name="referrer" content="no-referrer">
    <link rel="canonical" href="https://aiontcijferd.be/lab/2026-12-23-verdronken-land">
    <title>Verdronken Land: een spel over eb en vloed | AI Ontcijferd</title>
    <meta name="description" content="Plunder de zeebodem bij eb, wees boven bij vloed, en bouw een dijk die je kinderen erven. Een prototype van AI Ontcijferd.">`);

const rest = html.replace(/<script[^>]*>[\s\S]*?<\/script>|<style>[\s\S]*?<\/style>/g, "").match(/(?:src|href)="(?!https:\/\/aiontcijferd|data:)[^"#]+"/g);
if (rest) throw new Error(`Er wijst nog iets naar buiten: ${rest.join(", ")}`);
fs.mkdirSync(path.dirname(doel), { recursive: true });
fs.writeFileSync(doel, html);
console.log(`${doel}: ${Math.round(html.length / 1024)} kB`);
