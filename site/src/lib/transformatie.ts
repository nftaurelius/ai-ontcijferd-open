// Digitale transformatie begint bij taken (bouwplan B31). Een "stand per thema" (formaat B20), zoals /profielen.
// Gegevens: content/transformatie/stand.yaml. De bouw stopt bij een bevinding zonder bron, zekerheid of beperking.
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";

export type Link = { naam: string; url: string };
export type Zekerheid = "breed" | "meting" | "verband" | "model" | "mythe";
export type Bevinding = { kop: string; wat: string; zekerheid: Zekerheid; beperking: string; dus: string; bronnen: Link[] };
export type Groep = { slug: string; naam: string; bevindingen: Bevinding[] };
export type Transformatie = {
  stand: { titel: string; versie: string; nagekeken: string; volgende: string; kort: string; wijzigingen: { datum: string; wat: string }[] };
  zekerheden: Record<Zekerheid, { naam: string; uitleg: string }>;
  begrippen: { naam: string; wat: string; voorbeeld: string }[];
  begrippenBron: Link;
  stappen: { naam: string; wat: string }[];
  groepen: Groep[];
};

export const ZEKERHEDEN: Zekerheid[] = ["breed", "meting", "verband", "model", "mythe"];
const iso = (d: unknown): string => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d));

let cache: Transformatie | null = null;

export function transformatie(): Transformatie {
  if (cache) return cache;
  const pad = path.resolve(process.cwd(), "..", "content", "transformatie", "stand.yaml");
  const ruw = yaml.load(fs.readFileSync(pad, "utf8")) as any;
  for (const g of ruw.groepen) {
    for (const b of g.bevindingen) {
      if (!ZEKERHEDEN.includes(b.zekerheid)) throw new Error(`transformatie: onbekende zekerheid "${b.zekerheid}" bij "${b.kop}"`);
      if (!b.bronnen?.length) throw new Error(`transformatie: "${b.kop}" heeft geen bron`);
      if (!b.beperking || !b.dus) throw new Error(`transformatie: "${b.kop}" mist een beperking of een gevolg`);
    }
  }
  cache = {
    stand: {
      ...ruw.stand,
      nagekeken: iso(ruw.stand.nagekeken),
      volgende: iso(ruw.stand.volgende),
      wijzigingen: ruw.stand.wijzigingen.map((w: any) => ({ datum: iso(w.datum), wat: w.wat })),
    },
    zekerheden: ruw.zekerheden,
    begrippen: ruw.begrippen,
    begrippenBron: ruw.begrippen_bron,
    stappen: ruw.stappen,
    groepen: ruw.groepen,
  };
  return cache;
}
