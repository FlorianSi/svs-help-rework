import MiniSearch, { type SearchResult } from "minisearch";
import { HelpRepository } from "./content";
import type { Audience, Heading, HelpSearchTexts, HelpUnit, Tenant } from "./types";

/**
 * Clientseitige Sofortsuche über alle Einheiten (Titel, Schlagworte, Kurztext, Überschriften, Volltext).
 * Läuft komplett im Browser (< 10 ms bei einigen Hundert Einheiten), keine Server-Abhängigkeit.
 */

/** Umlaute vereinfachen und leicht „stemmen“, damit Raum/Räume, Passwort/Passwörter zusammenfinden. */
export function normalize(term: string): string {
	let t = term
		.toLowerCase()
		.normalize("NFKD")
		.replace(/[\u0300-\u036f]/g, "") // ä → a, é → e (auch zerlegte Umlaute)
		.replace(/ae/g, "a") // „Raeume“ ohne Umlaut-Taste findet „Räume“
		.replace(/oe/g, "o")
		.replace(/ue/g, "u")
		.replace(/ß/g, "ss");
	if (t.length > 5) t = t.replace(/(ern|en|er|es|e|n|s)$/, "");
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

export interface SearchHit {
	unit: HelpUnit;
	score: number;
	match: string[];
	/** Abschnitt, dessen Überschrift einen Suchbegriff enthält → Treffer springt direkt dorthin */
	section?: Heading;
}

/** Bester Abschnitt für einen Treffer: Überschrift mit den meisten gefundenen Begriffen */
export function bestSection(unit: HelpUnit, terms: string[]): Heading | undefined {
	let best: Heading | undefined;
	let bestCount = 0;
	for (const h of unit.headings) {
		const words = h.text.split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2).map(normalize);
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
			processTerm: (t) => (t.length < 2 ? null : normalize(t)),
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
		const synonymsOf = (w: string) => SYNONYMS[w] ?? SYNONYMS[normalize(w)] ?? [];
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
				if (unit.type === "problemloesung" && /nicht|fehler|geht|problem|kann/.test(q.toLowerCase())) score *= 1.5;
				return { unit, score, match: r.terms, section: bestSection(unit, r.terms) };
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
