import { defineMiddleware } from "astro:middleware";

// TEMPORARY (migration check): let pages on the old site read responses from
// this preview so the two sites can be compared side by side. Remove after cutover.
const COMPARE_ORIGIN = "https://walkasean.com";

/** www.walkasean.com → walkasean.com, so there is one canonical host. */
export const onRequest = defineMiddleware(async (context, next) => {
	const url = context.url;
	if (url.hostname === "www.walkasean.com") {
		return Response.redirect(`https://walkasean.com${url.pathname}${url.search}`, 301);
	}
	const res = await next();
	if (context.request.headers.get("Origin") === COMPARE_ORIGIN && url.hostname.endsWith(".workers.dev")) {
		const out = new Response(res.body, res);
		out.headers.set("Access-Control-Allow-Origin", COMPARE_ORIGIN);
		out.headers.set("Vary", "Origin");
		return out;
	}
	return res;
});
