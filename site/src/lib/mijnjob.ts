// "Wat doet AI met mijn job?" (bouwplan B28). De gegevens staan in content/mijn-job/ en worden door
// pipeline/mijn_job.py gecontroleerd en in de tool gezet; de pagina's lezen ze daar (ao-config).
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";
import { leesConfig } from "./tools";

export type JobTaak = { taak: string; zone: string; ai: string; jij: string; bewijs: string; link?: string };
export type MijnJob = { id: string; naam: string; sector: string; ook: string[]; groep: string; ilo: string; taken: JobTaak[] };
export type Sector = { id: string; naam: string; leer: string[]; verder: [string, string][] };
export type Proef = {
  id: string; titel: string; uitslag: "klopt" | "werk"; opdracht: string; invoer: string; uitvoer: string;
  nagekeken: string; werkte: string; niet: string; link?: { naam: string; url: string };
};

const cfg = leesConfig("mijn-job")!;
export const JOBS = cfg.jobs as MijnJob[];
export const SECTOREN = cfg.sectoren as Sector[];
export const ZONES = cfg.zones as { id: string; naam: string; uitleg: string }[];
export const BEWIJS = cfg.bewijs as Record<string, string>;
export const FEIT = Object.fromEntries((cfg.feiten as any[]).map((f) => [f.id, f])) as Record<string, any>;
export const NAGEKEKEN = cfg.meta.configBijgewerktOp as string;
export const VERSIE = cfg.meta.versie as string;
export const sectorVan = (j: MijnJob) => SECTOREN.find((s) => s.id === j.sector)!;
export const perZone = (j: MijnJob) => ZONES.map((z) => ({ ...z, taken: j.taken.filter((t) => t.zone === z.id) })).filter((z) => z.taken.length);
export const linkTekst = (h: string) => (h.startsWith("/jobs/") ? "Probeer het met de taakkaart" : h.includes("/proeven#") ? "Bekijk de proef" : "Lees meer");

export function proeven() {
  const d = yaml.load(fs.readFileSync(path.resolve(process.cwd(), "../content/mijn-job/proeven.yaml"), "utf-8")) as any;
  return { model: d.model as string, lijst: d.proeven as Proef[] };
}
// Taakkaarten (B12) naar de zoeker.
export const BIJ_JOBPAGINA: Record<string, string> = { "medewerker-gemeente": "gemeentemedewerker", "leraar-secundair": "leraar-secundair", zelfstandige: "winkelier" };
