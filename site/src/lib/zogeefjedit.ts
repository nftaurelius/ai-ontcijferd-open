// "Zo geef je dit" bij elk pakket (bouwplan B09) en de vaste werkvormen voor organisaties (B42).
// Bron: het veld `zo_geef_je_dit` (en `organisatie`) in content/materiaal/<slug>/pakket.md.
//
//   zo_geef_je_dit:
//     dossier: 01-draaiboek/AO-01-lesgeversdossier.md   # optioneel: telt de vragen (V1...) en toont "Wat kan mislopen" (M1...)
//     vragen: [slug, ...]                               # tot tien vragen uit de vragenbank (content/vragen)
//     misloopt:                                         # als er geen lesgeversdossier is
//       - als: "Geen internet"
//         dan: "Toon de schermafbeeldingen."
//     werkvorm:                                         # een werkvorm die toont in plaats van vertelt
//       titel: "..."
//       wat: "..."
//
// De bouw stopt als een vraag niet bestaat of nog niet gecontroleerd is, of als het dossier niet gevonden wordt.
import fs from "node:fs";
import path from "node:path";
import { alleVragen, type Vraag } from "./vragen";
import type { Pakket } from "./materiaal";

export type Misloopt = { als: string; dan: string };
export type ZoGeefJeDit = {
  vragen: Vraag[];
  misloopt: Misloopt[];
  werkvorm: { titel: string; wat: string } | null;
  dossier: { bestand: string; url: string; vragen: number; misloopt: string[] } | null;
};

const MAX_VRAGEN = 10;

export function zoGeefJeDit(p: Pakket): ZoGeefJeDit | null {
  const r = p.zoGeefJeDitRuw;
  if (!r) return null;
  const fout = (m: string) => {
    throw new Error(`materiaal/${p.slug}/pakket.md, zo_geef_je_dit: ${m}`);
  };

  const slugs = Array.isArray(r.vragen) ? r.vragen.map(String) : [];
  if (slugs.length > MAX_VRAGEN) fout(`hoogstens ${MAX_VRAGEN} vragen, nu ${slugs.length}`);
  const alle = alleVragen();
  const vragen = slugs.map((s) => alle.find((v) => v.slug === s) ?? fout(`vraag "${s}" bestaat niet of is niet gecontroleerd`));

  const misloopt: Misloopt[] = (Array.isArray(r.misloopt) ? r.misloopt : []).map((m: any) => {
    if (!m?.als || !m?.dan) fout("elk item onder misloopt heeft 'als' en 'dan'");
    return { als: String(m.als), dan: String(m.dan) };
  });

  const w = r.werkvorm as any;
  const werkvorm = w?.titel && w?.wat ? { titel: String(w.titel), wat: String(w.wat) } : null;

  let dossier: ZoGeefJeDit["dossier"] = null;
  if (r.dossier) {
    const rel = String(r.dossier);
    const pad = path.join(p.map, "bestanden", ...rel.split("/"));
    if (!fs.existsSync(pad)) fout(`dossier "${rel}" niet gevonden`);
    const tekst = fs.readFileSync(pad, "utf-8");
    const aantalVragen = (tekst.match(/^\*\*V\d+\./gm) ?? []).length;
    const titels = [...tekst.matchAll(/^\|\s*M\d+\s*\|\s*\*\*(.+?)\*\*\s*\|/gm)].map((m) => m[1].trim());
    if (!aantalVragen || !titels.length) fout(`in "${rel}" geen vragen (V1...) of situaties (M1...) gevonden`);
    const b = p.bestanden.find((x) => x.naam === rel);
    dossier = { bestand: rel, url: b?.url ?? "", vragen: aantalVragen, misloopt: titels };
  }

  if (!dossier && !misloopt.length) fout("geef 'misloopt' of een 'dossier'");
  return { vragen, misloopt, werkvorm, dossier };
}

/** Prompt om een lokaal voorbeeld te vinden (B42): het pakket wordt sterker met een voorbeeld van dichtbij. */
export function lokaalVoorbeeldPrompt(onderwerp: string): string {
  return [
    `Zoek een recent voorbeeld (van de voorbije twaalf maanden) uit [mijn gemeente, regio of sector] over ${onderwerp}.`,
    "Geef per voorbeeld: wat er gebeurde, waar, wanneer, en de bron met datum en link.",
    "Geef alleen voorbeelden die je in een bron terugvindt. Verzin niets: vind je niets, zeg dat dan.",
    "Geen namen van gewone burgers of slachtoffers; organisaties en publieke functies mogen.",
  ].join("\n");
}

/** De casusronde (B42): vaste werkvorm voor het delen van eigen casussen. */
export const CASUSRONDE =
  "Eén deelnemer vertelt drie minuten over een eigen situatie. De anderen stellen elk hoogstens twee vragen om het beter te begrijpen, en geven daarna elk één tip. De verteller zegt tot slot wat hij of zij meeneemt.";
