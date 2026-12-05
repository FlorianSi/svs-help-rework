/**
 * Vertrag des Inhaltspakets (src/generated/help-content.json).
 * Dieser Ordner (help-core) ist framework-unabhängig und kann 1:1 in den nuxt-client
 * übernommen werden (z. B. nach src/modules/data/help/).
 */
export type UnitType = "anleitung" | "erklaerung" | "referenz" | "problemloesung" | "einstieg";
export type Audience = "lehrende" | "lernende" | "schulleitung" | "admins" | "alle";
export type Tenant = "dbc" | "brb" | "n21" | "thr";
export type TenantTag = Tenant | "all";
export type UnitStatus = "entwurf" | "geprueft" | "archiviert";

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
	sources: string[];
	updated: string;
	steps_time?: string;
	prerequisites?: string[];
	headings: Heading[];
	/** Vorgerendertes, bereinigtes HTML (Markdown → HTML zur Build-Zeit). */
	html: string;
	/** Reiner Text für Suche & Vorschau. */
	text: string;
	words: number;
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
	schema_version: string;
	generated_at: string;
	topics: HelpTopic[];
	ui_contexts: Record<string, UiContext>;
	units: HelpUnit[];
	legacy_redirects: Record<string, string>;
	guides: HelpGuide[];
	home: {
		top_tasks: Partial<Record<Audience, string[]>>;
		top_problems: string[];
		topic_groups: { title: string; description: string; topics: string[] }[];
	};
	stats: { units: number; archived: number; reviewed: number; images: number };
}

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

export const TENANT_META: Record<Tenant, { label: string; product: string; theme: "dbc" | "federalState" }> = {
	dbc: { label: "dBildungscloud", product: "dBildungscloud", theme: "dbc" },
	brb: { label: "Brandenburg", product: "Schul-Cloud Brandenburg", theme: "federalState" },
	n21: { label: "Niedersachsen", product: "Niedersächsische Bildungscloud", theme: "federalState" },
	thr: { label: "Thüringen", product: "Thüringer Schulcloud", theme: "federalState" },
};
