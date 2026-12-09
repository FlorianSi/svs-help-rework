#!/usr/bin/env node
/* eslint-disable no-console -- CLI script */
// @ts-check
/**
 * Converts a Confluence (Server / Data Center) HTML space export into help center Markdown.
 *
 *   npm run help:import -- --export ./confluence-export/SPACE --out content/help/de [--dry-run]
 *                          [--base-url https://docs.dbildungscloud.de] [--overwrite]
 *
 * What it does
 *   - one Markdown file per Confluence page, folder = top-level page below the space home (category)
 *   - frontmatter with title, description, category, source (page id, breadcrumb) and status "importiert"
 *   - info/tip/note/warning macros  -> callouts (> [!NOTE] …)
 *   - expand macros                 -> sub-headings
 *   - attachments/images            -> content/help/<locale>/assets/<pageId>/…
 *   - links between pages           -> relative Markdown links (validated by `npm run help:validate`)
 *   - writes import-report.md with everything that needs manual attention
 *
 * Existing files are not overwritten unless --overwrite is given, so curated articles stay safe.
 */
import { slugify } from "./help-content.mjs";
import { optimizeImage } from "./images.mjs";
import { JSDOM } from "jsdom";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import TurndownService from "turndown";
// @ts-expect-error no types available
import { gfm } from "turndown-plugin-gfm";
import { stringify as toYaml } from "yaml";

const CALLOUTS = {
	information: "NOTE",
	info: "NOTE",
	tip: "TIP",
	note: "WARNING",
	warning: "CAUTION",
};

const EMOTICONS = {
	information: "ℹ️",
	tick: "✅",
	cross: "❌",
	warning: "⚠️",
	question: "❓",
	plus: "➕",
	minus: "➖",
	"light-on": "💡",
	"light-off": "💡",
	smile: "🙂",
	"thumbs-up": "👍",
	star_yellow: "⭐",
};

/** callout titles that only repeat the callout type are dropped (the type is rendered as label anyway) */
const GENERIC_CALLOUT_TITLES = /^(hinweis|info|information|tipp|tip|achtung|warnung|wichtig|note|warning)$/i;

/**
 * Confluence short links (/x/VoAkE) are the page id as little-endian bytes in a modified base64.
 * @param {string} code
 * @returns {string | undefined}
 */
export const decodeTinyLink = (code) => {
	let b64 = code.replace(/-/g, "/").replace(/_/g, "+");
	while (b64.length % 4) b64 += "A";
	const bytes = Buffer.from(b64, "base64");
	let id = 0n;
	for (let i = Math.min(bytes.length, 8) - 1; i >= 0; i--) id = (id << 8n) | BigInt(bytes[i]);
	return id > 0n ? id.toString() : undefined;
};

/**
 * Copies an image into the content folder, optionally optimised (see images.mjs).
 * @returns {string} the file name actually written
 */
const copyImage = (/** @type {string} */ from, /** @type {string} */ toDir, /** @type {boolean} */ optimize) => {
	mkdirSync(toDir, { recursive: true });
	if (optimize) return optimizeImage(from, toDir).name;
	copyFileSync(from, join(toDir, basename(from)));
	return basename(from);
};

/**
 * Replaces an element by its children.
 * @param {Element} el
 */
const unwrap = (el) => el.replaceWith(...el.childNodes);

/** "Räume-anlegen_12345.html" / "12345.html" -> "12345" */
const pageIdFromFile = (/** @type {string} */ file) =>
	/(?:_|^)(\d+)\.html$/.exec(basename(file))?.[1] ?? basename(file, ".html");

/**
 * @param {Document} doc
 */
const readPageMeta = (doc) => {
	const rawTitle = doc.querySelector("#title-text")?.textContent?.trim() ?? doc.title ?? "";
	// "Space Name : Page title"
	const title = rawTitle.includes(" : ") ? rawTitle.split(" : ").slice(1).join(" : ").trim() : rawTitle;
	const breadcrumbs = [...doc.querySelectorAll("#breadcrumbs li a")].map((a) => ({
		title: a.textContent?.trim() ?? "",
		href: a.getAttribute("href") ?? "",
	}));
	return { title, breadcrumbs };
};

/**
 * @param {{ exportDir: string, outDir: string, baseUrl?: string, dryRun?: boolean, overwrite?: boolean, date?: string, optimizeImages?: boolean }} options
 */
