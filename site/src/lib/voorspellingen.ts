// Voorspellingsregister (bouwplan B44). Gegevens: content/voorspellingen/<jaar>.yaml en content/uitspraken.yaml.
// Vastleggen gebeurt met pipeline/voorspellingen.py; die schrijft per voorspelling een vingerafdruk (SHA-256) in
// content/voorspellingen/<jaar>.slot.json. Deze lib weigert de bouw als een vast veld daarna verandert.
// De rekenregel voor de vingerafdruk (canon + VAST) moet gelijk blijven aan die in het Python-script; de zelftest
// hieronder bevat een testvector die door het script berekend is.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import yaml from "js-yaml";

export type Bron = { naam: string; url: string };
export type Status = "open" | "waar" | "niet-waar" | "niet-te-beoordelen";
export type Oordeel = { datum: string; toelichting: string; bron?: Bron };
export type Deelnemer = { id: string; naam: string; uitleg: string };
export type Voorspelling = {
  id: string;
  thema: string;
  herkomst?: string;
  uitspraak: string;
  criterium: string;
  bron: string;
  beslisdatum: string;
  stand?: string;
  stand_bronnen: Bron[];
  kansen: Record<string, number | null>;
  toelichtingen?: Record<string, string>;
  vastgelegd: string | null;
  status: Status;
  oordeel?: Oordeel;
  vingerafdruk: string;
};
export type Vastlegging = { datum: string; ids: string[]; sha256_bestand: string; archief: string | null };
export type Register = {
  jaar: number;
  deelnemers: Deelnemer[];
  themas: Record<string, string>;
  alle: Voorspelling[];
  vastleggingen: Vastlegging[];
};
export type UitspraakStatus = "open" | "uitgekomen" | "niet-uitgekomen" | "niet-te-beoordelen";
export type Uitspraak = {
  id: string; wie: string; rol: string; datum: string; gezegd: string; citaat?: string; nakijken: string;
  beslisdatum: string; bron: Bron; status: UitspraakStatus; oordeel?: Oordeel;
};

// Alles behalve status en oordeel ligt vast na vastlegging. Gelijk houden met VAST in pipeline/voorspellingen.py.
export const VAST = ["id", "thema", "herkomst", "uitspraak", "criterium", "bron", "beslisdatum", "stand", "stand_bronnen", "kansen", "toelichtingen", "vastgelegd"];
export const VAGE_WOORDEN = ["waarschijnlijk", "aanzienlijk", "binnenkort", "ongeveer", "mogelijk", "grotendeels", "veel", "snel", "flink", "sterk"];
export const KANS_MIN = 5;
export const KANS_MAX = 95;
export const MIN_BEOORDEELD = 5; // pas vanaf zoveel beoordeelde voorspellingen tonen we een score
export const STATUS_LABEL: Record<Status, string> = { open: "Open", waar: "Waar", "niet-waar": "Niet waar", "niet-te-beoordelen": "Niet te beoordelen" };
export const UITSPRAAK_LABEL: Record<UitspraakStatus, string> = { open: "Open", uitgekomen: "Uitgekomen", "niet-uitgekomen": "Niet uitgekomen", "niet-te-beoordelen": "Niet te beoordelen" };

const iso = (d: unknown): any => (d instanceof Date ? d.toISOString().slice(0, 10) : d);
const CONTENT = path.resolve(process.cwd(), "../content");

/** Canonieke JSON: sleutels gesorteerd, geen spaties, datums als JJJJ-MM-DD (gelijk aan json.dumps in het script). */
export function canon(w: unknown): string {
  const x = iso(w);
  if (x === undefined || x === null) return "null";
  if (Array.isArray(x)) return "[" + x.map(canon).join(",") + "]";
  if (typeof x === "object") {
    return "{" + Object.keys(x).sort().map((k) => JSON.stringify(k) + ":" + canon((x as any)[k])).join(",") + "}";
  }
  return JSON.stringify(x);
}

export function vingerafdruk(v: Record<string, unknown>): string {
  const vast: Record<string, unknown> = {};
  for (const k of VAST) vast[k] = v[k] ?? null;
  return crypto.createHash("sha256").update(canon(vast), "utf8").digest("hex");
}

