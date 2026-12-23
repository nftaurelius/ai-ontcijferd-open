// "Wat doet AI met mijn job?" (bouwplan B28). De gegevens staan in content/mijn-job/ (uitleg in de README daar).
// De bouw controleert de regels van de methode (data/zoeker-per-job.md) en stopt als er een niet klopt.
import fs from "node:fs";
import { eenmaal, iso, leesTekst, leesYaml, pad } from "./inhoud";

export type JobTaak = { taak: string; zone: string; ai: string; jij: string; bewijs: string; link?: string };
export type MijnJob = { id: string; naam: string; sector: string; ook: string[]; groep: string; ilo: string; taken: JobTaak[] };
export type Sector = { id: string; naam: string; leer: string[]; verder: [string, string][] };
export type Proef = {
  id: string; titel: string; uitslag: "klopt" | "werk"; opdracht: string; invoer: string; uitvoer: string;
  nagekeken: string; werkte: string; niet: string; link?: { naam: string; url: string };
};
type SoortTaak = { proef?: string; kaart?: string; link?: string; eigen?: string; zone: string; ai?: string; jij?: string };

export const ZONES = [
  { id: "nu", naam: "Nu al", uitleg: "AI doet het, jij kijkt na." },
  { id: "samen", naam: "Samen", uitleg: "AI bereidt voor, jij werkt af." },
  { id: "erbij", naam: "Met iets erbij", uitleg: "Kan pas met een koppeling, een ander programma of een toestel." },
  { id: "nog", naam: "Nog niet", uitleg: "Probeer het over een halfjaar opnieuw." },
  { id: "ons", naam: "Blijft van ons", uitleg: "Mensenwerk, uit keuze of omdat het moet." },
];
const ZONE_LETTER: Record<string, string> = { n: "nu", s: "samen", e: "erbij", o: "nog", b: "ons" };
export const BEWIJS: Record<string, string> = { getest: "Zelf getest", gelijk: "Vergelijkbare taak getest", onderzoek: "Uit onderzoek of wet", inschatting: "Onze inschatting" };
const ILO_GROEP: [string, string, string][] = [
  ["Exposed: Gradient 4", "hoog", "Dit beroep zit in de hoogste van vier groepen: AI kan er in theorie bij de meeste taken iets doen."],
  ["Exposed: Gradient 3", "hoog", "Dit beroep zit in de op een na hoogste van vier groepen: AI kan er in theorie veel taken raken, maar niet allemaal evenveel."],
  ["Exposed: Gradient 2", "midden", "Dit beroep zit in de op een na laagste van vier groepen: sommige taken staan bloot aan AI, andere niet."],
  ["Exposed: Gradient 1", "midden", "Dit beroep zit in de laagste van vier groepen: enkele taken staan bloot aan AI, de meeste niet."],
  ["Minimal Exposure", "laag", "Dit beroep staat er bij de beroepen die maar weinig blootstaan aan AI."],
  ["Not Exposed", "laag", "Dit beroep staat er bij de beroepen die niet blootstaan aan AI. Bij sommige taken kan AI toch helpen, zoals je hierboven ziet."],
];

const d = leesYaml("mijn-job", "jobs.yaml");
const soorten: Record<string, SoortTaak> = leesYaml("mijn-job", "soorten.yaml");
export const PROEVEN = leesYaml("mijn-job", "proeven.yaml") as { model: string; proeven: Proef[] };
export const SECTOREN = d.sectoren as Sector[];
export const NAGEKEKEN = iso(d.nagekeken);
export const VERSIE = String(d.versie);
export const FEIT: Record<string, Record<string, string>> = {
  starters: {
    naam: "Stanford Digital Economy Lab, 12 augustus 2026",
    bron: "https://digitaleconomy.stanford.edu/news/canariesaug26/",
    starter: "In de Verenigde Staten werken 22- tot 25-jarigen in de beroepen die het meest aan AI blootstaan, 19 procent minder dan verwacht. Dat komt vooral door minder aanwervingen. Het is een verband, geen bewezen oorzaak.",
    ervaren: "In de Verenigde Staten zien onderzoekers bij jonge starters in sterk blootgestelde beroepen minder werk dan verwacht. Bij ervaren werknemers in dezelfde beroepen zien ze dat niet.",
    grens: "De onderzoekers gebruiken een eigen indeling, dus jouw beroep kan er anders in staan. Voor Vlaanderen bestaat zo'n meting niet.",
    laag: "We vonden geen meting die toont dat AI het aantal banen in dit beroep doet dalen of stijgen. Dat betekent niet dat er niets verandert.",
  },
  ilo: {
    naam: "Internationale Arbeidsorganisatie (ILO), Working Paper 140, 2025, CC BY 4.0",
    bron: "https://doi.org/10.54394/HETP0387",
    grens: "Die index zegt wat AI in theorie kan raken, niet wat er zal gebeuren.",
  },
};

