// Claimcheck (bouwplan B19): beweringen over AI met een oordeel. Eigen claims uit content/claims/claims.yaml,
// aangevuld met elke bevinding "mythe" uit de standen per thema, zodat een oordeel maar op één plek staat.
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";

export const OORDELEN = { "klopt": "Klopt", "klopt-deels": "Klopt deels", "klopt-niet": "Klopt niet", "niet-te-zeggen": "Niet te zeggen" } as const;
export type Oordeel = keyof typeof OORDELEN;
export type Claim = { id: string; bewering: string; oordeel: Oordeel; uitleg: string; nagekeken: string; verder: { tekst: string; href: string } | null; bronnen: { naam: string; url: string }[] };

const lees = (p: string) => yaml.load(fs.readFileSync(path.resolve(process.cwd(), "../content", p), "utf8")) as any;
const iso = (d: unknown) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d));
const STANDEN = [
  { map: "leren", veld: "label", href: "/leren-met-ai", tekst: "Stand: leren met AI" },
  { map: "werk", veld: "label", href: "/ai-en-werk", tekst: "Stand: AI en werk" },
  { map: "transformatie", veld: "zekerheid", href: "/digitale-transformatie", tekst: "Stand: digitale transformatie" },
];

export function claims(): Claim[] {
  const eigen: Claim[] = lees("claims/claims.yaml").claims.map((c: any) => ({ ...c, nagekeken: iso(c.nagekeken), verder: c.verder ?? null }));
  const uitStanden = STANDEN.flatMap((s) => {
    const st = lees(`${s.map}/stand.yaml`);
    return st.groepen.flatMap((g: any) => g.bevindingen).filter((b: any) => b[s.veld] === "mythe").map((b: any, i: number) => ({
      id: `${s.map}-${i + 1}`,
      bewering: String(b.kop).replace(/^["“]|["”]$/g, "").replace(/([^.?!])$/, "$1."),
      oordeel: "klopt-niet" as Oordeel,
      uitleg: `${b.wat} ${b.beperking}`,
      nagekeken: iso(st.stand.nagekeken),
      verder: { tekst: s.tekst, href: s.href },
      bronnen: b.bronnen,
    }));
  });
  const alle = [...eigen, ...uitStanden];
  for (const c of alle) {
    if (!(c.oordeel in OORDELEN)) throw new Error(`claimcheck: onbekend oordeel bij "${c.id}"`);
    if (!c.bronnen?.length) throw new Error(`claimcheck: "${c.id}" heeft geen bron`);
  }
  if (new Set(alle.map((c) => c.id)).size !== alle.length) throw new Error("claimcheck: dubbele id");
  return alle;
}