export function vageWoorden(tekst: string): string[] {
  const t = tekst.toLowerCase();
  return VAGE_WOORDEN.filter((w) => new RegExp(`(^|[^\\p{L}])${w}([^\\p{L}]|$)`, "u").test(t));
}

export const geldigeKans = (k: unknown): boolean => Number.isInteger(k) && (k as number) >= KANS_MIN && (k as number) <= KANS_MAX;

// ---------------------------------------------------------------- rekenregels

export type Uitkomst = { p: number; o: 0 | 1 }; // p = kans tussen 0 en 1, o = 1 als waar

/** Brier-score: het gemiddelde van (kans - uitkomst)². 0 is perfect; altijd 50% zeggen geeft 0,25. */
export function brier(rijen: Uitkomst[]): number | null {
  if (rijen.length === 0) return null;
  return rijen.reduce((s, r) => s + (r.p - r.o) ** 2, 0) / rijen.length;
}

export const BAKKEN = [
  { van: 5, tot: 20 },
  { van: 21, tot: 40 },
  { van: 41, tot: 60 },
  { van: 61, tot: 80 },
  { van: 81, tot: 95 },
];
export type Bak = { van: number; tot: number; n: number; gemiddeldeKans: number | null; aandeelWaar: number | null };

/** Kalibratie: per bak van kansen, hoe vaak het ook echt gebeurde. Goed gekalibreerd = op de diagonaal. */
export function kalibratie(rijen: Uitkomst[]): Bak[] {
  return BAKKEN.map(({ van, tot }) => {
    const in_ = rijen.filter((r) => Math.round(r.p * 100) >= van && Math.round(r.p * 100) <= tot);
    const n = in_.length;
    return {
      van, tot, n,
      gemiddeldeKans: n ? in_.reduce((s, r) => s + r.p, 0) / n : null,
      aandeelWaar: n ? in_.reduce((s, r) => s + r.o, 0) / n : null,
    };
  });
}

export const toonScore = (aantal: number): boolean => aantal >= MIN_BEOORDEELD;

// ---------------------------------------------------------------- laden en bewaken

const fout = (bestand: string, m: string): never => { throw new Error(`${bestand}: ${m}`); };

function controleerVoorspelling(v: any, deelnemers: string[], themas: Record<string, string>, bestand: string) {
  for (const veld of ["id", "thema", "uitspraak", "criterium", "bron", "beslisdatum", "kansen"]) {
    if (!v[veld]) fout(bestand, `${v.id}: veld ${veld} ontbreekt`);
  }
  if (!themas[v.thema]) fout(bestand, `${v.id}: onbekend thema ${v.thema}`);
  for (const d of Object.keys(v.kansen)) if (!deelnemers.includes(d)) fout(bestand, `${v.id}: onbekende deelnemer ${d}`);
  for (const d of Object.keys(v.toelichtingen ?? {})) if (!deelnemers.includes(d)) fout(bestand, `${v.id}: toelichting van onbekende deelnemer ${d}`);
  for (const d of deelnemers) {
    const k = v.kansen[d];
    if (k !== null && k !== undefined && !geldigeKans(k)) fout(bestand, `${v.id}: kans van ${d} is ${k}, moet ${KANS_MIN} tot ${KANS_MAX} zijn`);
  }
  for (const veld of ["uitspraak", "criterium"]) {
    const vaag = vageWoorden(v[veld]);
    if (vaag.length) fout(bestand, `${v.id}: vage woorden in ${veld}: ${vaag.join(", ")}`);
  }
  if (!v.stand_bronnen?.length) fout(bestand, `${v.id}: stand zonder bron`);
  if (!["open", "waar", "niet-waar", "niet-te-beoordelen"].includes(v.status)) fout(bestand, `${v.id}: onbekende status ${v.status}`);
  if (v.status !== "open") {
    if (!v.vastgelegd) fout(bestand, `${v.id}: een concept kan niet beoordeeld worden`);
    if (!v.oordeel?.datum || !v.oordeel?.toelichting || !v.oordeel?.bron?.url) fout(bestand, `${v.id}: oordeel zonder datum, toelichting of bron`);
    // "Niet waar" kan pas na de beslisdatum; "waar" mag vroeger, als het al gebeurd is.
    if (v.status === "niet-waar" && iso(v.oordeel.datum) < iso(v.beslisdatum)) fout(bestand, `${v.id}: 'niet waar' vóór de beslisdatum`);
  }
}

