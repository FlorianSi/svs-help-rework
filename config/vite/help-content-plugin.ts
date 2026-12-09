import type { HelpGuideDef, HelpStartDef } from "../help-content/help-content.mjs";
import {
	DEFAULT_CONTENT_DIR,
	FEATURES_FILE,
	findLocales,
	loadHelpContent,
	validateHelpContent,
} from "../help-content/help-content.mjs";
import { readdirSync } from "node:fs";
import { join, relative } from "node:path";
import type { Plugin } from "vite";

const PREFIX = "virtual:help-content";
const RESOLVED_PREFIX = `\0${PREFIX}`;

type ParsedArticleBase = {
	id: string;
	file: string;
	html: string;
	assets: string[];
	sections: {
		id: string;
		title: string;
		level: number;
		text: string;
		tenantTexts?: Record<string, string>;
		requires?: string[];
	}[];
	[key: string]: unknown;
};
type ParsedArticle = ParsedArticleBase & { fallbackLocale?: string };
type ParsedContent = {
	categories: { id: string; requires?: string[] }[];
	articles: ParsedArticle[];
	synonyms: Record<string, string[]>;
	start: HelpStartDef;
	guides: HelpGuideDef[];
};

export { findLocales };

const toPosix = (path: string) => path.split("\\").join("/");

/**
 * Generates the code of the virtual modules. Exported for tests.
 *
 *   virtual:help-content                      languages, each as lazy import of its index
 *   virtual:help-content/<locale>             index: categories, article metadata, sections, context keys;
 *                                             articles missing in <locale> come from the default language
 *   virtual:help-content/<locale>/search      plain texts for the search
 *   virtual:help-content/<locale>/article/<id> HTML of one article plus imports of its images
 *
 * Each of them ends up in its own chunk, so the browser only loads the language of the user, the search
 * texts once somebody searches, and an article (with its images) once it is shown.
 */
