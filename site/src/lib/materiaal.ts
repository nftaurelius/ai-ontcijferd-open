// Open lesmateriaal: cursus, lespakketten en lezingen onder Creative Commons.
// Elk pakket is een map in content/materiaal/<slug>/ met een pakket.md (frontmatter + uitleg)
// en een map bestanden/ met wat bezoekers downloaden. De site maakt er zelf een zip van.
// Zie content/materiaal/README.md voor hoe je een pakket toevoegt.
import fs from "node:fs";
import path from "node:path";
import { alleBestanden, eenmaal, iso, leesMd, md, pad, tekst } from "./inhoud";
import { SITE_URL } from "./seo";

export const SOORTEN = {
  cursus: "Cursus",
  workshop: "Workshop",
  lezing: "Lezing",
  gesprek: "Gespreksformat",
  fiches: "Fiches",
  fundament: "Fundament",
} as const;
export type Soort = keyof typeof SOORTEN;

export const LICENTIES: Record<string, { naam: string; url: string; kort: string }> = {
  "CC BY 4.0": {
    naam: "Creative Commons Naamsvermelding 4.0",
    url: "https://creativecommons.org/licenses/by/4.0/deed.nl",
    kort: "Je mag het gebruiken, aanpassen en delen, ook als je er geld voor vraagt, zolang je AI Ontcijferd vermeldt en aangeeft dat je het aanpaste.",
  },
  "CC BY-SA 4.0": {
    naam: "Creative Commons Naamsvermelding-GelijkDelen 4.0",
    url: "https://creativecommons.org/licenses/by-sa/4.0/deed.nl",
    kort: "Je mag het gebruiken, aanpassen en delen, ook als je er geld voor vraagt, zolang je AI Ontcijferd vermeldt, aangeeft dat je het aanpaste en je eigen versie onder dezelfde licentie deelt.",
  },
};

export type Bestand = {
  naam: string; // bestandsnaam zoals hij gedownload wordt
  omschrijving: string;
  formaat: string; // "PDF", "Word", ...
  bytes: number;
  pad: string; // absoluut pad op schijf (alleen bij het bouwen)
  url: string;
};

export type Organisatie = {
  /** Wat deelnemers mee naar huis nemen: een document of besluit (staat ook in de bijsluiter). */
  naarHuisMet: string;
  /** Hoe je met twee deelneemt of geeft, en wie wat doet. */
  perTwee: string;
  /** Korte opdracht vooraf (optioneel). */
  vooraf: string;
  /** Terugkommoment na vier weken (optioneel). */
  terugkommoment: string;
  /** Het onderwerp voor de prompt "Lokaal voorbeeld". */
  lokaalOnderwerp: string;
};

// Wie er in de zaal zit: veld `publiek` in pakket.md (bouwplan B58, gekozen door de redactie op 18/12/2026 op vraag
// van Duncan). Vaste lijst, zodat de filter op /materiaal klopt; een onbekende waarde stopt de bouw.
export const PUBLIEK: [string, string][] = [
  ["volwassenen", "Volwassenen en 50-plussers"],
  ["werk", "Medewerkers en vrijwilligers"],
  ["bestuur", "Bestuur en leiding"],
  ["leraren", "Leraren en schoolteams"],
  ["leerlingen", "Leerlingen en jongeren"],
  ["ouders", "Ouders en opvoeders"],
];
function publiekUit(slug: string, v: unknown): string[] {
  const lijst = Array.isArray(v) ? v.map(String) : [];
  for (const x of lijst) {
    if (!PUBLIEK.some(([k]) => k === x)) throw new Error(`materiaal: onbekend publiek "${x}" in ${slug}/pakket.md (kies uit ${PUBLIEK.map(([k]) => k).join(", ")})`);
  }
  return lijst;
}

