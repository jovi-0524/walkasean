#!/usr/bin/env node
/**
 * SEO regression check for walkasean.com (docs/seo/SEO-TEST-REPORT.md).
 *
 *   node scripts/seo-check.mjs https://walkasean.com
 *
 * Crawls every URL in the sitemaps and checks status, title, description,
 * canonical, H1, robots, JSON-LD, duplicates, plus robots.txt, redirects and
 * 404 handling. Exits with code 1 when a P0 issue is found, so it can guard a
 * deployment. The core (`runSeoCheck`) has no Node-only APIs and also runs in
 * a browser console on the site itself.
 */

export async function runSeoCheck(base, { concurrency = 8, log = console.log } = {}) {
	base = base.replace(/\/$/, "");
	const issues = [];
	const add = (level, id, url, detail) => issues.push({ level, id, url, detail });
	const get = (u, opts = {}) => fetch(u.startsWith("http") ? u : base + u, { redirect: "manual", ...opts });
	const isProd = /^https:\/\/walkasean\.com$/.test(base);

	/* robots.txt */
	const robots = await (await get("/robots.txt")).text();
	if (isProd) {
		if (/User-agent: \*\s*\nDisallow: \/\s*$/m.test(robots)) add("P0", "ROBOTS-BLOCK-ALL", "/robots.txt", "production blocks every crawler");
		if (!/Sitemap:/i.test(robots)) add("P1", "ROBOTS-NO-SITEMAP", "/robots.txt", "no Sitemap line");
		for (const bot of ["Googlebot", "Bingbot"]) {
			const re = new RegExp(`User-agent: ${bot}[\\s\\S]*?(?:\\n\\n|$)`);
			const g = robots.match(re)?.[0] ?? "";
			if (/\nDisallow: \/\s*(\n|$)/.test(g)) add("P0", "ROBOTS-BLOCK-SEARCH", "/robots.txt", `${bot} blocked`);
		}
	}

	/* sitemaps */
	const indexRes = await get("/sitemap_index.xml");
	if (indexRes.status !== 200) add("P0", "SITEMAP-INDEX", "/sitemap_index.xml", `status ${indexRes.status}`);
	const indexXml = await indexRes.text();
	const children = [...indexXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
	if (!children.length) add("P0", "SITEMAP-EMPTY", "/sitemap_index.xml", "no child sitemaps");
	const urls = [];
	for (const c of children) {
		const r = await get(c);
		if (r.status !== 200) {
			add("P0", "SITEMAP-CHILD", c, `status ${r.status}`);
			continue;
		}
		const xml = await r.text();
		const locs = [...xml.matchAll(/<url><loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, "&"));
		if (locs.length > 50000 || xml.length > 50 * 1024 * 1024) add("P1", "SITEMAP-SIZE", c, `${locs.length} urls`);
		for (const l of locs) urls.push(l);
	}
	const dupLocs = urls.filter((u, i) => urls.indexOf(u) !== i);
	if (dupLocs.length) add("P2", "SITEMAP-DUP", "sitemaps", `${dupLocs.length} duplicate URLs`);
	if (isProd) for (const u of urls) if (!u.startsWith(base + "/")) add("P1", "SITEMAP-HOST", u, "URL on another host");

	/* every page */
	const pages = [];
	const queue = [...new Set(urls)];
	async function check(u) {
		const t0 = Date.now();
		let r;
		try {
			r = await get(u);
		} catch (e) {
			add("P0", "FETCH-ERROR", u, String(e));
			return;
		}
		const ms = Date.now() - t0;
		if (r.status !== 200) {
			add(r.status >= 500 ? "P0" : "P1", "SITEMAP-URL-STATUS", u, `status ${r.status} (sitemap must only list 200 pages)`);
			return;
		}
		const h = await r.text();
		const head = h.split("</head>")[0];
		const all = (re) => [...head.matchAll(re)].map((m) => m[1]);
		const title = (head.match(/<title>([^<]*)<\/title>/) ?? [])[1] ?? "";
		const descs = all(/<meta name="description" content="([^"]*)"/g);
		const canons = all(/<link rel="canonical" href="([^"]*)"/g);
		const robotsMeta = all(/<meta name="robots" content="([^"]*)"/g);
		const h1s = (h.match(/<h1[\s>]/g) ?? []).length;
		const lds = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
		const page = { u, ms, title, desc: descs[0] ?? "", canons, h1s, bytes: h.length };
		pages.push(page);

		if (!title) add("P1", "TITLE-MISSING", u, "");
		if (!descs.length) add("P2", "DESC-MISSING", u, "");
		if (descs.length > 1) add("P3", "DESC-DUPLICATE-TAG", u, `${descs.length} tags`);
		if (canons.length !== 1) add("P1", "CANONICAL-COUNT", u, `${canons.length} canonical tags`);
		else if (decodeURI(canons[0]).toLowerCase() !== decodeURI(u).toLowerCase())
			add("P1", "CANONICAL-MISMATCH", u, `canonical → ${canons[0]}`);
		if (robotsMeta.some((x) => /noindex/i.test(x))) add("P0", "NOINDEX-IN-SITEMAP", u, robotsMeta.join(" | "));
		if (robotsMeta.length > 1) add("P3", "ROBOTS-DUPLICATE-TAG", u, robotsMeta.join(" | "));
		if (h1s !== 1) add("P2", "H1-COUNT", u, `${h1s} h1`);
		for (const ld of lds) {
			try {
				JSON.parse(ld);
			} catch {
				add("P1", "JSONLD-INVALID", u, ld.slice(0, 80));
			}
		}
		if (!lds.length) add("P3", "JSONLD-MISSING", u, "");
		if (ms > 3000) add("P3", "SLOW", u, `${ms} ms`);
	}
	for (let i = 0; i < queue.length; i += concurrency) await Promise.all(queue.slice(i, i + concurrency).map(check));

	const dupBy = (k, level, id) => {
		const m = new Map();
		for (const p of pages) if (p[k]) m.set(p[k], [...(m.get(p[k]) ?? []), p.u]);
		for (const [v, list] of m) if (list.length > 1) add(level, id, list.join(" , "), v);
	};
	dupBy("title", "P2", "TITLE-DUPLICATE");
	dupBy("desc", "P3", "DESC-DUPLICATE");

	/* status handling */
	for (const [path, want] of [
		["/this-page-should-not-exist-seo-check/", 404],
		["/listing/this-listing-should-not-exist/", 404],
		["/blog/page/9999/", 404],
	]) {
		const r = await get(path);
		if (r.status !== want) add(r.status === 200 ? "P1" : "P2", "STATUS-404", path, `got ${r.status}, want ${want}`);
	}
	for (const path of ["/blog", "/feed/"]) {
		const r = await get(path);
		if (!(r.status === 301 || r.type === "opaqueredirect")) add("P2", "REDIRECT", path, `got ${r.status}, want 301`);
	}

	const summary = {
		base,
		checkedUrls: pages.length,
		sitemapUrls: urls.length,
		sitemaps: children.length,
		avgMs: Math.round(pages.reduce((s, p) => s + p.ms, 0) / Math.max(1, pages.length)),
		counts: issues.reduce((m, i) => ((m[i.level] = (m[i.level] ?? 0) + 1), m), {}),
	};
	log(JSON.stringify(summary));
	return { summary, issues, pages };
}

// CLI
if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("seo-check.mjs")) {
	const base = process.argv[2] ?? "https://walkasean.com";
	const { issues } = await runSeoCheck(base);
	for (const i of issues) console.log(`${i.level}\t${i.id}\t${i.url}\t${i.detail}`);
	if (issues.some((i) => i.level === "P0")) {
		console.error("P0 issues found – deployment should be blocked.");
		process.exit(1);
	}
}
