import type { APIRoute } from "astro";

export const GET: APIRoute = ({ url }) => {
	// Keep preview hosts (workers.dev) out of search results; only the real domain is indexable.
	const isProduction = url.hostname === "walkasean.com" || url.hostname === "www.walkasean.com";
	const body = isProduction
		? `User-agent: *\nDisallow: /_emdash/\nAllow: /_emdash/api/media/\n\nSitemap: ${url.origin}/sitemap_index.xml\n`
		: "User-agent: *\nDisallow: /\n";
	return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