export type Pakket = {
  slug: string;
  titel: string;
  samenvatting: string;
  soort: Soort;
  status: "beschikbaar" | "in-voorbereiding";
  voor: string[];
  /** Wie er in de zaal zit (bouwplan B58), uit de vaste lijst PUBLIEK; het veld `voor` zegt waar je het geeft. */
  publiek: string[];
  deelnemers: string;
  niveau: string;
  /** De niveaus uit de niveaucheck waarbij het pakket past, bv. ["N0", "N1", "N2"]; leeg als onbekend. */
  niveaus: string[];
  duur: string;
  versie: string;
  bijgewerkt: string;
  licentie: string;
  maker: string;
  /** Wie testte het en hoe; leeg = nog niet getest (bijsluiter, huisstijl 1.0). */
  getest: string;
  /** Sessies die iemand echt gaf (bouwplan B19): datum, soort plaats, aantal deelnemers. Leeg = nog nooit gegeven. */
  praktijk: { datum: string; plaats: string; deelnemers: number; noot: string }[];
  /** "Zo geef je dit" (bouwplan B09): ruwe velden uit de frontmatter; zie zoGeefJeDit() in lib/zogeefjedit.ts. */
  zoGeefJeDitRuw: Record<string, unknown> | null;
  /** Vaste werkvormen voor pakketten voor organisaties (bouwplan B42); null als het pakket voor personen is. */
  organisatie: Organisatie | null;
  /** Map met de bestanden, voor wie ze bij het bouwen moet lezen (zoals het lesgeversdossier). */
  map: string;
  volgorde: number;
  personaliseren: string;
  html: string;
  bestanden: Bestand[];
  zipUrl: string;
  zipNaam: string;
};

const FORMATEN: Record<string, string> = {
  pdf: "PDF",
  docx: "Word",
  doc: "Word",
  odt: "OpenDocument-tekst",
  pptx: "PowerPoint",
  odp: "OpenDocument-presentatie",
  xlsx: "Excel",
  ods: "OpenDocument-rekenblad",
  md: "Tekst (Markdown)",
  txt: "Tekst",
  html: "Webpagina",
  png: "Afbeelding",
  jpg: "Afbeelding",
  jpeg: "Afbeelding",
  svg: "Afbeelding",
  mp4: "Video",
  mp3: "Audio",
  csv: "Tabel (CSV)",
};

/** Bestandsnaam zonder extensie: "01-draaiboek/AO-01-draaiboek.pdf" -> "01-draaiboek/AO-01-draaiboek". */
const stam = (naam: string) => naam.replace(/\.[^./]+$/, "");
const extensie = (naam: string) => naam.split(".").pop()?.toLowerCase() ?? "";

// Volgorde van de formaten binnen één document: eerst om te printen, dan om aan te passen, dan de bron.
const FORMAAT_VOLGORDE = ["pdf", "pptx", "docx", "xlsx", "odt", "odp", "ods", "md", "txt"];

export type Groep = { stam: string; titel: string; omschrijving: string; bestanden: Bestand[] };

/** Dezelfde tekst in meer formaten (pdf, docx, md) wordt één regel met een link per formaat. */
export function groepen(p: Pakket): Groep[] {
  const uit: Groep[] = [];
  for (const b of p.bestanden) {
    const s = stam(b.naam);
    let g = uit.find((x) => x.stam === s);
    if (!g) {
      g = { stam: s, titel: s.split("/").pop() ?? s, omschrijving: "", bestanden: [] };
      uit.push(g);
    }
    g.bestanden.push(b);
    if (!g.omschrijving && b.omschrijving) g.omschrijving = b.omschrijving;
  }
  const rang = (b: Bestand) => {
    const i = FORMAAT_VOLGORDE.indexOf(extensie(b.naam));
    return i === -1 ? 99 : i;
  };
  for (const g of uit) g.bestanden.sort((a, b) => rang(a) - rang(b));
  return uit;
}

/** "N0–N2 · ..." -> ["N0","N1","N2"]; "N1 · Starter" -> ["N1"]; "N0 tot N4" -> alle vijf. */
function niveausUit(tekst: string): string[] {
  const m = tekst.match(/N(\d)\s*(?:[–-]|tot)\s*N?(\d)/) ?? tekst.match(/N(\d)/);
  if (!m) return [];
  const van = Number(m[1]), tot = Number(m[2] ?? m[1]);
  return Array.from({ length: tot - van + 1 }, (_, i) => `N${van + i}`);
}

