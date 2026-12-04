import type { APIRoute } from "astro";
import { mediaByFilenames } from "../lib/site";

export const GET: APIRoute = async ({ redirect }) => {
	const m = await mediaByFilenames(["media-4152.png"]);
	const src = m.get("media-4152.png");
	return src ? redirect(src, 302) : new Response(null, { status: 404 });
};
