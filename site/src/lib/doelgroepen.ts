import { alleEdities, type Editie, type Onderwerp } from "./edities";

export const DOELGROEPEN = [
  // label: het woord in de inhoud (labels van edities, `voor` van fiches en pakketten, doelgroepen van vragen).
  // titel: wat de bezoeker ziet (mag afwijken van het label). Een nieuw label ook in pipeline/triage.py en de prompts zetten.
  { label: "Onderwijs", titel: "Onderwijs", slug: "onderwijs", wie: "leraren en directies", vraag: "Wat verandert er in de klas, voor leerlingen en leraren?" },
  { label: "Werk", titel: "Werk", slug: "werk", wie: "werknemers, werkgevers en HR", vraag: "Welke taken en jobs verschuiven, en hoe snel?" },
  { label: "Lokale overheden", titel: "Lokale besturen en OCMW", slug: "lokale-overheden", wie: "steden, gemeenten en OCMW's", vraag: "Wat moet een stad of gemeente nu weten of beslissen?" },
  { label: "Zelfstandigen", titel: "Zelfstandigen en kmo's", slug: "zelfstandigen", wie: "zelfstandigen en kmo's", vraag: "Wat kun je er morgen mee, en waar moet je op letten?" },
  { label: "Bibliotheken", titel: "Bibliotheken", slug: "bibliotheken", wie: "bibliotheken en cultuurwerkers", vraag: "Wat betekent dit voor informatie, lezen en digitale geletterdheid?" },
  { label: "Ouders", titel: "Ouders en gezin", slug: "ouders", wie: "ouders, grootouders en gezinnen", vraag: "Wat doen je kinderen met AI, en welke afspraken maak je thuis?" },
  { label: "Jongeren", titel: "Jongeren en studenten", slug: "jongeren", wie: "jongeren en studenten", vraag: "Mag het voor school, leer je er nog iets mee, en wat betekent het voor je toekomst?" },
  { label: "Verenigingen", titel: "Verenigingen en vrijwilligers", slug: "verenigingen", wie: "verenigingen, vzw's en vrijwilligers", vraag: "Wat mag je met AI in je vereniging, en hoe bescherm je je leden?" },
  { label: "Makers", titel: "Makers en auteurs", slug: "makers", wie: "schrijvers, illustratoren, fotografen, muzikanten en andere makers", vraag: "Mag AI leren van je werk, wat blijft van jou als je AI gebruikt, en moet je het vermelden?" },
  { label: "Burgers", titel: "Burgers", slug: "burgers", wie: "iedereen", vraag: "Wat merk jij ervan in je dagelijks leven, en wat zijn je rechten?" },
] as const;

export type Doelgroep = (typeof DOELGROEPEN)[number];

export const zelfdeLabel = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
/** De slugs bij een lijst labels uit de inhoud. Een onbekend label stopt de bouw. */
export const slugsVan = (labels: string[] = [], waar: string): string[] =>
  labels.map((l) => {
    const d = DOELGROEPEN.find((g) => zelfdeLabel(g.label, l));
    if (!d) throw new Error(`${waar}: onbekende doelgroep "${l}"`);
    return d.slug;
  });

export const onderwerpenVoor = (label: string): { editie: Editie; onderwerp: Onderwerp }[] =>
  alleEdities().flatMap((editie) => editie.onderwerpen.filter((o) => o.labels.some((l) => zelfdeLabel(l, label))).map((onderwerp) => ({ editie, onderwerp })));
