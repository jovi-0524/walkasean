/**
 * walkasean data helpers.
 *
 * Content was imported from WordPress, so slugs are stored exactly as
 * WordPress stored them: percent-encoded, lowercase (e.g. "%e8%b6%8a...").
 * Every public URL is built from the stored slug so it matches the old site
 * byte for byte, and every incoming path segment is normalised to the same
 * form before lookup.
 */
import { env } from "cloudflare:workers";

export const SITE_NAME = "漫步越南";
export const SITE_TAGLINE = "漫步越南，深度探索越南的美好!";
export const FB_GROUP = "https://www.facebook.com/groups/walkasean";
export const LINE_URL = "https://lin.ee/rXEsdRS";

const db = () => env.DB;

/** Percent-encode the way WordPress stores slugs (lowercase hex). */
export function enc(s: string): string {
	return encodeURIComponent(s).toLowerCase();
}

/** Normalise one raw path segment from a request URL to the stored form. */
export function normSeg(raw: string): string {
	try {
		return enc(decodeURIComponent(raw));
	} catch {
		return raw.toLowerCase();
	}
}

/** WordPress stored some titles with HTML entities (e.g. "&amp;"). */
export function decodeEntities(s: string): string {
	if (!s || !s.includes("&")) return s;
	return s
		.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
		.replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
		.replace(/&quot;/g, '"')
		.replace(/&apos;|&#039;/g, "'")
		.replace(/&lt;/g, "<")
		.replace(/&gt;/g, ">")
		.replace(/&nbsp;/g, " ")
		.replace(/&amp;/g, "&");
}

export function decodeLabel(s: string): string {
	try {
		return decodeURIComponent(s);
	} catch {
		return s;
	}
}

/* ------------------------------------------------------------------ */
/* URL builders                                                        */
/* ------------------------------------------------------------------ */

export const ESSENTIALS_PARENT = "越南旅遊必備";
export const ESSENTIALS = [
	"行前資訊",
	"簽證資訊",
	"換匯資訊",
	"電話卡",
	"交通資訊",
	"旅遊常用工具",
	"常用越南語",
	"醫療資訊",
];
const ESSENTIAL_SLUGS = new Set(ESSENTIALS.map(enc));

export const postUrl = (slug: string) => `/${slug}/`;
export function pageUrl(slug: string): string {
	if (ESSENTIAL_SLUGS.has(slug)) return `/${enc(ESSENTIALS_PARENT)}/${slug}/`;
	return `/${slug}/`;
}
export const listingUrl = (slug: string) => `/listing/${slug}/`;
export const listingTaxUrl = (tax: string, slug: string) => `/${tax}/${slug}/`;

/* ------------------------------------------------------------------ */
/* Media                                                               */
/* ------------------------------------------------------------------ */

export function imageSrc(raw: unknown): string | null {
	if (!raw) return null;
	let v: unknown = raw;
	if (typeof v === "string") {
		try {
			v = JSON.parse(v);
		} catch {
			return v.startsWith("/") || v.startsWith("http") ? v : null;
		}
	}
	if (v && typeof v === "object") {
		const o = v as Record<string, unknown>;
		if (typeof o.src === "string" && o.src) return o.src;
		const meta = o.meta as Record<string, unknown> | undefined;
		if (typeof meta?.storageKey === "string") return `/_emdash/api/media/file/${meta.storageKey}`;
	}
	return null;
}

/**
 * The importer de-duplicated identical files, keeping one filename per file
 * content. Filenames that were merged away are recorded in wa_media_alias.
 */
async function lookupFilename(name: string): Promise<string | null> {
	const row = await db()
		.prepare(
			`SELECT storage_key FROM media WHERE filename = ?1
			 UNION ALL SELECT storage_key FROM wa_media_alias WHERE filename = ?1 LIMIT 1`,
		)
		.bind(name)
		.first<{ storage_key: string }>();
	return row ? `/_emdash/api/media/file/${row.storage_key}` : null;
}

function uploadCandidates(path: string): string[] {
	const base = decodeLabel(path.split("/").pop() ?? "");
	if (!base) return [];
	const out = [base];
	// WordPress resized copies: name-1024x683.jpg, name-scaled.jpg, name-e1612345678.jpg
	const stripped = base
		.replace(/-\d+x\d+(?=\.[a-z0-9]+$)/i, "")
		.replace(/-scaled(?=\.[a-z0-9]+$)/i, "")
		.replace(/-e\d{10,}(?=\.[a-z0-9]+$)/i, "");
	if (stripped !== base) out.push(stripped);
	return out;
}

/** Resolve an old /wp-content/uploads/... path to a stored media file. */
export async function findMediaByUploadPath(path: string, requestHost?: string): Promise<string | null> {
	const candidates = uploadCandidates(path);
	for (const name of candidates) {
		const hit = await lookupFilename(name);
		if (hit) return hit;
	}
	// Not found by name: while the old WordPress site is still live, fetch the
	// original, hash it, and match it to the de-duplicated file.
	if (!candidates.length || !requestHost || /(^|\.)walkasean\.com$/.test(requestHost)) return null;
	const original = candidates[candidates.length - 1];
	const dir = path.slice(0, path.lastIndexOf("/") + 1);
	try {
		const res = await fetch(`https://walkasean.com${dir}${encodeURIComponent(original)}`, {
			headers: { "User-Agent": "walkasean-migration" },
		});
		if (!res.ok) return null;
		const digest = await crypto.subtle.digest("SHA-1", await res.arrayBuffer());
		const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
		const row = await db()
			.prepare("SELECT storage_key FROM media WHERE content_hash = ? LIMIT 1")
			.bind(`sha1:${hex}`)
			.first<{ storage_key: string }>();
		if (!row) return null;
		await db()
			.prepare("INSERT OR IGNORE INTO wa_media_alias (filename, storage_key) VALUES (?, ?)")
			.bind(original, row.storage_key)
			.run();
		return `/_emdash/api/media/file/${row.storage_key}`;
	} catch {
		return null;
	}
}

export async function mediaByFilenames(names: string[]): Promise<Map<string, string>> {
	const out = new Map<string, string>();
	if (!names.length) return out;
	const q = names.map(() => "?").join(",");
	const { results } = await db()
		.prepare(
			`SELECT filename, storage_key FROM (
				SELECT filename, storage_key, 0 AS pri, created_at FROM media WHERE filename IN (${q})
				UNION ALL SELECT filename, storage_key, 1 AS pri, created_at FROM wa_media_alias WHERE filename IN (${q})
			) ORDER BY pri, created_at`,
		)
		.bind(...names, ...names)
		.all<{ filename: string; storage_key: string }>();
	for (const r of results) if (!out.has(r.filename)) out.set(r.filename, `/_emdash/api/media/file/${r.storage_key}`);
	return out;
}

/* ------------------------------------------------------------------ */
/* Entries                                                             */
/* ------------------------------------------------------------------ */

export interface Seo {
	seo_title: string | null;
	seo_description: string | null;
	seo_image: string | null;
	seo_canonical: string | null;
	seo_no_index: number;
}

export interface EntryRow {
	id: string;
	slug: string;
	title: string;
	content: string | null;
	featured_image: string | null;
	excerpt: string | null;
	published_at: string | null;
	updated_at: string | null;
	[key: string]: unknown;
}

type Collection = "posts" | "pages" | "listing";

export async function getEntry(collection: Collection, slug: string): Promise<EntryRow | null> {
	const row = await db()
		.prepare(
			`SELECT * FROM ec_${collection} WHERE slug = ? AND status = 'published' AND deleted_at IS NULL LIMIT 1`,
		)
		.bind(slug)
		.first<EntryRow>();
	if (row) row.title = decodeEntities(row.title);
	return row;
}

export async function getSeo(collection: Collection, id: string): Promise<Seo | null> {
	return db()
		.prepare("SELECT * FROM _emdash_seo WHERE collection = ? AND content_id = ?")
		.bind(collection, id)
		.first<Seo>();
}

export function parseContent(content: string | null): unknown[] {
	if (!content) return [];
	try {
		const v = JSON.parse(content);
		return Array.isArray(v) ? v : [];
	} catch {
		return [];
	}
}

/** Plain-text summary from Portable Text, for descriptions and cards. */
export function plainText(blocks: unknown[], max = 120): string {
	let out = "";
	for (const b of blocks as Array<Record<string, unknown>>) {
		if (b?._type === "block" && Array.isArray(b.children)) {
			for (const c of b.children as Array<Record<string, unknown>>) {
				if (typeof c.text === "string") out += c.text;
			}
			out += " ";
		} else if (b?._type === "htmlBlock" && typeof b.html === "string") {
			out += b.html
				.replace(/<h1\b[\s\S]*?<\/h1>/gi, " ") // repeated page title, removed on render too
				.replace(/<style[\s\S]*?<\/style>/gi, " ")
				.replace(/<script[\s\S]*?<\/script>/gi, " ")
				.replace(/<[^>]+>/g, " ")
				.replace(/&nbsp;/g, " ")
				.replace(/&amp;/g, "&");
			out += " ";
		}
		if (out.length > max * 2) break;
	}
	out = out.replace(/\s+/g, " ").trim();
	return out.length > max ? `${out.slice(0, max)}…` : out;
}

/* ------------------------------------------------------------------ */
/* Posts                                                               */
/* ------------------------------------------------------------------ */

export interface PostCardData {
	id: string;
	slug: string;
	title: string;
	image: string | null;
	date: string | null;
	summary: string;
	categories: { slug: string; label: string }[];
}

export async function listPosts(opts: {
	limit: number;
	offset: number;
	termIds?: string[];
}): Promise<{ posts: PostCardData[]; total: number }> {
	const where = ["p.status = 'published'", "p.deleted_at IS NULL"];
	const binds: unknown[] = [];
	if (opts.termIds?.length) {
		where.push(
			`p.id IN (SELECT entry_id FROM content_taxonomies WHERE collection = 'posts' AND taxonomy_id IN (${opts.termIds
				.map(() => "?")
				.join(",")}))`,
		);
		binds.push(...opts.termIds);
	}
	const w = where.join(" AND ");
	const total =
		(await db()
			.prepare(`SELECT COUNT(*) AS n FROM ec_posts p WHERE ${w}`)
			.bind(...binds)
			.first<{ n: number }>())?.n ?? 0;
	const { results } = await db()
		.prepare(
			`SELECT p.id, p.slug, p.title, p.featured_image, p.published_at, p.excerpt, s.seo_description
			 FROM ec_posts p LEFT JOIN _emdash_seo s ON s.collection = 'posts' AND s.content_id = p.id
			 WHERE ${w} ORDER BY p.published_at DESC LIMIT ? OFFSET ?`,
		)
		.bind(...binds, opts.limit, opts.offset)
		.all<Record<string, string | null>>();
	const cats = await termsForEntries(
		"posts",
		results.map((r) => r.id as string),
		"category",
	);
	return {
		total,
		posts: results.map((r) => ({
			id: r.id as string,
			slug: r.slug as string,
			title: decodeEntities(r.title as string),
			image: imageSrc(r.featured_image),
			date: r.published_at,
			summary: (r.excerpt || r.seo_description || "").slice(0, 110),
			categories: cats.get(r.id as string) ?? [],
		})),
	};
}

/* ------------------------------------------------------------------ */
/* Taxonomies                                                          */
/* ------------------------------------------------------------------ */

export interface Term {
	id: string;
	name: string;
	slug: string;
	label: string;
	parent_id: string | null;
}

export async function termsOf(name: string): Promise<Term[]> {
	const { results } = await db()
		.prepare("SELECT id, name, slug, label, parent_id FROM taxonomies WHERE name = ? ORDER BY sort_order, label")
		.bind(name)
		.all<Term>();
	return results.map((t) => ({ ...t, label: decodeEntities(t.label) }));
}

export async function termsForEntries(
	collection: string,
	ids: string[],
	taxonomy: string,
): Promise<Map<string, { slug: string; label: string; id: string }[]>> {
	const map = new Map<string, { slug: string; label: string; id: string }[]>();
	if (!ids.length) return map;
	const q = ids.map(() => "?").join(",");
	const { results } = await db()
		.prepare(
			`SELECT c.entry_id, t.id, t.slug, t.label FROM content_taxonomies c JOIN taxonomies t ON t.id = c.taxonomy_id
			 WHERE c.collection = ? AND t.name = ? AND c.entry_id IN (${q}) ORDER BY t.label`,
		)
		.bind(collection, taxonomy, ...ids)
		.all<{ entry_id: string; id: string; slug: string; label: string }>();
	for (const r of results) {
		const list = map.get(r.entry_id) ?? [];
		list.push({ id: r.id, slug: r.slug, label: r.label });
		map.set(r.entry_id, list);
	}
	return map;
}

/** Path of a post category, e.g. /post-category/越南旅遊/北越旅遊/沙壩/ */
export function categoryPath(term: Term, all: Term[]): string {
	const byId = new Map(all.map((t) => [t.id, t]));
	const chain: string[] = [];
	let cur: Term | undefined = term;
	let guard = 0;
	while (cur && guard++ < 10) {
		chain.unshift(cur.slug);
		cur = cur.parent_id ? byId.get(cur.parent_id) : undefined;
	}
	return `/post-category/${chain.join("/")}/`;
}

export function descendantIds(term: Term, all: Term[]): string[] {
	const out = [term.id];
	for (let i = 0; i < out.length; i++) {
		for (const t of all) if (t.parent_id === out[i]) out.push(t.id);
	}
	return out;
}

/* ------------------------------------------------------------------ */
/* Listings (directory)                                                */
/* ------------------------------------------------------------------ */

export interface ListingCard {
	id: string;
	slug: string;
	title: string;
	image: string | null;
	lat: number | null;
	lng: number | null;
	address: string | null;
	categories: { slug: string; label: string }[];
	locations: { slug: string; label: string }[];
	tags: { slug: string; label: string }[];
}

export async function listListings(): Promise<ListingCard[]> {
	const { results } = await db()
		.prepare(
			`SELECT id, slug, title, featured_image, latitude, longitude, address FROM ec_listing
			 WHERE status = 'published' AND deleted_at IS NULL ORDER BY published_at DESC`,
		)
		.all<Record<string, string | number | null>>();
	const ids = results.map((r) => r.id as string);
	const [cats, locs, tags] = await Promise.all([
		termsForEntries("listing", ids, "listing-category"),
		termsForEntries("listing", ids, "listing-locations"),
		termsForEntries("listing", ids, "listing-tag"),
	]);
	const strip = (l?: { slug: string; label: string }[]) => (l ?? []).map(({ slug, label }) => ({ slug, label }));
	return results.map((r) => ({
		id: r.id as string,
		slug: r.slug as string,
		title: decodeEntities(r.title as string),
		image: imageSrc(r.featured_image),
		lat: typeof r.latitude === "number" ? r.latitude : null,
		lng: typeof r.longitude === "number" ? r.longitude : null,
		address: (r.address as string) ?? null,
		categories: strip(cats.get(r.id as string)),
		locations: strip(locs.get(r.id as string)),
		tags: strip(tags.get(r.id as string)),
	}));
}

/* ------------------------------------------------------------------ */
/* Comments                                                            */
/* ------------------------------------------------------------------ */

export interface CommentRow {
	id: string;
	author_name: string | null;
	body: string | null;
	created_at: string | null;
	parent_id: string | null;
}

export async function approvedComments(collection: string, contentId: string): Promise<Record<string, unknown>[]> {
	try {
		const { results } = await db()
			.prepare(
				"SELECT * FROM _emdash_comments WHERE collection = ? AND content_id = ? AND status = 'approved' ORDER BY created_at",
			)
			.bind(collection, contentId)
			.all<Record<string, unknown>>();
		return results;
	} catch {
		return [];
	}
}

/* ------------------------------------------------------------------ */
/* Misc                                                                */
/* ------------------------------------------------------------------ */

export function formatDate(iso: string | null): string {
	if (!iso) return "";
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return "";
	return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

/** Rewrite absolute links to the old WordPress host so they stay on this site. */
export function localiseHtml(html: string): string {
	return html.replace(/https?:\/\/(?:www\.)?walkasean\.com(?=\/)/g, "");
}
