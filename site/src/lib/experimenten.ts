// Experimentenarchief (bouwplan B50). Gegevens: content/experimenten/<datum>-<slug>/ (experiment.yaml plus de bestanden),
// modellen.yaml en ijkproeven.yaml. Uitleg: content/experimenten/README.md.
// Vastleggen gebeurt met pipeline/experimenten.py: die schrijft per experiment een vingerafdruk (SHA-256) in slot.json.
// De bouw stopt als een vastgelegd experiment daarna verandert. Alleen `verder` en `noten` mogen nog wijzigen.
// Alleen vastgelegde experimenten komen online (AO_CONCEPTEN=1 toont ook concepten, om lokaal na te kijken).
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { eenmaal, iso, leesJson, leesYaml, pad, repoPad } from "./inhoud";
import { canon } from "./voorspellingen";

// De naam van het archief op de site (Duncan, 22/12/2026).
export const ARCHIEF_NAAM = "Het lab";

export const SOORTEN = { tekst: "Tekst", code: "Code", beeld: "Beeld", muziek: "Muziek", agent: "Agent" } as const;
export type Soort = keyof typeof SOORTEN;
export const SOORT_UITLEG: Record<Soort, string> = {
  tekst: "Brieven, uitleg, oefeningen en antwoorden.",
  code: "Tools en pagina's die een model bouwde. Je kunt ze hier uitproberen.",
  beeld: "Beelden die een model maakte.",
  muziek: "Muziek die een model componeerde.",
  agent: "Taken in meerdere stappen, die een model grotendeels zelf uitvoerde.",
};
export const OPDRACHT = { exact: "Letterlijk bewaard", gereconstrueerd: "Gereconstrueerd", "niet-bewaard": "Niet bewaard", gesloten: "Nog geheim" } as const;
export const INVOER = { letterlijk: "Letterlijk bewaard", samengevat: "Samengevat", geen: "Geen aparte invoer" } as const;
const VORMEN = ["tekst", "html", "beeld"] as const;
const VRIJ = ["verder", "noten"]; // mag nog veranderen na vastlegging; gelijk houden met pipeline/experimenten.py

/** Een spel of tool die te groot is voor het kader: een knop naar een eigen, schermvullende pagina. */
export type EigenPagina = { href: string; knop: string; beeld: string; alt: string; uitleg: string; privacy?: string };
export type Uitvoer = { bestand: string; naam: string; vorm: (typeof VORMEN)[number]; volledig: boolean; noot?: string; alt?: string; /** Een spel: muis vastzetten mag, en er komt een knop voor het volledige scherm. */ schermvullend?: boolean; eigen_pagina?: EigenPagina };
export type Model = { id: string; naam: string; maker: string };
export type Proef = { id: string; naam: string; soort: Soort; vastgesteld: string | null; toegang: "open" | "gesloten"; hulpmiddelen: string; wat: string; opdracht: string | null; vingerafdruk: string | null; bekijken: string[] };
export type Experiment = {
  slug: string; map: string; titel: string; kort: string; soort: Soort; type: "los" | "ijkproef"; proef?: string;
  datum: string; datumZeker: boolean; modellen: Model[]; tool: string; toegang: string; wie: string;
  opdracht: keyof typeof OPDRACHT; opdrachtNoot?: string; opdrachtTekst: string | null;
  invoer: keyof typeof INVOER; invoerNoot?: string; invoerTekst: string | null;
  pogingen: string; tijd: string; nabewerking: string; werkte: string; werkteNiet: string;
  uitvoer: Uitvoer[]; verder: { tekst: string; href: string }[]; noten: { datum: string; tekst: string }[];
  vastgelegd: string | null; vingerafdruk: string;
};

const MAP = pad("experimenten");
const laad = (f: string) => leesYaml("experimenten", f);
const sha = (b: Buffer | string) => crypto.createHash("sha256").update(b).digest("hex");