/** Korte weergave: "N0–N2" of "N1". */
export function niveauKort(p: { niveaus: string[] }): string {
  const n = p.niveaus;
  return n.length === 0 ? "" : n.length === 1 ? n[0] : `${n[0]}–${n[n.length - 1]}`;
}

/** De bestanden van een pakket: eerst in de volgorde van de frontmatter, daarna alfabetisch. */
function bestandenVan(slug: string, ruw: { bestand: string; omschrijving?: string }[] = []): Bestand[] {
  const map = pad("materiaal", slug, "bestanden");
  const past = (naam: string) => (b: { bestand: string }) => b.bestand === naam || b.bestand === stam(naam);
  const plaats = (naam: string) => { const i = ruw.findIndex(past(naam)); return i === -1 ? 999 : i; };
  return alleBestanden(map)
    .map((naam) => {
      const ext = extensie(naam);
      return {
        naam,
        omschrijving: ruw.find(past(naam))?.omschrijving ?? "",
        formaat: FORMATEN[ext] ?? ext.toUpperCase(),
        bytes: fs.statSync(path.join(map, naam)).size,
        pad: path.join(map, naam),
        url: `/materiaal/${slug}/bestanden/${naam.split("/").map(encodeURIComponent).join("/")}`,
      };
    })
    .sort((a, b) => plaats(a.naam) - plaats(b.naam) || a.naam.localeCompare(b.naam, "nl"));
}

export const allePakketten = eenmaal((): Pakket[] =>
  fs.readdirSync(pad("materiaal"))
    .filter((slug) => fs.existsSync(pad("materiaal", slug, "pakket.md")))
    .map((slug) => {
      const { data, content } = leesMd("materiaal", slug, "pakket.md");
      const bestanden = bestandenVan(slug, data.bestanden);
      const versie = tekst(data.versie, "1.0");
      const o = data.organisatie;
      return {
        slug,
        titel: tekst(data.titel, slug),
        samenvatting: tekst(data.samenvatting),
        soort: data.soort in SOORTEN ? (data.soort as Soort) : "workshop",
        // Een pakket is pas beschikbaar als het dat zegt én er iets te downloaden valt.
        status: data.status === "beschikbaar" && bestanden.length ? ("beschikbaar" as const) : ("in-voorbereiding" as const),
        voor: data.voor ?? [],
        publiek: publiekUit(slug, data.publiek),
        deelnemers: tekst(data.deelnemers),
        niveau: tekst(data.niveau),
        niveaus: niveausUit(tekst(data.niveau)),
        duur: tekst(data.duur),
        versie,
        bijgewerkt: iso(data.bijgewerkt),
        licentie: LICENTIES[data.licentie] ? data.licentie : "CC BY 4.0",
        maker: tekst(data.maker, "Duncan Panis"),
        getest: tekst(data.getest),
        praktijk: (data.praktijk ?? []).map((x: any) => {
          if (!x?.datum || !x?.plaats || !Number(x?.deelnemers)) throw new Error(`pakket ${slug}: een sessie onder "praktijk" mist datum, plaats of deelnemers`);
          return { datum: iso(x.datum), plaats: tekst(x.plaats), deelnemers: Number(x.deelnemers), noot: tekst(x.noot) };
        }),
        zoGeefJeDitRuw: data.zo_geef_je_dit ?? null,
        organisatie: o
          ? { naarHuisMet: tekst(o.naar_huis_met), perTwee: tekst(o.per_twee), vooraf: tekst(o.vooraf), terugkommoment: tekst(o.terugkommoment), lokaalOnderwerp: tekst(o.lokaal_onderwerp) }
          : null,
        map: pad("materiaal", slug),
        volgorde: Number(data.volgorde ?? 100),
        personaliseren: tekst(data.personaliseren).trim(),
        html: content.trim() ? md(content) : "",
        bestanden,
        zipUrl: `/materiaal/${slug}.zip`,
        zipNaam: `${slug}-v${versie}.zip`,
      };
    })
    .sort((a, b) => a.volgorde - b.volgorde || a.titel.localeCompare(b.titel, "nl")),
);

