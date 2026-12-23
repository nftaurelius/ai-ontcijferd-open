// AI Ontcijferd Plus: dagbrieven (content/plus/dag) en dossiers (content/plus/dossiers).
// Een dagbrief verschijnt met `status: klaar` (de pijplijn zet dat; samenvoegen van de PR is de
// goedkeuring). Een dossier verschijnt pas met `status: klaar` én een ingevulde "Mijn inschatting".

import { zelfdeLabel } from "./doelgroepen";
import { haalRegel, html, isGepubliceerd, leesHype, lijstVan, platteTekst, slugify, splitsSecties, zonderCommentaar, TOON_CONCEPTEN, type Hype } from "./edities";
import { eenmaal, iso, leesMap, tekst } from "./inhoud";

export type PlusItem = { slug: string; titel: string; labels: string[]; status: string; html: string };

export type Dagbrief = {
  datum: string;
  titel: string;
  labels: string[];
  kort: string;
  kortTekst: string;
  items: PlusItem[];
  proberen: string;
  radar: string;
  oordeel: string; // optioneel: "## Kort oordeel" van Duncan
  gemaakt: string;
  bronnen: string;
};

export type Dossier = {
  slug: string;
  titel: string;
  datum: string;
  labels: string[];
  samenvatting: string;
  kort: string;
  hype: Hype | null;
  secties: { slug: string; titel: string; html: string }[];
  inschatting: string;
  gemaakt: string;
  bronnen: string;
};

/** De vaste secties van een stuk, en de rest (de onderwerpen of hoofdstukken) apart. */
function verdeel(content: string, vast: string[]) {
  const secties = splitsSecties(zonderCommentaar(content));
  return {
    vind: (naam: string) => secties.find((s) => s.titel === naam)?.body ?? "",
    rest: secties.filter((s) => !vast.includes(s.titel)).map((s) => ({ slug: slugify(s.titel), ...s })),
  };
}

export const alleDagbrieven = eenmaal((): Dagbrief[] =>
  leesMap("plus", "dag")
    .filter(({ data }) => TOON_CONCEPTEN || data.status === "klaar")
    .map(({ slug, data, content }) => {
      const { vind, rest } = verdeel(content, ["Vandaag in het kort", "Om te proberen", "Uit de radar", "Kort oordeel", "Zo is dit gemaakt", "Bronnen"]);
      return {
        datum: iso(data.datum) || slug,
        titel: tekst(data.titel, "Plus"),
        labels: data.labels ?? [],
        kort: html(vind("Vandaag in het kort")),
        kortTekst: platteTekst(vind("Vandaag in het kort")),
        items: rest.map((s) => {
          const [labels, zonderLabels] = haalRegel(s.body, "Labels");
          const [status, body] = haalRegel(zonderLabels, "Status");
          return { slug: s.slug, titel: s.titel, labels: lijstVan(labels), status: status ?? "", html: html(body) };
        }),
        proberen: html(vind("Om te proberen")),
        radar: html(vind("Uit de radar")),
        oordeel: html(vind("Kort oordeel")),
        gemaakt: html(vind("Zo is dit gemaakt")),
        bronnen: html(vind("Bronnen")),
      };
    })
    .sort((a, b) => b.datum.localeCompare(a.datum)),
);

export const alleDossiers = eenmaal((): Dossier[] =>
  leesMap("plus", "dossiers")
    .map(({ slug, data, content }) => ({ slug, data, ...verdeel(content, ["In het kort", "Mijn inschatting", "Zo is dit gemaakt", "Bronnen"]) }))
    .filter(({ data, vind }) => isGepubliceerd(data.status, vind("Mijn inschatting")))
    .map(({ slug, data, vind, rest }) => {
      const [hype, kort] = haalRegel(vind("In het kort"), "Hype-meter");
      return {
        slug,
        titel: tekst(data.titel, slug),
        datum: iso(data.datum),
        labels: data.labels ?? [],
        samenvatting: tekst(data.samenvatting) || platteTekst(kort).slice(0, 200),
        kort: html(kort),
        hype: hype ? leesHype(hype) : null,
        secties: rest.map((s) => ({ slug: s.slug, titel: s.titel, html: html(s.body) })),
        inschatting: html(vind("Mijn inschatting")),
        gemaakt: html(vind("Zo is dit gemaakt")),
        bronnen: html(vind("Bronnen")),
      };
    })
    .sort((a, b) => b.datum.localeCompare(a.datum)),
);

export const dossiersVoor = (label: string) => alleDossiers().filter((d) => d.labels.some((l) => zelfdeLabel(l, label)));

/** Plus-onderwerpen voor één doelgroep, nieuwste eerst (voor /voor/<doelgroep> en de RSS). */
export const plusVoor = (label: string): { dag: Dagbrief; item: PlusItem }[] =>
  alleDagbrieven().flatMap((dag) => dag.items.filter((i) => i.labels.some((l) => zelfdeLabel(l, label))).map((item) => ({ dag, item })));
