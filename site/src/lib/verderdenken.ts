// "Verder denken": essays over AI van Duncan Panis op duncanpanis.be (content/verder-denken.yaml).
import { iso, leesYaml, type Link } from "./inhoud";

type Essay = { titel: string; url: string; datum: string; samenvatting: string; bij_ons?: Link };

export const essays = (): Essay[] =>
  (leesYaml("verder-denken.yaml") as any[]).map((e) => ({ ...e, datum: iso(e.datum) })).sort((a, b) => b.datum.localeCompare(a.datum));