function bouw() {
  const fouten: string[] = [];
  const proef = (id?: string) => PROEVEN.proeven.find((p) => p.id === id);
  const ilo = new Map(leesTekst(pad("mijn-job", "ilo.csv")).trim().split(/\r?\n/).slice(1).map((r) => [r.split(",")[0], r.split(",").at(-1)!]));

  function linkVan(naam: string, s: SoortTaak): string | undefined {
    if (s.proef) {
      if (!proef(s.proef)) fouten.push(`soort ${naam}: onbekende proef`);
      return `/mijn-job/proeven#${s.proef}`;
    }
    if (s.kaart) {
      const [job, kaart] = s.kaart.split("/");
      const map = pad("jobs", job);
      if (!fs.existsSync(map) || !fs.readdirSync(map).some((f) => /^\d/.test(f) && f.endsWith(`-${kaart}.md`))) fouten.push(`soort ${naam}: onbekende taakkaart`);
      return `/jobs/${s.kaart}`;
    }
    return s.link;
  }

  function taakVan(waar: string, [letter, naam = "", soort = "", ai = "", jij = "", extern = ""]: string[]): JobTaak {
    const s = soorten[soort];
    if (!ZONE_LETTER[letter]) fouten.push(`${waar}: onbekende zone ${letter}`);
    if (soort && soort !== "@wet" && !s) fouten.push(`${waar}: onbekende soort ${soort}`);
    // "Zelf getest" alleen als de taak dezelfde naam houdt als in soorten.yaml.
    const bewijs = soort === "@wet" ? "onderzoek" : !s?.proef && !s?.kaart ? "inschatting" : naam && naam !== s.eigen ? "gelijk" : "getest";
    const t: JobTaak = { taak: naam || s?.eigen || "", zone: ZONE_LETTER[letter], ai: ai || s?.ai || "", jij: jij || s?.jij || "", bewijs };
    const link = extern || (s && linkVan(soort, s));
    if (link) t.link = link;
    if (!t.taak || !t.ai || !t.jij) fouten.push(`${waar}: de taak, "ai" of "jij" ontbreekt`);
    if (bewijs === "onderzoek" && !link) fouten.push(`${waar}: wet of onderzoek zonder link`);
    if (t.zone === "nu" && proef(s?.proef)?.uitslag !== "klopt") fouten.push(`${waar}: "Nu al" vraagt een proef met uitslag klopt`);
    return t;
  }

  const benaming = new Map<string, string>();
  const jobs = (d.jobs as any[]).map((j): MijnJob => {
    const fout = (t: string) => fouten.push(`${j.id}: ${t}`);
    const taken = (j.taken as string).trim().split("\n").map((regel) => {
      const velden = regel.split("|").map((v) => v.trim());
      if (velden.length > 6) fout(`te veel velden: ${regel}`);
      return taakVan(`${j.id}: ${velden[1] || regel}`, velden);
    });
    const hulp = taken.filter((t) => t.zone === "nu" || t.zone === "samen");
    const groep = ILO_GROEP.find(([begin]) => ilo.get(String(j.isco))?.startsWith(begin));
    if (!SECTOREN.some((s) => s.id === j.sector)) fout("onbekende sector");
    if (taken.length < 6 || taken.length > 10) fout(`${taken.length} taken`);
    if (hulp.filter((t) => t.bewijs === "getest" || t.bewijs === "gelijk").length * 2 < hulp.length) fout(`minder dan de helft van "Nu al" en "Samen" getest`);
    if (!taken.some((t) => t.zone === "ons")) fout("niets blijft van ons");
    if (!groep) fout("ILO-groep onbekend");
    for (const naam of [j.naam, ...j.ook].map((n: string) => n.toLowerCase())) {
      if ((benaming.get(naam) ?? j.id) !== j.id) fout(`naam "${naam}" ook bij ${benaming.get(naam)}`);
      benaming.set(naam, j.id);
    }
    return { id: j.id, naam: j.naam, sector: j.sector, ook: j.ook, groep: groep?.[1] ?? "", ilo: groep?.[2] ?? "", taken };
  });
  const eigen = Object.entries(soorten).map(([id, s]) => ({ id, ...taakVan(id, [s.zone, "", id]) }));
  if (fouten.length) throw new Error(`content/mijn-job:\n${fouten.join("\n")}`);
  return { jobs, eigen };
}

const { jobs, eigen } = bouw();
export const JOBS = jobs;

/** De gegevens voor de tool (ao-config). */
export const mijnJobConfig = eenmaal(() => ({
  meta: { tool: "Wat doet AI met mijn job?", versie: VERSIE, configBijgewerktOp: NAGEKEKEN, canonicalUrl: "https://aiontcijferd.be/mijn-job", insluitUrl: "https://aiontcijferd.be/mijn-job/app/" },
  redactie: { gebouwdMet: "Claude Opus 5.6", methodeGoedgekeurdOp: "2026-12-22" },
  zones: ZONES, bewijs: BEWIJS, sectoren: SECTOREN, jobs, eigen,
  proeven: PROEVEN.proeven.map(({ id, titel, uitslag }) => ({ id, titel, uitslag })),
  feiten: Object.entries(FEIT).map(([id, f]) => ({ id, status: "gecontroleerd", laatstGecontroleerd: NAGEKEKEN, ...f })),
}));

export const sectorVan = (j: MijnJob) => SECTOREN.find((s) => s.id === j.sector)!;
export const perZone = (j: MijnJob) => ZONES.map((z) => ({ ...z, taken: j.taken.filter((t) => t.zone === z.id) })).filter((z) => z.taken.length);
export const linkTekst = (h: string) => (h.startsWith("/jobs/") ? "Probeer het met de taakkaart" : h.includes("/proeven#") ? "Bekijk de proef" : "Lees meer");
// Taakkaarten (B12) naar de zoeker.
export const BIJ_JOBPAGINA: Record<string, string> = { "medewerker-gemeente": "gemeentemedewerker", "leraar-secundair": "leraar-secundair", zelfstandige: "winkelier" };
