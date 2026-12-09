#!/usr/bin/env node
/* eslint-disable no-console -- CLI script */
// @ts-check
/**
 * Fetches help pages from a (publicly readable) Confluence via its REST API and writes them
 * in the layout of a Confluence HTML space export, so `confluence-import.mjs` can convert them.
 *
 *   npm run help:fetch -- --base-url https://docs.dbildungscloud.de --tutorials tutorials.json --out .confluence-cache
 *   npm run help:fetch -- --base-url https://docs.dbildungscloud.de --ids 381583517,270827606 --category Räume
 *
 * --tutorials  the article list of the legacy client (schulcloud-client/helpers/content/tutorials.json):
 *              topic -> category -> articles; the category becomes the help center category
 * --only       optional comma separated category titles to fetch from the tutorials list
 *
 * Images/attachments referenced in the page are downloaded to attachments/<pageId>/.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";

const arg = (/** @type {string} */ name) => {
	const i = process.argv.indexOf(`--${name}`);
	return i > -1 ? process.argv[i + 1] : undefined;
};

const baseUrl = (arg("base-url") ?? "https://docs.dbildungscloud.de").replace(/\/$/, "");
const outDir = resolve(arg("out") ?? ".confluence-cache");

/** @type {{ id: string, title?: string, category: string, order: number }[]} */
let pages = [];
const tutorialsFile = arg("tutorials");
if (tutorialsFile) {
	const only = arg("only")
		?.split(",")
		.map((s) => s.trim());
	const topics = JSON.parse(readFileSync(tutorialsFile, "utf8"));
	for (const topic of topics) {
		for (const category of topic.categories ?? []) {
			if (only && !only.includes(category.title)) continue;
			(category.articles ?? []).forEach((/** @type {{id: string, title: string}} */ a, /** @type {number} */ i) =>
				pages.push({ id: a.id, title: a.title, category: category.title, order: i + 1 })
			);
		}
	}
} else {
	pages = (arg("ids") ?? "")
		.split(",")
		.filter(Boolean)
		.map((id, i) => ({ id, category: arg("category") ?? "Allgemein", order: i + 1 }));
}
if (!pages.length) {
	console.error("Keine Seiten angegeben (--tutorials <datei> oder --ids <id,id>)");
	process.exit(1);
}

/** @param {string} url */
const get = async (url) => {
	const res = await fetch(url, { headers: { Accept: "application/json" } });
	if (!res.ok) throw new Error(`${res.status} ${url}`);
	return res;
};

/** @param {string} s */
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/**
 * Fallback for attachment URLs Confluence cannot resolve (e.g. "embedded-page" URLs of pages with "/" in
 * the title, or attachments living on another page): look the file up by name via the attachment API.
 * @param {string} pageId
 * @param {string} name
 */
const findAttachmentUrl = async (pageId, name) => {
	const res = await get(`${baseUrl}/rest/api/content/${pageId}/child/attachment?filename=${encodeURIComponent(name)}`);
	const download = (await res.json()).results?.[0]?._links?.download;
	return download ? `${baseUrl}${download}` : undefined;
};

mkdirSync(outDir, { recursive: true });
const meta = [];
let bytes = 0;

for (const page of pages) {
	try {
		const data = await (
			await get(`${baseUrl}/rest/api/content/${page.id}?expand=body.export_view,version,ancestors`)
		).json();
		let html = data.body.export_view.value;

		// download images and attachments into attachments/<pageId>/<name>
		const urls = new Set(
			[...html.matchAll(/(?:src|href)="([^"]*\/download\/(?:attachments|thumbnails)\/[^"]+)"/g)].map((m) => m[1])
		);
		for (const url of urls) {
			const absolute = url.startsWith("http") ? url : `${baseUrl}${url}`;
			// only from the Confluence itself, and only plain file names: "..%2F" in a page must not write elsewhere
			if (new URL(absolute.replace(/&amp;/g, "&")).origin !== new URL(baseUrl).origin) {
				console.warn(`  ⚠ ${page.id}: Anhang von fremdem Server übersprungen: ${absolute}`);
				continue;
			}
			const name = basename(
				decodeURIComponent(new URL(absolute.replace(/&amp;/g, "&")).pathname.split("/").pop() ?? "datei")
			);
			if (!name || name === "." || name === ".." || !/^\d+$/.test(page.id)) continue;
			try {
				let response = await fetch(absolute.replace(/&amp;/g, "&"));
				if (!response.ok) {
					const fallback = await findAttachmentUrl(page.id, name);
					if (!fallback) throw new Error(`${response.status}`);
					response = await get(fallback);
				}
				const buffer = Buffer.from(await response.arrayBuffer());
				mkdirSync(join(outDir, "attachments", page.id), { recursive: true });
				writeFileSync(join(outDir, "attachments", page.id, name), buffer);
				bytes += buffer.length;
				html = html.split(url).join(`attachments/${page.id}/${encodeURIComponent(name)}`);
			} catch (e) {
				console.warn(`  ⚠ ${page.id}: Anhang nicht ladbar: ${absolute} (${e})`);
			}
		}

		const file = `${page.id}.html`;
		writeFileSync(
			join(outDir, file),
			`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(data.title)}</title></head><body>
<ol id="breadcrumbs"><li><a href="index.html">Hilfe</a></li><li><a href="category.html">${esc(page.category)}</a></li></ol>
<h1 id="title-heading"><span id="title-text">${esc(data.title)}</span></h1>
<div id="main-content" data-updated="${data.version?.when ?? ""}" data-order="${page.order}">${html}</div>
</body></html>`
		);
		meta.push({ id: page.id, title: data.title, category: page.category, updated: data.version?.when });
		console.log(`✓ ${page.category} / ${data.title} (${urls.size} Anhänge)`);
	} catch (e) {
		console.warn(`✖ ${page.id} ${page.title ?? ""}: ${e}`);
	}
}

writeFileSync(join(outDir, "pages.json"), JSON.stringify(meta, null, "\t"));
console.log(`\n${meta.length}/${pages.length} Seiten, ${(bytes / 1024 / 1024).toFixed(1)} MB Anhänge -> ${outDir}`);
