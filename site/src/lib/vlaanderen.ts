// AI in Vlaanderen in cijfers (bouwplan B47). Gegevens: content/vlaanderen/cijfers.yaml.
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";

export type Cijfer = { cijfer: string; wat: string; jaar: string; gebied: "Vlaanderen" | "België"; gelezen: "volledig" | "samenvatting" | "pers"; bron: string; url: string; grens: string };
export type Domein = { slug: string; naam: string; geen?: string; verder?: { tekst: string; href: string }; cijfers: Cijfer[] };
export type Overzicht = { stand: { status: "voorlopig" | "rapport"; versie: string; nagekeken: string; volgende: string }; domeinen: Domein[]; niet_gemeten: { wat: string; waarom: string; href: string }[] };

const iso = (d: unknown) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d));
export function vlaanderen(): Overzicht {
  const r = yaml.load(fs.readFileSync(path.resolve(process.cwd(), "../content/vlaanderen/cijfers.yaml"), "utf8")) as any;
  for (const d of r.domeinen) {
    if (!d.cijfers.length && !d.geen) throw new Error(`cijfers Vlaanderen: "${d.naam}" heeft geen cijfer en geen uitleg waarom`);
    for (const c of d.cijfers) for (const v of ["cijfer", "wat", "jaar", "gebied", "gelezen", "bron", "url", "grens"]) if (!c[v]) throw new Error(`cijfers Vlaanderen: "${c.wat}" mist ${v}`);
  }
  return { ...r, stand: { ...r.stand, versie: String(r.stand.versie), nagekeken: iso(r.stand.nagekeken), volgende: iso(r.stand.volgende) } };
}
