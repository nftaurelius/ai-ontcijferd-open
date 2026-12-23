// Wat weten we echt over leren met AI? (bouwplan B49 a). Een "stand per thema" (formaat B20).
// Gegevens: content/leren/stand.yaml. De bouw stopt bij een bevinding zonder bron, label, beperking of gevolg.
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";

export type Link = { naam: string; url: string };
export const LABELS = ["loting", "verband", "overzicht", "bevraging", "mythe"] as const;
export type Label = (typeof LABELS)[number];
export type Bevinding = { kop: string; wat: string; label: Label; beperking: string; dus: string; bronnen: Link[] };
export type LerenStand = {
  stand: { titel: string; versie: string; nagekeken: string; volgende: string; kort: string; wijzigingen: { datum: string; wat: string }[] };
  labels: Record<Label, { naam: string; uitleg: string }>;
  groepen: { slug: string; naam: string; bevindingen: Bevinding[] }[];
  vuistregels: { regel: string; uitleg: string }[];
};

const iso = (d: unknown): string => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d));
let cache: LerenStand | null = null;

export function lerenStand(): LerenStand {
  if (cache) return cache;
  const pad = path.resolve(process.cwd(), "..", "content", "leren", "stand.yaml");
  const ruw = yaml.load(fs.readFileSync(pad, "utf8")) as any;
  for (const b of ruw.groepen.flatMap((g: any) => g.bevindingen)) {
    if (!LABELS.includes(b.label)) throw new Error(`leren met AI: onbekend label "${b.label}" bij "${b.kop}"`);
    if (!b.bronnen?.length) throw new Error(`leren met AI: "${b.kop}" heeft geen bron`);
    if (!b.beperking || !b.dus) throw new Error(`leren met AI: "${b.kop}" mist een beperking of een gevolg`);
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
    vuistregels: ruw.vuistregels,
  };
  return cache;
}
