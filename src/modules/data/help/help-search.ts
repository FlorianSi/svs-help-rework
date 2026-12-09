import type { HelpArticle, HelpSearchHit, HelpSearchTexts, HelpSection } from "./types";
import MiniSearch, { type Query, type SearchResult } from "minisearch";

type SectionDocument = {
	id: string;
	articleId: string;
	sectionId: string;
	articleTitle: string;
	sectionTitle: string;
	tags: string;
	description: string;
	text: string;
};

/** "Räume" and "raeume" and "raume" should all find each other */
export const normalizeTerm = (term: string): string =>
	term
		.toLowerCase()
		.replace(/ä/g, "ae")
		.replace(/ö/g, "oe")
		.replace(/ü/g, "ue")
		.replace(/ß/g, "ss")
		.normalize("NFKD")
		.replace(/[̀-ͯ]/g, "");

const toDocuments = (articles: HelpArticle[], texts: HelpSearchTexts): SectionDocument[] =>
	articles.flatMap((article) =>
		article.sections.map((section, index) => ({
			id: `${article.id}#${section.id}`,
			articleId: article.id,
			sectionId: section.id,
			articleTitle: article.title,
			sectionTitle: section.title,
			// metadata only on the first section, so it does not boost every section
			tags: index === 0 ? article.tags.join(" ") : "",
			description: index === 0 ? article.description : "",
			text: texts[article.id]?.[section.id] ?? "",
		}))
	);

export const createExcerpt = (text: string, terms: string[], length = 180): string => {
	const normalized = normalizeTerm(text);
	const positions = terms.map((t) => normalized.indexOf(normalizeTerm(t))).filter((p) => p >= 0);
	const first = positions.length ? Math.min(...positions) : 0;
	const start = Math.max(0, first - Math.floor(length / 3));
	const excerpt = text
		.slice(start, start + length)
		.replace(/\s+/g, " ")
		.trim();
	return `${start > 0 ? "… " : ""}${excerpt}${start + length < text.length ? " …" : ""}`;
};

/**
 * Full-text search over all article sections (client side, no backend needed).
 * One hit per article; the best matching section is used for the excerpt and deep link.
 */
/** about two edits for words of six letters and more, one for four or five */
const tolerantFuzzy = (term: string): number | false => (term.length >= 4 ? 0.34 : false);

/**
 * "bbb raum" -> bbb OR BigBlueButton OR Videokonferenz, AND raum. Synonym keys are compared like search
 * terms, so "Kennwort" finds the entry "kennwort".
 */
const expandSynonyms = (query: string, synonyms: Map<string, string[]>, combineWith: "AND" | "OR"): Query => {
	const words = query.split(/\s+/).filter(Boolean);
	if (!words.some((w) => synonyms.has(normalizeTerm(w)))) return query;
	return {
		combineWith,
		queries: words.map((word) => {
			const extra = synonyms.get(normalizeTerm(word));
			return extra ? { combineWith: "OR", queries: [word, ...extra] } : word;
		}),
	};
};

export const createHelpSearch = (
	articles: HelpArticle[],
	texts: HelpSearchTexts,
	synonymList: Record<string, string[]> = {}
) => {
	const synonyms = new Map(Object.entries(synonymList).map(([word, list]) => [normalizeTerm(word), list]));
	const index = new MiniSearch<SectionDocument>({
		fields: ["articleTitle", "sectionTitle", "tags", "description", "text"],
		storeFields: ["articleId", "sectionId"],
		processTerm: (term) => normalizeTerm(term),
		searchOptions: {
			boost: { articleTitle: 4, sectionTitle: 2.5, tags: 2, description: 1.5 },
			prefix: true,
			fuzzy: (term) => (term.length > 4 ? 0.2 : false),
			combineWith: "AND",
		},
	});
	index.addAll(toDocuments(articles, texts));

	const byId = new Map(articles.map((a) => [a.id, a]));

	const search = (query: string, filter?: (article: HelpArticle) => boolean): HelpSearchHit[] => {
		if (!query.trim()) return [];
		const and = expandSynonyms(query, synonyms, "AND");
		const or = expandSynonyms(query, synonyms, "OR");
		let results: SearchResult[] = index.search(and);
		// fall back to OR if nothing matches all words
		if (results.length === 0) results = index.search(or, { combineWith: "OR" });
		// still nothing: allow more typos ("pasword" → "passwort"), as a last resort so
		// that tolerant matching never pushes exact hits down
		if (results.length === 0) results = index.search(or, { combineWith: "OR", fuzzy: tolerantFuzzy });

		const hits = new Map<string, HelpSearchHit>();
		for (const result of results) {
			const article = byId.get(result.articleId as string);
			if (!article || (filter && !filter(article))) continue;
			const existing = hits.get(article.id);
			if (existing) {
				existing.score += result.score * 0.3;
				continue;
			}
			const section = article.sections.find((s) => s.id === result.sectionId) as HelpSection;
			hits.set(article.id, {
				article,
				section,
				score: result.score,
				terms: result.terms,
				excerpt: createExcerpt(texts[article.id]?.[section.id] || article.description, result.terms),
			});
		}
		return [...hits.values()].sort((a, b) => b.score - a.score);
	};

	const autoSuggest = (query: string): string[] =>
		index
			.autoSuggest(query, { fuzzy: 0.2 })
			.slice(0, 5)
			.map((s) => s.suggestion);

	return { search, autoSuggest };
};

export type HelpSearch = ReturnType<typeof createHelpSearch>;