export const createHelpContentModules = (contentDir: string, defaultLocale = "de") => {
	const cache = new Map<string, ParsedContent>();
	const get = (locale: string): ParsedContent => {
		if (!cache.has(locale)) cache.set(locale, loadHelpContent({ contentDir, locale }) as ParsedContent);
		return cache.get(locale) as ParsedContent;
	};

	/**
	 * Content of a language plus the articles that only exist in the default language ("fallbackLocale"),
	 * so a missing translation shows the German article instead of nothing. Context keys defined by the
	 * language itself win over those of a fallback article.
	 */
	const withFallback = (locale: string): ParsedContent => {
		const own = get(locale);
		if (locale === defaultLocale || !findLocales(contentDir).includes(defaultLocale)) return own;
		const base = get(defaultLocale);
		const ownIds = new Set(own.articles.map((a) => a.id));
		const ownKeys = new Set(own.articles.flatMap((a) => Object.keys(a.context as object)));
		const fallbacks = base.articles
			.filter((a) => !ownIds.has(a.id))
			.map((a) => ({
				...a,
				fallbackLocale: defaultLocale,
				context: Object.fromEntries(Object.entries(a.context as object).filter(([key]) => !ownKeys.has(key))),
			}));
		const ownCategories = new Set(own.categories.map((c) => c.id));
		const categories = [
			...own.categories,
			...base.categories
				.filter((c) => !ownCategories.has(c.id) && fallbacks.some((a) => a.category === c.id))
				.map((c) => ({ ...c, fallbackLocale: defaultLocale })),
		];
		// the fallback articles are German, so the German synonyms help there; own entries win
		const synonyms = { ...base.synonyms, ...own.synonyms };
		// start page and problem solvers: the language's own files, otherwise the German ones
		const start = {
			groups: own.start.groups.length ? own.start.groups : base.start.groups,
			popular: Object.keys(own.start.popular).length ? own.start.popular : base.start.popular,
			landing: Object.keys(own.start.landing ?? {}).length ? own.start.landing : base.start.landing,
		};
		const guides = own.guides.length ? own.guides : base.guides;
		return { categories, articles: [...own.articles, ...fallbacks], synonyms, start, guides };
	};

	const root = () => {
		const locales = findLocales(contentDir);
		const entries = locales.map((l) => `${JSON.stringify(l)}: () => import(${JSON.stringify(`${PREFIX}/${l}`)})`);
		return [
			`export const defaultLocale = ${JSON.stringify(locales.includes(defaultLocale) ? defaultLocale : locales[0])};`,
			`export const locales = {${entries.join(",")}};`,
		].join("\n");
	};

	const index = (locale: string) => {
		const content = withFallback(locale);
		// tile pictures (frontmatter "image") are imported as URLs; the index stays small
		const images: string[] = [];
		const articles = content.articles.map((a) => ({
			// only what the browser needs (no file paths, no build diagnostics, no text)
			id: a.id,
			title: a.title,
			description: a.description,
			category: a.category,
			roles: a.roles,
			...(a.type ? { type: a.type } : {}),
			...(a.time ? { time: a.time } : {}),
			...((a.prerequisites as string[]).length ? { prerequisites: a.prerequisites } : {}),
			...((a.related as string[]).length ? { related: a.related } : {}),
			...((a.tenants as string[]).length ? { tenants: a.tenants } : {}),
			...(a.requires ? { requires: a.requires } : {}),
			tags: a.tags,
			context: a.context,
			order: a.order,
			updated: a.updated,
			status: a.status,
			source: a.source,
			sections: a.sections.map(({ id, title, level, requires }) => ({
				id,
				title,
				level,
				...(requires ? { requires } : {}),
			})),
			...(a.fallbackLocale ? { fallbackLocale: a.fallbackLocale } : {}),
			...(a.translation === "machine" ? { machineTranslated: true } : {}),
			...(a.image ? { image: `@@image${images.push(a.image) - 1}@@` } : {}),
		}));
		// fallback articles reuse the chunk of the default language
		const loaders = content.articles.map(
			(a) =>
				`${JSON.stringify(a.id)}: () => import(${JSON.stringify(`${PREFIX}/${a.fallbackLocale ?? locale}/article/${a.id}`)})`
		);
		return [
			...images.map((file, i) => `import image${i} from ${JSON.stringify(`${file}?url`)};`),
			`const articleLoaders = {${loaders.join(",")}};`,
			`export default {`,
			`  locale: ${JSON.stringify(locale)},`,
			`  categories: ${JSON.stringify(content.categories)},`,
			`  articles: ${JSON.stringify(articles).replace(/"@@image(\d+)@@"/g, "image$1")},`,
			`  synonyms: ${JSON.stringify(content.synonyms ?? {})},`,
			`  start: ${JSON.stringify(content.start)},`,
			`  guides: ${JSON.stringify(content.guides)},`,
			// search texts of one instance: shared text plus the instance's `::: nur …` blocks
			`  loadSearchTexts: (tenant) => import(${JSON.stringify(`${PREFIX}/${locale}/search`)}).then((m) => {`,
			`    if (!tenant) return m.default;`,
			`    const texts = {};`,
			`    for (const [id, sections] of Object.entries(m.default)) {`,
			`      texts[id] = {};`,
			`      for (const [sid, text] of Object.entries(sections)) {`,
			`        const extra = m.tenantTexts[id]?.[sid]?.[tenant];`,
			`        texts[id][sid] = extra ? text + " " + extra : text;`,
			`      }`,
			`    }`,
			`    return texts;`,
			`  }),`,
			// own keys only: "/help/articles/constructor" must be "not found", not a TypeError
			`  loadArticleHtml: (id) => Object.hasOwn(articleLoaders, id) ? articleLoaders[id]().then((m) => m.default) : Promise.resolve(undefined),`,
			`};`,
		].join("\n");
	};

	const search = (locale: string) => {
		const texts = Object.fromEntries(
			withFallback(locale).articles.map((a) => [a.id, Object.fromEntries(a.sections.map((s) => [s.id, s.text]))])
		);
		// text of `::: nur …` blocks per instance; the index module adds the one of the current instance
		const tenantTexts = Object.fromEntries(
			withFallback(locale)
				.articles.map((a) => [
					a.id,
					Object.fromEntries(a.sections.filter((s) => s.tenantTexts).map((s) => [s.id, s.tenantTexts])),
				])
				.filter(([, sections]) => Object.keys(sections as object).length)
		);
		return [
			`export default ${JSON.stringify(texts)};`,
			`export const tenantTexts = ${JSON.stringify(tenantTexts)};`,
		].join("\n");
	};

	const article = (locale: string, id: string) => {
		const a = get(locale).articles.find((x) => x.id === id);
		if (!a) return `export default undefined;`;
		const localeDir = join(contentDir, locale);
		const imports = a.assets.map((file, i) => `import asset${i} from ${JSON.stringify(`${file}?url`)};`);
		const assetMap = a.assets.map(
			// relative like the parser's placeholder; a translation may use the images of the German folder ("../de/assets/…")
			(file, i) => `${JSON.stringify(toPosix(relative(localeDir, file)))}: asset${i}`
		);
		return [
			...imports,
			`const assets = {${assetMap.join(",")}};`,
			`export default ${JSON.stringify(a.html)}.replace(/@help-asset:([^"]+)/g, (m, p) => Object.hasOwn(assets, p) ? assets[p] : m);`,
		].join("\n");
	};

	/** returns the module code for a resolved id, or undefined if it is not ours */
	const load = (resolvedId: string): string | undefined => {
		if (!resolvedId.startsWith(RESOLVED_PREFIX)) return undefined;
		const path = resolvedId.slice(RESOLVED_PREFIX.length);
		if (path === "") return root();
		const [, locale, kind, ...rest] = path.split("/");
		if (!kind) return index(locale);
		if (kind === "search") return search(locale);
		if (kind === "article") return article(locale, rest.join("/"));
		return undefined;
	};

	return { load, get, clear: () => cache.clear() };
};

