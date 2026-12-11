import type { APIRoute } from "astro";
import { buildSitemaps, SITEMAP_TYPES, urlsetXml, XML_HEADERS, type SitemapType } from "../lib/sitemap";

/** Per-type sitemaps with Rank Math's file names: post-, page-, listing-, category-, listing-category-, listing-tag-, listing-locations-sitemap.xml */
export const GET: APIRoute = async ({ params, url }) => {
	const type = params.type as SitemapType;
	if (!SITEMAP_TYPES.includes(type)) return new Response("Not found", { status: 404 });
	const all = await buildSitemaps();
	return new Response(urlsetXml(url.origin, all[type]), { headers: XML_HEADERS });
};
