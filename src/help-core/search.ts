import MiniSearch, { type SearchResult } from "minisearch";
import { HelpRepository } from "./content";
import type { Audience, Heading, HelpSearchTexts, HelpUnit, Tenant } from "./types";

/**
 * Clientseitige Sofortsuche über alle Einheiten (Titel, Schlagworte, Kurztext, Überschriften, Volltext).
 * Läuft komplett im Browser (< 10 ms bei einigen Hundert Einheiten), keine Server-Abhängigkeit.
 */

export type SearchLocale = "de" | "en";

/**
 * Umlaute vereinfachen und leicht „stemmen“, damit Raum/Räume, Passwort/Passwörter (de) bzw. room/rooms,
 * create/creating (en) zusammenfinden. Die Umlaut-Faltung gilt in jeder Sprache, damit auch deutsche
 * Einheiten im englischen Index (Rückfall) mit „ae/oe/ue“ gefunden werden.
 */
export function normalize(term: string, locale: SearchLocale = "de"): string {
	let t = term
		.toLowerCase()
		.normalize("NFKD")
		.replace(/[\u0300-\u036f]/g, "") // ä → a, é → e (auch zerlegte Umlaute)
		.replace(/ae/g, "a") // „Raeume“ ohne Umlaut-Taste findet „Räume“
		.replace(/oe/g, "o")
		.replace(/ue/g, "u")
		.replace(/ß/g, "ss");
	if (t.length > 4) {
		t = locale === "en" ? t.replace(/(ing|ed)$/, "").replace(/(?<!s)s$/, "").replace(/e$/, "") : t.length > 5 ? t.replace(/(ern|en|er|es|e|n|s)$/, "") : t;
	}
	return t;
}

/** Alltagsbegriffe → Begriffe der Plattform. Wird bei der Suche zusätzlich (mit geringerem Gewicht) gesucht. */
export const SYNONYMS: Record<string, string[]> = {
	anlegen: ["erstellen"],
	erstellen: ["anlegen"],
	hinzufugen: ["einladen"],
	einladen: ["hinzufugen"],
	loschen: ["entfernen"],
	kurs: ["raum"],
	kurse: ["raum"],
	team: ["raum"],
	teams: ["raum"],
	klassenraum: ["raum"],
	login: ["anmelden", "anmeldung"],
	einloggen: ["anmelden"],
	anmelden: ["login"],
	kennwort: ["passwort"],
	password: ["passwort"],
	vergessen: ["zurucksetzen"],
	hausaufgabe: ["aufgabe"],
	hausaufgaben: ["aufgabe"],
	abgabe: ["aufgabe"],
	board: ["bereich"],
	pinnwand: ["bereich"],
	thema: ["bereich"],
	themen: ["bereich"],
	"lern-store": ["medienregal"],
	lernstore: ["medienregal"],
	bbb: ["videokonferenz"],
	bigbluebutton: ["videokonferenz"],
	video: ["videokonferenz"],
	konferenz: ["videokonferenz"],
	schuler: ["lernend"],
	schueler: ["lernend"],
	lehrer: ["lehrend", "lehrkraft"],
	eltern: ["einverstandniserklarung"],
	datenschutz: ["dsgvo"],
	sprache: ["language"],
	csv: ["import"],
	word: ["office", "collabora"],
	excel: ["office", "collabora"],
	powerpoint: ["office", "collabora"],
};

/** Alltagsbegriffe (englisch); Schlüssel und Werte in normalisierter Form eingeben, wird hier ebenfalls normalisiert angewandt. */
export const SYNONYMS_EN: Record<string, string[]> = {
	login: ["sign in", "log in"],
	"log in": ["sign in"],
	logon: ["sign in"],
	signin: ["sign in"],
	forgot: ["reset"],
	forgotten: ["reset"],
	lost: ["reset"],
	course: ["room"],
	class: ["room"],
	classroom: ["room"],
	team: ["room"],
	homework: ["task"],
	assignment: ["task"],
	meeting: ["video conference"],
	call: ["video conference"],
	zoom: ["video conference"],
	bbb: ["video conference"],
	student: ["students"],
	pupil: ["students"],
	teacher: ["teachers"],
	lang: ["language"],
	locale: ["language"],
};

