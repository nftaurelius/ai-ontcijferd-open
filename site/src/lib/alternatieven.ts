// Bijsluiters van open alternatieven (bouwplan B17 c). Gegevens en regels: content/alternatieven/bijsluiters.yaml.
// De bouw stopt als een veld ontbreekt: elk middel zegt ook voor wie het niet past.
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";

export const VELDEN = [
  ["wat", "Wat het is"],
  ["vervangt", "In de plaats van"],
  ["gegevens", "Je gegevens"],
  ["kost", "Wat het kost"],
  ["vraagt", "Wat het van je vraagt"],
  ["past", "Past bij"],
  ["past_niet", "Past niet bij"],
  ["valkuil", "Let op"],
  ["probeer", "Zo probeer je het"],
] as const;
type Veld = (typeof VELDEN)[number][0];
export type Middel = { slug: string; naam: string; maker: string; bronnen: { naam: string; url: string }[] } & Record<Veld, string>;
export type Alternatieven = { stand: { versie: string; nagekeken: string; volgende: string }; middelen: Middel[] };

const iso = (d: unknown): string => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d));
let cache: Alternatieven | null = null;

export function alternatieven(): Alternatieven {
  if (cache) return cache;
  const ruw = yaml.load(fs.readFileSync(path.resolve(process.cwd(), "..", "content", "alternatieven", "bijsluiters.yaml"), "utf8")) as any;
  for (const m of ruw.middelen) {
    for (const [v] of VELDEN) if (!m[v]) throw new Error(`alternatieven: "${m.naam}" mist het veld ${v}`);
    if (!m.bronnen?.length) throw new Error(`alternatieven: "${m.naam}" heeft geen bron`);
  }
  cache = { stand: { ...ruw.stand, nagekeken: iso(ruw.stand.nagekeken), volgende: iso(ruw.stand.volgende) }, middelen: ruw.middelen };
  return cache;
}
