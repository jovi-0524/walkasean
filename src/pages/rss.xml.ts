import type { APIRoute } from "astro";
import { listPosts, postUrl, SITE_NAME, SITE_TAGLINE } from "../lib/site";

export const GET: APIRoute = async ({ url }) => {
	const { posts } = await listPosts({ limit: 20, offset: 0 });
	const items = posts
		.map((p) => {
			const link = `${url.origin}${postUrl(p.slug)}`;
			const date = p.date ? `<pubDate>${new Date(p.date).toUTCString()}</pubDate>` : "";
			return `<item><title>${esc(p.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid>${date}<description>${esc(p.summary)}</description></item>`;
		})
		.join("\n");
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${esc(SITE_NAME)}</title><link>${url.origin}/</link><description>${esc(SITE_TAGLINE)}</description><language>zh-TW</language>
${items}
</channel></rss>`,
		{ headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } },
	);
};

function esc(s: string) {
	return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
