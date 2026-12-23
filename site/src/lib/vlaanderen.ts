// AI in Vlaanderen in cijfers (bouwplan B47). Gegevens: content/vlaanderen/cijfers.yaml.
import { eenmaal, iso, leesYaml, type Link } from "./inhoud";

type Cijfer = { cijfer: string; wat: string; jaar: string; gebied: "Vlaanderen" | "België"; gelezen: "volledig" | "samenvatting" | "pers"; bron: string; url: string; grens: string };
type Domein = { slug: string; naam: string; geen?: string; verder?: Link; cijfers: Cijfer[] };
type Overzicht = { stand: { status: "voorlopig" | "rapport"; versie: string; nagekeken: string; volgende: string }; domeinen: Domein[]; niet_gemeten: { wat: string; waarom: string; href: string }[] };

export const vlaanderen = eenmaal((): Overzicht => {
  const r = leesYaml("vlaanderen", "cijfers.yaml");
  for (const d of r.domeinen) {
    if (!d.cijfers.length && !d.geen) throw new Error(`cijfers Vlaanderen: "${d.naam}" heeft geen cijfer en geen uitleg waarom`);
    for (const c of d.cijfers) for (const v of ["cijfer", "wat", "jaar", "gebied", "gelezen", "bron", "url", "grens"]) if (!c[v]) throw new Error(`cijfers Vlaanderen: "${c.wat}" mist ${v}`);
  }
  return { ...r, stand: { ...r.stand, versie: String(r.stand.versie), nagekeken: iso(r.stand.nagekeken), volgende: iso(r.stand.volgende) } };
});
