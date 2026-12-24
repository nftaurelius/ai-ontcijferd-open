// Zet Takeoff (repo nftaurelius/AI-race-simulator) om in één zelfstandig HTML-bestand voor de site: alle code, de opmaak
// en de lettertypes erin, en een Content Security Policy die elk netwerkverkeer weigert.
//
//   npm i --no-save @fontsource/saira-condensed @fontsource/saira-semi-condensed     (in site/)
//   node scripts/takeoff.mjs <map van AI-race-simulator> [doelbestand]
//
// Standaard doel: public/takeoff/app/index.html. Pas dat bestand nooit met de hand aan. De versie in
// content/experimenten/2026-12-23-takeoff/ ligt vast en verandert niet mee.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const site = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const [bron, doel = path.join(site, "public/takeoff/app/index.html")] = process.argv.slice(2);
if (!bron) throw new Error("Geef de map van AI-race-simulator mee");
const lees = (f) => fs.readFileSync(path.join(bron, f), "utf8");

const lettertypes = [["saira-condensed", "Saira Condensed", [600, 700, 800]], ["saira-semi-condensed", "Saira Semi Condensed", [400, 500, 600, 700]]]
  .flatMap(([pakket, naam, diktes]) => diktes.map((d) => {
    const b = fs.readFileSync(path.join(site, "node_modules/@fontsource", pakket, `files/${pakket}-latin-${d}-normal.woff2`)).toString("base64");
    return `@font-face{font-family:"${naam}";font-weight:${d};font-display:swap;src:url(data:font/woff2;base64,${b}) format("woff2")}`;
  })).join("\n");

const CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; base-uri 'none'; form-action 'none'";
const kop = `<!--
Takeoff, een spel van AI Ontcijferd (aiontcijferd.be). Code: MIT, Copyright (c) 2026 Duncan Panis. Teksten: CC BY 4.0.
Lettertype: Saira, Copyright 2016 The Saira Project Authors, SIL Open Font License 1.1 (https://openfontlicense.org).
Bevat three.js (threejs.org):
${lees("vendor/three-LICENSE.txt").trim()}
-->`;

let html = lees("index.html")
  .replace(/<meta name="claude:search"[^>]*>\n/, "")
  .replace(/<link rel="preconnect"[^\n]*\n/, "")
  .replace(/<link rel="stylesheet" href="https:[^\n]*\n/, "")
  .replace("<title>Takeoff</title>", `<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="referrer" content="no-referrer">
<link rel="canonical" href="https://aiontcijferd.be/lab/2026-12-23-takeoff">
<title>Takeoff: a game about the AI race | AI Ontcijferd</title>
<meta name="description" content="Grow a garage lab into a superintelligence company, and keep the world on your side. A free browser game by AI Ontcijferd.">`)
  .replace("<head>", () => `<head>\n${kop}`)
  .replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${lettertypes}\n${lees("style.css")}</style>`)
  .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>\n${lees(f).replace(/<\/script/gi, "<\\/script").replace(/<!--/g, "<\\!--")}\n</script>`);

const rest = html.replace(/<script>[\s\S]*?<\/script>|<style>[\s\S]*?<\/style>/g, "").match(/(?:src|href)="(?!https:\/\/aiontcijferd)[^"#]+"/g);
if (rest) throw new Error(`Er wijst nog iets naar buiten: ${rest.join(", ")}`);
fs.mkdirSync(path.dirname(doel), { recursive: true });
fs.writeFileSync(doel, html);
console.log(`${doel}: ${Math.round(html.length / 1024)} kB`);
