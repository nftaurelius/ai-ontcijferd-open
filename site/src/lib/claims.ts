// Claimcheck (bouwplan B19): beweringen over AI met een oordeel. Eigen claims uit content/claims/claims.yaml,
// aangevuld met elke bevinding "mythe" uit de standen per thema, zodat een oordeel maar op één plek staat.
import { iso, leesYaml, type Bron, type Link } from "./inhoud";
import { lerenStand, transformatieStand, werkStand } from "./stand";

export const OORDELEN = { "klopt": "Klopt", "klopt-deels": "Klopt deels", "klopt-niet": "Klopt niet", "niet-te-zeggen": "Niet te zeggen" } as const;
type Oordeel = keyof typeof OORDELEN;
type Claim = { id: string; bewering: string; oordeel: Oordeel; uitleg: string; nagekeken: string; verder: Link | null; bronnen: Bron[] };

const STANDEN = [
  { id: "leren", lees: lerenStand, verder: { href: "/leren-met-ai", tekst: "Stand: leren met AI" } },
  { id: "werk", lees: werkStand, verder: { href: "/ai-en-werk", tekst: "Stand: AI en werk" } },
  { id: "transformatie", lees: transformatieStand, verder: { href: "/digitale-transformatie", tekst: "Stand: digitale transformatie" } },
];

export function claims(): Claim[] {
  const eigen: Claim[] = leesYaml("claims", "claims.yaml").claims.map((c: any) => ({ ...c, nagekeken: iso(c.nagekeken), verder: c.verder ?? null }));
  const uitStanden = STANDEN.flatMap(({ id, lees, verder }) => {
    const { stand, groepen } = lees();
    return groepen.flatMap((g) => g.bevindingen).filter((b) => b.label === "mythe").map((b, i): Claim => ({
      id: `${id}-${i + 1}`,
      bewering: b.kop.replace(/^["“]|["”]$/g, "").replace(/([^.?!])$/, "$1."),
      oordeel: "klopt-niet",
      uitleg: `${b.wat} ${b.beperking}`,
      nagekeken: stand.nagekeken,
      verder,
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
