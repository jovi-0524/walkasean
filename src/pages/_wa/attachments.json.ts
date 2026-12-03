import type { APIRoute } from "astro";
import attachments from "../../data/attachments.json";

/** Temporary: list of old upload paths, used once to verify every image resolves. */
export const GET: APIRoute = () =>
	new Response(JSON.stringify(attachments), {
		headers: { "Content-Type": "application/json; charset=utf-8", "X-Robots-Tag": "noindex" },
	});
