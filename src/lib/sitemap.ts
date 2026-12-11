/**
 * Sitemap generator. One source of truth for every indexable URL, split by
 * content type with the same file names Rank Math used on the old WordPress
 * site (post-sitemap.xml, page-sitemap.xml, …), so sitemaps already known to
 * Search Console keep working. /sitemap.xml still lists everything.
 *
 * Rules (docs/seo/SEO-ARCHITECTURE.md → Sitemap):
 *  - only published, indexable, canonical URLs (no noindex, no redirects, no empty archives)
 *  - lastmod = the entry's real last update; archives use their newest member
 *  - featured images are listed as <image:image>
 */
import { env } from "cloudflare:workers";
import { categoryPath, enc, ESSENTIALS_PARENT, imageSrc, listingUrl, pageUrl, postUrl, termsOf } from "./site";
import { SINGLE_REDIRECTS } from "./redirects";

export interface SitemapUrl {
	loc: string;
	lastmod?: string | null;
	images?: string[];
}
export const SITEMAP_TYPES = ["post", "page", "listing", "category", "listing-category", "listing-tag", "listing-locations"] as const;
export type SitemapType = (typeof SITEMAP_TYPES)[number];

type Row = { id: string; slug: string; updated_at: string | null; featured_image: string | null };

const newest = (a?: string | null, b?: string | null) => (!a ? b : !b ? a : a > b ? a : b);

export async function buildSitemaps(): Promise<Record<SitemapType, SitemapUrl[]>> {
	const db = env.DB;
	const rows = async (table: string) =>
		(
			await db
				.prepare(`SELECT id, slug, updated_at, featured_image FROM ${table} WHERE status='published' AND deleted_at IS NULL`)
				.all<Row>()
		).results;

	const [posts, pages, listings, seoNoIndex, cats, locTerms, catTerms, tagTerms, membership] = await Promise.all([
		rows("ec_posts"),
		rows("ec_pages"),
		rows("ec_listing"),
		db.prepare("SELECT content_id FROM _emdash_seo WHERE seo_no_index = 1").all<{ content_id: string }>(),
		termsOf("category"),
		termsOf("listing-locations"),
		termsOf("listing-category"),
		termsOf("listing-tag"),
		db.prepare("SELECT taxonomy_id, entry_id FROM content_taxonomies").all<{ taxonomy_id: string; entry_id: string }>(),
	]);
	const hidden = new Set(seoNoIndex.results.map((r) => r.content_id));
	const redirected = new Set(Object.keys(SINGLE_REDIRECTS));
	// Pages rendered by dedicated templates are listed under "page" with their fixed paths below
	const special = new Set([enc(ESSENTIALS_PARENT), "explore", enc("熱門分類"), "blog"]);

	const updated = new Map<string, string | null>();
	for (const r of [...posts, ...pages, ...listings]) updated.set(r.id, r.updated_at);
	const termNewest = new Map<string, string | null>();
	for (const m of membership.results) {
		if (!updated.has(m.entry_id) || hidden.has(m.entry_id)) continue;
		termNewest.set(m.taxonomy_id, newest(termNewest.get(m.taxonomy_id), updated.get(m.entry_id)));
	}
	const img = (raw: string | null) => {
		const src = imageSrc(raw);
		return src ? [src] : [];
	};

	const visiblePosts = posts.filter((p) => !hidden.has(p.id));
	const visibleListings = listings.filter((l) => l.slug && !hidden.has(l.id));
	const latestPost = visiblePosts.reduce<string | null>((a, p) => newest(a, p.updated_at) ?? null, null);
	const latestListing = visibleListings.reduce<string | null>((a, p) => newest(a, p.updated_at) ?? null, null);
	const pageBySlug = new Map(pages.map((p) => [p.slug, p]));

	const out: Record<SitemapType, SitemapUrl[]> = {
		post: visiblePosts.map((p) => ({ loc: postUrl(p.slug), lastmod: p.updated_at, images: img(p.featured_image) })),
		page: [
			{ loc: "/", lastmod: newest(latestPost, latestListing) },
			{ loc: "/blog/", lastmod: latestPost },
			{ loc: "/explore/", lastmod: latestListing },
			{ loc: `/${enc("熱門分類")}/`, lastmod: latestListing },
			{ loc: `/${enc(ESSENTIALS_PARENT)}/`, lastmod: pageBySlug.get(enc(ESSENTIALS_PARENT))?.updated_at ?? null },
			...pages
				.filter((p) => !hidden.has(p.id) && !redirected.has(p.slug) && !special.has(p.slug))
				.map((p) => ({ loc: pageUrl(p.slug), lastmod: p.updated_at, images: img(p.featured_image) })),
		],
		listing: visibleListings.map((l) => ({ loc: listingUrl(l.slug), lastmod: l.updated_at, images: img(l.featured_image) })),
		category: cats.filter((c) => termNewest.has(c.id)).map((c) => ({ loc: categoryPath(c, cats), lastmod: termNewest.get(c.id) })),
		"listing-category": catTerms
			.filter((t) => termNewest.has(t.id))
			.map((t) => ({ loc: `/listing-category/${t.slug}/`, lastmod: termNewest.get(t.id) })),
		"listing-tag": tagTerms.filter((t) => termNewest.has(t.id)).map((t) => ({ loc: `/listing-tag/${t.slug}/`, lastmod: termNewest.get(t.id) })),
		"listing-locations": locTerms
			.filter((t) => termNewest.has(t.id))
			.map((t) => ({ loc: `/listing-locations/${t.slug}/`, lastmod: termNewest.get(t.id) })),
	};

	// One URL appears in one sitemap only
	const seen = new Set<string>();
	for (const type of SITEMAP_TYPES) {
		out[type] = out[type].filter((u) => (seen.has(u.loc) ? false : (seen.add(u.loc), true)));
	}
	return out;
}

const xmlEsc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const iso = (d?: string | null) => {
	if (!d) return null;
	const t = new Date(d);
	return isNaN(t.getTime()) ? null : t.toISOString();
};

export function urlsetXml(origin: string, urls: SitemapUrl[]): string {
	const body = urls
		.map((u) => {
			const lastmod = iso(u.lastmod);
			const images = (u.images ?? [])
				.map((i) => `<image:image><image:loc>${xmlEsc(i.startsWith("http") ? i : origin + i)}</image:loc></image:image>`)
				.join("");
			return `<url><loc>${xmlEsc(origin + u.loc)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}${images}</url>`;
		})
		.join("\n");
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${body}\n</urlset>`;
}

export function sitemapIndexXml(origin: string, all: Record<SitemapType, SitemapUrl[]>): string {
	const body = SITEMAP_TYPES.filter((t) => all[t].length)
		.map((t) => {
			const last = all[t].reduce<string | null>((a, u) => newest(a, u.lastmod) ?? null, null);
			const lm = iso(last);
			return `<sitemap><loc>${origin}/${t}-sitemap.xml</loc>${lm ? `<lastmod>${lm}</lastmod>` : ""}</sitemap>`;
		})
		.join("\n");
	return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>`;
}

export const XML_HEADERS = { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" };
