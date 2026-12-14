// Bevragingen (bouwplan B11): korte, anonieme vragenlijsten voor groepen waar niemand meet.
// Bron: content/bevragingen/<slug>.yaml, met de gedeelde kernvragen in _kern.yaml.
// Geen formulier dat iets opslaat: de browser zet de antwoorden in een mail die de invuller zelf verstuurt.
// De verwerking (zonder adressen) gebeurt met pipeline/bevraging.py. Uitleg: content/bevragingen/README.md.
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";

export type Soort = "keuze" | "meer" | "max2" | "open";

export type BVraag = {
  nr: number;
  id: string;
  kern: boolean;
  soort: Soort;
  tekst: string;
  hint?: string;
  opties: { code: string; tekst: string }[];
};

export type Bevraging = {
  slug: string;
  code: string;
  titel: string;
  voor: string;
  kort: string;
  waarom: string;
  bronnen: { naam: string; url: string }[];
  versie: string;
  nagekeken: string;
  status: string;
  openVan: string;
  openTot: string;
  resultaten: string;
  opmerking?: string;
  vragen: BVraag[];
};

export const MAX_OPEN = 300;
export const SOORT_UITLEG: Record<Soort, string> = {
  keuze: "Kies één antwoord.",
  meer: "Kies alles wat past.",
  max2: "Kies er hoogstens twee.",
  open: `Hoogstens ${MAX_OPEN} tekens.`,
};

const MAP = path.resolve(process.cwd(), "../content/bevragingen");
const LETTERS = "abcdefghijklmnopqrstuvwxyz";

const iso = (d: unknown): string => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d ?? ""));
const vul = (s: string | undefined, bij: string, wie: string) => s?.replaceAll("{bij}", bij).replaceAll("{wie}", wie);

function lees(slug: string, kern: Record<string, any>): Bevraging {
  const d = yaml.load(fs.readFileSync(path.join(MAP, `${slug}.yaml`), "utf8")) as Record<string, any>;
  const vragen: BVraag[] = (d.vragen as any[]).map((v, i) => {
    const basis = v.kern ? kern[v.kern] : {};
    if (v.kern && !basis) throw new Error(`Bevraging ${slug}: onbekende kernvraag "${v.kern}"`);
    const m = { ...basis, ...v };
    const opties: string[] = m.opties ?? [];
    return {
      nr: i + 1,
      id: v.kern ?? v.id,
      kern: Boolean(v.kern),
      soort: m.soort as Soort,
      tekst: vul(m.tekst, d.bij, d.wie)!,
      hint: vul(m.hint, d.bij, d.wie),
      opties: opties.map((t, j) => ({ code: LETTERS[j], tekst: String(t) })),
    };
  });
  const ids = vragen.map((v) => v.id);
  if (new Set(ids).size !== ids.length) throw new Error(`Bevraging ${slug}: dubbele vraag-id`);
  return {
    slug,
    code: d.code,
    titel: d.titel,
    voor: d.voor,
    kort: d.kort,
    waarom: d.waarom,
    bronnen: d.bronnen ?? [],
    versie: String(d.versie),
    nagekeken: iso(d.nagekeken),
    status: d.status,
    openVan: iso(d.open_van),
    openTot: iso(d.open_tot),
    resultaten: d.resultaten ?? "",
    opmerking: d.opmerking,
    vragen,
  };
}

// Zelfde volgorde als de inleiding op /bevraging; een nieuwe lijst komt achteraan.
const VOLGORDE = ["B11-VER", "B11-BIB", "B11-RAA", "B11-EEN"];
const plaats = (code: string) => (VOLGORDE.includes(code) ? VOLGORDE.indexOf(code) : VOLGORDE.length);

let cache: Bevraging[] | undefined;
export function alleBevragingen(): Bevraging[] {
  if (cache) return cache;
  const kern = yaml.load(fs.readFileSync(path.join(MAP, "_kern.yaml"), "utf8")) as Record<string, any>;
  cache = fs
    .readdirSync(MAP)
    .filter((f) => f.endsWith(".yaml") && !f.startsWith("_"))
    .map((f) => lees(f.replace(/\.yaml$/, ""), kern))
    .filter((b) => b.status === "klaar")
    .sort((a, b) => plaats(a.code) - plaats(b.code));
  return cache;
}

// Stand op een gegeven dag (de pagina rekent het ook in de browser opnieuw uit, want de site wordt niet elke dag gebouwd).
export function stand(b: Bevraging, vandaag = new Date().toISOString().slice(0, 10)): "binnenkort" | "open" | "gesloten" {
  if (vandaag < b.openVan) return "binnenkort";
  if (vandaag > b.openTot) return "gesloten";
  return "open";
}

// Vragenlijst als Markdown, met codeboek: voor koepels die de vragen in hun eigen tool zetten.
export function alsMarkdown(b: Bevraging, url: string): string {
  const r: string[] = [
    `# ${b.titel}`,
    "",
    `Bevraging ${b.code}, versie ${b.versie} (nagekeken op ${b.nagekeken}). Van AI Ontcijferd, ${url}`,
    `Licentie: CC BY 4.0. Je mag de vragen overnemen en in je eigen tool zetten, met vermelding van AI Ontcijferd en een link naar ${url}.`,
    "",
    `Voor: ${b.voor}`,
    "",
    "Vraag geen namen, e-mailadressen of andere persoonsgegevens. Stuur ons de antwoorden per invuller, met de codes hieronder, naar redactie@aiontcijferd.be.",
    "",
  ];
  for (const v of b.vragen) {
    r.push(`## ${v.nr}. ${v.tekst}`, "", `Code: \`${v.id}\` · ${SOORT_UITLEG[v.soort]}${v.hint ? ` ${v.hint}` : ""}`, "");
    for (const o of v.opties) r.push(`- \`${o.code}\` ${o.tekst}`);
    if (v.opties.length) r.push("");
  }
  return r.join("\n");
}

// Leeg antwoordblad: één rij per invuller, één kolom per vraag.
export function antwoordbladCsv(b: Bevraging): string {
  return ["invuller", "bevraging", "versie", ...b.vragen.map((v) => v.id)].join(";") + "\n";
}
