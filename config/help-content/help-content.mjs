// @ts-check
/**
 * Core of the help content pipeline.
 *
 * Reads the Markdown files below `content/help/<locale>/` and turns them into
 * structured, search- and AI-friendly data:
 *
 *   article = frontmatter (meta) + rendered HTML + sections (one per heading)
 *
 * The same code is used by
 *   - the Vite plugin (`config/vite/help-content-plugin.ts`) that ships the content to the browser,
 *   - `validate.mjs` (CI check for broken links, duplicate ids, …),
 *   - `export-ai.mjs` (JSONL chunks for search engines / RAG / LLMs).
 *
 * Plain Node ESM on purpose, so it can run without the Vite toolchain.
 */
import { readImageSize } from "./image-size.mjs";
import { Marked } from "marked";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, posix, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

export const DEFAULT_CONTENT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../../content/help");
export const DEFAULT_LOCALE = "de";
export const ARTICLE_ROUTE_PREFIX = "/help/articles/";

const SNIPPET_DIR = "_snippets";
const ASSET_DIR = "assets";
const CATEGORIES_FILE = "_categories.yml";
const SYNONYMS_FILE = "_synonyms.yml";
const START_FILE = "_start.yml";
const GUIDES_FILE = "_guides.yml";
/** language-independent: which help needs which feature (in content/help/, next to the language folders) */
export const FEATURES_FILE = "_features.yml";

/** kinds of help (frontmatter `type`), as in the prototype: what the reader wants to do with the article */
export const ARTICLE_TYPES = /** @type {const} */ ([
	"einstieg",
	"erklaerung",
	"anleitung",
	"referenz",
	"problemloesung",
]);
/** categories whose articles get a type when the frontmatter has none */
const DEFAULT_TYPE_BY_CATEGORY = /** @type {Record<string, string>} */ ({
	"erste-schritte": "einstieg",
	"probleme-beheben": "problemloesung",
});
/** instances (SC_THEME) a whole article or a block (`::: nur brb`) can be limited to */
export const TENANTS = /** @type {const} */ (["brb", "n21", "thr", "default"]);
/** groups of the start page; a category belongs to one of them (`group` in _categories.yml) */
export const CATEGORY_GROUPS = /** @type {const} */ (["konto", "unterricht", "verwaltung"]);
/** images up to this size (px, both sides) are symbols inside the text, shown inline */
const INLINE_ICON_MAX_SIZE = 96;

const CALLOUT_TYPES = /** @type {const} */ (["note", "tip", "important", "warning", "caution"]);

/** callout headings per content locale (the content itself is localised, so are its labels) */
const CALLOUT_LABELS = {
	de: { note: "Hinweis", tip: "Tipp", important: "Wichtig", warning: "Achtung", caution: "Vorsicht" },
	en: { note: "Note", tip: "Tip", important: "Important", warning: "Warning", caution: "Caution" },
	es: { note: "Nota", tip: "Consejo", important: "Importante", warning: "Atención", caution: "Precaución" },
	uk: { note: "Примітка", tip: "Порада", important: "Важливо", warning: "Увага", caution: "Обережно" },
};

