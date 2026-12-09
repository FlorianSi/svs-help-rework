import { extractSectionHtml } from "./help-section";

describe("extractSectionHtml", () => {
	const html = [
		"<p>Intro</p>",
		'<h2 id="erstellen">Erstellen</h2>',
		"<p>A</p>",
		'<h3 id="details">Details</h3>',
		"<p>B</p>",
		'<h2 id="loeschen">Löschen</h2>',
		"<p>C</p>",
	].join("\n");

	it("should return the content of a section without its heading, up to the next h2/h3", () => {
		expect(extractSectionHtml(html, "erstellen")).toBe("<p>A</p>");
		expect(extractSectionHtml(html, "details")).toBe("<p>B</p>");
		expect(extractSectionHtml(html, "loeschen")).toBe("<p>C</p>");
	});

	it("should return the intro for the empty id", () => {
		expect(extractSectionHtml(html, "")).toBe("<p>Intro</p>");
		expect(extractSectionHtml('<h2 id="a">A</h2><p>x</p>', "")).toBe("");
	});

	it("should return an empty string for unknown sections", () => {
		expect(extractSectionHtml(html, "gibt-es-nicht")).toBe("");
	});

	it("should keep a complete list at the end of a section", () => {
		const html = '<h2 id="a">A</h2>\n<ul>\n<li>Eins</li>\n</ul>';
		expect(extractSectionHtml(html, "a")).toBe("<ul>\n<li>Eins</li>\n</ul>");
	});

	it("should drop the empty list item a heading inside a list leaves behind", () => {
		const html =
			'<ol>\n<li><h3 id="a">A</h3>\n<p>Text A</p>\n</li>\n<li><h3 id="b">B</h3>\n<p>Text B</p>\n</li>\n</ol>';
		expect(extractSectionHtml(html, "a")).toBe("<p>Text A</p>");
		expect(extractSectionHtml(html, "b")).toBe("<p>Text B</p>");
	});
});
