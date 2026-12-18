// Citeerregel onder elk artikel (bouwplan B59): weekeditie, dossier en dagbrief. Eén auteursvorm, dezelfde als op
// /onderzoek: "AI Ontcijferd (jaar)". De datum van laatste wijziging is die van de jongste correctie in
// content/correcties.json voor dat stuk, anders de publicatiedatum.
import fs from "node:fs";
import path from "node:path";
import { SITE_URL } from "./seo";
import { datumLeesbaar } from "./edities";

type Correctie = { datum: string; editie: string };
let cache: Correctie[] | null = null;
function correcties(): Correctie[] {
  if (cache) return cache;
  const p = path.resolve(process.cwd(), "../content/correcties.json");
  cache = fs.existsSync(p) ? (JSON.parse(fs.readFileSync(p, "utf-8")) as Correctie[]) : [];
  return cache;
}

/** sleutels: de waarden die in het veld "editie" van correcties.json voor dit stuk kunnen staan. */
export function laatstGewijzigd(datum: string, sleutels: string[]): string {
  const latere = correcties().filter((c) => sleutels.includes(c.editie)).map((c) => c.datum).filter((d) => d > datum).sort();
  return latere.length ? latere[latere.length - 1] : datum;
}

export function citeerArtikel(a: { titel: string; soort: string; datum: string; pad: string; sleutels: string[] }): { regel: string; gewijzigd: string } {
  const gewijzigd = laatstGewijzigd(a.datum, a.sleutels);
  const extra = gewijzigd !== a.datum ? ` Laatst gewijzigd op ${datumLeesbaar(gewijzigd)}.` : "";
  return {
    regel: `AI Ontcijferd (${a.datum.slice(0, 4)}). ${a.titel.replace(/\.$/, "")}. ${a.soort}, ${datumLeesbaar(a.datum)}. ${SITE_URL}${a.pad}.${extra} CC BY 4.0.`,
    gewijzigd,
  };
}
