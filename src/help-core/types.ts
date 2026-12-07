/**
 * Vertrag des Inhaltspakets (src/generated/: help-index.json, help-search.json, html/<thema>.json).
 * Das Paket ist gestuft: Der Index (Titel, Kurztext, Abschnitte, Filterfelder) wird sofort geladen,
 * die Suchtexte bei der ersten Suche und das HTML je Thema erst beim Öffnen einer Einheit.
 * Dieser Ordner (help-core) ist framework-unabhängig und kann 1:1 in den nuxt-client
 * übernommen werden (z. B. nach src/modules/data/help/).
 */
export type UnitType = "anleitung" | "erklaerung" | "referenz" | "problemloesung" | "einstieg";
export type Audience = "lehrende" | "lernende" | "schulleitung" | "admins" | "alle";
export type Tenant = "brb" | "n21" | "thr";
export type TenantTag = Tenant | "all";
export type UnitStatus = "entwurf" | "geprueft";

export interface Heading {
	level: number;
	text: string;
	id: string;
}

export interface HelpUnit {
	id: string;
	title: string;
	type: UnitType;
	topic: string;
	audience: Audience[];
	tenants: TenantTag[];
	summary: string;
	keywords: string[];
	ui_contexts: string[];
	related: string[];
	order: number;
	status: UnitStatus;
	updated: string;
	steps_time?: string;
	/** Voraussetzungen als Inline-HTML (zur Build-Zeit aus Markdown gerendert) */
	prerequisites?: string[];
	/** Abschnitte (## / ###) mit stabilen Ankern – Ziel für Deep-Links, Kontexthilfe und KI-Chunks */
	headings: Heading[];
	/** Enthält landesspezifische Blöcke (::: tenant …) */
	has_tenant_blocks: boolean;
	words: number;
	/** Sprache des Textes (fehlt = Deutsch). Weicht sie von der Oberflächensprache ab, ist es der deutsche Rückfall. */
	lang?: string;
	/** Übersetzung ist älter als das deutsche Original */
	stale?: boolean;
}

export interface HelpTopic {
	id: string;
	title: string;
	description: string;
	/** Stichworte für die Startseite – zeigen, was sich hinter dem Thema verbirgt */
	teaser?: string;
	icon: string;
}

export interface UiContext {
	label: string;
	pseudo?: boolean;
}

export interface GuideOption {
	label: string;
	next?: string;
	units?: string[];
	hint?: string;
}
export interface GuideNode {
	question?: string;
	text?: string;
	options?: GuideOption[];
}
/** Geführter Problemlöser: Entscheidungsbaum, dessen Blätter auf Einheiten zeigen. */
export interface HelpGuide {
	id: string;
	title: string;
	summary: string;
	icon?: string;
	audience?: Audience[];
	start: string;
	nodes: Record<string, GuideNode>;
}

export interface HelpContent {
	/** Sprache der Oberfläche, für die dieses Paket zusammengesetzt ist (fehlt = Deutsch) */
	locale?: string;
	schema_version: string;
	generated_at: string;
	topics: HelpTopic[];
	ui_contexts: Record<string, UiContext>;
	units: HelpUnit[];
	guides: HelpGuide[];
	home: {
		top_tasks: Partial<Record<Audience, string[]>>;
		top_problems: string[];
		topic_groups: { id: string; title: string; description: string; topics: string[] }[];
	};
	stats: { units: number; reviewed: number; images: number; sections: number; fixed_anchors: number };
}

/**
 * Übersetzung als Overlay (src/generated/<sprache>/overlay.json): nur Texte. Alles andere (Typ, Zielgruppe,
 * Mandanten, Verknüpfungen, Anker) erbt die Einheit vom deutschen Original – `localize()` setzt beides zusammen.
 */
export interface HelpOverlay {
	locale: string;
	units: Record<
		string,
		{
			title: string;
			summary: string;
			keywords: string[];
			steps_time?: string;
			prerequisites?: string[];
			headings: Heading[];
			words: number;
			updated: string;
			status: UnitStatus;
			stale: boolean;
		}
	>;
	topics: Record<string, { title: string; description: string; teaser?: string }>;
	ui_contexts: Record<string, string>;
	topic_groups: Record<string, { title: string; description: string }>;
	guides: Record<string, { title: string; summary: string; nodes: Record<string, { question?: string; text?: string; options?: { label: string; hint?: string }[] }> }>;
}

/** Klartext je Einheit (help-search.json), wird erst für die Suche geladen */
export type HelpSearchTexts = Record<string, string>;
/** HTML je Einheit eines Themas (html/<thema>.json) */
export type HelpHtmlBundle = Record<string, string>;

export const TYPE_META: Record<UnitType, { label: string; group: string; icon: string; order: number }> = {
	einstieg: { label: "Einstieg", group: "Für den Start", icon: "mdiFlagOutline", order: 0 },
	erklaerung: { label: "Erklärung", group: "Verstehen", icon: "mdiLightbulbOnOutline", order: 1 },
	anleitung: { label: "Anleitung", group: "Schritt für Schritt", icon: "mdiFormatListNumbered", order: 2 },
	referenz: { label: "Nachschlagen", group: "Nachschlagen", icon: "mdiTableLarge", order: 3 },
	problemloesung: { label: "Problemlösung", group: "Probleme lösen", icon: "mdiWrenchOutline", order: 4 },
};

export const AUDIENCE_META: Record<Audience, { label: string; short: string; icon: string }> = {
	alle: { label: "Alle", short: "Alle", icon: "mdiAccountGroupOutline" },
	lehrende: { label: "Lehrende", short: "Lehrende", icon: "mdiHumanMaleBoard" },
	lernende: { label: "Lernende", short: "Lernende", icon: "mdiSchoolOutline" },
	schulleitung: { label: "Schulleitung", short: "Schulleitung", icon: "mdiBriefcaseOutline" },
	admins: { label: "Admins", short: "Admins", icon: "mdiShieldAccountOutline" },
};

export const TENANT_META: Record<Tenant, { label: string; product: string; theme: "federalState" }> = {
	brb: { label: "Brandenburg", product: "Schul-Cloud Brandenburg", theme: "federalState" },
	n21: { label: "Niedersachsen", product: "Niedersächsische Bildungscloud", theme: "federalState" },
	thr: { label: "Thüringen", product: "Thüringer Schulcloud", theme: "federalState" },
};