const caches = new Map<number, Register>();

export function register(jaar = 2027): Register {
  if (caches.has(jaar)) return caches.get(jaar)!;
  const bestand = `content/voorspellingen/${jaar}.yaml`;
  const data = yaml.load(fs.readFileSync(path.join(CONTENT, "voorspellingen", `${jaar}.yaml`), "utf8")) as any;
  const slotPad = path.join(CONTENT, "voorspellingen", `${jaar}.slot.json`);
  const slot = fs.existsSync(slotPad) ? JSON.parse(fs.readFileSync(slotPad, "utf8")) : { vastleggingen: [], voorspellingen: {} };
  const deelnemers = (data.deelnemers as Deelnemer[]).map((d) => d.id);
  const ids = new Set<string>();
  const alle: Voorspelling[] = (data.voorspellingen as any[]).map((v) => {
    if (ids.has(v.id)) fout(bestand, `id ${v.id} komt meer dan eens voor`);
    ids.add(v.id);
    controleerVoorspelling(v, deelnemers, data.themas, bestand);
    const afdruk = vingerafdruk(v);
    if (v.vastgelegd) {
      const verwacht = slot.voorspellingen[v.id];
      if (!verwacht) fout(bestand, `${v.id} is vastgelegd maar staat niet in ${jaar}.slot.json (gebruik pipeline/voorspellingen.py vastleggen)`);
      if (verwacht !== afdruk) fout(bestand, `${v.id}: een vast veld is gewijzigd na vastlegging. Bijstellen = een nieuwe voorspelling met een nieuwe id.`);
    }
    return {
      ...v,
      beslisdatum: iso(v.beslisdatum),
      vastgelegd: v.vastgelegd ? iso(v.vastgelegd) : null,
      oordeel: v.oordeel ? { ...v.oordeel, datum: iso(v.oordeel.datum) } : undefined,
      vingerafdruk: afdruk,
    } as Voorspelling;
  });
  for (const id of Object.keys(slot.voorspellingen)) {
    if (!alle.find((v) => v.id === id && v.vastgelegd)) fout(bestand, `${id} staat in het slot maar is verdwenen of weer een concept`);
  }
  const r: Register = { jaar, deelnemers: data.deelnemers, themas: data.themas, alle, vastleggingen: slot.vastleggingen };
  caches.set(jaar, r);
  return r;
}

/** Wat op de site komt: alleen vastgelegde voorspellingen. AO_CONCEPTEN=1 toont ook concepten (alleen lokaal nakijken). */
export function zichtbaar(r: Register): Voorspelling[] {
  return r.alle.filter((v) => v.vastgelegd || process.env.AO_CONCEPTEN === "1");
}

export function uitkomsten(lijst: Voorspelling[], deelnemer: string): Uitkomst[] {
  return lijst
    .filter((v) => (v.status === "waar" || v.status === "niet-waar") && typeof v.kansen[deelnemer] === "number")
    .map((v) => ({ p: (v.kansen[deelnemer] as number) / 100, o: v.status === "waar" ? 1 : 0 }));
}

let uitsprakenCache: Uitspraak[] | null = null;
export function uitspraken(): Uitspraak[] {
  if (uitsprakenCache) return uitsprakenCache;
  const bestand = "content/uitspraken.yaml";
  const data = yaml.load(fs.readFileSync(path.join(CONTENT, "uitspraken.yaml"), "utf8")) as any;
  uitsprakenCache = (data.uitspraken as any[]).map((u) => {
    for (const veld of ["id", "wie", "datum", "gezegd", "nakijken", "beslisdatum", "bron", "status"]) if (!u[veld]) fout(bestand, `${u.id}: veld ${veld} ontbreekt`);
    if (!u.bron.url) fout(bestand, `${u.id}: bron zonder url`);
    if (!UITSPRAAK_LABEL[u.status as UitspraakStatus]) fout(bestand, `${u.id}: onbekende status ${u.status}`);
    if (u.citaat && u.citaat.split(/\s+/).length > 12) fout(bestand, `${u.id}: citaat langer dan twaalf woorden`);
    if (u.status !== "open" && (!u.oordeel?.datum || !u.oordeel?.toelichting || !u.oordeel?.bron?.url)) fout(bestand, `${u.id}: oordeel zonder datum, toelichting of bron`);
    return { ...u, datum: iso(u.datum), beslisdatum: iso(u.beslisdatum), oordeel: u.oordeel ? { ...u.oordeel, datum: iso(u.oordeel.datum) } : undefined };
  });
  return uitsprakenCache;
}

