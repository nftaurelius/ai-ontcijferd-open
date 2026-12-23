// De AI-cursus online. De bron staat in content/cursus/src (tekstbestanden van Duncan);
// content/cursus/bouw/web.py zet ze om in JSON (content/cursus/web), build.py maakt de PDF's en bewerkbaar.py de
// Word- en Markdown-versies in content/materiaal/ai-cursus/bestanden. Na een wijziging in de bron: de drie scripts draaien.
import fs from "node:fs";
import { eenmaal, leesJson, pad } from "./inhoud";

export type Hoofdstuk = { id: string; nr: number | null; kicker: string; titel: string; onder: string; html: string };
export type CursusDeel = {
  id: string; nr: number; groep: string; bestand: string; pdf: string; kicker: string; titel: string;
  ondertitel: string; tagline: string; versie: string; korteTitel: string; regel: string; intro: string;
  voor: string; niveau: string; duur: string; nodig: string;
  hoofdstukken: Hoofdstuk[];
};

/** Elke tekening krijgt eigen id's (anders staat dezelfde pijlpunt vaker op één pagina), en schuift op een gsm ook met de pijltjestoetsen. */
function maakUniek(html: string, voorvoegsel: string) {
  let n = 0;
  return html
    .replace(/<svg[\s\S]*?<\/svg>/g, (svg) => { n++; return svg.replace(/( id="|url\(#)([\w-]+)/g, `$1${voorvoegsel}-${n}-$2`); })
    .replace(/<div class="figure"/g, '<div tabindex="0" class="figure"')
    .replace(/<table/g, '<table tabindex="0"');
}

export const cursusDelen = eenmaal(() =>
  fs.readdirSync(pad("cursus", "web")).filter((f) => /^\d\d-.+\.json$/.test(f)).sort().map((f) => {
    const deel = leesJson("cursus", "web", f) as CursusDeel;
    return { ...deel, intro: maakUniek(deel.intro, "intro"), hoofdstukken: deel.hoofdstukken.map((h) => ({ ...h, html: maakUniek(h.html, h.id) })) };
  }),
);

export const GROEP_UITLEG: Record<string, string> = {
  "Start": "Lees dit eerst.",
  "De ladder — lees deze in volgorde": "Vier delen die klimmen. Begin bij Deel 1.",
  "De modules — kies op behoefte": "Zeven modules om te verbreden, in geen vaste volgorde.",
  "Naslag — hou erbij, print wat je nodig hebt": "De toolgids en de veiligheidskaart.",
};

export const groepNaam = (g: string) => g.split(" — ")[0];
/** De downloads van een deel: om af te drukken (PDF), om aan te passen (Word) en om aan een AI te geven (tekst). */
export const downloads = (pdf: string) => [
  { naam: "PDF", href: pdf },
  { naam: "Word", href: pdf.replace(/\.pdf$/, ".docx") },
  { naam: "Tekst", href: pdf.replace(/\.pdf$/, ".md") },
];
export const EDITIE = "Editie 2027 · december 2026";
export const VOLLEDIG_PDF = "/materiaal/ai-cursus/bestanden/AI-Cursus-volledig.pdf";
