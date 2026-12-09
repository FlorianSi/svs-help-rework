import { loadHelpContentModule } from "./help-content.loader";

// uses the real content from content/help via the Vite plugin
describe("loadHelpContentModule", () => {
	it("should load the index of a language without texts", async () => {
		const content = await loadHelpContentModule("de");
		expect(content.locale).toBe("de");
		expect(content.articles.length).toBeGreaterThan(0);
		expect(content.articles[0]).not.toHaveProperty("html");
	});

	it("should fall back to the default language", async () => {
		expect((await loadHelpContentModule("xx")).locale).toBe("de");
	});

	it("should load search texts and article HTML on demand", async () => {
		const content = await loadHelpContentModule("de");
		const [article] = content.articles;
		const texts = await content.loadSearchTexts();
		expect(Object.keys(texts)).toContain(article.id);
		expect(await content.loadArticleHtml(article.id)).toMatch(/<p>/);
		expect(await content.loadArticleHtml("gibt/es-nicht")).toBeUndefined();
	});
});
