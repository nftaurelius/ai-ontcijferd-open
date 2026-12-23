// Citeerregel onder elk artikel (bouwplan B59): weekeditie, dossier en dagbrief. Eén auteursvorm, dezelfde als op
// /onderzoek: "AI Ontcijferd (jaar)". De datum van laatste wijziging is die van de jongste correctie in
// content/correcties.json voor dat stuk, anders de publicatiedatum.
import { eenmaal, leesJson } from "./inhoud";
import { SITE_URL } from "./seo";
import { datumLeesbaar } from "./edities";

export type Correctie = { datum: string; editie: string; was: string; is: string };
/** Alle correcties, nieuwste eerst. */
export const correcties = eenmaal(() => (leesJson("correcties.json") as Correctie[]).sort((a, b) => b.datum.localeCompare(a.datum)));

/** In correcties.json staat onder "editie" een week (2026-w47) of het pad van een ander stuk (plus/dag/2026-11-04). */
export const correctiePad = (editie: string) => (editie.includes("/") ? `/${editie}` : `/edities/${editie}`);

export function laatstGewijzigd(datum: string, pad: string): string {
  const laatste = correcties().find((c) => correctiePad(c.editie) === pad)?.datum ?? "";
  return laatste > datum ? laatste : datum;
}

export function citeerArtikel(a: { titel: string; soort: string; datum: string; pad: string }): { regel: string; gewijzigd: string } {
  const gewijzigd = laatstGewijzigd(a.datum, a.pad);
  const extra = gewijzigd !== a.datum ? ` Laatst gewijzigd op ${datumLeesbaar(gewijzigd)}.` : "";
  return {
    regel: `AI Ontcijferd (${a.datum.slice(0, 4)}). ${a.titel.replace(/\.$/, "")}. ${a.soort}, ${datumLeesbaar(a.datum)}. ${SITE_URL}${a.pad}.${extra} CC BY 4.0.`,
    gewijzigd,
  };
}
