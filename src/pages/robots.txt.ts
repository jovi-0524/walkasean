import type { APIRoute } from "astro";

/**
 * Crawler policy (see docs/seo/SEO-ARCHITECTURE.md → robots.txt).
 *
 * Three groups are managed separately so one can be changed without touching
 * the others:
 *   1. search engines            – always allowed
 *   2. AI search / answer bots   – allowed (they cite and link back)
 *   3. AI model-training bots    – controlled by ALLOW_AI_TRAINING
 *
 * robots.txt is not access control: the admin (/_emdash/) is protected by
 * login, the Disallow only saves crawl budget.
 */
const ALLOW_AI_TRAINING = true; // owner decision pending — current behaviour kept (allowed)

const PRIVATE_PATHS = ["/_emdash/"];
const PUBLIC_EXCEPTIONS = ["/_emdash/api/media/"];

const SEARCH_BOTS = ["Googlebot", "Googlebot-Image", "Bingbot", "DuckDuckBot", "Slurp", "Yandex", "Baiduspider", "Applebot"];
const AI_SEARCH_BOTS = ["OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Perplexity-User", "Claude-SearchBot", "Claude-User"];
const AI_TRAINING_BOTS = ["GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended", "CCBot", "meta-externalagent", "Bytespider"];

function group(agents: string[], allow: boolean): string {
	const ua = agents.map((a) => `User-agent: ${a}`).join("\n");
	if (!allow) return `${ua}\nDisallow: /`;
	return `${ua}\n${PUBLIC_EXCEPTIONS.map((p) => `Allow: ${p}`).join("\n")}\n${PRIVATE_PATHS.map((p) => `Disallow: ${p}`).join("\n")}`;
}

export const GET: APIRoute = ({ url }) => {
	// Keep preview hosts (workers.dev) out of search results; only the real domain is indexable.
	const isProduction = url.hostname === "walkasean.com" || url.hostname === "www.walkasean.com";
	if (!isProduction) {
		return new Response("User-agent: *\nDisallow: /\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
	}
	const body = [
		"# 漫步越南 walkasean.com",
		"# Search engines",
		group(SEARCH_BOTS, true),
		"",
		"# AI search and answer engines (cite and link to the source)",
		group(AI_SEARCH_BOTS, true),
		"",
		"# AI model training",
		group(AI_TRAINING_BOTS, ALLOW_AI_TRAINING),
		"",
		"# Everyone else",
		group(["*"], true),
		"",
		`Sitemap: https://walkasean.com/sitemap_index.xml`,
		"",
	].join("\n");
	return new Response(body, {
		headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
	});
};
