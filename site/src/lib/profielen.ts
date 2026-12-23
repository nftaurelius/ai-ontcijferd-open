// Nieuwe profielen: welke rollen heb je nodig? (bouwplan B29). Een "stand per thema", met rollen in plaats van bevindingen.
// Gegevens: content/profielen/profielen.yaml. De bouw stopt bij een onbekend label of een profiel zonder bron of bewijs-noot.
import { eenmaal, leesYaml, type Bron } from "./inhoud";
import { leesLabels, leesStand } from "./stand";

type Profiel = {
  slug: string; naam: string; label: string; wat: string; waarom: string; voor: string[]; vorm: string;
  doorgroeien: string; delen: string; let_op?: string; bewijs: Bron[]; bewijs_noot?: string; bronnen: Bron[]; bij_ons: string[];
};
const VOOR = ["kmo", "gemeente", "school", "vereniging", "groot bedrijf", "freelance"];

export const profielen = eenmaal(() => {
  const ruw = leesYaml("profielen", "profielen.yaml");
  const lijst: Profiel[] = ruw.profielen.map((p: any) => ({ ...p, voor: p.voor ?? [], bewijs: p.bewijs ?? [], bronnen: p.bronnen ?? [], bij_ons: p.bij_ons ?? [] }));
  const slugs = new Set<string>();
  for (const p of lijst) {
    const fout = (m: string) => { throw new Error(`profielen: ${p.slug} ${m}`); };
    if (slugs.has(p.slug)) fout("komt twee keer voor");
    slugs.add(p.slug);
    if (!ruw.labels[p.label]) fout(`heeft een onbekend label "${p.label}"`);
    for (const v of p.voor) if (!VOOR.includes(v)) fout(`heeft een onbekende doelgroep "${v}"`);
    if (!p.bewijs.length && !p.bewijs_noot) fout("heeft geen bewijs en geen bewijs_noot");
    if (!p.bewijs.length && !p.bronnen.length) fout("heeft geen enkele bron");
    if (p.label === "bestaat-al" && !p.bewijs.length) fout('staat op "bestaat al" zonder bewijs');
  }
  return { stand: leesStand(ruw.stand), labels: leesLabels(ruw.labels), lijst };
});
