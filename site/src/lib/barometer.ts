// AI-barometer (bouwplan B30): twee meters, elke maand bijgewerkt, uit content/barometer/barometer.yaml.
// Meter 1: hoe ver staat AI op de werkvloer (per indicator een stand op een schaal van vijf, geen totaalcijfer).
// Meter 2: hoe staat de wereld tegenover AI (rustig · gespannen · ontsporend, met vaste criteria).
// De stand van meter 2 wordt hier berekend uit de signalen. "Ontsporend" vraagt het akkoord van de eindredacteur:
// zonder `akkoordDuncan` weigert de bouw.
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";

export type Bron = { naam: string; url: string };
export type SchaalStand = { stand: number; naam: string; uitleg: string };
export type Indicator = { id: string; naam: string; meet: string; hoogst: number; drempels: string[]; kanttekening: string };
export type Meting = { id: string; stand: number; waarde: string; uitleg: string; datum: string; bronnen: Bron[]; indicator: Indicator };
export type Signaal = { id: string; vraag: string; speelt: boolean; uitleg: string; bronnen: Bron[] };
export type Meter2Stand = "rustig" | "gespannen" | "ontsporend";
export type Stand = {
  datum: string;
  periode: string;
  watVeranderde: string;
  meter1: Meting[];
  signalen: Signaal[];
  aantalSignalen: number;
  meter2: Meter2Stand;
  ontsporend: { vastgesteld: boolean; uitleg: string; bronnen: Bron[]; akkoordDuncan?: string };
  bijOns: { tekst: string; bronnen: Bron[] };
};
export type Barometer = {
  schaal: SchaalStand[];
  meter2Standen: { stand: Meter2Stand; uitleg: string }[];
  indicatoren: Indicator[];
  signaalVragen: { id: string; vraag: string }[];
  standen: Stand[];
};

const iso = (d: unknown): string => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d));

let cache: Barometer | null = null;

export function barometer(): Barometer {
  if (cache) return cache;
  const bestand = path.resolve(process.cwd(), "../content/barometer/barometer.yaml");
  const data = yaml.load(fs.readFileSync(bestand, "utf8")) as any;
  const schaal = data.schaal as SchaalStand[];
  const indicatoren = data.indicatoren as Indicator[];
  const signaalVragen = data.signalen as { id: string; vraag: string }[];
  const fout = (m: string) => { throw new Error(`barometer.yaml: ${m}`); };

  const standen: Stand[] = (data.standen as any[]).map((s) => {
    const datum = iso(s.datum);
    const meter1: Meting[] = indicatoren.map((ind) => {
      const m = (s.meter1 as any[]).find((x) => x.id === ind.id);
      if (!m) fout(`stand ${datum}: geen meting voor ${ind.id}`);
      if (!(m.stand >= 1 && m.stand <= ind.hoogst)) fout(`stand ${datum}: ${ind.id} staat op ${m.stand}, maar kan hoogstens ${ind.hoogst}`);
      if (!m.bronnen?.length) fout(`stand ${datum}: ${ind.id} zonder bron`);
      return { id: ind.id, stand: m.stand, waarde: m.waarde, uitleg: m.uitleg, datum: iso(m.datum), bronnen: m.bronnen, indicator: ind };
    });
    const signalen: Signaal[] = signaalVragen.map((v) => {
      const x = (s.meter2.signalen as any[]).find((y) => y.id === v.id);
      if (!x) fout(`stand ${datum}: signaal ${v.id} ontbreekt`);
      if (!x.bronnen?.length) fout(`stand ${datum}: signaal ${v.id} zonder bron`);
      return { id: v.id, vraag: v.vraag, speelt: Boolean(x.speelt), uitleg: x.uitleg, bronnen: x.bronnen };
    });
    const aantal = signalen.filter((x) => x.speelt).length;
    const o = s.meter2.ontsporend;
    if (o.vastgesteld && !o.akkoordDuncan) fout(`stand ${datum}: "ontsporend" zonder akkoord van de eindredacteur (akkoordDuncan)`);
    const meter2: Meter2Stand = o.vastgesteld ? "ontsporend" : aantal >= 2 ? "gespannen" : "rustig";
    return {
      datum,
      periode: s.periode,
      watVeranderde: s.watVeranderde,
      meter1,
      signalen,
      aantalSignalen: aantal,
      meter2,
      ontsporend: { vastgesteld: Boolean(o.vastgesteld), uitleg: o.uitleg, bronnen: o.bronnen ?? [], akkoordDuncan: o.akkoordDuncan ? iso(o.akkoordDuncan) : undefined },
      bijOns: s.meter2.bijOns,
    };
  });
  standen.sort((a, b) => b.datum.localeCompare(a.datum));
  cache = { schaal, meter2Standen: data.meter2Standen, indicatoren, signaalVragen, standen };
  return cache;
}

export const huidigeStand = (): Stand => barometer().standen[0];

/** Korte samenvatting van meter 1 in woorden: het bereik van de standen, zonder totaalcijfer. */
export function meter1InWoorden(s: Stand): string {
  const schaal = barometer().schaal;
  const laag = Math.min(...s.meter1.map((m) => m.stand));
  const hoog = Math.max(...s.meter1.map((m) => m.stand));
  const naam = (n: number) => schaal.find((x) => x.stand === n)!.naam.toLowerCase();
  return laag === hoog ? `Stand ${laag}: ${naam(laag)}` : `Stand ${laag} tot ${hoog}: van ${naam(laag)} tot ${naam(hoog)}`;
}

/** Veranderde een stand in de maand van deze datum (of sinds de vorige stand)? Voor de melding in de weekeditie. */
export function standWijzigingRond(datumIso: string, dagen = 7): { stand: Stand; vorige?: Stand; wat: string[] } | null {
  const { standen } = barometer();
  const d = new Date(datumIso).getTime();
  for (let i = 0; i < standen.length; i++) {
    const s = standen[i];
    const t = new Date(s.datum).getTime();
    if (t > d || d - t > dagen * 86400000) continue;
    const vorige = standen[i + 1];
    if (!vorige) return null; // de eerste stand is geen wijziging
    const wat: string[] = [];
    if (vorige.meter2 !== s.meter2) wat.push(`Meter 2 ging van ${vorige.meter2} naar ${s.meter2}.`);
    for (const m of s.meter1) {
      const v = vorige.meter1.find((x) => x.id === m.id);
      if (v && v.stand !== m.stand) wat.push(`${m.indicator.naam}: van stand ${v.stand} naar ${m.stand}.`);
    }
    return wat.length ? { stand: s, vorige, wat } : null;
  }
  return null;
}

export const METER2_LABEL: Record<Meter2Stand, string> = { rustig: "Rustig", gespannen: "Gespannen", ontsporend: "Ontsporend" };
