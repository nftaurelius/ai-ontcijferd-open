// "Stand per thema" (bouwplan B20): bevindingen met een label, een beperking, een gevolg en bronnen, elk kwartaal bijgewerkt.
// Gegevens: content/<map>/stand.yaml. De bouw stopt bij een onbekend label of een bevinding zonder bron, beperking of gevolg.
import { eenmaal, iso, leesYaml, type Bron } from "./inhoud";

export type Stand = { titel: string; versie: string; nagekeken: string; volgende: string; kort: string; wijzigingen: { datum: string; wat: string }[] };
export type Label = { id: string; naam: string; uitleg: string };
export type Bevinding = { kop: string; wat: string; label: string; beperking: string; dus: string; bronnen: Bron[] };
export type Groep = { slug: string; naam: string; bevindingen: Bevinding[] };

/** De kop van een stand: datums als tekst. */
export const leesStand = (ruw: any): Stand => ({
  ...ruw,
  nagekeken: iso(ruw.nagekeken),
  volgende: iso(ruw.volgende),
  wijzigingen: (ruw.wijzigingen ?? []).map((w: any) => ({ datum: iso(w.datum), wat: w.wat })),
});
export const leesLabels = (ruw: Record<string, { naam: string; uitleg: string }>): Label[] => Object.entries(ruw).map(([id, l]) => ({ id, ...l }));

/** Leest een stand met bevindingen. `rest` bevat de velden die alleen deze stand heeft. */
const thema = (map: string) =>
  eenmaal(() => {
    const { stand, labels, groepen, ...rest } = leesYaml(map, "stand.yaml");
    const fout = (b: any, m: string) => { throw new Error(`${map}/stand.yaml: "${b.kop}" ${m}`); };
    for (const b of groepen.flatMap((g: any) => g.bevindingen)) {
      if (!labels[b.label]) fout(b, `heeft een onbekend label "${b.label}"`);
      if (!b.bronnen?.length) fout(b, "heeft geen bron");
      if (!b.beperking || !b.dus) fout(b, "mist een beperking of een gevolg");
    }
    return { stand: leesStand(stand), labels: leesLabels(labels), groepen: groepen as Groep[], rest };
  });

export const lerenStand = thema("leren");
export const werkStand = thema("werk");
export const transformatieStand = thema("transformatie");
export const soevereiniteitStand = thema("soevereiniteit");
