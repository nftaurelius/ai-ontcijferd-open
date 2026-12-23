// Inhoud lezen uit content/ en data/: één plek voor paden, datums, YAML, markdown en de cache per bouw.
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";
import matter from "gray-matter";
import { marked } from "marked";

export type Bron = { naam: string; url: string };
export type Link = { tekst: string; href: string };

const REPO = path.resolve(process.cwd(), "..");
/** Volledig pad van iets in content/, of met repoPad van iets elders in de repo. */
export const pad = (...delen: string[]) => path.join(REPO, "content", ...delen);
export const repoPad = (...delen: string[]) => path.join(REPO, ...delen);

/** Een datum uit YAML als JJJJ-MM-DD; leeg als er niets staat. */
export const iso = (d: unknown): string => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d ?? ""));
export const MAANDEN = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];

/** Een veld als tekst, met een terugval als het ontbreekt. */
export const tekst = (x: unknown, anders = ""): string => String(x ?? anders);

export const leesTekst = (bestand: string) => fs.readFileSync(bestand, "utf-8");
export const leesYaml = (...delen: string[]): any => yaml.load(leesTekst(pad(...delen)));
export const leesJson = (...delen: string[]): any => JSON.parse(leesTekst(pad(...delen)));
export const leesMd = (...delen: string[]) => {
  const { data, content } = matter(leesTekst(pad(...delen)));
  return { data: data as Record<string, any>, content };
};
/** Alle markdownbestanden in een map van content/ (zonder README), met de bestandsnaam als slug. */
export const leesMap = (...delen: string[]) =>
  fs.existsSync(pad(...delen))
    ? fs.readdirSync(pad(...delen)).filter((f) => f.endsWith(".md") && f !== "README.md").sort().map((f) => ({ bestand: f, slug: f.replace(/\.md$/, ""), ...leesMd(...delen, f) }))
    : [];

/** Alle bestanden onder een map (volledig pad), ook in submappen, als relatieve paden met "/". Verborgen bestanden niet. */
export const alleBestanden = (map: string, voor = ""): string[] =>
  !fs.existsSync(map) ? [] : fs.readdirSync(map, { withFileTypes: true }).filter((f) => !f.name.startsWith(".")).flatMap((f) =>
    f.isDirectory() ? alleBestanden(path.join(map, f.name), `${voor}${f.name}/`) : [`${voor}${f.name}`]);

export const md = (tekst: string) => marked.parse(tekst, { async: false, gfm: true }) as string;

/** Korte markdown in een lijstitem (links, vet), zonder omhullende <p>. */
export const mdRegel = (tekst: string) => marked.parseInline(tekst, { async: false }) as string;

/** Voert een lezer één keer uit per bouw en onthoudt het resultaat. */
export function eenmaal<T>(lees: () => T): () => T {
  let waarde: { v: T } | undefined;
  return () => (waarde ??= { v: lees() }).v;
}
