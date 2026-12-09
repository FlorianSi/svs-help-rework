import { type HelpFeatureState, isHelpAvailable, removeSections } from "./help-features";

describe("help features", () => {
	const state = (overrides: Partial<HelpFeatureState> = {}): HelpFeatureState => ({
		flags: { FEATURE_ON: true, FEATURE_OFF: false },
		schoolFeatures: new Set(["videoconference"]),
		canEnableSchoolFeatures: false,
		...overrides,
	});

	describe("isHelpAvailable", () => {
		it("should show help without requirements", () => {
			expect(isHelpAvailable(undefined, state())).toBe(true);
			expect(isHelpAvailable([], state())).toBe(true);
		});

		it("should follow the server flags", () => {
			expect(isHelpAvailable(["FEATURE_ON"], state())).toBe(true);
			expect(isHelpAvailable(["FEATURE_OFF"], state())).toBe(false);
			expect(isHelpAvailable(["FEATURE_UNKNOWN"], state())).toBe(false);
		});

		it("should support negated flags", () => {
			expect(isHelpAvailable(["!FEATURE_OFF"], state())).toBe(true);
			expect(isHelpAvailable(["!FEATURE_ON"], state())).toBe(false);
		});

		it("should need every requirement", () => {
			expect(isHelpAvailable(["FEATURE_ON", "FEATURE_OFF"], state())).toBe(false);
			expect(isHelpAvailable(["FEATURE_ON", "school:videoconference"], state())).toBe(true);
		});

		it("should follow the features of the user's school", () => {
			expect(isHelpAvailable(["school:videoconference"], state())).toBe(true);
			expect(isHelpAvailable(["school:aiTutor"], state())).toBe(false);
		});

		it("should show help about school features to admins, who can switch them on", () => {
			expect(isHelpAvailable(["school:aiTutor"], state({ canEnableSchoolFeatures: true }))).toBe(true);
		});

		it("should show help about school features when the school is not known (not signed in)", () => {
			expect(isHelpAvailable(["school:aiTutor"], state({ schoolFeatures: undefined }))).toBe(true);
		});
	});

	describe("removeSections", () => {
		const html = [
			"<p>Intro</p>",
			'<h2 id="a">A</h2><p>Text A</p>',
			'<h3 id="a1">A1</h3><p>Text A1</p>',
			'<h2 id="b">B</h2><p>Text B</p>',
		].join("");

		it("should leave the HTML alone without sections to remove", () => {
			expect(removeSections(html, [])).toBe(html);
		});

		it("should remove a section with its sub sections up to the next heading of the same level", () => {
			const out = removeSections(html, ["a"]);
			expect(out).not.toContain("Text A");
			expect(out).not.toContain("A1");
			expect(out).toContain("<p>Intro</p>");
			expect(out).toContain('<h2 id="b">B</h2><p>Text B</p>');
		});

		it("should remove only a sub section", () => {
			const out = removeSections(html, ["a1"]);
			expect(out).toContain("Text A</p>");
			expect(out).not.toContain("Text A1");
			expect(out).toContain("Text B");
		});

		it("should stay within the container of the heading, e.g. a callout", () => {
			const quoted = '<blockquote><h2 id="q">Q</h2><p>In Q</p></blockquote><p>Danach</p>';
			const out = removeSections(quoted, ["q"]);
			expect(out).toBe("<blockquote></blockquote><p>Danach</p>");
		});

		it("should drop the list item of a heading inside a list", () => {
			const list = '<ol><li><h2 id="x">X</h2><p>In X</p></li><li><p>Weiter</p></li></ol>';
			expect(removeSections(list, ["x"])).toBe("<ol><li><p>Weiter</p></li></ol>");
		});

		it("should ignore unknown ids", () => {
			expect(removeSections(html, ["gibt-es-nicht"])).toBe(html);
		});
	});
});
