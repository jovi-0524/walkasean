import type { APIRoute } from "astro";
import { mediaByFilenames } from "../lib/site";

export const GET: APIRoute = async ({ redirect }) => {
	const m = await mediaByFilenames(["LOGO-01.png"]);
	const src = m.get("LOGO-01.png");
	return src ? redirect(src, 302) : new Response(null, { status: 404 });
};