/** Vingerafdruk: de vaste velden plus de hash van elk bestand in de map. Gelijk aan pipeline/experimenten.py. */
function vingerafdruk(slug: string): string {
  const e = laad(`${slug}/experiment.yaml`);
  for (const v of VRIJ) delete e[v];
  const bestanden: Record<string, string> = {};
  for (const f of fs.readdirSync(path.join(MAP, slug)).sort()) {
    if (f !== "experiment.yaml") bestanden[f] = sha(fs.readFileSync(path.join(MAP, slug, f)));
  }
  return sha(canon({ velden: e, bestanden }));
}

export const modellen = eenmaal((): Model[] => Object.entries(laad("modellen.yaml")).map(([id, m]: [string, any]) => ({ id, naam: m.naam, maker: m.maker })));

/** Gesloten proef: vingerafdruk van alle bestanden in data/ijkproeven/<id>/. Vastgesteld = moet gelijk zijn aan `sha256`. */
function geheimeDruk(p: any): string | null {
  const map = repoPad("data", "ijkproeven", p.id);
  // In de publieke kopie van de repo ontbreekt deze map: dan geldt de vastgelegde vingerafdruk.
  if (!fs.existsSync(map)) return p.sha256 ?? null;
  const druk = sha(canon(Object.fromEntries(fs.readdirSync(map).filter((f) => !f.startsWith("_")).sort().map((f) => [f, sha(fs.readFileSync(path.join(map, f)))]))));
  if (p.vastgesteld && p.sha256 !== druk) throw new Error(`ijkproef ${p.id}: het materiaal is veranderd na het vaststellen (nu ${druk})`);
  return druk;
}

/** De ijkproeven die vastliggen (met AO_CONCEPTEN=1 ook de voorgestelde). */
export const proeven = eenmaal((): Proef[] =>
  (laad("ijkproeven.yaml").proeven as any[])
    .map((p) => {
      if (!(p.soort in SOORTEN)) throw new Error(`ijkproef ${p.id}: onbekende soort "${p.soort}"`);
      if (p.toegang === "open" && !p.opdracht) throw new Error(`ijkproef ${p.id}: open, maar zonder opdracht`);
      if (p.toegang === "gesloten" && p.opdracht) throw new Error(`ijkproef ${p.id}: gesloten, dus de opdracht hoort niet in dit publieke bestand`);
      return { ...p, opdracht: p.opdracht ?? null, vingerafdruk: p.toegang === "gesloten" ? geheimeDruk(p) : null, vastgesteld: p.vastgesteld ? iso(p.vastgesteld) : null };
    })
    .filter((p) => p.vastgesteld || process.env.AO_CONCEPTEN === "1"),
);

const VERPLICHT = ["titel", "kort", "soort", "type", "datum", "modellen", "tool", "toegang", "wie", "opdracht", "invoer", "pogingen", "tijd", "nabewerking", "werkte", "werkte_niet", "uitvoer"];

