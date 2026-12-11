import type { APIRoute } from "astro";
import { buildSitemaps, SITEMAP_TYPES, urlsetXml, XML_HEADERS } from "../lib/sitemap";

/** Every indexable URL in one file (kept for compatibility; the index points to the split files). */
export const GET: APIRoute = async ({ url }) => {
	const all = await buildSitemaps();
	return new Response(urlsetXml(url.origin, SITEMAP_TYPES.flatMap((t) => all[t])), { headers: XML_HEADERS });
};
