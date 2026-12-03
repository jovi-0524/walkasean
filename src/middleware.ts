import { defineMiddleware } from "astro:middleware";

/** www.walkasean.com → walkasean.com, so there is one canonical host. */
export const onRequest = defineMiddleware((context, next) => {
	const url = context.url;
	if (url.hostname === "www.walkasean.com") {
		return Response.redirect(`https://walkasean.com${url.pathname}${url.search}`, 301);
	}
	return next();
});
