import type { HelpArticle, HelpContentSource, HelpGuide, HelpSearchTexts, HelpStart } from "@data-help";

export const helpArticle = (overrides: Partial<HelpArticle> = {}): HelpArticle => ({
	id: "raeume/raum-anlegen",
	title: "Einen Raum anlegen",
	description: "So erstellst du einen Raum.",
	category: "raeume",
	roles: ["teacher"],
	tags: ["raum", "anlegen"],
	context: { "rooms.overview": null, "rooms.create": "raum-erstellen" },
	order: 1,
	updated: "2026-12-01",
	status: null,
	source: null,
	sections: [
		{ id: "", title: "", level: 1 },
		{ id: "raum-erstellen", title: "Raum erstellen", level: 2 },
	],
	...overrides,
});

export const helpTestArticles = (): HelpArticle[] => [
	helpArticle(),
	helpArticle({
		id: "verwaltung/nutzer",
		title: "Nutzer verwalten",
		category: "verwaltung",
		roles: ["administrator"],
		tags: ["nutzer", "passwort"],
		context: { "administration.students": null },
		sections: [{ id: "", title: "", level: 1 }],
	}),
	helpArticle({
		id: "erste-schritte/anmelden",
		title: "Anmelden",
		category: "raeume",
		roles: [],
		tags: ["login", "passwort"],
		context: {},
		sections: [{ id: "", title: "", level: 1 }],
	}),
];

export const helpTestTexts = (): HelpSearchTexts => ({
	"raeume/raum-anlegen": { "": "Intro", "raum-erstellen": "Klicke auf Plus." },
	"verwaltung/nutzer": { "": "Passwort zurücksetzen für Schüler" },
	"erste-schritte/anmelden": { "": "Mit Passwort anmelden" },
});

export const helpTestHtml: Record<string, string> = {
	"raeume/raum-anlegen": '<p>Intro</p>\n<h2 id="raum-erstellen">Raum erstellen</h2>\n<p>Klicke auf Plus.</p>',
	"verwaltung/nutzer": "<p>Passwort zurücksetzen für Schüler</p>",
	"erste-schritte/anmelden": "<p>Mit Passwort anmelden</p>",
};

export const helpTestStart = (): HelpStart => ({
	groups: [
		{ id: "unterricht", title: "Unterricht", description: "Für Lehrkräfte", roles: ["teacher", "student"] },
		{ id: "verwaltung", title: "Schule verwalten", description: "Für Admins", roles: ["administrator"] },
	],
	popular: {
		all: [{ ref: "erste-schritte/anmelden", label: "Anmelden" }],
		teacher: [
			{ ref: "raeume/raum-anlegen#raum-erstellen", label: "Raum erstellen" },
			{ ref: "gibt-es/nicht", label: "Fehlt" },
		],
	},
	landing: {
		teacher: {
			title: "Hilfe für Lehrkräfte",
			text: "Alles für den Unterricht.",
			start: "raeume/raum-anlegen",
			categories: ["raeume", "gibt-es-nicht"],
		},
		administrator: {
			title: "Hilfe für Admins",
			text: "Schule verwalten.",
			start: "verwaltung/nutzer",
			categories: ["verwaltung"],
		},
	},
});

export const helpTestGuides = (): HelpGuide[] => [
	{
		id: "anmeldung",
		title: "Anmeldung klappt nicht?",
		summary: "In zwei Fragen zur Lösung.",
		icon: "registration",
		roles: [],
		nodes: {
			start: {
				question: "Was passt am besten?",
				options: [
					{ label: "Passwort vergessen", next: "wer" },
					{ label: "Ich will einen Raum", ref: "raeume/raum-anlegen#raum-erstellen" },
				],
			},
			wer: {
				question: "Für wen?",
				options: [{ label: "Für mich", hint: "Das geht selbst.", ref: "erste-schritte/anmelden" }],
			},
		},
	},
];

/** what the loader returns for one language; texts and HTML are loaded lazily like in the app */
export const helpTestContent = (locale = "de"): HelpContentSource => ({
	locale,
	categories: [
		{ id: "raeume", title: "Räume", description: "", icon: "room", order: 0, group: "unterricht" },
		{ id: "verwaltung", title: "Verwaltung", description: "", icon: "admin", order: 1, group: "verwaltung" },
	],
	articles: helpTestArticles(),
	start: helpTestStart(),
	guides: helpTestGuides(),
	loadSearchTexts: vi.fn(async () => helpTestTexts()),
	loadArticleHtml: vi.fn(async (id: string) => helpTestHtml[id]),
});