const INCLUDE_PATTERN = /<!--\s*include:\s*([\w\-/]+)\s*-->/g;
const HEADING_ID_PATTERN = /\s*\{#([\w-]+)\}\s*$/;

/** @param {string} p */
const toPosix = (p) => p.split(sep).join("/");

/**
 * German-friendly slug: "Räume & Boards" -> "raeume-boards"
 * @param {string} text
 */
export const slugify = (text) =>
	text
		.toLowerCase()
		.replace(/ä/g, "ae")
		.replace(/ö/g, "oe")
		.replace(/ü/g, "ue")
		.replace(/ß/g, "ss")
		.normalize("NFKD")
		.replace(/[̀-ͯ]/g, "")
		.replace(/<[^>]*>/g, "")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");

/** @param {string} html */
export const htmlToText = (html) =>
	html
		.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ")
		.replace(/<\/(p|li|h[1-6]|tr|div|blockquote|pre)>/gi, "\n")
		.replace(/<br\s*\/?>/gi, "\n")
		.replace(/<\/(td|th)>/gi, " ")
		.replace(/<[^>]+>/g, "")
		.replace(/&nbsp;/g, " ")
		.replace(/&amp;/g, "&")
		.replace(/&lt;/g, "<")
		.replace(/&gt;/g, ">")
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")
		.replace(/[ \t]+/g, " ")
		.replace(/ *\n */g, "\n")
		.replace(/\n{2,}/g, "\n")
		.trim();

/**
 * @param {string} dir
 * @returns {string[]}
 */
const walk = (dir) => {
	if (!existsSync(dir)) return [];
	return readdirSync(dir).flatMap((name) => {
		const full = join(dir, name);
		return statSync(full).isDirectory() ? walk(full) : [full];
	});
};

/**
 * Splits "---\nyaml\n---\nbody".
 * @param {string} raw
 * @returns {{ data: Record<string, any>, body: string }}
 */
export const parseFrontmatter = (raw) => {
	const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
	if (!match) return { data: {}, body: raw };
	return { data: parseYaml(match[1]) ?? {}, body: match[2] };
};

/**
 * Normalises the `context` frontmatter field.
 *
 *   context:                       context:
 *     - rooms.overview        or     rooms.overview: ~
 *                                    room.members: mitglieder-verwalten   # -> section anchor
 *
 * @param {unknown} value
 * @returns {Record<string, string | null>}
 */
const normaliseContext = (value) => {
	if (!value) return {};
	if (Array.isArray(value)) return Object.fromEntries(value.map((key) => [String(key), null]));
	if (typeof value === "object") {
		return Object.fromEntries(
			Object.entries(value).map(([key, anchor]) => [key, anchor ? String(anchor).replace(/^#/, "") : null])
		);
	}
	return { [String(value)]: null };
};

/** @param {unknown} value */
const toStringList = (value) => (Array.isArray(value) ? value.map(String) : value ? [String(value)] : []);

/**
 * Prepares a themeable SVG for inlining: no XML prolog, accessible name from the alt text.
 * Colours come from CSS classes (help-svg-*) defined in the frontend, not from the file.
 * @param {string} svg
 * @param {string} alt
 */
const inlineThemedSvg = (svg, alt) =>
	svg
		.replace(/<\?xml[^>]*>\s*/, "")
		.replace(/<!--[\s\S]*?-->/g, "")
		.replace(/<svg\b/, `<svg class="help-themed-svg" role="img" aria-label="${alt.replace(/"/g, "&quot;")}"`)
		.trim();

/**
 * True when `file` lies in the help content (the folder above the locale folders), so an article cannot pull
 * other files of the repository or the build machine into the public bundle.
 * @param {string} file
 * @param {string} dir  locale folder or a folder below it
 */
const insideContent = (file, dir) => {
	let localeDir = resolve(dir);
	while (localeDir !== dirname(localeDir) && !existsSync(join(localeDir, CATEGORIES_FILE))) {
		localeDir = dirname(localeDir);
	}
	return resolve(file).startsWith(dirname(localeDir) + sep);
};

/** @param {string} value */
const decodeEntities = (value) =>
	value
		.replace(/&amp;/g, "&")
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")
		.replace(/&lt;/g, "<")
		.replace(/&gt;/g, ">");

/** a paragraph (or the "text" block of a list item) that only holds images and line breaks */
const isImageParagraph = (/** @type {any} */ token) =>
	(token.type === "paragraph" || token.type === "text") &&
	Array.isArray(token.tokens) &&
	token.tokens.some((/** @type {any} */ t) => t.type === "image") &&
	token.tokens.every(
		(/** @type {any} */ t) => t.type === "image" || t.type === "br" || (t.type === "text" && !t.text.trim())
	);

/**
 * `::: nebeneinander` … `:::` puts text and its screenshot side by side: every run of text is followed by the
 * images that come after it. In lists this happens per step. Narrow screens stack them (CSS container query).
 * @type {import("marked").TokenizerAndRendererExtension}
 */
const sideBySideExtension = {
	name: "sideBySide",
	level: "block",
	start: (src) => /^::: ?(nebeneinander|side-by-side)\b/m.exec(src)?.index,
	tokenizer(src) {
		const match = /^::: ?(?:nebeneinander|side-by-side)[ \t]*\n([\s\S]*?)\n:::[ \t]*(?:\n|$)/.exec(src);
		if (!match) return undefined;
		/** @type {any[]} */
		const tokens = [];
		this.lexer.blockTokens(match[1], tokens);
		return { type: "sideBySide", raw: match[0], tokens };
	},
	renderer(token) {
		/** @param {any[]} tokens @param {boolean} [loose] */
		const rows = (tokens, loose = true) => {
			/** @type {{ text: any[], media: any[] }[]} */
			const groups = [];
			for (const t of tokens) {
				let group = groups.at(-1);
				if (isImageParagraph(t)) {
					if (!group) groups.push((group = { text: [], media: [] }));
					group.media.push(t);
				} else if (t.type === "list") {
					groups.push({ text: [t], media: [] });
				} else {
					if (!group || group.media.length || group.text.at(-1)?.type === "list") {
						groups.push((group = { text: [], media: [] }));
					}
					group.text.push(t);
				}
			}
			return groups
				.map(({ text, media }) => {
					const textHtml = text.map((t) => (t.type === "list" ? list(t) : this.parser.parse([t], loose))).join("");
					if (!media.length) return textHtml;
					return `<div class="help-sbs-row"><div class="help-sbs-text">${textHtml}</div><div class="help-sbs-media">${this.parser.parse(media)}</div></div>\n`;
				})
				.join("");
		};
		/** @param {any} t */
		const list = (t) => {
			const tag = t.ordered ? "ol" : "ul";
			const start = t.ordered && t.start !== 1 && t.start !== "" ? ` start="${t.start}"` : "";
			const items = t.items.map((/** @type {any} */ item) => `<li>${rows(item.tokens, item.loose)}</li>\n`).join("");
			return `<${tag}${start}>\n${items}</${tag}>\n`;
		};
		return `<div class="help-sbs">${rows(token.tokens)}</div>\n`;
	},
};

/**
 * `::: nur brb thr` … `:::` (or `::: only …`) limits a block to some instances. The frontend removes it for
 * all other instances (see filterTenantBlocks), so an article does not need "in Brandenburg …, in Thüringen …".
 * @param {string[]} unknownTenants collects values that are not in TENANTS
 * @returns {import("marked").TokenizerAndRendererExtension}
 */
const tenantBlockExtension = (unknownTenants) => ({
	name: "tenantBlock",
	level: "block",
	start: (src) => /^::: ?(nur|only)\b/m.exec(src)?.index,
	tokenizer(src) {
		const match = /^::: ?(?:nur|only)[ \t]+([\w ,-]+?)[ \t]*\n([\s\S]*?)\n:::[ \t]*(?:\n|$)/.exec(src);
		if (!match) return undefined;
		const tenants = match[1].split(/[\s,]+/).filter(Boolean);
		tenants.filter((t) => !TENANTS.includes(/** @type {any} */ (t))).forEach((t) => unknownTenants.push(t));
		/** @type {any[]} */
		const tokens = [];
		this.lexer.blockTokens(match[2], tokens);
		return { type: "tenantBlock", raw: match[0], tenants, tokens };
	},
	renderer(token) {
		return `<div class="help-tenant" data-tenants="${token.tenants.join(" ")}">${this.parser.parse(token.tokens)}</div>\n`;
	},
});

/**
 * Creates a Marked instance whose output is tailored to the help center:
 * stable heading anchors, GitHub-style callouts, rewritten links and images.
 *
 * @param {{ articleFile: string, localeDir: string, locale: string, collectAsset: (absPath: string) => string, missing: string[], headings: {id: string, title: string, level: number}[], unknownTenants: string[] }} ctx
 */
const createMarked = (ctx) => {
	const marked = new Marked({ gfm: true });
	const usedIds = new Set();

	/** @param {string} href */
	const resolveHref = (href) => {
		if (/^([a-z]+:|\/\/|#|\/)/i.test(href)) return href; // absolute, external, anchors
		const [path, hash] = href.split("#");
		const target = resolve(dirname(ctx.articleFile), decodeURI(path));
		// only files of the help content may end up in the bundle (no "../../.env")
		if (!insideContent(target, ctx.localeDir)) {
			ctx.missing.push(`${href} (außerhalb von content/help)`);
			return href;
		}
		if (target.endsWith(".md")) {
			const id = toPosix(relative(ctx.localeDir, target)).replace(/\.md$/, "");
			return `${ARTICLE_ROUTE_PREFIX}${id}${hash ? `#${hash}` : ""}`;
		}
		if (existsSync(target)) return ctx.collectAsset(target);
		ctx.missing.push(href);
		return href;
	};

	/** @param {string} href @param {string | null | undefined} title @param {string} text */
	const renderImage = (href, title, text) => {
		// "*.theme.svg" is inlined, so it picks up the theme colours of the page (see README)
		if (href.endsWith(".theme.svg") && !/^([a-z]+:|\/)/i.test(href)) {
			const file = resolve(dirname(ctx.articleFile), decodeURI(href));
			if (insideContent(file, ctx.localeDir) && existsSync(file)) {
				return inlineThemedSvg(readFileSync(file, "utf8"), text);
			}
			ctx.missing.push(href);
		}
		const url = resolveHref(href);
		const local = url.startsWith("@help-asset:") ? resolve(dirname(ctx.articleFile), decodeURI(href)) : undefined;
		const size = local ? readImageSize(local) : undefined;
		const dimensions = size ? ` width="${size.width}" height="${size.height}"` : "";
		// small pictures (symbols like "⋮" inside a sentence) stay in the line of text
		const inline = size && Math.max(size.width, size.height) <= INLINE_ICON_MAX_SIZE ? ' class="help-inline-icon"' : "";
		return `<img src="${url}" alt="${text}"${title ? ` title="${title}"` : ""}${dimensions}${inline} loading="lazy" decoding="async">`;
	};

	marked.use({ extensions: [sideBySideExtension, tenantBlockExtension(ctx.unknownTenants)] });
	marked.use({
		renderer: {
			heading({ tokens, depth, text }) {
				let title = this.parser.parseInline(tokens);
				let id;
				const explicit = HEADING_ID_PATTERN.exec(text);
				if (explicit) {
					id = explicit[1];
					title = title.replace(HEADING_ID_PATTERN, "");
				} else {
					id = slugify(text) || `abschnitt-${usedIds.size + 1}`;
				}
				let unique = id;
				for (let i = 2; usedIds.has(unique); i++) unique = `${id}-${i}`;
				usedIds.add(unique);
				ctx.headings.push({ id: unique, title: htmlToText(title), level: depth });
				return `<h${depth} id="${unique}">${title}</h${depth}>\n`;
			},
			blockquote({ tokens }) {
				const first = tokens[0];
				const marker = first?.type === "paragraph" ? /^\[!(\w+)\]\s*/.exec(first.raw) : null;
				const type = marker?.[1].toLowerCase();
				if (!marker || !CALLOUT_TYPES.includes(/** @type {any} */ (type))) {
					return `<blockquote>${this.parser.parse(tokens)}</blockquote>\n`;
				}
				const stripped = first.raw.slice(marker[0].length);
				const rest = tokens.slice(1);
				const head = stripped.trim() ? marked.parse(stripped, { async: false }) : "";
				const labels = CALLOUT_LABELS[/** @type {keyof typeof CALLOUT_LABELS} */ (ctx.locale)] ?? CALLOUT_LABELS.de;
				const label = labels[/** @type {keyof typeof labels} */ (type)];
				return `<div class="help-callout help-callout--${type}" data-callout="${type}"><p class="help-callout__title">${label}</p>${head}${this.parser.parse(rest)}</div>\n`;
			},
			link({ href, title, tokens }) {
				const url = resolveHref(href);
				const external = /^https?:\/\//.test(url);
				const attrs = [
					`href="${url}"`,
					title ? `title="${title}"` : "",
					external ? 'target="_blank" rel="noopener"' : "",
				].filter(Boolean);
				return `<a ${attrs.join(" ")}>${this.parser.parseInline(tokens)}</a>`;
			},
			image({ href, title, text }) {
				return renderImage(href, title, text);
			},
			html({ text }) {
				// raw HTML from the import (complex tables): treat its images and links like Markdown ones
				const attr = (/** @type {string} */ tag, /** @type {string} */ name) =>
					new RegExp(`\\s${name}="([^"]*)"`, "i").exec(tag)?.[1] ?? "";
				const out = text
					.replace(/<img\b[^>]*>/gi, (tag) =>
						renderImage(decodeEntities(attr(tag, "src")), decodeEntities(attr(tag, "title")) || null, attr(tag, "alt"))
					)
					.replace(
						/(<a\b[^>]*\shref=")([^"]*)(")/gi,
						(_, before, href, after) => `${before}${resolveHref(decodeEntities(href))}${after}`
					);
				const labels = CALLOUT_LABELS[/** @type {keyof typeof CALLOUT_LABELS} */ (ctx.locale)] ?? CALLOUT_LABELS.de;
				const withCallouts = out.replace(
					/<blockquote>\s*<p>\[!(\w+)\]\s*<\/p>([\s\S]*?)<\/blockquote>/gi,
					(match, marker, inner) => {
						const type = marker.toLowerCase();
						if (!CALLOUT_TYPES.includes(/** @type {any} */ (type))) return match;
						const label = labels[/** @type {keyof typeof labels} */ (type)];
						return `<div class="help-callout help-callout--${type}" data-callout="${type}"><p class="help-callout__title">${label}</p>${inner}</div>`;
					}
				);
				return /^\s*<table\b/i.test(withCallouts) ? `<div class="help-table">${withCallouts}</div>\n` : withCallouts;
			},
			table(token) {
				// wrap tables so they can scroll horizontally on small screens
				const header = token.header.map((cell) => `<th>${this.parser.parseInline(cell.tokens)}</th>`).join("");
				const rows = token.rows
					.map((row) => `<tr>${row.map((cell) => `<td>${this.parser.parseInline(cell.tokens)}</td>`).join("")}</tr>`)
					.join("");
				return `<div class="help-table"><table><thead><tr>${header}</tr></thead><tbody>${rows}</tbody></table></div>\n`;
			},
		},
	});

	return marked;
};

/**
 * Replaces `<!-- include: name -->` with `content/help/<locale>/_snippets/name.md` (recursively).
 * @param {string} body
 * @param {string} localeDir
 * @param {string[]} warnings
 * @param {string[]} [stack]
 */
const resolveIncludes = (body, localeDir, warnings, stack = []) =>
	body.replace(INCLUDE_PATTERN, (_, name) => {
		const file = join(localeDir, SNIPPET_DIR, `${name}.md`);
		if (stack.includes(name)) {
			warnings.push(`Zirkuläres Include: ${[...stack, name].join(" -> ")}`);
			return "";
		}
		if (!existsSync(file)) {
			warnings.push(`Baustein nicht gefunden: ${SNIPPET_DIR}/${name}.md`);
			return "";
		}
		const { body: snippet } = parseFrontmatter(readFileSync(file, "utf8"));
		return resolveIncludes(snippet.trim(), localeDir, warnings, [...stack, name]);
	});

/**
 * Splits rendered article HTML into one section per h2/h3 heading.
 * The part before the first heading becomes the "intro" section (id "").
 *
 * @param {string} html
 * @param {{id: string, title: string, level: number}[]} headings
 */
/**
 * Splits HTML into the part for every instance and the parts inside `::: nur …` blocks, so the search of an
 * instance only finds its own text. Depth-aware: the blocks contain other divs (callouts, side by side).
 * @param {string} html
 * @returns {{ common: string, byTenant: Record<string, string> }}
 */
export const splitTenantHtml = (html) => {
	/** @type {Record<string, string>} */
	const byTenant = {};
	let common = "";
	let rest = html;
	const open = /<div class="help-tenant" data-tenants="([^"]+)">/;
	for (let match = open.exec(rest); match; match = open.exec(rest)) {
		common += rest.slice(0, match.index);
		let depth = 1;
		let i = match.index + match[0].length;
		const tag = /<(\/?)div\b[^>]*>/g;
		tag.lastIndex = i;
		let end = rest.length;
		for (let t = tag.exec(rest); t; t = tag.exec(rest)) {
			depth += t[1] ? -1 : 1;
			if (depth === 0) {
				end = t.index;
				i = t.index + t[0].length;
				break;
			}
		}
		const inner = rest.slice(match.index + match[0].length, end);
		for (const tenant of match[1].split(" ")) byTenant[tenant] = `${byTenant[tenant] ?? ""} ${inner}`;
		rest = rest.slice(depth === 0 ? i : rest.length);
	}
	return { common: common + rest, byTenant };
};

/**
 * Plain text of a section: `text` for every instance, `tenantTexts` only for the instances of `::: nur …` blocks.
 * @param {string} html
 */
const sectionTexts = (html) => {
	const { common, byTenant } = splitTenantHtml(html);
	const tenantTexts = Object.fromEntries(Object.entries(byTenant).map(([t, h]) => [t, htmlToText(h)]));
	return { text: htmlToText(common), ...(Object.keys(tenantTexts).length ? { tenantTexts } : {}) };
};

const splitSections = (html, headings) => {
	const parts = html.split(/(?=<h[23] id=")/);
	return parts
		.map((part) => {
			const match = /^<h([23]) id="([^"]+)">/.exec(part);
			const heading = match ? headings.find((h) => h.id === match[2]) : undefined;
			const contentHtml = match ? part.replace(/^<h[23][^>]*>[\s\S]*?<\/h[23]>\n?/, "") : part;
			return {
				id: heading?.id ?? "",
				title: heading?.title ?? "",
				level: heading?.level ?? 1,
				html: contentHtml.trim(),
				...sectionTexts(contentHtml),
			};
		})
		.filter((section) => section.id || section.text);
};

/**
 * Languages = folders below the content dir that have a _categories.yml (e.g. "de", "en").
 * @param {string} [contentDir]
 * @returns {string[]}
 */
export const findLocales = (contentDir = DEFAULT_CONTENT_DIR) =>
	existsSync(contentDir)
		? readdirSync(contentDir, { withFileTypes: true })
				.filter((d) => d.isDirectory() && existsSync(join(contentDir, d.name, "_categories.yml")))
				.map((d) => d.name)
				.sort()
		: [];

/**
 * @typedef {object} ParsedArticle
 * @property {string} id                 path below the locale dir without extension, e.g. "raeume/raum-anlegen"
 * @property {string} file               absolute file path
 * @property {string} title
 * @property {string} description
 * @property {string} category
 * @property {string[]} roles            RoleName values, empty = everybody
 * @property {string|null} type          one of ARTICLE_TYPES (or derived from the category), null = not set
 * @property {string|null} time          rough time needed, e.g. "2 Min."
 * @property {string[]} prerequisites    what the reader needs before starting
 * @property {string[]} related          ids of articles to read next (shown before the tag-based ones)
 * @property {string[]} tenants          instances the article is for, empty = all
 * @property {string[]} tenantBlocks     instances used in `::: nur …` blocks
 * @property {string[]} tags
 * @property {Record<string, string|null>} context   context key -> section anchor (null = whole article)
 * @property {number} order
 * @property {string|null} updated
 * @property {string|null} status       e.g. "entwurf", "importiert", "beispiel"
 * @property {string|null} translation  "machine" (automatically translated, shown with a hint) or "human"
 * @property {Record<string, any>|null} source   origin (Confluence page id, …)
 * @property {string} html
 * @property {string} text
 * @property {{id: string, title: string, level: number, html: string, text: string, tenantTexts?: Record<string, string>}[]} sections
 * @property {string[]} assets           absolute paths of referenced images/files
 * @property {string[]} links            internal article links (ids incl. #anchor)
 * @property {string[]} missing          referenced local files that do not exist
 * @property {string[]} warnings
 */

/**
 * @param {string} file
 * @param {string} localeDir
 * @returns {ParsedArticle}
 */
export const parseArticle = (file, localeDir) => {
	const raw = readFileSync(file, "utf8");
	const { data, body } = parseFrontmatter(raw);
	const id = toPosix(relative(localeDir, file)).replace(/\.md$/, "");
	/** @type {string[]} */
	const warnings = [];
	/** @type {string[]} */
	const assets = [];
	/** @type {{id: string, title: string, level: number}[]} */
	const headings = [];

	const collectAsset = (/** @type {string} */ absPath) => {
		if (!assets.includes(absPath)) assets.push(absPath);
		// placeholder that is replaced with the bundled asset URL by the Vite plugin
		return `@help-asset:${toPosix(relative(localeDir, absPath))}`;
	};

	const locale = posix.basename(toPosix(localeDir));
	/** @type {string[]} */
	const missing = [];
	/** @type {string[]} */
	const unknownTenants = [];
	const marked = createMarked({
		articleFile: file,
		localeDir,
		locale,
		collectAsset,
		missing,
		headings,
		unknownTenants,
	});
	let markdown = resolveIncludes(body, localeDir, warnings);
	// "](<path with spaces.png)" without the closing ">" is not a link for marked and shows up as text
	for (const [, href] of markdown.matchAll(/\]\(<([^>)\n]*)\)/g)) {
		missing.push(`<${href} (schließende spitze Klammer fehlt)`);
	}

	// a leading "# Title" duplicates the frontmatter title -> use it as fallback and drop it
	let title = data.title ? String(data.title) : "";
	markdown = markdown.replace(/^\s*#\s+(.+)\n/, (_, h1) => {
		title ||= h1.trim();
		return "";
	});
	if (!title) warnings.push("Kein Titel (frontmatter `title` oder `# Überschrift`)");

	const html = /** @type {string} */ (marked.parse(markdown, { async: false }));
	const links = [...html.matchAll(new RegExp(`href="${ARTICLE_ROUTE_PREFIX}([^"]+)"`, "g"))].map((m) => m[1]);
	const category = data.category ? String(data.category) : id.split("/")[0];
	const type = data.type ? String(data.type) : (DEFAULT_TYPE_BY_CATEGORY[category] ?? null);
	if (type && !ARTICLE_TYPES.includes(/** @type {any} */ (type))) {
		warnings.push(`unbekannter Typ "${type}" (erlaubt: ${ARTICLE_TYPES.join(", ")})`);
	}
	const tenants = toStringList(data.tenants).filter((t) => t !== "all");
	[...tenants, ...unknownTenants]
		.filter((t, i, all) => !TENANTS.includes(/** @type {any} */ (t)) && all.indexOf(t) === i)
		.forEach((t) => warnings.push(`unbekannte Instanz "${t}" (erlaubt: ${TENANTS.join(", ")})`));
	const tenantBlocks = [...new Set([...html.matchAll(/data-tenants="([^"]+)"/g)].flatMap((m) => m[1].split(" ")))];

	return {
		id,
		file,
		title,
		description: data.description ? String(data.description) : "",
		category,
		roles: toStringList(data.roles),
		type,
		time: data.time ? String(data.time) : null,
		prerequisites: toStringList(data.prerequisites),
		related: toStringList(data.related),
		tenants,
		tenantBlocks,
		tags: toStringList(data.tags),
		context: normaliseContext(data.context),
		order: Number(data.order ?? 100),
		updated: data.updated
			? String(data.updated instanceof Date ? data.updated.toISOString().slice(0, 10) : data.updated)
			: null,
		status: data.status ? String(data.status) : null,
		translation: data.translation ? String(data.translation) : null,
		source: data.source ?? null,
		image: cardImage(data.image, file, missing),
		html,
		text: htmlToText(html),
		sections: splitSections(html, headings),
		assets,
		links,
		missing,
		warnings,
	};
};

/**
 * @typedef {object} HelpCategoryDef
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {string} icon     key of an icon known to the frontend
 * @property {number} order
 * @property {string|null} group  one of CATEGORY_GROUPS, null = shown after the groups
 */

/**
 * @param {string} localeDir
 * @returns {HelpCategoryDef[]}
 */
export const readCategories = (localeDir) => {
	const file = join(localeDir, CATEGORIES_FILE);
	if (!existsSync(file)) return [];
	const data = parseYaml(readFileSync(file, "utf8")) ?? {};
	return Object.entries(data).map(([id, value], index) => ({
		id,
		title: String(value?.title ?? id),
		description: String(value?.description ?? ""),
		icon: String(value?.icon ?? "help"),
		order: Number(value?.order ?? index),
		group: value?.group ? String(value.group) : null,
	}));
};

/**
 * Search synonyms of a locale (`_synonyms.yml`): a word somebody types -> words that are searched as well,
 * e.g. `bbb: [BigBlueButton, Videokonferenz]`. Invalid entries are reported via `problems`.
 * @param {string} localeDir
 * @param {string[]} [problems]
 * @returns {Record<string, string[]>}
 */
export const readSynonyms = (localeDir, problems = []) => {
	const file = join(localeDir, SYNONYMS_FILE);
	if (!existsSync(file)) return {};
	const data = parseYaml(readFileSync(file, "utf8")) ?? {};
	/** @type {Record<string, string[]>} */
	const synonyms = {};
	for (const [word, value] of Object.entries(data)) {
		const list = Array.isArray(value) ? value : [value];
		if (!list.length || list.some((v) => typeof v !== "string" || !v.trim())) {
			problems.push(`${SYNONYMS_FILE}: "${word}" braucht eine Liste von Wörtern`);
			continue;
		}
		synonyms[word] = list.map((v) => v.trim());
	}
	return synonyms;
};

/**
 * @typedef {object} HelpLinkDef  a shortcut on the start page
 * @property {string} ref     article id with optional #anchor
 * @property {string} label
 */

/**
 * @typedef {object} HelpLandingDef  start page for one role
 * @property {string} title
 * @property {string} text
 * @property {string} [start]       article id: where people with this role begin ("Erste Schritte")
 * @property {string[]} categories  the role's topics, in this order; the other topics follow below
 */

/**
 * Start page (`_start.yml`): titles of the category groups and the shortcuts ("Häufig gesucht") per role.
 *
 *   groups:
 *     konto: { title: Konto & Hilfe, description: …, roles: [] }   # roles: for whom (empty = everybody)
 *   popular:
 *     all: [{ ref: registrierung/login-anmeldung, label: Anmelden }]
 *     teacher: […]
 *
 * @param {string} localeDir
 * The `landing` part is the start page for one role (shown when the user is signed in with that role or picks it):
 *
 *   landing:
 *     teacher: { title: Hilfe für Lehrkräfte, text: …, start: erste-schritte/liebe-lehrkraft, categories: [raeume, …] }
 *
 * @returns {{ groups: { id: string, title: string, description: string, roles: string[] }[], popular: Record<string, HelpLinkDef[]>, landing: Record<string, HelpLandingDef> }}
 */
export const readStart = (localeDir) => {
	const file = join(localeDir, START_FILE);
	if (!existsSync(file)) return { groups: [], popular: {}, landing: {} };
	const data = parseYaml(readFileSync(file, "utf8")) ?? {};
	const groups = Object.entries(data.groups ?? {}).map(([id, value]) => ({
		id,
		title: String(/** @type {any} */ (value)?.title ?? id),
		description: String(/** @type {any} */ (value)?.description ?? ""),
		roles: toStringList(/** @type {any} */ (value)?.roles),
	}));
	/** @type {Record<string, HelpLinkDef[]>} */
	const popular = {};
	for (const [role, list] of Object.entries(data.popular ?? {})) {
		popular[role] = (Array.isArray(list) ? list : []).map((entry) => ({
			ref: String(entry?.ref ?? entry),
			label: String(entry?.label ?? ""),
		}));
	}
	/** @type {Record<string, HelpLandingDef>} */
	const landing = {};
	for (const [role, value] of Object.entries(data.landing ?? {})) {
		const v = /** @type {any} */ (value) ?? {};
		landing[role] = {
			title: String(v.title ?? ""),
			text: String(v.text ?? ""),
			...(v.start ? { start: String(v.start) } : {}),
			categories: toStringList(v.categories),
		};
	}
	return { groups, popular, landing };
};

/**
 * @typedef {object} HelpGuideOption
 * @property {string} label
 * @property {string} [hint]   shown when the option is chosen, e.g. who can help faster
 * @property {string} [next]   id of the next question
 * @property {string} [ref]    article id with optional #anchor: the solution
 */

/**
 * @typedef {object} HelpGuide  guided troubleshooting ("Problemlöser"): from the symptom to a section
 * @property {string} id
 * @property {string} title
 * @property {string} summary
 * @property {string} icon
 * @property {string[]} roles
 * @property {Record<string, { question: string, options: HelpGuideOption[] }>} nodes  starts with "start"
 */

/**
 * Problem solvers (`_guides.yml`), shown on the start page and under /help/guides/<id>.
 * @param {string} localeDir
 * @returns {HelpGuide[]}
 */
export const readGuides = (localeDir) => {
	const file = join(localeDir, GUIDES_FILE);
	if (!existsSync(file)) return [];
	const data = parseYaml(readFileSync(file, "utf8")) ?? {};
	return Object.entries(data).map(([id, value]) => ({
		id,
		title: String(value?.title ?? id),
		summary: String(value?.summary ?? ""),
		icon: String(value?.icon ?? "problem"),
		roles: toStringList(value?.roles),
		nodes: Object.fromEntries(
			Object.entries(value?.nodes ?? {}).map(([nodeId, node]) => [
				nodeId,
				{
					question: String(/** @type {any} */ (node)?.question ?? ""),
					options: /** @type {any} */ (node?.options ?? []).map((/** @type {any} */ o) => ({
						label: String(o?.label ?? ""),
						...(o?.hint ? { hint: String(o.hint) } : {}),
						...(o?.next ? { next: String(o.next) } : {}),
						...(o?.ref ? { ref: String(o.ref).replace(/^\//, "") } : {}),
					})),
				},
			])
		),
	}));
};

/**
 * @typedef {object} HelpFeatureRules
 * @property {Record<string, string[]>} categories  category id -> requirements
 * @property {Record<string, string[]>} articles    article id -> requirements
 * @property {Record<string, string[]>} sections    "article id#anchor" -> requirements
 * @property {string[]} problems
 */

/** `FEATURE_X` (server config flag is true), `!FEATURE_X` (flag is false), `school:videoconference` (school feature) */
export const REQUIREMENT_PATTERN = /^(!?FEATURE_[A-Z0-9_]+|school:[A-Za-z]+)$/;

/**
 * Feature rules (`content/help/_features.yml`): help about a function that can be switched off is only shown
 * where it is switched on. Language-independent, so translations need nothing extra.
 *
 *   categories:
 *     videokonferenzen: [FEATURE_VIDEOCONFERENCE_ENABLED, school:videoconference]
 *   articles:
 *     themen-inhalte/interaktives-whiteboard-nutzen: [FEATURE_TLDRAW_ENABLED]
 *   sections:
 *     raeume/raeume-und-ihre-funktionen#wie-kopiere-ich-einen-raum: [FEATURE_ROOM_COPY_ENABLED]
 *
 * @param {string} [contentDir]
 * @returns {HelpFeatureRules}
 */
export const readFeatureRules = (contentDir = DEFAULT_CONTENT_DIR) => {
	const file = join(contentDir, FEATURES_FILE);
	/** @type {HelpFeatureRules} */
	const rules = { categories: {}, articles: {}, sections: {}, problems: [] };
	if (!existsSync(file)) return rules;
	const data = parseYaml(readFileSync(file, "utf8")) ?? {};
	for (const kind of /** @type {const} */ (["categories", "articles", "sections"])) {
		for (const [key, value] of Object.entries(data[kind] ?? {})) {
			const list = toStringList(value);
			const invalid = list.filter((r) => !REQUIREMENT_PATTERN.test(r));
			invalid.forEach((r) => rules.problems.push(`${FEATURES_FILE}: ${kind}.${key}: ungültige Bedingung "${r}"`));
			if (!list.length) rules.problems.push(`${FEATURES_FILE}: ${kind}.${key}: keine Bedingung`);
			rules[kind][key] = list.filter((r) => REQUIREMENT_PATTERN.test(r));
		}
	}
	const unknown = Object.keys(data).filter((k) => !["categories", "articles", "sections"].includes(k));
	unknown.forEach((k) => rules.problems.push(`${FEATURES_FILE}: unbekannter Abschnitt "${k}"`));
	return rules;
};

/**
 * Names the client knows: the server config flags (defaults in the env store) and the school features (generated
 * API). Used to catch typos in `_features.yml`; empty sets when the sources are not there (e.g. in tests).
 * @param {string} [repoRoot]
 */
export const readKnownFeatureNames = (repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..")) => {
	const read = (/** @type {string} */ rel) => {
		const file = join(repoRoot, rel);
		return existsSync(file) ? readFileSync(file, "utf8") : "";
	};
	const env = read("src/modules/data/env/env-config.store.ts");
	const school = read("src/generated/serverApi/v3/models/school-feature.ts");
	return {
		flags: new Set([...env.matchAll(/^\s*(FEATURE_[A-Z0-9_]+):/gm)].map((m) => m[1])),
		schoolFeatures: new Set([...school.matchAll(/^\s*[A-Z_]+ = '([A-Za-z]+)'/gm)].map((m) => m[1])),
	};
};

/**
 * Requirements per section: a section inherits the ones of the h2 it belongs to, so hiding "## Raum kopieren"
 * also hides its "### …" parts (same split as on the page).
 * @param {{id: string, level: number}[]} sections
 * @param {string} articleId
 * @param {Record<string, string[]>} rules
 * @returns {Map<string, string[]>}
 */
export const sectionRequirements = (sections, articleId, rules) => {
	/** @type {Map<string, string[]>} */
	const result = new Map();
	/** @type {{ level: number, requires: string[] }[]} */
	const stack = [];
	for (const section of sections) {
		if (!section.id) continue;
		while (stack.length && stack[stack.length - 1].level >= section.level) stack.pop();
		const own = rules[`${articleId}#${section.id}`] ?? [];
		const inherited = stack.flatMap((s) => s.requires);
		const requires = [...new Set([...inherited, ...own])];
		if (requires.length) result.set(section.id, requires);
		stack.push({ level: section.level, requires });
	}
	return result;
};

/**
 * `image:` in the frontmatter: a picture for the article's tile on the start page (e.g. the role avatars of
 * "Erste Schritte"). Returns the absolute file, or null.
 * @param {unknown} value
 * @param {string} articleFile
 * @param {string[]} missing
 */
const cardImage = (value, articleFile, missing) => {
	if (!value) return null;
	const file = resolve(dirname(articleFile), String(value));
	if (insideContent(file, dirname(articleFile)) && existsSync(file)) return file;
	missing.push(String(value));
	return null;
};

/**
 * Loads everything for one locale.
 * @param {{ contentDir?: string, locale?: string }} [options]
 */
export const loadHelpContent = ({ contentDir = DEFAULT_CONTENT_DIR, locale = DEFAULT_LOCALE } = {}) => {
	const localeDir = join(contentDir, locale);
	const files = walk(localeDir).filter((file) => {
		const rel = toPosix(relative(localeDir, file));
		return (
			rel.endsWith(".md") &&
			!rel.startsWith(`${SNIPPET_DIR}/`) &&
			!rel.startsWith(`${ASSET_DIR}/`) &&
			!posix.basename(rel).startsWith("_")
		);
	});
	const articles = files
		.map((file) => parseArticle(file, localeDir))
		.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, locale));
	const categories = readCategories(localeDir);

	// categories that only exist implicitly (e.g. after a Confluence import)
	for (const article of articles) {
		if (!categories.some((c) => c.id === article.category)) {
			categories.push({ id: article.category, title: article.category, description: "", icon: "help", order: 999 });
		}
	}
	categories.sort((a, b) => a.order - b.order);

	// which help needs which feature: the rules are the same for every language
	const features = readFeatureRules(contentDir);
	for (const category of categories) {
		const requires = features.categories[category.id];
		if (requires?.length) /** @type {any} */ (category).requires = requires;
	}
	for (const article of articles) {
		const requires = features.articles[article.id];
		if (requires?.length) /** @type {any} */ (article).requires = requires;
		const bySection = sectionRequirements(article.sections, article.id, features.sections);
		for (const section of article.sections) {
			const sectionRequires = bySection.get(section.id);
			if (sectionRequires) /** @type {any} */ (section).requires = sectionRequires;
		}
	}

	/** @type {string[]} */
	const synonymProblems = [];
	const synonyms = readSynonyms(localeDir, synonymProblems);

	return {
		locale,
		localeDir,
		categories,
		articles,
		synonyms,
		synonymProblems,
		start: readStart(localeDir),
		guides: readGuides(localeDir),
		features,
	};
};

/**
 * Consistency checks; used by `npm run help:validate` and as dev-server warnings.
 * @param {ReturnType<typeof loadHelpContent>} content
 * @param {ReturnType<typeof loadHelpContent>} [fallback] content of the default language: articles missing in
 *        `content` are shown from there, so links to them are valid
 * @param {{ flags: Set<string>, schoolFeatures: Set<string> }} [known] names allowed in `_features.yml`
 * @returns {{ errors: string[], warnings: string[] }}
 */
export const validateHelpContent = (
	{ articles, categories, synonymProblems = [], start, guides, features },
	fallback,
	known = readKnownFeatureNames()
) => {
	/** @type {string[]} */
	const errors = [...synonymProblems];
	/** @type {string[]} */
	const warnings = [];
	const byId = new Map(articles.map((a) => [a.id, a]));
	const fallbackById = new Map((fallback?.articles ?? []).map((a) => [a.id, a]));
	const allCategories = [...categories, ...(fallback?.categories ?? [])];
	const contextOwners = new Map();

	for (const article of articles) {
		const where = `${article.id}.md`;
		article.warnings.forEach((w) => warnings.push(`${where}: ${w}`));

		if (!allCategories.some((c) => c.id === article.category)) {
			errors.push(`${where}: unbekannte Kategorie "${article.category}"`);
		}

		for (const link of article.links) {
			const [targetId, anchor] = link.split("#");
			const target = byId.get(targetId) ?? fallbackById.get(targetId);
			if (!target) errors.push(`${where}: Link auf nicht vorhandenen Artikel "${targetId}"`);
			else if (anchor && !target.sections.some((s) => s.id === anchor)) {
				errors.push(`${where}: Link auf nicht vorhandenen Abschnitt "${targetId}#${anchor}"`);
			}
		}

		for (const file of article.missing) errors.push(`${where}: Datei nicht gefunden: ${file}`);
		// screen readers navigate by heading level: h1 (title) -> h2 -> h3, no gaps
		let previousLevel = 1;
		for (const section of article.sections) {
			if (!section.id) continue;
			if (section.level > previousLevel + 1) {
				warnings.push(
					`${where}: Überschrift „${section.title}“ springt von Ebene ${previousLevel} auf ${section.level}`
				);
				break;
			}
			previousLevel = section.level;
		}
		// e.g. an escaped "\\[!NOTE\\]" from an import shows up as text instead of a callout
		const marker = /\[!(note|tip|important|warning|caution)\]/i.exec(article.html);
		if (marker) errors.push(`${where}: Hinweis-Markierung ${marker[0]} wird als Text angezeigt (kein Hinweiskasten)`);

		for (const [key, anchor] of Object.entries(article.context)) {
			if (contextOwners.has(key)) {
				errors.push(`${where}: Kontext-Schlüssel "${key}" ist bereits in ${contextOwners.get(key)}.md vergeben`);
			}
			contextOwners.set(key, article.id);
			if (anchor && !article.sections.some((s) => s.id === anchor)) {
				errors.push(`${where}: Kontext-Schlüssel "${key}" zeigt auf fehlenden Abschnitt "#${anchor}"`);
			}
		}

		if (article.translation && !["machine", "human"].includes(article.translation)) {
			warnings.push(`${where}: unbekannter Wert für translation "${article.translation}" (machine oder human)`);
		}
		const original = fallbackById.get(article.id);
		if (original?.updated && article.updated && original.updated > article.updated) {
			warnings.push(
				`${where}: Übersetzung (Stand ${article.updated}) ist älter als die deutsche Fassung (${original.updated})`
			);
		}

		if (!article.description) warnings.push(`${where}: keine Kurzbeschreibung (frontmatter \`description\`)`);

		for (const relatedId of article.related ?? []) {
			if (!byId.has(relatedId) && !fallbackById.has(relatedId)) {
				errors.push(`${where}: related verweist auf nicht vorhandenen Artikel "${relatedId}"`);
			}
		}
	}

	/** checks "id#anchor" against the articles; returns a message or undefined */
	const checkRef = (/** @type {string} */ ref) => {
		const [targetId, anchor] = ref.split("#");
		const target = byId.get(targetId) ?? fallbackById.get(targetId);
		if (!target) return `nicht vorhandener Artikel "${targetId}"`;
		if (anchor && !target.sections.some((/** @type {any} */ s) => s.id === anchor)) {
			return `nicht vorhandener Abschnitt "${targetId}#${anchor}"`;
		}
		return undefined;
	};

	for (const c of categories) {
		if (c.group && !CATEGORY_GROUPS.includes(/** @type {any} */ (c.group))) {
			errors.push(`${CATEGORIES_FILE}: Kategorie "${c.id}" hat unbekannte Gruppe "${c.group}"`);
		}
	}
	for (const [role, links] of Object.entries(start?.popular ?? {})) {
		for (const link of links) {
			const problem = checkRef(link.ref);
			if (problem) errors.push(`${START_FILE}: popular.${role} verweist auf ${problem}`);
			if (!link.label) warnings.push(`${START_FILE}: popular.${role} "${link.ref}" hat kein label`);
		}
	}
	for (const [role, landing] of Object.entries(start?.landing ?? {})) {
		const where = `${START_FILE}: landing.${role}`;
		if (!["all", "teacher", "student", "administrator"].includes(role)) errors.push(`${where}: unbekannte Rolle`);
		if (!landing.title) warnings.push(`${where}: kein title`);
		const problem = landing.start ? checkRef(landing.start) : undefined;
		if (problem) errors.push(`${where}: start verweist auf ${problem}`);
		for (const id of landing.categories) {
			if (!allCategories.some((c) => c.id === id)) errors.push(`${where}: unbekannte Kategorie "${id}"`);
		}
	}
	// the feature rules are shared by all languages: check them once, with the default language
	if (features && !fallback) {
		errors.push(...features.problems);
		const checkName = (/** @type {string} */ where, /** @type {string} */ requirement) => {
			const name = requirement.replace(/^!/, "");
			if (name.startsWith("school:")) {
				if (known.schoolFeatures.size && !known.schoolFeatures.has(name.slice(7)))
					errors.push(`${where}: unbekannte Schul-Funktion "${name.slice(7)}"`);
			} else if (known.flags.size && !known.flags.has(name)) {
				errors.push(`${where}: unbekanntes Feature-Flag "${name}"`);
			}
		};
		for (const [id, list] of Object.entries(features.categories)) {
			const where = `${FEATURES_FILE}: categories.${id}`;
			if (!categories.some((c) => c.id === id)) errors.push(`${where}: unbekannte Kategorie`);
			list.forEach((r) => checkName(where, r));
		}
		for (const [id, list] of Object.entries(features.articles)) {
			const where = `${FEATURES_FILE}: articles.${id}`;
			if (!byId.has(id)) errors.push(`${where}: unbekannter Artikel`);
			list.forEach((r) => checkName(where, r));
		}
		for (const [ref, list] of Object.entries(features.sections)) {
			const where = `${FEATURES_FILE}: sections.${ref}`;
			if (!ref.includes("#")) errors.push(`${where}: Abschnitt fehlt (artikel-id#anker)`);
			else {
				const problem = checkRef(ref);
				if (problem) errors.push(`${where}: ${problem}`);
			}
			list.forEach((r) => checkName(where, r));
		}
	}
	for (const guide of guides ?? []) {
		const where = `${GUIDES_FILE}: ${guide.id}`;
		if (!guide.nodes.start) errors.push(`${where}: Frage "start" fehlt`);
		for (const [nodeId, node] of Object.entries(guide.nodes)) {
			if (!node.options.length) errors.push(`${where}.${nodeId}: keine Antworten`);
			for (const option of node.options) {
				if (!option.next && !option.ref) errors.push(`${where}.${nodeId}: „${option.label}“ braucht next oder ref`);
				if (option.next && !guide.nodes[option.next]) {
					errors.push(`${where}.${nodeId}: „${option.label}“ verweist auf fehlende Frage "${option.next}"`);
				}
				const problem = option.ref ? checkRef(option.ref) : undefined;
				if (problem) errors.push(`${where}.${nodeId}: „${option.label}“ verweist auf ${problem}`);
			}
		}
	}

	// untranslated articles are shown from the fallback language; their links into translated articles
	// need the same anchors there (give headings explicit ids: "## Heading {#id}")
	for (const article of fallback?.articles ?? []) {
		if (byId.has(article.id)) continue;
		for (const link of article.links) {
			const [targetId, anchor] = link.split("#");
			const target = byId.get(targetId);
			if (target && anchor && !target.sections.some((s) => s.id === anchor)) {
				warnings.push(
					`${targetId}.md: Abschnitt "#${anchor}" fehlt in der Übersetzung, verlinkt aus ${article.id}.md (nicht übersetzt) – gleichen Anker per {#${anchor}} vergeben`
				);
			}
		}
	}

	return { errors, warnings };
};
