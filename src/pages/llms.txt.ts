import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { postUrl } from "../lib/site";
import { DESTINATIONS, destinationUrl } from "../lib/destinations";

/**
 * Optional plain-text guide for AI assistants (llmstxt.org). It is not needed
 * for Google indexing or AI citations; it only summarises the site.
 */
export const GET: APIRoute = async ({ url }) => {
	const o = url.origin;
	const { results } = await env.DB.prepare(
		"SELECT slug, title FROM ec_posts WHERE status='published' AND deleted_at IS NULL ORDER BY published_at DESC LIMIT 30",
	).all<{ slug: string; title: string }>();
	const body = `# 漫步越南 (walkasean.com)

> 有溫度的越南旅遊：越南各地旅遊攻略、景點、美食、咖啡廳與在地店家推薦，以繁體中文撰寫，對象是前往越南旅遊或生活的台灣與華語旅客。

## 主要入口
- [越南遊記](${o}/blog/): 全部旅遊文章
- [探索旅遊地區](${o}/explore/): 依城市瀏覽店家
- [熱門分類](${o}/%e7%86%b1%e9%96%80%e5%88%86%e9%a1%9e/): 美食、旅館、行程、生活、活動
- [越南旅遊必備](${o}/%e8%b6%8a%e5%8d%97%e6%97%85%e9%81%8a%e5%bf%85%e5%82%99/): 簽證、換匯、電話卡、交通、醫療等行前資訊

## 旅遊地區
${DESTINATIONS.map((d) => `- [${d.name}](${o}${destinationUrl(d.name)})`).join("\n")}

## 最新文章
${results.map((r) => `- [${r.title}](${o}${postUrl(r.slug)})`).join("\n")}

## 其他
- Sitemap: ${o}/sitemap_index.xml
- RSS: ${o}/rss.xml
`;
	return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
};