export function beschikbarePakketten(): Pakket[] {
  return allePakketten().filter((p) => p.status === "beschikbaar");
}

export function grootte(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} kB`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;
}

export function totaleGrootte(p: Pakket): number {
  return p.bestanden.reduce((s, b) => s + b.bytes, 0);
}

/** De regel die wie het materiaal gebruikt, overneemt. */
export function naamsvermelding(p: Pakket, aangepastDoor = "[naam van je organisatie]"): string {
  return `Gebaseerd op "${p.titel}" (versie ${p.versie}) van AI Ontcijferd, ${SITE_URL.replace("https://", "")}/materiaal/${p.slug}, ${p.licentie}. Aangepast door ${aangepastDoor}.`;
}

/** Algemene prompt om een pakket met AI aan te passen. Werkt in elke chatbot die bestanden aanneemt. */
export function personalisatiePrompt(p?: Pakket): string {
  const wat = p ? `het pakket "${p.titel}" (versie ${p.versie}, ${p.licentie})` : "een open lespakket";
  const regels = [
    `Je helpt me ${wat} van AI Ontcijferd aan te passen voor mijn organisatie. De bestanden van het pakket zitten in de bijlage.`,
    "",
    "Over mijn organisatie en mijn publiek:",
    "- Organisatie: [naam en soort, bijvoorbeeld een bibliotheek, school, gemeente of bedrijf]",
    "- Deelnemers: [wie, hoeveel, leeftijd, voorkennis, taal]",
    "- Beschikbare tijd: [bijvoorbeeld 2 uur, of 3 sessies van 1 uur]",
    "- AI-tools die deelnemers mogen en kunnen gebruiken: [bijvoorbeeld alleen gratis tools, of het zakelijke account van de organisatie]",
    "- Voorbeelden en thema's uit onze eigen omgeving: [lokale voorbeelden, eigen diensten, actuele vragen]",
    "- Wat er zeker uit mag: [onderdelen die niet passen]",
    "",
    "Wat ik van je vraag:",
    "1. Geef me eerst een korte lijst van wat je wilt veranderen en waarom. Wacht op mijn akkoord voor je de bestanden aanpast.",
    "2. Houd de opbouw en de leerdoelen. Pas voorbeelden, oefeningen, woordkeuze en timing aan aan dit publiek.",
    "3. Verander geen feiten zonder het te melden. Zet [NAKIJKEN] bij alles wat afhangt van prijzen, regels of de versie van een AI-tool: dat verandert snel.",
    "4. Gebruik geen namen of gegevens van echte mensen in voorbeelden of oefeningen.",
    `5. Laat deze naamsvermelding staan, met onze naam ingevuld: ${p ? naamsvermelding(p) : "Gebaseerd op [titel] van AI Ontcijferd (aiontcijferd.be/materiaal), CC BY 4.0. Aangepast door [naam van je organisatie]."}`,
    "6. Zet geen logo of naam van AI Ontcijferd op de voorpagina alsof wij deze versie maakten.",
  ];
  if (p?.personaliseren) {
    regels.push("", "Specifiek voor dit pakket:", p.personaliseren);
  }
  return regels.join("\n");
}

export function leesmij(p: Pakket): string {
  const lic = LICENTIES[p.licentie];
  return [
    `${p.titel}`,
    `Versie ${p.versie}${p.bijgewerkt ? `, bijgewerkt op ${p.bijgewerkt}` : ""}`,
    `Van AI Ontcijferd: ${SITE_URL}/materiaal/${p.slug}`,
    "",
    p.samenvatting,
    "",
    "WAT ZIT ERIN",
    ...groepen(p).map((g) => `- ${g.bestanden.length === 1 ? g.bestanden[0].naam : `${g.stam} (${g.bestanden.map((b) => b.formaat).join(", ")})`}${g.omschrijving ? `: ${g.omschrijving}` : ""}`),
    "",
    "LICENTIE",
    `${lic.naam} (${p.licentie}): ${lic.url}`,
    lic.kort,
    "",
    "NAAMSVERMELDING (neem deze regel over in je eigen versie)",
    naamsvermelding(p),
    "",
    "AANPASSEN MET AI",
    `Uitleg in stappen: ${SITE_URL}/materiaal/gebruiken`,
    "Je kunt deze prompt in een chatbot plakken, samen met de bestanden uit dit pakket:",
    "",
    personalisatiePrompt(p),
    "",
    "Laat in de chatbot geen persoonsgegevens achter. Twijfel je? Doe eerst de Plakcheck:",
    `${SITE_URL}/plakcheck`,
    "",
    ...(p.soort === "fundament"
      ? ["GEBRUIK JE DIT? LAAT HET WETEN", "Waar en hoe gebruik je het, en wat zou je anders willen? Mail naar redactie@aiontcijferd.be.", ""]
      : ["GAF JE DIT PAKKET? LAAT HET WETEN", "Wat werkte, wat niet, wat paste je aan? Twee minuten van jou maken de volgende versie beter:", `${SITE_URL}/gegeven/${p.slug}`, ""]),
    "Fout gezien? Mail het naar redactie@aiontcijferd.be, met de naam van het pakket en het versienummer.",
    "",
  ].join("\r\n");
}

// ---- Duur, formaten en voorbeelddia (bouwplan B58) ----

/** Hoe lang de sessie zelf duurt, in minuten, uit het begin van het veld duur. Null als het niet te lezen is. */
export function sessieMinuten(duur: string): number | null {
  const d = duur.toLowerCase();
  let m = /^(\d+)\s+lessen van (\d+) minuten/.exec(d);
  if (m) return Number(m[1]) * Number(m[2]);
  m = /^(\d+)(?:,(\d+))?\s*uur(?:\s+(\d+))?/.exec(d);
  if (m) return Number(m[1]) * 60 + (m[2] ? Math.round(Number(`0.${m[2]}`) * 60) : 0) + (m[3] ? Number(m[3]) : 0);
  m = /^(\d+)\s*minuten/.exec(d);
  if (m) return Number(m[1]);
  return null;
}

export const DUURKLASSEN: [string, string][] = [
  ["kort", "Tot een uur"],
  ["middel", "Tot twee uur"],
  ["lang", "Langer dan twee uur"],
];
export function duurKlasse(duur: string): string {
  const m = sessieMinuten(duur);
  if (m === null) return "";
  return m <= 60 ? "kort" : m <= 120 ? "middel" : "lang";
}

/** "3 uur 30" voor 210 minuten. */
export function minutenLeesbaar(m: number): string {
  const u = Math.floor(m / 60);
  const r = m % 60;
  if (u === 0) return `${r} minuten`;
  return r === 0 ? `${u} uur` : `${u} uur ${r}`;
}

const FORMAAT_NAAM: Record<string, string> = { pdf: "pdf", pptx: "PowerPoint", docx: "Word", xlsx: "Excel", md: "Markdown", odt: "OpenDocument", odp: "OpenDocument" };
/** De formaten in een pakket, bv. ["pdf", "PowerPoint", "Word", "Markdown"]. */
export function formaten(p: Pakket): string[] {
  const exts = new Set(p.bestanden.map((b) => extensie(b.naam)));
  return FORMAAT_VOLGORDE.filter((e) => exts.has(e)).map((e) => FORMAAT_NAAM[e] ?? e);
}

/** Een voorbeelddia (public/materiaal-voorbeeld/<slug>.png, gemaakt met scripts/voorbeelddias.sh), of null. */
export function voorbeeldDia(slug: string): string | null {
  return fs.existsSync(path.resolve(process.cwd(), `public/materiaal-voorbeeld/${slug}.png`)) ? `/materiaal-voorbeeld/${slug}.png` : null;
}

/** Wat deelnemers vooraf nodig hebben, uit het veld deelnemers: de zinnen over een toestel, laptop of eigen account. */
export function vooraf(p: Pakket): string {
  return p.deelnemers
    .split(/(?<=\.)\s+/)
    .filter((z) => /toestel|laptop|account nodig|smartphone/i.test(z))
    .join(" ");
}
