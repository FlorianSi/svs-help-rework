export const HELP_ARTICLE_TYPES = ["einstieg", "erklaerung", "anleitung", "referenz", "problemloesung"] as const;
export type HelpArticleType = (typeof HELP_ARTICLE_TYPES)[number];

/** audience chosen on the start page; "all" shows everything */
export const HELP_AUDIENCES = ["all", "teacher", "student", "administrator"] as const;
export type HelpAudience = (typeof HELP_AUDIENCES)[number];

/** Heading of an article; the content is cut out of the article HTML on demand (see extractSectionHtml). */
export type HelpSection = {
	/** anchor within the article, "" for the intro before the first heading */
	id: string;
	title: string;
	level: number;
	/** functions that must be on for this section (inherited from the h2 it belongs to) */
	requires?: string[];
};

/** Article metadata, part of the (small) per-language index. The text is loaded separately. */
export type HelpArticle = {
	/** path below content/help/<locale>/ without ".md", e.g. "raeume/raum-anlegen" */
	id: string;
	title: string;
	description: string;
	category: string;
	/** RoleName values; empty = relevant for everybody */
	roles: string[];
	/** kind of help: einstieg, erklaerung, anleitung, referenz, problemloesung */
	type?: HelpArticleType;
	/** rough time needed, e.g. "2 Min." */
	time?: string;
	/** what the reader needs before starting */
	prerequisites?: string[];
	/** ids of articles to read next, shown before the tag-based suggestions */
	related?: string[];
	/** instances (SC_THEME) the article is for; missing = all */
	tenants?: string[];
	/** functions that must be on (content/help/_features.yml), e.g. "FEATURE_TLDRAW_ENABLED", "school:videoconference" */
	requires?: string[];
	tags: string[];
	/** context key -> section anchor (null = whole article) */
	context: Record<string, string | null>;
	order: number;
	updated: string | null;
	status: string | null;
	source: Record<string, unknown> | null;
	sections: HelpSection[];
	/** set when the article is not translated and shown in this language instead (e.g. "de") */
	fallbackLocale?: string;
	/** translated automatically (frontmatter `translation: machine`), shown with a hint */
	machineTranslated?: boolean;
	/** URL of the tile picture on the start page (frontmatter `image`), e.g. a role avatar */
	image?: string;
};

export type HelpCategory = {
	id: string;
	title: string;
	description: string;
	icon: string;
	order: number;
	/** group on the start page (konto, unterricht, verwaltung) */
	group?: string | null;
	/** set when the category only exists in this language (e.g. "de") */
	fallbackLocale?: string;
	/** functions that must be on for the whole category (content/help/_features.yml) */
	requires?: string[];
};

/** Plain text per article and section, only loaded when somebody searches: articleId -> sectionId -> text */
export type HelpSearchTexts = Record<string, Record<string, string>>;

/**
 * Help content of one language. Loaded in three steps, each only when needed:
 *   1. this index (categories, titles, sections, context keys) – help center or context help opened
 *   2. the search texts – first search
 *   3. the HTML of one article (with its images) – article or context help shown
 */
export type HelpContentSource = {
	locale: string;
	categories: HelpCategory[];
	articles: HelpArticle[];
	/** word somebody types -> words searched as well (`_synonyms.yml`), e.g. "bbb" -> ["BigBlueButton"] */
	synonyms?: Record<string, string[]>;
	/** start page: category groups and shortcuts per role (`_start.yml`) */
	start?: HelpStart;
	/** problem solvers (`_guides.yml`) */
	guides?: HelpGuide[];
	/** search texts of one instance (SC_THEME): blocks for other instances are left out */
	loadSearchTexts: (tenant?: string) => Promise<HelpSearchTexts>;
	/** sanitized on render via v-dompurify-html; undefined for unknown ids */
	loadArticleHtml: (id: string) => Promise<string | undefined>;
};

export type HelpSearchHit = {
	article: HelpArticle;
	/** best matching section */
	section: HelpSection;
	score: number;
	/** short plain-text excerpt around the first match */
	excerpt: string;
	terms: string[];
};

export type HelpContextEntry = {
	key: string;
	article: HelpArticle;
	/** undefined when the context key points to the whole article */
	section?: HelpSection;
};

export type HelpLink = {
	/** article id with optional #anchor */
	ref: string;
	label: string;
};

export type HelpStart = {
	groups: { id: string; title: string; description: string; roles: string[] }[];
	/** audience ("all", "teacher", …) -> shortcuts */
	popular: Record<string, HelpLink[]>;
	/** audience -> start page of that role */
	landing?: Record<string, HelpLandingDef>;
};

/** start page of a role as written in `_start.yml` */
export type HelpLandingDef = {
	title: string;
	text: string;
	/** article id: where people with this role begin */
	start?: string;
	/** category ids: the role's topics, in this order */
	categories: string[];
};

/** start page of a role as shown: hidden articles and categories are left out */
export type HelpLanding = {
	title: string;
	text: string;
	start?: HelpArticle;
	categories: HelpCategory[];
};

export type HelpGuideOption = {
	label: string;
	/** shown once the option is chosen */
	hint?: string;
	/** id of the next question */
	next?: string;
	/** solution: article id with optional #anchor */
	ref?: string;
};

/** guided troubleshooting: a few questions from the symptom to the matching section */
export type HelpGuide = {
	id: string;
	title: string;
	summary: string;
	icon: string;
	roles: string[];
	/** questions; the first one is "start" */
	nodes: Record<string, { question: string; options: HelpGuideOption[] }>;
};
