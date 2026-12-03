import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { AI_COVERS } from "../../lib/covers";

/**
 * Temporary: generate one AI cover (?key=...) with Workers AI and store it in
 * the media library. Only the fixed prompts in covers.ts can be generated, and
 * an existing file is never regenerated unless ?force=1.
 */
const B32 = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
function ulid() {
	let t = Date.now();
	let s = "";
	for (let i = 0; i < 10; i++) {
		s = B32[t % 32] + s;
		t = Math.floor(t / 32);
	}
	const r = crypto.getRandomValues(new Uint8Array(16));
	for (let i = 0; i < 16; i++) s += B32[r[i] % 32];
	return s;
}

export const GET: APIRoute = async ({ url }) => {
	const key = url.searchParams.get("key") ?? "";
	const cover = AI_COVERS[key];
	if (!cover) return Response.json({ error: "unknown key", keys: Object.keys(AI_COVERS) }, { status: 400 });
	const e = env as unknown as { AI: Ai; DB: D1Database; MEDIA: R2Bucket };

	const existing = await e.DB.prepare("SELECT storage_key FROM media WHERE filename = ?")
		.bind(cover.file)
		.first<{ storage_key: string }>();
	if (existing && url.searchParams.get("force") !== "1") {
		return Response.json({ key, status: "exists", src: `/_emdash/api/media/file/${existing.storage_key}` });
	}

	const out = (await e.AI.run("@cf/black-forest-labs/flux-1-schnell" as never, {
		prompt: cover.prompt,
		steps: 8,
	} as never)) as { image?: string };
	if (!out?.image) return Response.json({ key, error: "no image returned" }, { status: 502 });
	const bytes = Uint8Array.from(atob(out.image), (c) => c.charCodeAt(0));

	const id = ulid();
	const storageKey = `${ulid()}.jpg`;
	await e.MEDIA.put(storageKey, bytes, { httpMetadata: { contentType: "image/jpeg" } });
	const digest = await crypto.subtle.digest("SHA-1", bytes);
	const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
	if (existing) await e.DB.prepare("DELETE FROM media WHERE filename = ?").bind(cover.file).run();
	await e.DB.prepare(
		`INSERT INTO media (id, filename, mime_type, size, width, height, alt, storage_key, content_hash, status)
		 VALUES (?, ?, 'image/jpeg', ?, 1024, 1024, ?, ?, ?, 'ready')`,
	)
		.bind(id, cover.file, bytes.byteLength, key, storageKey, `sha1:${hex}`)
		.run();
	return Response.json({ key, status: "created", src: `/_emdash/api/media/file/${storageKey}` });
};
