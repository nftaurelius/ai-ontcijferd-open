import { slugify } from "./edities";
import { eenmaal, leesJson } from "./inhoud";

export type Term = { term: string; uitleg_leek: string; voorbeeld?: string; verdieping?: string; slug: string; ook?: string[] };

export const alleTermen = eenmaal((): Term[] => {
  const gezien = new Set<string>();
  return (leesJson("jargon.json") as Omit<Term, "slug">[])
    .map((t) => ({ ...t, slug: slugify(t.term) }))
    .filter((t) => t.slug && !gezien.has(t.slug) && gezien.add(t.slug))
    .sort((a, b) => a.term.localeCompare(b.term, "nl"));
});

const kern = (term: string) => term.toLowerCase().replace(/\s*\(.*\)/, "").trim();
const noemtWoord = (tekst: string, term: string) => new RegExp(`(^|[^a-zà-ü])${kern(term).replace(/[^a-zà-ü0-9]/g, ".")}(s|en)?([^a-zà-ü]|$)`).test(tekst);

/** Termen die met deze samenhangen: ze noemen elkaar, of delen woorden in hun uitleg. Hoogstens zes. */
export function verwanteTermen(t: Term): Term[] {
  const tekst = (x: Term) => `${x.term} ${x.uitleg_leek} ${x.voorbeeld ?? ""} ${x.verdieping ?? ""}`.toLowerCase();
  const woorden = (x: Term) => new Set(tekst(x).match(/[a-zà-ü]{7,}/g) ?? []);
  const mijn = woorden(t);
  return alleTermen()
    .filter((x) => x.slug !== t.slug)
    .map((x) => {
      const noemt = Number(noemtWoord(tekst(t), x.term)) + Number(noemtWoord(tekst(x), t.term));
      return { x, punten: noemt * 5 + [...woorden(x)].filter((w) => mijn.has(w)).length };
    })
    .filter((r) => r.punten >= 3)
    .sort((a, b) => b.punten - a.punten)
    .slice(0, 6)
    .map((r) => r.x);
}
