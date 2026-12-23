// Zet een tool in elkaar tot één zelfstandig HTML-bestand op /<slug>/app/ (strenge Content Security Policy,
// geen netwerkverkeer). De delen staan in src/tools/; uitleg in src/tools/README.md.
import fs from "node:fs";
import path from "node:path";
import { insluitCode, leesConfig, tool, SLUGS } from "./tools";

const MAP = path.resolve(process.cwd(), "src/tools");
const lees = (...p: string[]) => (fs.existsSync(path.join(MAP, ...p)) ? fs.readFileSync(path.join(MAP, ...p), "utf-8") : "");
export const toolDeel = lees;

// Wat elke tool deelt. "Wat doet AI met mijn job?" gebruikt alleen de basisstijl.
const DELEN: Record<string, { css: string[]; kit: boolean }> = {
  plakcheck: { css: ["basis", "kit"], kit: true },
  afsprakenkaart: { css: ["basis", "kit"], kit: true },
  organisatiescan: { css: ["basis", "kit", "scan"], kit: true },
  afhankelijkheidsscan: { css: ["basis", "kit", "scan"], kit: true },
  "mijn-job": { css: ["basis"], kit: false },
};

// "</" zou het script afsluiten; in JSON en in een tekst betekent "<\/" hetzelfde.
const json = (x: unknown) => JSON.stringify(x).replace(/<\//g, "<\\/");

export function bouwTool(slug: string): string {
  if (!SLUGS.includes(slug)) throw new Error(`Onbekende tool: ${slug}`);
  const { css, kit } = DELEN[slug];
  const t = tool(slug);
  const [, titel, beschrijving, body] = /^<!-- titel: (.+)\n\s+beschrijving: (.*) -->\n([\s\S]*)$/.exec(lees(slug, "tool.html")) ?? [];
  if (!titel) throw new Error(`${slug}/tool.html begint niet met een titel en een beschrijving`);
  const stijl = [...css.map((d) => lees("deel", `${d}.css`)), lees(slug, "tool.css")].join("\n");
  const script = [
    `var AO = window.AO = {}, TOOL = ${json({ slug, insluit: insluitCode(t) })};`,
    kit && lees("deel", "logica.js"),
    kit && lees("deel", "kit.js"),
    lees(slug, "logica.js"),
    lees(slug, "tool.js"),
  ].filter(Boolean).join("\n");
  return `<!doctype html>
<html lang="nl-BE">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<link rel="canonical" href="https://aiontcijferd.be/${slug}">
<title>${titel}</title>
<meta name="description" content="${beschrijving}">
<style>
${stijl}</style>
</head>
<body>
${body}${kit ? lees("deel", "staart.html") : ""}
<script type="application/json" id="ao-config">
${json(leesConfig(slug))}
</script>
<script>
(function () {
'use strict';
${script}})();
</script>
</body>
</html>
`;
}
