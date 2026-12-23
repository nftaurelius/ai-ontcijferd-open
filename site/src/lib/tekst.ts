// Kleine hulpjes voor tekst op de site.

/** "1 onderwerp", "3 onderwerpen". */
export function aantal(n: number, enkelvoud: string, meervoud: string): string {
  return `${n} ${n === 1 ? enkelvoud : meervoud}`;
}

/**
 * Kort een tekst in zonder midden in een woord te stoppen.
 * Eindigt er binnen de limiet een zin (en is die niet te kort), dan stopt de tekst daar.
 * Anders breekt hij af op de laatste spatie, met een beletselteken.
 */
export function inkorten(tekst: string, max: number): string {
  const schoon = tekst.trim();
  if (schoon.length <= max) return schoon;
  const stuk = schoon.slice(0, max + 1);
  const zinseinde = Math.max(stuk.lastIndexOf(". "), stuk.lastIndexOf("? "), stuk.lastIndexOf("! "));
  if (zinseinde >= max * 0.5) return stuk.slice(0, zinseinde + 1);
  const spatie = stuk.lastIndexOf(" ");
  return `${stuk.slice(0, spatie > 0 ? spatie : max).replace(/[\s,;:–-]+$/, "")}…`;
}

/** HTML als gewone tekst: zonder tags en tekencodes. */
export const zonderHtml = (html: string): string =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
    .replace(/\s+/g, " ").trim();

/** Eerste zinnen van een stuk HTML als gewone tekst, zonder het tussenkopje "Wat gebeurde er?". */
export const eersteZinnen = (html: string, max: number): string => inkorten(zonderHtml(html).replace(/^Wat gebeurde er\?\s*/, ""), max);

/** Leestijd in minuten van markdown of html, aan 220 woorden per minuut; de ingeklapte verdieping telt niet mee. */
export function leesMinuten(bron: string): number {
  const plat = bron.replace(/<!--[\s\S]*?-->/g, "").replace(/<details[\s\S]*?<\/details>/g, "").replace(/<[^>]+>/g, " ").replace(/\]\([^)]*\)/g, "]");
  return Math.max(1, Math.round((plat.match(/[\p{L}\p{N}]+/gu) ?? []).length / 220));
}
