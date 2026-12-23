// Digitale soevereiniteit (bouwplan B17 a). Een "stand per thema" (formaat B20), zoals /digitale-transformatie.
// Gegevens: content/soevereiniteit/stand.yaml. De bouw stopt bij een bevinding zonder bron, label, beperking of gevolg.
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";

export type Link = { naam: string; url: string };
export const LABELS = ["vast", "meting", "maker", "betwist", "voorstel"] as const;
export type Label = (typeof LABELS)[number];
export type Bevinding = { kop: string; wat: string; label: Label; beperking: string; dus: string; bronnen: Link[] };
export type Soevereiniteit = {
  stand: { titel: string; versie: string; nagekeken: string; volgende: string; kort: string; wijzigingen: { datum: string; wat: string }[] };
  labels: Record<Label, { naam: string; uitleg: string }>;
  groepen: { slug: string; naam: string; bevindingen: Bevinding[] }[];
  vragen: { vraag: string; waarom: string }[];
  vragenNoot: Link & { tekst: string };
  eersteStap: { voor: string; stap: string }[];
};

const iso = (d: unknown): string => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d));
let cache: Soevereiniteit | null = null;

export function soevereiniteit(): Soevereiniteit {
  if (cache) return cache;
  const pad = path.resolve(process.cwd(), "..", "content", "soevereiniteit", "stand.yaml");
  const ruw = yaml.load(fs.readFileSync(pad, "utf8")) as any;
  for (const b of ruw.groepen.flatMap((g: any) => g.bevindingen)) {
    if (!LABELS.includes(b.label)) throw new Error(`soevereiniteit: onbekend label "${b.label}" bij "${b.kop}"`);
    if (!b.bronnen?.length) throw new Error(`soevereiniteit: "${b.kop}" heeft geen bron`);
    if (!b.beperking || !b.dus) throw new Error(`soevereiniteit: "${b.kop}" mist een beperking of een gevolg`);
  }
  cache = {
    stand: {
      ...ruw.stand,
      nagekeken: iso(ruw.stand.nagekeken),
      volgende: iso(ruw.stand.volgende),
      wijzigingen: ruw.stand.wijzigingen.map((w: any) => ({ datum: iso(w.datum), wat: w.wat })),
    },
    labels: ruw.labels,
    groepen: ruw.groepen,
    vragen: ruw.vragen,
    vragenNoot: ruw.vragen_noot,
    eersteStap: ruw.eerste_stap,
  };
  return cache;
}
