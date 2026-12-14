// AI per job (bouwplan B12): per job een jobpagina en taakkaarten.
// Bron: content/jobs/<job>/job.md en content/jobs/<job>/NN-<taak>.md. Uitleg: content/jobs/README.md.
// Alleen taakkaarten met status "gecontroleerd" komen op de site.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import { DOELGROEPEN } from "./doelgroepen";

export type Link = { tekst: string; href: string };
export type Bron = { naam: string; url: string };

export type Taak = {
  job: string;
  slug: string;
  nr: number;
  taak: string;
  kort: string;
  niveau: string;
  duur: string;
  kan: string[];
  kanNiet: string[];
  nietPlakken: string[];
  regels: string[];
  bronnen: Bron[];
  getest: string;
  nagekeken: string;
  versie: string;
  html: string;
};

export type Job = {
  slug: string;
  titel: string;
  wie: string;
  doelgroep: (typeof DOELGROEPEN)[number];
  kort: string;
  volgorde: number;
  nagekeken: string;
  versie: string;
  verder: Link[];
  bronnen: Bron[];
  html: string;
  taken: Taak[];
};

const MAP = path.resolve(process.cwd(), "../content/jobs");
const datum = (d: unknown) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d ?? ""));
const lijst = (x: unknown) => ((x ?? []) as unknown[]).map(String);
// Korte markdown in een lijstitem (links, vet), zonder omhullende <p>.
export const inline = (s: string) => marked.parseInline(s, { async: false }) as string;

let cache: Job[] | null = null;

export function alleJobs(): Job[] {
  if (cache) return cache;
  if (!fs.existsSync(MAP)) return (cache = []);
  cache = fs
    .readdirSync(MAP, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(MAP, d.name, "job.md")))
    .map((d) => {
      const slug = d.name;
      const { data, content } = matter(fs.readFileSync(path.join(MAP, slug, "job.md"), "utf-8"));
      const doelgroep = DOELGROEPEN.find((g) => g.slug === data.doelgroep);
      if (!doelgroep) throw new Error(`jobs/${slug}: onbekende doelgroep "${data.doelgroep}"`);
      const taken = fs
        .readdirSync(path.join(MAP, slug))
        .filter((f) => /^\d\d-.+\.md$/.test(f))
        .sort()
        .map((f): Taak | null => {
          const t = matter(fs.readFileSync(path.join(MAP, slug, f), "utf-8"));
          if (String(t.data.status) !== "gecontroleerd") return null;
          return {
            job: slug,
            slug: f.replace(/^\d\d-/, "").replace(/\.md$/, ""),
            nr: Number(f.slice(0, 2)),
            taak: String(t.data.taak),
            kort: String(t.data.kort ?? "").trim(),
            niveau: String(t.data.niveau ?? ""),
            duur: String(t.data.duur ?? ""),
            kan: lijst(t.data.kan),
            kanNiet: lijst(t.data.kan_niet),
            nietPlakken: lijst(t.data.niet_plakken),
            regels: lijst(t.data.regels),
            bronnen: (t.data.bronnen ?? []) as Bron[],
            getest: String(t.data.getest ?? ""),
            nagekeken: datum(t.data.nagekeken),
            versie: String(t.data.versie ?? "1.0"),
            html: marked.parse(t.content, { async: false, gfm: true }) as string,
          };
        })
        .filter((t): t is Taak => t !== null);
      return {
        slug,
        titel: String(data.titel),
        wie: String(data.wie ?? ""),
        doelgroep,
        kort: String(data.kort ?? "").trim(),
        volgorde: Number(data.volgorde ?? 50),
        nagekeken: datum(data.nagekeken),
        versie: String(data.versie ?? "1.0"),
        verder: (data.verder ?? []) as Link[],
        bronnen: (data.bronnen ?? []) as Bron[],
        html: marked.parse(content, { async: false, gfm: true }) as string,
        taken,
      };
    })
    .filter((j) => j.taken.length > 0)
    .sort((a, b) => a.volgorde - b.volgorde);
  return cache;
}

export const jobsVoor = (doelgroepSlug: string) => alleJobs().filter((j) => j.doelgroep.slug === doelgroepSlug);
export const aantalTaken = () => alleJobs().reduce((n, j) => n + j.taken.length, 0);
