// Wat doen Vlaamse gemeenten met AI? (bouwplan B62). Een "stand per thema", met voorbeelden in plaats van bevindingen.
// Gegevens: content/gemeenten/stand.yaml. De bouw stopt bij een onbekende status of een voorbeeld zonder bron.
import { eenmaal, leesYaml, type Bron } from "./inhoud";
import { leesLabels, leesStand } from "./stand";

type Voorbeeld = { gemeente: string; wat: string; status: string; sinds: string; let_op?: string; bronnen: Bron[] };
type Thema = { slug: string; naam: string; kort: string; voorbeelden: Voorbeeld[] };

export const gemeenten = eenmaal(() => {
  const ruw = leesYaml("gemeenten", "stand.yaml");
  const themas = ruw.themas as Thema[];
  if (new Set(themas.map((t) => t.slug)).size !== themas.length) throw new Error("gemeenten: dubbele slug");
  for (const t of themas) for (const v of t.voorbeelden) {
    const waar = `gemeenten: ${v.gemeente} (${t.slug})`;
    if (!ruw.statussen[v.status]) throw new Error(`${waar} heeft een onbekende status "${v.status}"`);
    if (!v.bronnen?.length) throw new Error(`${waar} heeft geen bron`);
    if (!v.sinds) throw new Error(`${waar} zonder "sinds"`);
  }
  return { stand: leesStand(ruw.stand), statussen: leesLabels(ruw.statussen), themas };
});
