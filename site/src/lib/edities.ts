// Leest de edities uit content/edities (gemaakt door de pijplijn) en zet ze om
// naar onderdelen die de site kan tonen. Alleen edities met `status: klaar`
// én een ingevulde "Mijn inschatting" worden gepubliceerd.

import { eenmaal, iso, leesMap, md as naarHtml, tekst } from "./inhoud";

export const TOON_CONCEPTEN = process.env.TOON_CONCEPTEN === "1";

export const HYPE_STANDEN = [
  "Sterk overroepen",
  "Overroepen",
  "Terecht",
  "Onderschat",
  "Sterk onderschat",
] as const;

export type Hype = { stand: string; index: number; uitleg: string };

export type Onderwerp = {
  slug: string;
  titel: string;
  labels: string[];
  hype: Hype | null;
  html: string;
};

export type Editie = {
  week: string; // bv. 2026-w44
  bestand: string; // pad in de repo, bv. content/edities/2026-w44-stand-van-ai.md
  titel: string;
  datum: string;
  labels: string[];
  kern: string; // "De week in één alinea", als HTML
  kernTekst: string; // idem, platte tekst (voor RSS en beschrijving)
  onderwerpen: Onderwerp[];
  ruis: string;
  woord: string;
  inschatting: string;
  gemaakt: string;
  bronnen: string;
  lezersvraag: string;
  lezersvraagTitel: string;
};

const VASTE_SECTIES = {
  lezersvraag: "Lezersvraag",
  kern: "De week in één alinea",
  ruis: "Ruis van de week",
  woord: "Woord van de week",
  inschatting: "Mijn inschatting",
  gemaakt: "Zo is dit gemaakt",
  bronnen: "Bronnen",
};

export function slugify(tekst: string): string {
  return tekst
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
}

export function leesHype(regel: string): Hype | null {
  // "Terecht — omdat ..." of "Sterk overroepen - omdat ..."
  const [standRuw, ...rest] = regel.split(/\s[—–-]\s/);
  // "Terecht (voorlopig)" of "Terecht." telt ook als "Terecht"
  const stand = standRuw.trim().replace(/\s*\(.*\)\s*$/, "").replace(/\.$/, "");
  const index = HYPE_STANDEN.findIndex((s) => s.toLowerCase() === stand.toLowerCase());
  if (index === -1) return null;
  const uitleg = rest.join(" — ").trim();
  return { stand: HYPE_STANDEN[index], index, uitleg: uitleg.charAt(0).toUpperCase() + uitleg.slice(1) };
}

export function splitsSecties(md: string): { titel: string; body: string }[] {
  const delen = md.split(/^## /m);
  return delen.slice(1).map((deel) => {
    const [kop, ...rest] = deel.split("\n");
    return { titel: kop.trim(), body: rest.join("\n").trim() };
  });
}

export function haalRegel(body: string, label: string): [string | null, string] {
  const re = new RegExp(`^\\*\\*${label}:\\*\\*\\s*(.+)$`, "mi");
  const m = body.match(re);
  if (!m) return [null, body];
  return [m[1].trim(), body.replace(m[0], "").trim()];
}

// HTML-commentaar (redactienotities zoals "NAKIJKEN: ...") hoort niet in de gepubliceerde HTML, de RSS-feed of de mail:
// het is onzichtbaar op de pagina maar leest wel mee in de broncode en in feedlezers (gebruikerstest 17/12/2026).
export const zonderCommentaar = (md: string) => md.replace(/<!--[\s\S]*?-->/g, "").trim();
export const html = (md: string) => naarHtml(zonderCommentaar(md));
export const lijstVan = (regel: string | null) => (regel ?? "").split(",").map((l) => l.trim()).filter(Boolean);
export const platteTekst = (md: string) =>
  md.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim();

/** Een editie of dossier verschijnt pas met `status: klaar` én een ingevulde "Mijn inschatting". */
export const isGepubliceerd = (status: unknown, inschatting: string) => TOON_CONCEPTEN || (status === "klaar" && zonderCommentaar(inschatting).length > 0);

const VAST = new Set(Object.values(VASTE_SECTIES));

export const alleEdities = eenmaal((): Editie[] =>
  leesMap("edities")
    .flatMap(({ bestand, data, content }) => {
      const secties = splitsSecties(content);
      const vind = (sleutel: keyof typeof VASTE_SECTIES) => secties.find((s) => s.titel === VASTE_SECTIES[sleutel])?.body ?? "";
      if (!isGepubliceerd(data.status, vind("inschatting"))) return [];
      const onderwerpen = secties.filter((s) => !VAST.has(s.titel)).map((s): Onderwerp => {
        const [labels, zonderLabels] = haalRegel(s.body, "Labels");
        const [hype, body] = haalRegel(zonderLabels, "Hype-meter");
        return { slug: slugify(s.titel), titel: s.titel, labels: lijstVan(labels), hype: hype ? leesHype(hype) : null, html: html(body) };
      });
      return [{
        week: tekst(data.week, bestand.replace(/-stand-van-ai\.md$/, "")),
        bestand: `content/edities/${bestand}`,
        titel: tekst(data.titel, "Stand van AI"),
        datum: iso(data.datum),
        labels: data.labels ?? [],
        kern: html(vind("kern")),
        kernTekst: platteTekst(vind("kern")),
        onderwerpen,
        ruis: html(vind("ruis")),
        woord: html(vind("woord")),
        inschatting: html(vind("inschatting")),
        gemaakt: html(vind("gemaakt")),
        bronnen: html(vind("bronnen")),
        lezersvraag: html(vind("lezersvraag")),
        lezersvraagTitel: vind("lezersvraag").match(/^\*\*(.+?)\*\*/)?.[1] ?? "",
      }];
    })
    .sort((a, b) => b.week.localeCompare(a.week)),
);

export function weekNummer(week: string): string {
  const m = week.match(/^(\d{4})-w(\d{2})$/);
  return m ? `week ${Number(m[2])}, ${m[1]}` : week;
}

export function datumLeesbaar(iso: string): string {
  if (!iso) return "";
  return new Date(iso + "T12:00:00").toLocaleDateString("nl-BE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
