// De kale tool, als één zelfstandig bestand op /<slug>/app/.
import { SLUGS } from "../../../lib/tools";
import { bouwTool } from "../../../lib/toolbouw";

export const getStaticPaths = () => SLUGS.map((tool) => ({ params: { tool } }));
export const GET = ({ params }: { params: { tool: string } }) => new Response(bouwTool(params.tool), { headers: { "content-type": "text/html; charset=utf-8" } });
