// Wat AI Ontcijferd zelf meet (bouwplan B45). Gegevens: content/onderzoek/metingen.yaml.
// Elke meting moet de onderzoekslat halen (prompts/onderzoek.md): de bouw stopt als een veld ontbreekt.
import fs from "node:fs";
import { huidigeStand } from "./barometer";
import { eenmaal, iso, leesYaml, repoPad } from "./inhoud";
import { register } from "./voorspellingen";
import { datumLeesbaar } from "./edities";
import { SITE_URL } from "./seo";

export type Link = { naam: string; href: string; formaat: string };
export type Script = { naam: string; pad: string };
export type Meting = {
  slug: string; titel: string; bouwplan: string; pagina: string; status: "lopend" | "in-voorbereiding";
  vraag: string; methode: string[]; vooraf: string; grenzen: string[]; aanvulling: string; toestemming: string;
  tegenspraak: string; geen_totaalcijfer: string; data: Link[]; data_volgt?: string; scripts: Script[];
  versie: string; sinds: string; bijgewerkt: string;
};

export const REPO = "https://github.com/nftaurelius/ai-ontcijferd-open/blob/main/";

/** De zeven regels, zoals in prompts/onderzoek.md. Het veld zegt waar elke meting de regel invult. */
export const LAT: { naam: string; uitleg: string; veld: keyof Meting | null }[] = [
  { naam: "Vooraf vastleggen", uitleg: "Vraag, methode en beoordelingscriteria staan online vóór de meting of de uitkomst. Wat we achteraf wijzigen, krijgt een regel in het correctieregister.", veld: "vooraf" },
  { naam: "Alles open", uitleg: "Ruwe data onder CC BY 4.0, scripts onder MIT, elke versie bewaard, een vaste link en een citeerregel per publicatie.", veld: "data" },
  { naam: "Zeggen wat het niet is", uitleg: "Elke meting vermeldt haar grenzen: zelfselectie, kleine aantallen, geen representatieve steekproef, één tijdstip.", veld: "grenzen" },
  { naam: "Aanvullen, niet overdoen", uitleg: "Wat anderen al goed meten (imec.digimeter, de AI-barometer van EWI, Statbel, EuroEval), bundelen en duiden we. Zelf meten we alleen waar een gat zit.", veld: "aanvulling" },
  { naam: "Geen proeven op mensen zonder hun toestemming", uitleg: "We testen op onszelf, met verzonnen voorbeelden, of met vrijwillige, anonieme deelnemers. Proeven met leerlingen doen we niet zelf.", veld: "toestemming" },
  { naam: "Tegenspraak ingebouwd", uitleg: "De tegenspreker en, waar het kan, een externe lezer kijken de methode na vóór publicatie. Er staat bij wat agents deden en wat Duncan nakeek.", veld: "tegenspraak" },
  { naam: "Geen totaalcijfer dat meer zegt dan de data", uitleg: "Liever een stand per indicator dan één score die misleidt.", veld: "geen_totaalcijfer" },
];

// Voor metingen die zelf bijhouden wanneer ze veranderden, rekent de site de datum uit.
const BIJGEWERKT: Record<string, () => string> = {
  barometer: () => huidigeStand().datum,
  voorspellingen: () => {
    const r = register(2027);
    const data = [...r.vastleggingen.map((v) => v.datum), ...r.alle.flatMap((v) => (v.oordeel ? [v.oordeel.datum] : []))];
    return data.sort().at(-1) ?? "";
  },
};

export const metingen = eenmaal((): Meting[] => {
  const fout = (m: string): never => { throw new Error(`content/onderzoek/metingen.yaml: ${m}`); };
  return (leesYaml("onderzoek", "metingen.yaml").metingen as any[]).map((m) => {
    for (const v of ["slug", "titel", "bouwplan", "pagina", "status", "vraag", "vooraf", "aanvulling", "toestemming", "tegenspraak", "geen_totaalcijfer", "versie", "sinds"]) {
      if (!m[v]) fout(`${m.slug}: veld ${v} ontbreekt (onderzoekslat)`);
    }
    if (!["lopend", "in-voorbereiding"].includes(m.status)) fout(`${m.slug}: onbekende status ${m.status}`);
    if (!m.methode?.length) fout(`${m.slug}: geen methode`);
    if ((m.grenzen?.length ?? 0) < 2) fout(`${m.slug}: minstens twee grenzen (regel 3: zeggen wat het niet is)`);
    if (!m.data?.length && !m.data_volgt) fout(`${m.slug}: geen data en geen data_volgt (regel 2: alles open)`);
    if (!m.scripts?.length) fout(`${m.slug}: geen scripts (regel 2: alles open)`);
    for (const s of m.scripts) {
      if (!fs.existsSync(repoPad(s.pad))) fout(`${m.slug}: script ${s.pad} bestaat niet`);
    }
    const bijgewerkt = BIJGEWERKT[m.slug]?.() || iso(m.bijgewerkt ?? m.sinds);
    return { ...m, sinds: iso(m.sinds), bijgewerkt } as Meting;
  });
});

export const metingVan = (slug: string): Meting | undefined => metingen().find((m) => m.slug === slug);

/** Citeerregel: wie, jaar, titel, versie, datum, vaste link, licentie. */
export function citeerregel(m: Meting): string {
  return `AI Ontcijferd (${m.bijgewerkt.slice(0, 4)}). ${m.titel}, versie ${m.versie}, bijgewerkt op ${datumLeesbaar(m.bijgewerkt)}. ${SITE_URL}/onderzoek#${m.slug}. CC BY 4.0.`;
}

// ---------------------------------------------------------------- data als bestand

const csvCel = (w: unknown): string => {
  const s = w === null || w === undefined ? "" : String(w);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export const csv = (kop: string[], rijen: unknown[][]): string =>
  [kop, ...rijen].map((r) => r.map(csvCel).join(",")).join("\n") + "\n";
