// Bouwt Strijd om Olympus tot één zelfstandig HTML-bestand: alle code, de opmaak en de lettertypes erin, en een
// Content Security Policy die elk netwerkverkeer weigert.
//
//   npm install          (in olympus/)
//   node bouw.mjs [doelbestand]
//
// Standaard doel: site/public/olympus/app/index.html. Pas dat bestand nooit met de hand aan. De versie in
// content/experimenten/2026-12-24-olympus/ ligt vast en verandert niet mee.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const hier = path.dirname(fileURLToPath(import.meta.url));
const doel = process.argv[2] ? path.resolve(process.argv[2]) : path.join(hier, "../site/public/olympus/app/index.html");
const lees = (f) => fs.readFileSync(path.join(hier, f), "utf8");
const veilig = (js) => js.replace(/<\/script/gi, "<\\/script").replace(/<!--/g, "<\\!--");

const lettertypes = [["gfs-neohellenic", "GFS Neohellenic", [400, 700]], ["alegreya-sans", "Alegreya Sans", [400, 500, 700, 800]]]
  .flatMap(([pakket, naam, diktes]) => diktes.map((d) => {
    const b = fs.readFileSync(path.join(hier, `node_modules/@fontsource/${pakket}/files/${pakket}-latin-${d}-normal.woff2`)).toString("base64");
    return `@font-face{font-family:"${naam}";font-weight:${d};font-display:swap;src:url(data:font/woff2;base64,${b}) format("woff2")}`;
  })).join("\n");

const CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; base-uri 'none'; form-action 'none'";
const kop = `<!--
Strijd om Olympus, een spel van AI Ontcijferd (aiontcijferd.be). Code: MIT, Copyright (c) 2026 Duncan Panis. Teksten: CC BY 4.0.
Leesbare broncode: map olympus/ in https://github.com/nftaurelius/ai-ontcijferd-open
Iconen: game-icons.net (Lorc, Delapouite en anderen), CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/).
Lettertypes, SIL Open Font License 1.1 (https://openfontlicense.org): Alegreya Sans, Copyright 2013 The Alegreya Sans
Project Authors; GFS Neohellenic, Copyright Takis Katsoulidis en George D. Matthiopoulos (Greek Font Society).
Bevat three.js (threejs.org):
${lees("node_modules/three/LICENSE").trim()}
-->`;
const three = lees("node_modules/three/build/three.min.js");

let html = lees("index.html")
  .replace(/<meta name="claude:search"[^>]*>\n/, "")
  .replace(/<link rel="preconnect"[^\n]*\n/, "")
  .replace(/<link rel="stylesheet" href="https:[^\n]*\n/, "")
  .replace("<title>Strijd om Olympus</title>", `<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="referrer" content="no-referrer">
<link rel="canonical" href="https://aiontcijferd.be/lab/2026-12-24-olympus">
<title>Strijd om Olympus | AI Ontcijferd</title>
<meta name="description" content="Speel als een van zestien Griekse goden, bouw een beschaving op en neem de troon van Olympus. Een gratis browserspel in het lab van AI Ontcijferd.">`)
  .replace("<head>", () => `<head>\n${kop}`)
  .replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${lettertypes}\n${lees("style.css")}</style>`)
  .replace(/<script src="https:[^"]*three\.min\.js"><\/script>/, () => `<script>\n${veilig(three)}\n</script>`)
  .replace(/<script src="(js\/[^"]+)"><\/script>/g, (_, f) => `<script>\n${veilig(lees(f))}\n</script>`);

const rest = html.replace(/<script>[\s\S]*?<\/script>|<style>[\s\S]*?<\/style>/g, "").match(/(?:src|href)="(?!https:\/\/aiontcijferd)[^"#]+"/g);
if (rest) throw new Error(`Er wijst nog iets naar buiten: ${rest.join(", ")}`);
fs.mkdirSync(path.dirname(doel), { recursive: true });
fs.writeFileSync(doel, html);
console.log(`${path.relative(path.join(hier, ".."), doel)}: ${Math.round(Buffer.byteLength(html) / 1024)} KB`);
