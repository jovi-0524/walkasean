import { enc } from "./site";

/**
 * Old WordPress URLs that no longer have a page of their own, keyed by the
 * normalised first path segment. Values are the 301 targets.
 */
export const SINGLE_REDIRECTS: Record<string, string> = {
	// WooCommerce / ListingHub member pages
	cart: "/",
	checkout: "/",
	shop: "/",
	"my-account": "/",
	"my-account-2": "/",
	login: "/",
	registration: "/",
	"price-table": "/",
	"add-listing": "/",
	"author-public": "/",
	"author-public-2": "/",
	"author-public-3": "/",
	"author-directory": "/",
	"search-form": "/",
	"all-listings": "/",
	"all-listings-no-map": "/",
	"all-locations": "/explore/",
	"all-categories": `/${enc("熱門分類")}/`,
	"all-elementor-widgets": "/",
	activity: "/",
	home: "/",
	"home-2": "/",
	[enc("新增文章")]: "/",
	// Placeholder pages that only listed directory entries
	[enc("美食")]: "/listing-category/restaurant/",
	[enc("住宿")]: "/listing-category/hotels/",
	[enc("旅遊")]: "/listing-category/real-estate/",
	[enc("活動")]: "/listing-category/support-service/",
	[enc("生活")]: "/listing-category/life/",
	// Feeds, sitemaps and WordPress endpoints
	feed: "/rss.xml",
	"post-sitemap.xml": "/sitemap.xml",
	"page-sitemap.xml": "/sitemap.xml",
	"category-sitemap.xml": "/sitemap.xml",
	"product-sitemap.xml": "/sitemap.xml",
	"listing-sitemap.xml": "/sitemap.xml",
	"wp-sitemap.xml": "/sitemap.xml",
	"wp-login.php": "/_emdash/admin",
	"wp-admin": "/_emdash/admin",
};

/** First segments whose whole subtree redirects to one place. */
export const PREFIX_REDIRECTS: Record<string, string> = {
	product: "/",
	"product-category": "/",
	category: "/blog/",
	tag: "/blog/",
	author: "/blog/",
	"listing-sitemap": "/sitemap.xml",
};
