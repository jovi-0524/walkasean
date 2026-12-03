import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { categoryPath, enc, ESSENTIALS_PARENT, listingUrl, pageUrl, postUrl, termsOf } from "../lib/site";
import { SINGLE_REDIRECTS } from "../lib/redirects";

/** Every indexable URL on the site, using the same paths as the old WordPress site. */
export const GET: APIRoute = async ({ url }) => {
	const origin = url.origin;
	const db = env.DB;
	const rows = async (sql: string) =>
		(await db.prepare(sql).all<{ slug: string; updated_at: string | null; id: string }>()).results;

	const [posts, pages, listings, seoNoIndex, cats, locTerms, catTerms, tagTerms, used] = await Promise.all([
		rows("SELECT id, slug, updated_at FROM ec_posts WHERE status='published' AND deleted_at IS NULL"),
		rows("SELECT id, slug, updated_at FROM ec_pages WHERE status='published' AND deleted_at IS NULL"),
		rows("SELECT id, slug, updated_at FROM ec_listing WHERE status='published' AND deleted_at IS NULL"),
		db.prepare("SELECT content_id FROM _emdash_seo WHERE seo_no_index = 1").all<{ content_id: string }>(),
		termsOf("category"),
		termsOf("listing-locations"),
		termsOf("listing-category"),
		termsOf("listing-tag"),
		db
			.prepare("SELECT DISTINCT taxonomy_id FROM content_taxonomies")
			.all<{ taxonomy_id: string }>(),
	]);
	const hidden = new Set(seoNoIndex.results.map((r) => r.content_id));
	const usedTerms = new Set(used.results.map((r) => r.taxonomy_id));
	const redirected = new Set(Object.keys(SINGLE_REDIRECTS));
	const special = new Set([enc(ESSENTIALS_PARENT), "explore", enc("熱門分類"), "blog"]);

	const entries: { loc: string; lastmod?: string | null }[] = [
		{ loc: "/" },
		{ loc: "/explore/" },
		{ loc: "/blog/" },
		{ loc: `/${enc("熱門分類")}/` },
		{ loc: `/${enc(ESSENTIALS_PARENT)}/` },
	];
	for (const p of posts) if (!hidden.has(p.id)) entries.push({ loc: postUrl(p.slug), lastmod: p.updated_at });
	for (const p of pages) {
		if (hidden.has(p.id) || redirected.has(p.slug) || special.has(p.slug)) continue;
		entries.push({ loc: pageUrl(p.slug), lastmod: p.updated_at });
	}
	for (const l of listings) if (l.slug && !hidden.has(l.id)) entries.push({ loc: listingUrl(l.slug), lastmod: l.updated_at });
	for (const c of cats) if (usedTerms.has(c.id)) entries.push({ loc: categoryPath(c, cats) });
	for (const [tax, terms] of [
		["listing-locations", locTerms],
		["listing-category", catTerms],
		["listing-tag", tagTerms],
	] as const) {
		for (const t of terms) if (usedTerms.has(t.id)) entries.push({ loc: `/${tax}/${t.slug}/` });
	}

	const seen = new Set<string>();
	const body = entries
		.filter((e) => (seen.has(e.loc) ? false : (seen.add(e.loc), true)))
		.map((e) => {
			const lastmod = e.lastmod ? `<lastmod>${new Date(e.lastmod).toISOString()}</lastmod>` : "";
			return `<url><loc>${origin}${e.loc}</loc>${lastmod}</url>`;
		})
		.join("\n");

	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`,
		{ headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } },
	);
};