/**
 * Turns the Markdown help content (content/help/<locale>/**) into lazily loaded virtual modules
 * (see createHelpContentModules).
 *
 * - images referenced from Markdown are imported, so Vite bundles them with hashed names
 * - in dev mode, changes to the content trigger a reload and validation problems are logged
 */
export const HelpContent = (options: { contentDir?: string; defaultLocale?: string } = {}): Plugin => {
	const contentDir: string = options.contentDir ?? DEFAULT_CONTENT_DIR;
	const defaultLocale = options.defaultLocale ?? "de";
	const modules = createHelpContentModules(contentDir, defaultLocale);
	let isServe = false;

	return {
		name: "help-content",
		configResolved(config) {
			isServe = config.command === "serve";
		},
		resolveId(id) {
			return id === PREFIX || id.startsWith(`${PREFIX}/`) ? `\0${id}` : undefined;
		},
		load(id) {
			const code = modules.load(id);
			// rebuild when content changes in `vite build --watch` (the dev server uses the watcher below)
			if (code !== undefined && !isServe) {
				this.addWatchFile(join(contentDir, FEATURES_FILE));
				for (const locale of findLocales(contentDir)) {
					for (const file of readdirSync(join(contentDir, locale), { recursive: true, encoding: "utf8" })) {
						if (/\.(md|ya?ml|svg)$/.test(file)) this.addWatchFile(join(contentDir, locale, file));
					}
				}
			}
			return code;
		},
		configureServer(server) {
			const report = () => {
				try {
					for (const locale of findLocales(contentDir)) {
						const fallback = locale === defaultLocale ? undefined : modules.get(defaultLocale);
						const { errors, warnings } = validateHelpContent(modules.get(locale), fallback);
						[...errors, ...warnings].forEach((msg: string) =>
							server.config.logger.warn(`[help-content] ${locale}: ${msg}`)
						);
					}
				} catch (error) {
					// Files can vanish between listing and reading (git checkout, a bulk delete). An uncaught
					// error here would end the dev server; the next change event reports again.
					modules.clear();
					server.config.logger.warn(`[help-content] could not read the help content: ${String(error)}`);
				}
			};
			report();
			server.watcher.add(contentDir);
			const onChange = (file: string) => {
				if (!file.startsWith(contentDir)) return;
				modules.clear();
				for (const mod of server.moduleGraph.idToModuleMap.values()) {
					if (mod.id?.startsWith(RESOLVED_PREFIX)) server.moduleGraph.invalidateModule(mod);
				}
				report();
				server.ws.send({ type: "full-reload" });
			};
			server.watcher.on("change", onChange);
			server.watcher.on("add", onChange);
			server.watcher.on("unlink", onChange);
		},
	};
};
