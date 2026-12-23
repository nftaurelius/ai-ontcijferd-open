// Vragenbank (bouwplan B02): echte vragen over AI, elk met een nagekeken antwoord en een eigen pagina.
// Bron: content/vragen/<slug>.md. Alleen status "gecontroleerd" komt op de site.
import { slugsVan } from "./doelgroepen";
import { platteTekst } from "./edities";
import { eenmaal, iso, leesMap, md, tekst, type Bron, type Link } from "./inhoud";

// De acht dwarsvragen uit het doelgroepenonderzoek (data/doelgroepenonderzoek.md).
export const DWARSVRAGEN: Record<number, { titel: string; kort: string }> = {
  1: { titel: "Wat mag ik erin plakken?", kort: "Privacy en gegevens" },
  2: { titel: "Is dit echt?", kort: "Nepbeelden en oplichting" },
  3: { titel: "Welke afspraken maken we?", kort: "Afspraken" },
  4: { titel: "Hoe leer ik het zonder tijd of expertise?", kort: "Leren en lesgeven" },
  5: { titel: "Denk ik nog zelf?", kort: "Zelf denken" },
  6: { titel: "Wat heb ik eraan?", kort: "Nut" },
  7: { titel: "Wat zegt de wet, en wie houdt toezicht?", kort: "Wet en toezicht" },
  8: { titel: "Wat met mijn job?", kort: "Werk en jobs" },
};

export type Vraag = {
  slug: string; vraag: string; kort: string; doelgroepen: string[]; doelgroepSlugs: string[]; dwarsvraag: number;
  niveau: string; verder: Link[]; bronnen: Bron[]; nagekeken: string; versie: string; getest: string; html: string; tekst: string;
};

export const alleVragen = eenmaal((): Vraag[] =>
  leesMap("vragen")
    .filter(({ data }) => data.status === "gecontroleerd")
    .map(({ slug, data, content }) => {
      const dwarsvraag = Number(data.dwarsvraag);
      if (!DWARSVRAGEN[dwarsvraag]) throw new Error(`vragen/${slug}: onbekende dwarsvraag ${data.dwarsvraag}`);
      return {
        slug,
        vraag: tekst(data.vraag),
        kort: tekst(data.kort).trim(),
        doelgroepen: data.doelgroepen ?? [],
        doelgroepSlugs: slugsVan(data.doelgroepen, `vragen/${slug}`),
        dwarsvraag,
        niveau: tekst(data.niveau),
        verder: data.verder ?? [],
        bronnen: data.bronnen ?? [],
        nagekeken: iso(data.nagekeken),
        versie: tekst(data.versie, "1.0"),
        getest: tekst(data.getest),
        html: md(content),
        tekst: platteTekst(content),
      };
    })
    .sort((a, b) => a.dwarsvraag - b.dwarsvraag || a.vraag.localeCompare(b.vraag, "nl")),
);

export const vragenVoor = (doelgroepSlug: string) => alleVragen().filter((v) => v.doelgroepSlugs.includes(doelgroepSlug));
