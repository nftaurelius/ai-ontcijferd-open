// Nieuwe profielen: welke rollen heb je nodig? (bouwplan B29). De eerste "stand per thema" (formaat B20).
// Gegevens: content/profielen/profielen.yaml. De bouw stopt bij een onbekend label of een profiel zonder bron of bewijs-noot.
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";

export type Link = { naam: string; url: string };
export type Label = "bestaat-al" | "komt-op" | "speculatief";
export type Profiel = {
  slug: string;
  naam: string;
  label: Label;
  wat: string;
  waarom: string;
  voor: string[];
  vorm: string;
  doorgroeien: string;
  delen: string;
  let_op?: string;
  bewijs: Link[];
  bewijs_noot?: string;
  bronnen: Link[];
  bij_ons: string[];
};
export type Stand = {
  titel: string;
  versie: string;
  nagekeken: string;
  volgende: string;
  kort: string;
  wijzigingen: { datum: string; wat: string }[];
};
export type Profielen = { stand: Stand; labels: Record<Label, { naam: string; uitleg: string }>; profielen: Profiel[] };

const iso = (d: unknown): string => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d));
const LABELS: Label[] = ["bestaat-al", "komt-op", "speculatief"];
export const VOOR_NAAM: Record<string, string> = {
  kmo: "kmo",
  gemeente: "gemeente",
  school: "school",
  vereniging: "vereniging",
  "groot bedrijf": "groot bedrijf",
  freelance: "freelance",
};

let cache: Profielen | null = null;

export function profielen(): Profielen {
  if (cache) return cache;
  const pad = path.resolve(process.cwd(), "..", "content", "profielen", "profielen.yaml");
  const ruw = yaml.load(fs.readFileSync(pad, "utf8")) as any;
  const stand: Stand = {
    ...ruw.stand,
    nagekeken: iso(ruw.stand.nagekeken),
    volgende: iso(ruw.stand.volgende),
    wijzigingen: (ruw.stand.wijzigingen ?? []).map((w: any) => ({ datum: iso(w.datum), wat: w.wat })),
  };
  const lijst: Profiel[] = (ruw.profielen ?? []).map((p: any) => ({
    ...p,
    voor: p.voor ?? [],
    bewijs: p.bewijs ?? [],
    bronnen: p.bronnen ?? [],
    bij_ons: p.bij_ons ?? [],
  }));
  const slugs = new Set<string>();
  for (const p of lijst) {
    if (slugs.has(p.slug)) throw new Error(`profielen: dubbele slug ${p.slug}`);
    slugs.add(p.slug);
    if (!LABELS.includes(p.label)) throw new Error(`profielen: onbekend label "${p.label}" bij ${p.slug}`);
    for (const v of p.voor) if (!(v in VOOR_NAAM)) throw new Error(`profielen: onbekende doelgroep "${v}" bij ${p.slug}`);
    if (p.bewijs.length === 0 && !p.bewijs_noot) throw new Error(`profielen: ${p.slug} heeft geen bewijs en geen bewijs_noot`);
    if (p.bewijs.length === 0 && p.bronnen.length === 0) throw new Error(`profielen: ${p.slug} heeft geen enkele bron`);
    if (p.label === "bestaat-al" && p.bewijs.length === 0) throw new Error(`profielen: ${p.slug} staat op "bestaat al" zonder bewijs`);
  }
  cache = { stand, labels: ruw.labels, profielen: lijst };
  return cache;
}

export function telPerLabel(): Record<Label, number> {
  const t = { "bestaat-al": 0, "komt-op": 0, speculatief: 0 } as Record<Label, number>;
  for (const p of profielen().profielen) t[p.label]++;
  return t;
}
