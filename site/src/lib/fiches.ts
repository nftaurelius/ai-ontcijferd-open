import { eenmaal, iso, leesMap, md, tekst, type Bron } from "./inhoud";

// Bijsluitervelden (huisstijl 1.0) zijn optioneel: oudere fiches hebben alleen voor en bijgewerkt.
export type Fiche = {
  slug: string; titel: string; samenvatting: string; voor: string[]; bijgewerkt: string; niveau: string; duur: string;
  versie: string; nagekeken: string; getest: string; bronnen: Bron[]; html: string;
};

export const alleFiches = eenmaal((): Fiche[] =>
  leesMap("fiches")
    .map(({ slug, data, content }) => ({
      slug,
      titel: tekst(data.titel, slug),
      samenvatting: tekst(data.samenvatting),
      voor: data.voor ?? [],
      bijgewerkt: iso(data.bijgewerkt),
      niveau: tekst(data.niveau),
      duur: tekst(data.duur),
      versie: tekst(data.versie),
      nagekeken: iso(data.nagekeken),
      getest: tekst(data.getest),
      bronnen: data.bronnen ?? [],
      // checkboxes uit markdown worden gewone, aanvinkbare vakjes, met hun tekst als label
      html: md(content).replace(/<input disabled="" type="checkbox">([\s\S]*?)(?=<\/li>|<ul|<ol)/g, '<label><input type="checkbox">$1</label>'),
    }))
    .sort((a, b) => a.titel.localeCompare(b.titel, "nl")),
);