// ---------------------------------------------------------------- zelftest

export type Test = { naam: string; ok: boolean };
const dicht = (a: number | null, b: number) => a !== null && Math.abs(a - b) < 1e-9;

/** Vaste testgevallen voor de rekenregels. De bouw stopt als er één faalt. */
export function zelftest(): Test[] {
  const t: Test[] = [];
  const test = (naam: string, ok: boolean) => t.push({ naam, ok });
  test("Altijd 50% zeggen geeft een Brier-score van 0,25", dicht(brier(Array.from({ length: 10 }, (_, i) => ({ p: 0.5, o: (i % 2) as 0 | 1 }))), 0.25));
  test("90% op iets dat gebeurt geeft 0,01", dicht(brier([{ p: 0.9, o: 1 }]), 0.01));
  test("95% op iets dat niet gebeurt geeft 0,9025", dicht(brier([{ p: 0.95, o: 0 }]), 0.9025));
  test("Het gemiddelde over twee voorspellingen klopt", dicht(brier([{ p: 0.8, o: 1 }, { p: 0.3, o: 0 }]), (0.04 + 0.09) / 2));
  test("Zonder beoordeelde voorspellingen is er geen score", brier([]) === null);
  const k = kalibratie([{ p: 0.7, o: 1 }, { p: 0.7, o: 1 }, { p: 0.7, o: 1 }, { p: 0.7, o: 0 }, { p: 0.1, o: 0 }]);
  test("Kalibratie: vier keer 70% waarvan drie waar geeft 75% in de bak 61–80", k[3].n === 4 && dicht(k[3].aandeelWaar, 0.75) && dicht(k[3].gemiddeldeKans, 0.7));
  test("Kalibratie: de grenzen 20/21, 60/61 en 95 vallen in de juiste bak",
    kalibratie([{ p: 0.2, o: 0 }])[0].n === 1 && kalibratie([{ p: 0.21, o: 0 }])[1].n === 1 &&
    kalibratie([{ p: 0.6, o: 0 }])[2].n === 1 && kalibratie([{ p: 0.61, o: 0 }])[3].n === 1 && kalibratie([{ p: 0.95, o: 0 }])[4].n === 1);
  test("Kansen 5 en 95 mogen, 4, 96 en 50,5 niet", geldigeKans(5) && geldigeKans(95) && !geldigeKans(4) && !geldigeKans(96) && !geldigeKans(50.5));
  test("Een score pas vanaf vijf beoordeelde voorspellingen", !toonScore(4) && toonScore(5));
  test("Vage woorden worden herkend, gewone niet", vageWoorden("Waarschijnlijk komt er veel").length === 2 && vageWoorden("minstens 1.000 deelnemers volgens een persbureau").length === 0);
  test("Canonieke vorm: sleutels gesorteerd, tekens niet ontsnapt", canon({ b: 1, a: [1, "é"], c: new Date("2027-12-31") }) === '{"a":[1,"é"],"b":1,"c":"2027-12-31"}');
  test("Vingerafdruk gelijk aan die van het Python-script (testvector)",
    vingerafdruk({ id: "T-1", uitspraak: "Één test", beslisdatum: new Date("2027-12-31"), kansen: { redactie: 40, duncan: null } }) ===
      "a929671fce5df2eee670465aa27a9d4167757b010654f2eb564a4fc47a06f169");
  const v = { id: "T-2", uitspraak: "x", kansen: { redactie: 40 } };
  test("Een gewijzigde kans geeft een andere vingerafdruk", vingerafdruk(v) !== vingerafdruk({ ...v, kansen: { redactie: 41 } }));
  test("Status en oordeel veranderen de vingerafdruk niet", vingerafdruk(v) === vingerafdruk({ ...v, status: "waar", oordeel: { datum: "2027-12-31" } }));
  const mis = t.filter((x) => !x.ok);
  if (mis.length) throw new Error(`Zelftest voorspellingen faalt: ${mis.map((x) => x.naam).join("; ")}`);
  return t;
}
