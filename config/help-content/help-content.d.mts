export const DEFAULT_CONTENT_DIR: string;
export const DEFAULT_LOCALE: string;
export const ARTICLE_ROUTE_PREFIX: string;
export function slugify(text: string): string;
export function htmlToText(html: string): string;
export function loadHelpContent(options?: { contentDir?: string; locale?: string }): {
	locale: string;
	localeDir: string;
	categories: {
		id: string;
		title: string;
		description: string;
		icon: string;
		order: number;
		group: string | null;
		requires?: string[];
	}[];
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	articles: any[];
	/** word -> additional search words, from `_synonyms.yml` */
	synonyms: Record<string, string[]>;
	synonymProblems: string[];
	start: HelpStartDef;
	guides: HelpGuideDef[];
	features: HelpFeatureRules;
};
export type HelpLandingDef = { title: string; text: string; start?: string; categories: string[] };
export type HelpStartDef = {
	groups: { id: string; title: string; description: string; roles: string[] }[];
	popular: Record<string, { ref: string; label: string }[]>;
	landing: Record<string, HelpLandingDef>;
};
export type HelpFeatureRules = {
	categories: Record<string, string[]>;
	articles: Record<string, string[]>;
	sections: Record<string, string[]>;
	problems: string[];
};
export const FEATURES_FILE: string;
export const REQUIREMENT_PATTERN: RegExp;
export function readFeatureRules(contentDir?: string): HelpFeatureRules;
export function readKnownFeatureNames(repoRoot?: string): { flags: Set<string>; schoolFeatures: Set<string> };
export function sectionRequirements(
	sections: { id: string; level: number }[],
	articleId: string,
	rules: Record<string, string[]>
): Map<string, string[]>;
export type HelpGuideDef = {
	id: string;
	title: string;
	summary: string;
	icon: string;
	roles: string[];
	nodes: Record<string, { question: string; options: { label: string; hint?: string; next?: string; ref?: string }[] }>;
};
export const ARTICLE_TYPES: readonly string[];
export const TENANTS: readonly string[];
export const CATEGORY_GROUPS: readonly string[];
export function readStart(localeDir: string): HelpStartDef;
export function readGuides(localeDir: string): HelpGuideDef[];
export function readSynonyms(localeDir: string, problems?: string[]): Record<string, string[]>;
export function validateHelpContent(
	content: ReturnType<typeof loadHelpContent>,
	fallback?: ReturnType<typeof loadHelpContent>,
	known?: { flags: Set<string>; schoolFeatures: Set<string> }
): {
	errors: string[];
	warnings: string[];
};
export function findLocales(contentDir?: string): string[];
