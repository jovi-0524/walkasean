import type { APIRoute } from "astro";

/** Rank Math's sitemap index URL, kept so Search Console's registered sitemap still works. */
export const GET: APIRoute = ({ url }) =>
	new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<sitemap><loc>${url.origin}/sitemap.xml</loc><lastmod>${new Date().toISOString()}</lastmod></sitemap>\n</sitemapindex>`,
		{ headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } },
	);
