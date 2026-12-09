import { createExcerpt, createHelpSearch, normalizeTerm } from "./help-search";
import { helpTestArticles, helpTestTexts } from "@@/tests/test-utils";

describe("help-search", () => {
	describe("normalizeTerm", () => {
		it("should map umlauts so that 'Räume' and 'raeume' match", () => {
			expect(normalizeTerm("Räume")).toBe("raeume");
			expect(normalizeTerm("Größe")).toBe("groesse");
		});
	});

	describe("search", () => {
		const { search } = createHelpSearch(helpTestArticles(), helpTestTexts());

		it("should find articles by title, umlaut-insensitive", () => {
			const hits = search("raum");
			expect(hits[0].article.id).toBe("raeume/raum-anlegen");
		});

		it("should return the best matching section for deep links", () => {
			const hits = search("Plus");
			expect(hits[0].section.id).toBe("raum-erstellen");
			expect(hits[0].excerpt).toContain("Plus");
		});

		it("should return one hit per article", () => {
			const hits = search("passwort");
			const ids = hits.map((h) => h.article.id);
			expect(new Set(ids).size).toBe(ids.length);
			expect(ids).toEqual(expect.arrayContaining(["verwaltung/nutzer", "erste-schritte/anmelden"]));
		});

		it("should tolerate typos in longer words", () => {
			expect(search("passwrt")[0]).toBeDefined();
		});

		it("should tolerate two typos when nothing else matches", () => {
			expect(search("pasword")[0]?.article.id).toBeDefined();
			expect(search("pasword").map((h) => h.article.id)).toEqual(expect.arrayContaining(["erste-schritte/anmelden"]));
		});

		it("should not use the tolerant search when there are exact hits", () => {
			// exact matches exist, so no hit may come from a loosely matched term
			const hits = search("Plus");
			expect(hits.every((h) => h.terms.every((t) => t.startsWith("plus")))).toBe(true);
		});

		it("should apply the filter", () => {
			const hits = search("passwort", (a) => a.roles.length === 0);
			expect(hits.map((h) => h.article.id)).toEqual(["erste-schritte/anmelden"]);
		});

		it("should return nothing for an empty query", () => {
			expect(search("  ")).toEqual([]);
		});

		it("should fall back to OR when not all words match", () => {
			expect(search("raum gibtsnicht").length).toBeGreaterThan(0);
		});
	});

	describe("synonyms", () => {
		const { search } = createHelpSearch(helpTestArticles(), helpTestTexts(), { kennwort: ["Passwort"] });

		it("should also search the synonyms of a word", () => {
			expect(search("Kennwort").map((h) => h.article.id)).toEqual(
				expect.arrayContaining(["verwaltung/nutzer", "erste-schritte/anmelden"])
			);
		});

		it("should combine a synonym with other words", () => {
			expect(search("kennwort zuruecksetzen")[0]).toBeDefined();
		});

		it("should not change queries without synonyms", () => {
			expect(search("raum")[0].article.id).toBe("raeume/raum-anlegen");
		});
	});

	describe("createExcerpt", () => {
		it("should cut around the first match", () => {
			const text = `${"a ".repeat(200)}Treffer ${"b ".repeat(200)}`;
			const excerpt = createExcerpt(text, ["treffer"], 60);
			expect(excerpt).toContain("Treffer");
			expect(excerpt.startsWith("…")).toBe(true);
			expect(excerpt.endsWith("…")).toBe(true);
		});

		it("should start at the beginning without match", () => {
			expect(createExcerpt(helpTestTexts()["raeume/raum-anlegen"]["raum-erstellen"], [])).toBe("Klicke auf Plus.");
		});
	});
});