/** Alle experimenten voor de site, nieuwste eerst. */
export const experimenten = eenmaal((): Experiment[] => {
  const slot = leesJson("experimenten", "slot.json").experimenten as Record<string, { datum: string; sha256: string }>;
  const mappen = fs.readdirSync(MAP, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  for (const s of Object.keys(slot)) if (!mappen.includes(s)) throw new Error(`experimenten: "${s}" is vastgelegd maar de map is weg`);
  const lijst = mappen.map((slug): Experiment => {
    const fout = (m: string): never => { throw new Error(`experimenten/${slug}: ${m}`); };
    const e = laad(`${slug}/experiment.yaml`);
    for (const v of VERPLICHT) if (e[v] === undefined || e[v] === "" || e[v] === null) fout(`veld "${v}" ontbreekt`);
    if (!(e.soort in SOORTEN)) fout(`onbekende soort "${e.soort}"`);
    if (!(e.opdracht in OPDRACHT)) fout(`onbekende waarde voor opdracht: "${e.opdracht}"`);
    if (!(e.invoer in INVOER)) fout(`onbekende waarde voor invoer: "${e.invoer}"`);
    if (e.type !== "los" && e.type !== "ijkproef") fout(`onbekend type "${e.type}"`);
    if (!slug.startsWith(iso(e.datum) + "-")) fout("de mapnaam begint niet met de datum");
    const lees = (f: string) => (fs.existsSync(path.join(MAP, slug, f)) ? fs.readFileSync(path.join(MAP, slug, f), "utf8") : null);
    const opdrachtTekst = lees("opdracht.txt");
    const invoerTekst = lees("invoer.md");
    if (!["niet-bewaard", "gesloten"].includes(e.opdracht) && !opdrachtTekst) fout("opdracht.txt ontbreekt");
    if (e.invoer !== "geen" && !invoerTekst) fout("invoer.md ontbreekt");
    if (e.type === "ijkproef") {
      const p = (laad("ijkproeven.yaml").proeven as any[]).find((x) => x.id === e.proef) ?? fout(`onbekende ijkproef "${e.proef}"`);
      if (!p.vastgesteld) fout(`ijkproef "${e.proef}" is nog niet vastgesteld`);
      if (p.toegang === "gesloten" ? e.opdracht !== "gesloten" || opdrachtTekst : false) fout("een gesloten ijkproef krijgt `opdracht: gesloten`, zonder opdracht.txt");
      if (p.toegang === "open" && (e.opdracht !== "exact" || opdrachtTekst!.trim() !== p.opdracht.trim())) fout("de opdracht is niet letterlijk die van de ijkproef");
    }
    for (const u of e.uitvoer as Uitvoer[]) {
      if (!VORMEN.includes(u.vorm)) fout(`onbekende vorm "${u.vorm}"`);
      if (!fs.existsSync(path.join(MAP, slug, u.bestand))) fout(`bestand "${u.bestand}" ontbreekt`);
      if (!u.volledig && !u.noot) fout(`"${u.bestand}" is niet volledig, maar er staat niet bij wat ontbreekt`);
      if (u.vorm === "beeld" && !u.alt) fout(`beeld "${u.bestand}" heeft geen beschrijving (alt)`);
      if (u.eigen_pagina && !fs.existsSync(repoPad("site", "public", u.eigen_pagina.href, "index.html"))) fout(`"${u.eigen_pagina.href}" bestaat niet in site/public`);
    }
    const druk = vingerafdruk(slug);
    if (slot[slug] && slot[slug].sha256 !== druk) fout("is veranderd na de vastlegging. Zet het terug, of voeg een noot toe onder `noten`.");
    return {
      slug, map: path.join(MAP, slug), titel: e.titel, kort: e.kort, soort: e.soort, type: e.type, proef: e.proef,
      datum: iso(e.datum), datumZeker: e.datum_zeker !== false,
      modellen: (e.modellen as string[]).map((id) => modellen().find((m) => m.id === id) ?? fout(`model "${id}" staat niet in modellen.yaml`)),
      tool: e.tool, toegang: e.toegang, wie: e.wie,
      opdracht: e.opdracht, opdrachtNoot: e.opdracht_noot || undefined, opdrachtTekst,
      invoer: e.invoer, invoerNoot: e.invoer_noot || undefined, invoerTekst,
      pogingen: e.pogingen, tijd: e.tijd, nabewerking: e.nabewerking, werkte: e.werkte, werkteNiet: e.werkte_niet,
      uitvoer: e.uitvoer, verder: e.verder ?? [], noten: (e.noten ?? []).map((n: any) => ({ datum: iso(n.datum), tekst: n.tekst })),
      vastgelegd: slot[slug]?.datum ?? null, vingerafdruk: druk,
    };
  });
  return lijst.filter((e) => e.vastgelegd || process.env.AO_CONCEPTEN === "1").sort((a, b) => b.datum.localeCompare(a.datum) || a.titel.localeCompare(b.titel));
});

/** Waar de bezoeker het originele bestand vindt. HTML gaat als platte tekst: los geopend draait ze zo nooit op ons domein. */
export const bestandsnaam = (u: Uitvoer) => (u.vorm === "html" ? `${u.bestand}.txt` : u.bestand);
export const bestandAdres = (e: Experiment, u: Uitvoer) => `/lab/bestand/${e.slug}/${bestandsnaam(u)}`;
