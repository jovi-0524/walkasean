import type { APIRoute } from "astro";
import { mediaByFilenames } from "../lib/site";
import { HERO_IMAGE } from "../lib/destinations";

export const GET: APIRoute = async ({ redirect }) => {
	const m = await mediaByFilenames([HERO_IMAGE]);
	const src = m.get(HERO_IMAGE);
	return src ? redirect(src, 302) : new Response(null, { status: 404 });
};
