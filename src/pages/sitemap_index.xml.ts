import type { APIRoute } from "astro";
import { buildSitemaps, sitemapIndexXml, XML_HEADERS } from "../lib/sitemap";

/** Rank Math's sitemap index URL, kept so Search Console's registered sitemap still works. */
export const GET: APIRoute = async ({ url }) => new Response(sitemapIndexXml(url.origin, await buildSitemaps()), { headers: XML_HEADERS });
