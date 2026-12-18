// Wat doen Vlaamse gemeenten met AI? (bouwplan B62). Een "stand per thema" (formaat B20), zoals /profielen.
// Gegevens: content/gemeenten/stand.yaml. De bouw stopt bij een onbekende status of een voorbeeld zonder bron.
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";

export type Link = { naam: string; url: string };
export type Status = "in-gebruik" | "proef" | "aangekondigd" | "bewust-niet";
export type Voorbeeld = { gemeente: string; wat: string; status: Status; sinds: string; let_op?: string; bronnen: Link[] };
export type Thema = { slug: string; naam: string; kort: string; voorbeelden: Voorbeeld[] };
export type Stand = {
  titel: string;
  versie: string;
  nagekeken: string;
  volgende: string;
  kort: string;
  wijzigingen: { datum: string; wat: string }[];
};
export type Gemeenten = { stand: Stand; statussen: Record<Status, { naam: string; uitleg: string }>; themas: Thema[] };

export const STATUSSEN: Status[] = ["in-gebruik", "proef", "aangekondigd", "bewust-niet"];
const iso = (d: unknown): string => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d));

let cache: Gemeenten | null = null;

export function gemeenten(): Gemeenten {
  if (cache) return cache;
  const pad = path.resolve(process.cwd(), "..", "content", "gemeenten", "stand.yaml");
  const ruw = yaml.load(fs.readFileSync(pad, "utf8")) as any;
  const stand: Stand = {
    ...ruw.stand,
    nagekeken: iso(ruw.stand.nagekeken),
    volgende: iso(ruw.stand.volgende),
    wijzigingen: (ruw.stand.wijzigingen ?? []).map((w: any) => ({ datum: iso(w.datum), wat: w.wat })),
  };
  const slugs = new Set<string>();
  const themas: Thema[] = (ruw.themas ?? []).map((t: any) => {
    if (slugs.has(t.slug)) throw new Error(`gemeenten: dubbele slug ${t.slug}`);
    slugs.add(t.slug);
    const voorbeelden: Voorbeeld[] = (t.voorbeelden ?? []).map((v: any) => ({ ...v, bronnen: v.bronnen ?? [] }));
    for (const v of voorbeelden) {
      if (!STATUSSEN.includes(v.status)) throw new Error(`gemeenten: onbekende status "${v.status}" bij ${v.gemeente} (${t.slug})`);
      if (v.bronnen.length === 0) throw new Error(`gemeenten: ${v.gemeente} (${t.slug}) heeft geen bron`);
      if (!v.sinds) throw new Error(`gemeenten: ${v.gemeente} (${t.slug}) zonder "sinds"`);
    }
    return { ...t, voorbeelden };
  });
  cache = { stand, statussen: ruw.statussen, themas };
  return cache;
}

export function telVoorbeelden(): { totaal: number; perStatus: Record<Status, number> } {
  const perStatus = { "in-gebruik": 0, proef: 0, aangekondigd: 0, "bewust-niet": 0 } as Record<Status, number>;
  let totaal = 0;
  for (const t of gemeenten().themas) for (const v of t.voorbeelden) { perStatus[v.status]++; totaal++; }
  return { totaal, perStatus };
}
