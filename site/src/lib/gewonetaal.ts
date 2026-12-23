// AI in gewone taal (bouwplan B18). Bladen in content/gewone-taal/<slug>.md, regels in de README daar.
// De bouw stopt als een zin langer is dan 12 woorden of als het gemiddelde boven 9 ligt.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

const MAX = 12;
const MAX_GEMIDDELD = 9;

export type Blad = {
  slug: string;
  titel: string;
  kort: string;
  volgorde: number;
  tekening: string;
  versie: string;
  nagekeken: string;
  getest: string;
  bronnen: { naam: string; url: string }[];
  meer: { tekst: string; href: string }[];
  html: string;
};

// Eenvoudige lijntekeningen, eigen ontwerp, hoekig zoals de huisstijl.
const T = (d: string) => `<svg viewBox="0 0 120 90" width="120" height="90" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="miter" aria-hidden="true">${d}</svg>`;
export const TEKENINGEN: Record<string, string> = {
  praten: T('<path d="M6 8h64v38H34L20 60V46H6z"/><path d="M18 21h40M18 33h26"/><path d="M50 58v10h36l12 14V68h16V30H82"/><path d="M66 56h34M84 44h16"/>'),
  stop: T('<path d="M42 6h36l22 22v34L78 84H42L20 62V28z"/><path d="M60 22v30" stroke-width="7"/><path d="M60 60v8" stroke-width="7"/>'),
  brief: T('<path d="M12 6h66v78H12z"/><path d="M24 22h30M24 36h42M24 50h42M24 64h24"/><path d="M88 34h22v34H88z"/><path d="M95 43h8M95 51h8"/>'),
  slot: T('<path d="M26 38h68v46H26z"/><path d="M40 38V8h40v30"/><path d="M60 52v16" stroke-width="7"/>'),
  samen: T('<path d="M24 8h20v20H24zM76 8h20v20H76z"/><path d="M12 84V40h44v44M64 84V40h44v44"/><path d="M48 60h24"/>'),
};

// Zinnen uit de tekst: koppen, lijstpunten en alinea's apart, dan per punt, vraagteken of uitroepteken.
export function zinnen(md: string): string[] {
  return md
    .split(/\n\s*\n|\n(?=\s*(?:[-#>]|\d+\.))/)
    .map((s) => s.replace(/^\s*(?:[-#>]+|\d+\.)\s*/, "").replace(/\*\*/g, "").replace(/\.{4,}/g, "").replace(/\s+/g, " ").trim())
    .flatMap((s) => s.split(/(?<=[.?!:]["”]?)\s+/))
    .filter((s) => /[a-z]/i.test(s));
}
const woorden = (z: string) => z.split(/\s+/).filter((w) => /[a-z0-9]/i.test(w)).length;

let cache: Blad[] | null = null;
export function bladen(): Blad[] {
  if (cache) return cache;
  const map = path.resolve(process.cwd(), "..", "content", "gewone-taal");
  cache = fs
    .readdirSync(map)
    .filter((f) => f.endsWith(".md") && f !== "README.md")
    .map((f) => {
      const slug = f.replace(/\.md$/, "");
      const { data, content } = matter(fs.readFileSync(path.join(map, f), "utf-8"));
      const z = [data.titel, data.kort, ...zinnen(content)].map(String);
      const lang = z.find((s) => woorden(s) > MAX);
      if (lang) throw new Error(`gewone-taal/${f}: zin van ${woorden(lang)} woorden (hoogstens ${MAX}): "${lang}"`);
      const gemiddeld = z.reduce((t, s) => t + woorden(s), 0) / z.length;
      if (gemiddeld > MAX_GEMIDDELD) throw new Error(`gewone-taal/${f}: gemiddeld ${gemiddeld.toFixed(1)} woorden per zin (hoogstens ${MAX_GEMIDDELD})`);
      if (!TEKENINGEN[data.tekening]) throw new Error(`gewone-taal/${f}: onbekende tekening "${data.tekening}"`);
      return {
        slug,
        titel: data.titel,
        kort: data.kort,
        volgorde: Number(data.volgorde),
        tekening: TEKENINGEN[data.tekening],
        versie: String(data.versie),
        nagekeken: data.nagekeken instanceof Date ? data.nagekeken.toISOString().slice(0, 10) : String(data.nagekeken),
        getest: String(data.getest),
        bronnen: data.bronnen ?? [],
        meer: data.meer ?? [],
        html: marked.parse(content, { async: false, gfm: true }) as string,
      };
    })
    .sort((a, b) => a.volgorde - b.volgorde);
  return cache;
}
