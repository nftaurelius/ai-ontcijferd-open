// Leeg antwoordblad (één rij per invuller, één kolom per vraag), voor koepels die zelf antwoorden verzamelen.
import type { APIRoute } from "astro";
import { alleBevragingen, antwoordbladCsv, type Bevraging } from "../../lib/bevragingen";

export function getStaticPaths() {
  return alleBevragingen().map((b) => ({ params: { slug: b.slug }, props: { b } }));
}

export const GET: APIRoute = ({ props }) => {
  const { b } = props as { b: Bevraging };
  return new Response(antwoordbladCsv(b), { headers: { "Content-Type": "text/csv; charset=utf-8" } });
};
