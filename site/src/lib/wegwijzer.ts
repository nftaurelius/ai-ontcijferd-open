// Wegwijzer: wat anderen in Vlaanderen al goed aanbieden over AI (content/wegwijzer.yaml).
// "Zelf maken wat ontbreekt, verwijzen naar wat goed is" (data/visie.md). Alleen gecontroleerde items komen op de site.
import { slugsVan } from "./doelgroepen";
import { eenmaal, iso, leesYaml, tekst, type Link } from "./inhoud";

export type Ingang = "volgen" | "leren" | "doen" | "lesgeven";

export type Wegwijs = {
  slug: string;
  naam: string;
  aanbieder: string;
  url: string;
  soort: string;
  wat: string;
  doelgroepen: string[];
  doelgroepSlugs: string[];
  ingang: Ingang;
  niveau: string;
  prijs: "gratis" | "betalend" | "gemengd" | "onbekend";
  prijsTekst?: string;
  licentie: string;
  taal: string;
  verwijsAls: string;
  aanvragen?: string;
  bijOns?: Link;
  laatstGecontroleerd: string;
};

export const INGANG_LABELS: Record<Ingang, { titel: string; vraag: string }> = {
  leren: { titel: "Leren", vraag: "Begrijpen hoe het werkt" },
  doen: { titel: "Doen", vraag: "Ermee aan de slag" },
  lesgeven: { titel: "Lesgeven", vraag: "Het doorgeven aan anderen" },
  volgen: { titel: "Volgen", vraag: "Op de hoogte blijven en anderen ontmoeten" },
};
export const INGANG_VOLGORDE: Ingang[] = ["leren", "doen", "lesgeven", "volgen"];

export const SOORT_LABELS: Record<string, string> = {
  lesmateriaal: "Lesmateriaal",
  opleiding: "Opleiding",
  richtlijn: "Richtlijn",
  kader: "Kader",
  tool: "Hulpmiddel",
  overzicht: "Overzicht",
  netwerk: "Netwerk",
  onderzoek: "Onderzoek",
  evenement: "Evenement",
  hulp: "Hulplijn",
  steun: "Steunmaatregel",
};

export const TAAL_LABELS: Record<string, string> = { nl: "Nederlands", en: "Engels", "nl en en": "Nederlands en Engels" };

/** Alle gecontroleerde items, in de volgorde van het bestand. */
export const alleWegwijzers = eenmaal((): Wegwijs[] => {
  const slugs = new Set<string>();
  return (leesYaml("wegwijzer.yaml").wegwijzer as any[])
    .filter((w) => w.status === "gecontroleerd")
    .map((w) => {
      const fout = (m: string) => { throw new Error(`wegwijzer.yaml: ${m} bij ${w.slug}`); };
      if (slugs.has(w.slug)) fout("dubbele slug");
      slugs.add(w.slug);
      if (!SOORT_LABELS[w.soort]) fout(`onbekende soort "${w.soort}"`);
      if (w.soort === "steun" && !w.aanvragen) fout('steunmaatregel zonder "aanvragen"');
      if (!INGANG_LABELS[w.ingang as Ingang]) fout(`onbekende ingang "${w.ingang}"`);
      return {
        slug: w.slug,
        naam: w.naam,
        aanbieder: w.aanbieder,
        url: w.url,
        soort: w.soort,
        wat: tekst(w.wat).trim(),
        doelgroepen: w.doelgroepen ?? [],
        doelgroepSlugs: slugsVan(w.doelgroepen, `wegwijzer.yaml, ${w.slug}`),
        ingang: w.ingang,
        niveau: tekst(w.niveau),
        prijs: w.prijs,
        prijsTekst: w.prijs_tekst,
        licentie: tekst(w.licentie, "niet vermeld"),
        taal: tekst(w.taal, "nl"),
        verwijsAls: tekst(w.verwijs_als),
        aanvragen: w.aanvragen?.trim(),
        bijOns: w.bij_ons,
        laatstGecontroleerd: iso(w.laatstGecontroleerd),
      };
    });
});

export function wegwijzersVoor(doelgroepSlug: string): Wegwijs[] {
  // Wat in de eerste plaats voor deze doelgroep is, komt eerst (de eerste doelgroep in het bestand is de belangrijkste).
  return alleWegwijzers()
    .filter((w) => w.doelgroepSlugs.includes(doelgroepSlug))
    .map((w, i) => ({ w, i, rang: w.doelgroepSlugs.indexOf(doelgroepSlug) }))
    .sort((a, b) => a.rang - b.rang || a.i - b.i)
    .map((x) => x.w);
}

/** Leesbare prijs: de precieze tekst als die er is, anders het soort. */
export function prijsLeesbaar(w: Wegwijs): string {
  if (w.prijsTekst) return w.prijsTekst.charAt(0).toUpperCase() + w.prijsTekst.slice(1);
  return { gratis: "Gratis", betalend: "Betalend", gemengd: "Deels gratis", onbekend: "Prijs: zie de aanbieder" }[w.prijs] ?? w.prijs;
}

/** Mag je het overnemen? Alleen bij een open licentie; anders verwijzen we alleen. */
export function licentieLeesbaar(w: Wegwijs): string {
  if (/^cc /i.test(w.licentie)) return `${w.licentie}: je mag het overnemen en aanpassen, met naamsvermelding`;
  if (w.licentie === "niet vermeld") return "Geen licentie vermeld: gebruik het, maar neem het niet zomaar over";
  if (w.licentie === "niet van toepassing") return "";
  return w.licentie.charAt(0).toUpperCase() + w.licentie.slice(1);
}

export function laatsteControle(): string {
  return alleWegwijzers().map((w) => w.laatstGecontroleerd).sort().at(-1) ?? "";
}