export const convertConfluenceExport = ({
	exportDir,
	outDir,
	baseUrl = "",
	dryRun = false,
	overwrite = false,
	date,
	optimizeImages = false,
}) => {
	exportDir = resolve(exportDir);
	outDir = resolve(outDir);
	const today = date ?? new Date().toISOString().slice(0, 10);
	/** @type {string[]} */
	const report = [];

	const files = readdirSync(exportDir).filter((f) => f.endsWith(".html") && f !== "index.html");

	// 1st pass: metadata + target paths, so links between pages can be resolved
	const pages = files.map((file) => {
		const html = readFileSync(join(exportDir, file), "utf8");
		const doc = new JSDOM(html).window.document;
		const { title, breadcrumbs } = readPageMeta(doc);
		// breadcrumbs[0] is the space home (index.html); the next entry is the category
		const ancestors = breadcrumbs.filter((b) => b.href !== "index.html");
		const categoryTitle = ancestors[0]?.title ?? title;
		// Confluence heading anchors ("PageTitle-HeadingText") -> anchors generated from the Markdown headings
		/** @type {Map<string, string>} */
		const anchors = new Map();
		doc
			.querySelectorAll("#main-content h1[id], #main-content h2[id], #main-content h3[id], #main-content h4[id]")
			.forEach((h) => anchors.set(h.id, slugify(h.textContent ?? "")));
		const main = doc.querySelector("#main-content");
		return {
			file,
			doc,
			title,
			anchors,
			updated: main?.getAttribute("data-updated")?.slice(0, 10) || undefined,
			order: Number(main?.getAttribute("data-order")) || undefined,
			pageId: pageIdFromFile(file),
			ancestors,
			categoryTitle,
			category: slugify(categoryTitle),
		};
	});

	const pageById = new Map(pages.map((p) => [p.pageId, p]));
	const pageByTitle = new Map(pages.map((p) => [p.title.toLowerCase(), p]));

	/**
	 * Finds the imported page a Confluence URL points to (export file, pageId=…, /x/ short link, /display/SPACE/Title).
	 * @param {string} path
	 */
	const findLinkedPage = (path) => {
		const byFile = pages.find((p) => p.file === basename(path));
		if (byFile && !/^https?:/.test(path)) return byFile;
		if (baseUrl && /^https?:/.test(path) && !path.startsWith(baseUrl)) return undefined;
		const pageId = /[?&]pageId=(\d+)/.exec(path)?.[1] ?? decodeTinyLink(/\/x\/([\w-]+)/.exec(path)?.[1] ?? "");
		if (pageId) return pageById.get(pageId);
		const display = /\/display\/[^/]+\/([^?#]+)/.exec(path)?.[1];
		if (display) return pageByTitle.get(decodeURIComponent(display.replace(/\+/g, " ")).toLowerCase());
		return undefined;
	};

	/**
	 * Articles imported earlier (frontmatter source.pageId), so links to them are kept when only a few pages
	 * are imported. Pages of this run win.
	 * @type {Map<string, string>} pageId -> article id
	 */
	const existingIdByPageId = new Map();
	const walkMarkdown = (/** @type {string} */ dir) =>
		existsSync(dir)
			? readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
					e.isDirectory() ? walkMarkdown(join(dir, e.name)) : e.name.endsWith(".md") ? [join(dir, e.name)] : []
				)
			: [];
	for (const file of walkMarkdown(outDir)) {
		const pageId = /^\s+pageId: "?(\d+)"?$/m.exec(readFileSync(file, "utf8").split(/^---$/m)[1] ?? "")?.[1];
		if (pageId) existingIdByPageId.set(pageId, relative(outDir, file).split("\\").join("/").replace(/\.md$/, ""));
	}

	/** files referenced by a page must come from the export, never "../../.ssh/…" */
	const insideExport = (/** @type {string} */ file) => resolve(file).startsWith(exportDir + sep);

	const existingIdOf = (/** @type {string} */ href) => {
		if (baseUrl && /^https?:/.test(href) && !href.startsWith(baseUrl)) return undefined;
		const pageId = /[?&]pageId=(\d+)/.exec(href)?.[1] ?? decodeTinyLink(/\/x\/([\w-]+)/.exec(href)?.[1] ?? "");
		return pageId ? existingIdByPageId.get(pageId) : undefined;
	};

	/** @type {Map<string, string>} file -> article id */
	const idByFile = new Map();
	const usedIds = new Set();
	for (const page of pages) {
		let id = `${page.category}/${slugify(page.title) || page.pageId}`;
		if (page.ancestors.length === 0) id = `${page.category}/uebersicht`;
		for (let i = 2; usedIds.has(id); i++) id = `${page.category}/${slugify(page.title)}-${i}`;
		usedIds.add(id);
		idByFile.set(page.file, id);
	}

	const turndown = new TurndownService({
		headingStyle: "atx",
		bulletListMarker: "-",
		codeBlockStyle: "fenced",
		emDelimiter: "*",
	});
	turndown.use(gfm);
	turndown.keep(["details", "summary"]);

	/** @type {Record<string, string>} */
	const categories = {};
	let written = 0;

	for (const page of pages) {
		const id = /** @type {string} */ (idByFile.get(page.file));
		const target = join(outDir, `${id}.md`);
		const main = page.doc.querySelector("#main-content");
		categories[page.category] = page.categoryTitle;
		// decide before converting: a skipped article must not have its images rewritten either
		if (existsSync(target) && !overwrite) {
			report.push(`- **${page.title}**: \`${id}.md\` existiert bereits – nicht überschrieben (\`--overwrite\`)`);
			continue;
		}
		if (!main) {
			report.push(`- **${page.title}** (${page.file}): kein \`#main-content\` gefunden – übersprungen`);
			continue;
		}

		// --- clean up Confluence specifics -------------------------------------------------
		main
			.querySelectorAll(
				"script, style, .toc-macro, .plugin_pagetree, .confluence-embedded-file-wrapper .confluence-embedded-file-icon"
			)
			.forEach((el) => el.remove());
		main.querySelectorAll("img.emoticon").forEach((img) => {
			const name = /** @type {keyof typeof EMOTICONS} */ (img.getAttribute("data-emoticon-name") ?? "");
			img.replaceWith(page.doc.createTextNode(EMOTICONS[name] ?? img.getAttribute("alt") ?? ""));
		});
		// empty paragraphs (<p><br/></p>, &nbsp;) are only spacing in Confluence
		main.querySelectorAll("p").forEach((p) => {
			if (!p.textContent?.replace(/\u00a0/g, "").trim() && !p.querySelector("img, a, iframe")) p.remove();
		});

		main.querySelectorAll(".confluence-anchor-link, .aui-icon").forEach((el) => el.remove());

		// layout macros (sections/columns/panels) carry no meaning in Markdown -> keep only their content
		main
			.querySelectorAll(
				".sectionColumnWrapper, .sectionMacro, .sectionMacroRow, .columnMacro, .panel, .panelContent, .table-wrap"
			)
			.forEach(unwrap);

		// "steps" macro (numbered boxes) -> ordered list
		main.querySelectorAll(".rwui_steps").forEach((steps) => {
			const ol = page.doc.createElement("ol");
			steps.querySelectorAll(":scope > .rwui_step").forEach((step) => {
				const li = page.doc.createElement("li");
				li.append(...(step.querySelector(".rwui_item_content")?.childNodes ?? step.childNodes));
				ol.append(li);
			});
			steps.replaceWith(ol);
		});

		main.querySelectorAll(".confluence-information-macro").forEach((macro) => {
			const kind = [...macro.classList]
				.map((c) => c.replace("confluence-information-macro-", ""))
				.find((c) => c in CALLOUTS);
			const type = CALLOUTS[/** @type {keyof typeof CALLOUTS} */ (kind ?? "information")];
			const quote = page.doc.createElement("blockquote");
			const marker = page.doc.createElement("p");
			marker.textContent = `[!${type}]`;
			quote.append(marker);
			const heading = macro.querySelector(".title");
			if (heading?.textContent?.trim() && !GENERIC_CALLOUT_TITLES.test(heading.textContent.trim())) {
				const strong = page.doc.createElement("p");
				strong.innerHTML = `<strong>${heading.textContent.trim()}</strong>`;
				quote.append(strong);
			}
			heading?.remove();
			const body = macro.querySelector(".confluence-information-macro-body") ?? macro;
			quote.append(...body.childNodes);
			macro.replaceWith(quote);
		});

		// Confluence content may use h1 -> shift so that the page title stays the only h1
		if (main.querySelector("h1")) {
			for (let level = 5; level >= 1; level--) {
				main.querySelectorAll(`h${level}`).forEach((h) => {
					const next = page.doc.createElement(`h${level + 1}`);
					next.innerHTML = h.innerHTML;
					h.replaceWith(next);
				});
			}
		}

		// headings without text (e.g. only an image) are no headings
		main.querySelectorAll("h2, h3, h4, h5, h6").forEach((h) => {
			if (h.textContent?.replace(/\u00a0/g, "").trim()) return;
			const p = page.doc.createElement("p");
			p.append(...h.childNodes);
			if (p.childNodes.length) h.replaceWith(p);
			else h.remove();
		});

		main.querySelectorAll(".expand-container").forEach((expand) => {
			const title = expand.querySelector(".expand-control-text")?.textContent?.trim() ?? "Details";
			const section = page.doc.createElement("div");
			const h = page.doc.createElement("h3");
			h.textContent = title;
			section.append(h, ...(expand.querySelector(".expand-content")?.childNodes ?? []));
			expand.replaceWith(section);
		});

		// tables need a header row for GFM
		main.querySelectorAll("table").forEach((table) => {
			const first = table.querySelector("tr");
			if (first && !first.querySelector("th")) {
				first.querySelectorAll("td").forEach((td) => {
					const th = page.doc.createElement("th");
					th.innerHTML = td.innerHTML;
					td.replaceWith(th);
				});
			}
			if (table.querySelector("[colspan], [rowspan], table")) {
				report.push(
					`- **${page.title}** → \`${id}.md\`: Tabelle mit verbundenen Zellen/Verschachtelung – bitte prüfen`
				);
			}
		});

		// images & attachments
		let missingAlt = 0;
		main.querySelectorAll("img").forEach((img) => {
			const src = img.getAttribute("src") ?? "";
			if (/^https?:/.test(src)) {
				if (baseUrl && src.startsWith(baseUrl)) {
					// the fetch step could not download it -> broken in Confluence as well
					report.push(`- **${page.title}**: Bild in Confluence nicht abrufbar, entfernt: \`${src}\``);
					img.remove();
				} else {
					report.push(`- **${page.title}**: externes Bild (wird von fremdem Server geladen): \`${src}\``);
				}
				return;
			}
			const file = join(exportDir, decodeURIComponent(src.split("?")[0]));
			if (!insideExport(file) || !existsSync(file)) {
				report.push(`- **${page.title}**: Bild fehlt im Export: \`${src}\``);
				img.remove();
				return;
			}
			const assetDir = join("assets", page.pageId);
			const written = dryRun ? basename(file) : copyImage(file, join(outDir, assetDir), optimizeImages);
			const assetRel = join(assetDir, written);
			img.setAttribute("src", relative(dirname(target), join(outDir, assetRel)).split("\\").join("/"));
			if (!img.getAttribute("alt")) {
				img.setAttribute("alt", "");
				missingAlt++;
			}
		});

		// links
		if (missingAlt) report.push(`- **${page.title}**: ${missingAlt} Bild(er) ohne Alternativtext – bitte ergänzen`);

		main.querySelectorAll("a[href]").forEach((a) => {
			const href = a.getAttribute("href") ?? "";
			const [path, hash] = href.split("#");
			const anchorIn = (/** @type {typeof page} */ p) =>
				hash ? `#${p.anchors.get(decodeURIComponent(hash)) ?? slugify(decodeURIComponent(hash))}` : "";
			if (!path) {
				a.setAttribute("href", anchorIn(page));
				return;
			}
			if (/^mailto:/.test(path)) return;
			const linkedPage = findLinkedPage(href);
			const linked = linkedPage && idByFile.get(linkedPage.file);
			if (linkedPage && linked) {
				if (/^(https?:\/\/|\/)/.test(a.textContent?.trim() ?? "")) a.textContent = linkedPage.title;
				a.setAttribute(
					"href",
					`${relative(dirname(id), linked).split("\\").join("/") || basename(linked)}.md${anchorIn(linkedPage)}`
				);
			} else if (existingIdOf(href)) {
				const existing = /** @type {string} */ (existingIdOf(href));
				a.setAttribute("href", `${relative(dirname(id), existing).split("\\").join("/") || basename(existing)}.md`);
			} else if (/^https?:/.test(path)) {
				if (baseUrl && path.startsWith(baseUrl)) {
					report.push(`- **${page.title}**: Link auf Confluence-Seite, die nicht importiert wurde: \`${href}\``);
				}
			} else if (path.startsWith("attachments/")) {
				const file = join(exportDir, decodeURIComponent(path));
				if (insideExport(file) && existsSync(file)) {
					const assetRel = join("assets", page.pageId, basename(file));
					if (!dryRun) {
						mkdirSync(dirname(join(outDir, assetRel)), { recursive: true });
						copyFileSync(file, join(outDir, assetRel));
					}
					a.setAttribute("href", relative(dirname(target), join(outDir, assetRel)).split("\\").join("/"));
				}
			} else if (path.startsWith("/") && baseUrl) {
				a.setAttribute("href", `${baseUrl}${href}`);
				report.push(`- **${page.title}**: Link auf Confluence außerhalb des Exports: \`${href}\``);
			} else {
				report.push(`- **${page.title}**: nicht auflösbarer Link \`${href}\``);
			}
		});

		const markdown = turndown
			.turndown(main.innerHTML)
			// turndown escapes the callout marker and leaves an empty quote line behind it,
			// also for callouts nested in lists ("3. > [!CAUTION]", indented)
			.replace(/^([ \t]*(?:(?:\d+\.|[-*+])[ \t]+)?)> \\\[!(\w+)\\\]\n(?:[ \t]*>[ \t]*\n)?/gm, "$1> [!$2]\n")
			.replace(/^(\s*)(\d+\.|-) {2,}/gm, "$1$2 ")
			.replace(/[ \t\u00a0]+$/gm, "")
			.replace(/^\* \* \*\n+/, "")
			.replace(/\n+\* \* \*$/, "")
			.replace(/\n{3,}/g, "\n\n")
			.trim();
		// first sentence-like line of text (list markers, quotes, headings and images skipped)
		const firstParagraph =
			markdown
				.split("\n")
				.map((l) => l.replace(/^\s*(\d+\.|-|>|#+)\s*/, "").trim())
				.find((l) => /^[*_]*[A-Za-zÄÖÜäöü]/.test(l) && !l.startsWith("![")) ?? "";
		const description = firstParagraph
			.replace(/[*_[\]]|\(.*?\)/g, "")
			.replace(/\s+/g, " ")
			.slice(0, 160)
			.trim();

		const frontmatter = {
			title: page.title,
			description,
			category: page.category,
			roles: [],
			tags: [],
			status: "importiert",
			...(page.order ? { order: page.order } : {}),
			updated: page.updated ?? today,
			source: {
				system: "confluence",
				pageId: page.pageId,
				path: page.ancestors.map((a) => a.title),
				...(baseUrl ? { url: `${baseUrl}/pages/viewpage.action?pageId=${page.pageId}` } : {}),
			},
		};
		const output = `---\n${toYaml(frontmatter, { flowCollectionPadding: false }).trim()}\n---\n\n${markdown}\n`;

		if (!dryRun) {
			mkdirSync(dirname(target), { recursive: true });
			writeFileSync(target, output);
		}
		written++;
	}

	// add new categories to _categories.yml (existing ones stay untouched)
	const categoriesFile = join(outDir, "_categories.yml");
	const existing = existsSync(categoriesFile) ? readFileSync(categoriesFile, "utf8") : "";
	const missing = Object.entries(categories).filter(([id]) => !new RegExp(`^${id}:`, "m").test(existing));
	if (missing.length && !dryRun) {
		const block = missing
			.map(([id, title]) => `${id}:\n  title: ${JSON.stringify(title)}\n  description: ""\n  icon: help\n`)
			.join("");
		writeFileSync(categoriesFile, `${existing}${existing && !existing.endsWith("\n") ? "\n" : ""}${block}`);
	}

	const summary = `${pages.length} Seiten gelesen, ${written} Artikel geschrieben, ${missing.length} neue Kategorien, ${report.length} Hinweise`;
	const reportText = `# Confluence-Import ${today}\n\n${summary}\n\n${report.join("\n")}\n`;
	if (!dryRun) writeFileSync(join(outDir, "..", `import-report-${today}.md`), reportText);
	return { summary, report, written, ids: [...idByFile.values()] };
};

// --- CLI ---------------------------------------------------------------------------------
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const arg = (/** @type {string} */ name) => {
		const i = process.argv.indexOf(`--${name}`);
		return i > -1 ? process.argv[i + 1] : undefined;
	};
	const exportDir = arg("export");
	if (!exportDir) {
		console.error(
			"Aufruf: npm run help:import -- --export <confluence-html-export> [--out content/help/de] [--base-url URL] [--dry-run] [--overwrite]"
		);
		process.exit(1);
	}
	const result = convertConfluenceExport({
		exportDir,
		outDir: arg("out") ?? "content/help/de",
		baseUrl: arg("base-url"),
		dryRun: process.argv.includes("--dry-run"),
		overwrite: process.argv.includes("--overwrite"),
		optimizeImages: process.argv.includes("--optimize-images"),
	});
	console.log(result.summary);
	result.report.slice(0, 20).forEach((line) => console.log(line));
	if (result.report.length > 20) console.log(`… vollständige Liste in content/help/import-report-*.md`);
}
