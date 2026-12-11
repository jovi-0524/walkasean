/**
 * Central SEO engine: title / description templates per page type and the
 * JSON-LD graph. Every page goes through these helpers, so the rules live in
 * one place (see docs/seo/SEO-METADATA-RULES.md).
 *
 * Priority for every field:
 *   1. manual value from the CMS (EmDash SEO panel: seo_title / seo_description)
 *   2. generated from the page's own content
 *   3. page-type template
 *   4. site default
 */
import { SITE_NAME } from "./site";

export const SITE_URL = "https://walkasean.com";
export const SITE_DEFAULT_DESCRIPTION =
	"漫步越南，有溫度的越南旅遊。胡志明、河內、峴港、會安、沙壩、芽莊等越南旅遊地區攻略，以及在地美食、咖啡廳與店家推薦。";
export const HOME_TITLE = `${SITE_NAME}｜越南旅遊攻略、美食與在地店家推薦`;
export const SAME_AS = ["https://www.facebook.com/groups/walkasean"];

const clean = (s: string) => s.replace(/\s+/g, " ").trim();

/** Cut at a sentence/word boundary near `max` characters. */
export function clip(s: string, max = 155): string {
	const t = clean(s);
	if (t.length <= max) return t;
	const cut = t.slice(0, max);
	const stop = Math.max(cut.lastIndexOf("。"), cut.lastIndexOf("，"), cut.lastIndexOf("！"), cut.lastIndexOf(" "));
	return `${stop > max * 0.6 ? cut.slice(0, stop) : cut}…`;
}

/** "A、B、C" from up to n names. */
export function listNames(names: string[], n = 3): string {
	return names
		.map((x) => clean(x))
		.filter(Boolean)
		.slice(0, n)
		.join("、");
}

/**
 * Description for an entry (post / page / listing) when no manual SEO
 * description exists. A very short excerpt is extended with body text so the
 * snippet says what the page is about.
 */
export function entryDescription(opts: { manual?: string | null; excerpt?: string | null; body: string; title: string }): string {
	if (opts.manual?.trim()) return clean(opts.manual);
	const ex = clean(opts.excerpt ?? "");
	if (ex.length >= 60) return clip(ex);
	const body = clean(opts.body);
	const joined = ex && !body.startsWith(ex) ? `${ex}。${body}` : body || ex;
	if (joined.length >= 30) return clip(joined);
	return `${opts.title}｜${SITE_NAME}，有溫度的越南旅遊資訊與在地推薦。`;
}

/* ------------------------------------------------------------------ */
/* JSON-LD                                                             */
/* ------------------------------------------------------------------ */

type Node = Record<string, unknown>;
export interface Crumb {
	name: string;
	path: string;
}

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export function organizationNode(logo?: string | null): Node {
	return {
		"@type": "Organization",
		"@id": ORG_ID,
		name: SITE_NAME,
		url: `${SITE_URL}/`,
		...(logo ? { logo: { "@type": "ImageObject", url: abs(logo) } } : {}),
		sameAs: SAME_AS,
	};
}

export function breadcrumbNode(pageUrl: string, crumbs: Crumb[]): Node | null {
	if (crumbs.length < 2) return null;
	return {
		"@type": "BreadcrumbList",
		"@id": `${pageUrl}#breadcrumb`,
		itemListElement: crumbs.map((c, i) => ({
			"@type": "ListItem",
			position: i + 1,
			name: c.name,
			item: abs(c.path),
		})),
	};
}

export function webPageNode(opts: {
	url: string;
	name: string;
	description?: string | null;
	type?: "WebPage" | "CollectionPage" | "ContactPage" | "AboutPage";
	hasBreadcrumb: boolean;
	image?: string | null;
}): Node {
	return {
		"@type": opts.type ?? "WebPage",
		"@id": `${opts.url}#webpage`,
		url: opts.url,
		name: opts.name,
		...(opts.description ? { description: opts.description } : {}),
		inLanguage: "zh-Hant-TW",
		isPartOf: { "@id": WEBSITE_ID },
		...(opts.image ? { primaryImageOfPage: { "@type": "ImageObject", url: abs(opts.image) } } : {}),
		...(opts.hasBreadcrumb ? { breadcrumb: { "@id": `${opts.url}#breadcrumb` } } : {}),
	};
}

export function itemListNode(url: string, items: { name: string; path: string }[]): Node | null {
	if (!items.length) return null;
	return {
		"@type": "ItemList",
		"@id": `${url}#itemlist`,
		itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, url: abs(it.path), name: it.name })),
	};
}

/** Business type from the directory category; everything else is a plain LocalBusiness. */
const BUSINESS_TYPES: Record<string, string> = {
	restaurant: "Restaurant",
	hotels: "LodgingBusiness",
};

export function localBusinessNode(opts: {
	url: string;
	name: string;
	description?: string | null;
	image?: string[];
	address?: string | null;
	city?: string | null;
	lat?: number | null;
	lng?: number | null;
	categorySlug?: string | null;
	tags?: string[];
}): Node {
	let type = (opts.categorySlug && BUSINESS_TYPES[opts.categorySlug]) || "LocalBusiness";
	if (type === "Restaurant" && opts.tags?.some((t) => t === "coffeeshop" || t === "bubbletea")) type = "CafeOrCoffeeShop";
	if (type === "Restaurant" && opts.tags?.includes("夜生活")) type = "BarOrPub";
	return {
		"@type": type,
		"@id": `${opts.url}#business`,
		name: opts.name,
		url: opts.url,
		...(opts.description ? { description: opts.description } : {}),
		...(opts.image?.length ? { image: opts.image.map(abs) } : {}),
		...(opts.address
			? {
					address: {
						"@type": "PostalAddress",
						streetAddress: opts.address,
						...(opts.city ? { addressLocality: opts.city } : {}),
						addressCountry: "VN",
					},
				}
			: {}),
		...(typeof opts.lat === "number" && typeof opts.lng === "number"
			? { geo: { "@type": "GeoCoordinates", latitude: opts.lat, longitude: opts.lng } }
			: {}),
		mainEntityOfPage: { "@id": `${opts.url}#webpage` },
	};
}

export function graph(nodes: (Node | null | undefined)[]): string {
	const list = nodes.filter((n): n is Node => !!n);
	// Escape "<" so content can never close the script tag
	return JSON.stringify({ "@context": "https://schema.org", "@graph": list }).replace(/</g, "\\u003c");
}

export function abs(path: string): string {
	return path.startsWith("http") ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}
