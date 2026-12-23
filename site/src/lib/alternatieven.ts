// Bijsluiters van open alternatieven (bouwplan B17 c). Gegevens en regels: content/alternatieven/bijsluiters.yaml.
// De bouw stopt als een veld ontbreekt: elk middel zegt ook voor wie het niet past.
import { eenmaal, iso, leesYaml, type Bron } from "./inhoud";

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
type Middel = { slug: string; naam: string; maker: string; bronnen: Bron[] } & Record<Veld, string>;

export const alternatieven = eenmaal(() => {
  const { stand, middelen } = leesYaml("alternatieven", "bijsluiters.yaml");
  for (const m of middelen) {
    for (const [v] of VELDEN) if (!m[v]) throw new Error(`alternatieven: "${m.naam}" mist het veld ${v}`);
    if (!m.bronnen?.length) throw new Error(`alternatieven: "${m.naam}" heeft geen bron`);
  }
  return { stand: { versie: stand.versie as string, nagekeken: iso(stand.nagekeken), volgende: iso(stand.volgende) }, middelen: middelen as Middel[] };
});