/** Wörter, die auf ein Problem hindeuten → Problemlösungen werden bevorzugt */
const PROBLEM_HINT: Record<SearchLocale, RegExp> = {
	de: /nicht|fehler|geht|problem|kann/,
	en: /\bnot\b|n't|cannot|can't|error|problem|issue|fail|wrong|stuck/,
};

export interface SearchHit {
	unit: HelpUnit;
	score: number;
	match: string[];
	/** Abschnitt, dessen Überschrift einen Suchbegriff enthält → Treffer springt direkt dorthin */
	section?: Heading;
}

/** Bester Abschnitt für einen Treffer: Überschrift mit den meisten gefundenen Begriffen */
export function bestSection(unit: HelpUnit, terms: string[], locale: SearchLocale = "de"): Heading | undefined {
	let best: Heading | undefined;
	let bestCount = 0;
	for (const h of unit.headings) {
		const words = h.text.split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2).map((w) => normalize(w, locale));
		const count = terms.filter((t) => words.some((w) => w.startsWith(t) || t.startsWith(w))).length;
		if (count > bestCount) [best, bestCount] = [h, count];
	}
	return best;
}

export class HelpSearch {
	private ms: MiniSearch<HelpUnit>;

	/** `texts`: Klartext je Einheit aus help-search.json (wird erst für die Suche geladen) */
	constructor(
		private repo: HelpRepository,
		private texts: HelpSearchTexts = {},
		private locale: SearchLocale = "de",
	) {
		this.ms = new MiniSearch<HelpUnit>({
			fields: ["title", "keywordsText", "summary", "headingsText", "text"],
			storeFields: ["id"],
			extractField: (doc, field) => {
				if (field === "keywordsText") return doc.keywords.join(" ");
				if (field === "headingsText") return doc.headings.map((h) => h.text).join(" ");
				if (field === "text") return this.texts[doc.id] ?? "";
				return (doc as unknown as Record<string, string>)[field];
			},
			processTerm: (t) => (t.length < 2 ? null : normalize(t, locale)),
			searchOptions: {
				boost: { title: 5, keywordsText: 4, summary: 2, headingsText: 1.5, text: 1 },
				prefix: true,
				fuzzy: (term) => (term.length > 4 ? 0.2 : false),
				combineWith: "AND",
			},
		});
		this.ms.addAll(repo.content.units);
	}

	search(query: string, opts: { tenant: Tenant; audience?: Audience | null; limit?: number }): SearchHit[] {
		const q = query.trim();
		if (q.length < 2) return [];
		const words = q.toLowerCase().split(/\s+/).filter(Boolean);
		const table = this.locale === "en" ? SYNONYMS_EN : SYNONYMS;
		const synonymsOf = (w: string) => table[w] ?? table[normalize(w, this.locale)] ?? [];
		// Jedes Wort ODER seine Synonyme; alle Wörter UND-verknüpft
		const tree = {
			combineWith: "AND" as const,
			queries: words.map((w) => (synonymsOf(w).length ? { combineWith: "OR" as const, queries: [w, ...synonymsOf(w)] } : w)),
		};
		let results: SearchResult[] = this.ms.search(tree as never);
		if (results.length < 5) {
			// Fallback: alle Wörter und Synonyme ODER-verknüpft
			const or = this.ms.search([...words, ...words.flatMap(synonymsOf)].join(" "), { combineWith: "OR" });
			const seen = new Set(results.map((r) => r.id));
			results = [...results, ...or.filter((r) => !seen.has(r.id)).map((r) => ({ ...r, score: r.score * 0.5 }))];
		}
		return results
			.map((r) => {
				const unit = this.repo.unit(String(r.id))!;
				let score = r.score;
				if (opts.audience && opts.audience !== "alle" && HelpRepository.fitsAudience(unit, opts.audience)) score *= 1.6;
				if (/Altansicht/.test(unit.title)) score *= 0.5; // aktuelle Abläufe vor Altansichten
				if (unit.type === "problemloesung" && PROBLEM_HINT[this.locale].test(q.toLowerCase())) score *= 1.5;
				return { unit, score, match: r.terms, section: bestSection(unit, r.terms, this.locale) };
			})
			.filter((h) => HelpRepository.visibleIn(h.unit, opts.tenant))
			.sort((a, b) => b.score - a.score)
			.slice(0, opts.limit ?? 30);
	}

	/** Vorschläge für die Autovervollständigung */
	suggest(query: string) {
		return this.ms.autoSuggest(query, { fuzzy: 0.2 }).slice(0, 5);
	}
}
