import { convertConfluenceExport } from "./confluence-import.mjs";
import {
	loadHelpContent,
	readKnownFeatureNames,
	sectionRequirements,
	slugify,
	validateHelpContent,
} from "./help-content.mjs";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";

describe("help content pipeline", () => {
	describe("repository content", () => {
		// guards the real content in content/help – broken links or context keys fail the unit tests
		it("should be valid", () => {
			const { errors } = validateHelpContent(loadHelpContent());
			expect(errors).toEqual([]);
		});

		it("should define the context keys used in the code", () => {
			const content = loadHelpContent();
			const keys = content.articles.flatMap((a: { context: Record<string, unknown> }) => Object.keys(a.context));
			expect(keys).toEqual(expect.arrayContaining(["rooms.overview", "room.members.roles", "room.invitation-link"]));
		});
	});

	describe("slugify", () => {
		it("should create German friendly anchors", () => {
			expect(slugify("Räume & Größe anlegen")).toBe("raeume-groesse-anlegen");
		});
	});

	describe("Markdown parsing", () => {
		// hand-written sample articles covering all Markdown features
		const content = loadHelpContent({ contentDir: join(__dirname, "__fixtures__/content") });
		const article = (id: string) => content.articles.find((a: { id: string }) => a.id === id);

		it("should split articles into sections with stable anchors", () => {
			expect(article("erste-schritte/anmelden").sections.map((s: { id: string }) => s.id)).toContain("schul-login");
		});

		it("should resolve snippets and render callouts", () => {
			const html = article("raeume/mitglieder-verwalten").html;
			expect(html).toContain('class="help-callout help-callout--important"');
			expect(html).not.toContain("include:");
		});

		it("should rewrite relative Markdown links to help routes", () => {
			expect(article("erste-schritte/passwort-zuruecksetzen").html).toContain(
				'href="/help/articles/verwaltung/nutzer-verwalten#passwort-zuruecksetzen"'
			);
		});

		it("should collect referenced images as assets", () => {
			const raum = article("raeume/raum-anlegen");
			expect(raum.assets).toHaveLength(1);
			expect(raum.html).toContain('src="@help-asset:assets/raum-erstellen.svg"');
		});
	});

	describe("images", () => {
		let dir: string;
		beforeEach(() => {
			dir = mkdtempSync(join(tmpdir(), "help-images-"));
			mkdirSync(join(dir, "de/demo"), { recursive: true });
			mkdirSync(join(dir, "de/assets"));
			writeFileSync(join(dir, "de/_categories.yml"), "demo:\n  title: Demo\n");
			writeFileSync(
				join(dir, "de/assets/knopf.theme.svg"),
				'<?xml version="1.0"?>\n<!-- Quelle -->\n<svg viewBox="0 0 10 10"><rect class="help-svg-primary" width="10" height="10"/></svg>'
			);
			writeFileSync(
				join(dir, "de/demo/bilder.md"),
				'---\ntitle: Bilder\n---\n\n![Schaltfläche "Erstellen"](../assets/knopf.theme.svg)\n\n![Fehlt](../assets/fehlt.png)\n\n![](<../assets/ohne klammer.png)\n\n> \\[!NOTE\\]\n> Escaped\n'
			);
		});
		afterEach(() => rmSync(dir, { recursive: true, force: true }));

		it("should inline themeable SVGs with an accessible name", () => {
			const [article] = loadHelpContent({ contentDir: dir }).articles;
			expect(article.html).toContain(
				'<svg class="help-themed-svg" role="img" aria-label="Schaltfläche &quot;Erstellen&quot;" viewBox="0 0 10 10">'
			);
			expect(article.html).not.toContain("<?xml");
			expect(article.html).not.toContain("Quelle");
			expect(article.assets).toHaveLength(0);
		});

		it("should report referenced images that do not exist", () => {
			const { errors } = validateHelpContent(loadHelpContent({ contentDir: dir }));
			expect(errors).toEqual([
				expect.stringContaining("schließende spitze Klammer fehlt"),
				expect.stringContaining("Datei nicht gefunden: ../assets/fehlt.png"),
				expect.stringContaining("Hinweis-Markierung [!NOTE] wird als Text angezeigt"),
			]);
		});
	});

	describe("side by side and inline symbols", () => {
		let dir: string;
		/** just the PNG header, enough for readImageSize */
		const png = (width: number, height: number) => {
			const b = Buffer.alloc(24);
			b.write("\x89PNG\r\n\x1a\n", 0, "latin1");
			b.writeUInt32BE(width, 16);
			b.writeUInt32BE(height, 20);
			return b;
		};
		beforeEach(() => {
			dir = mkdtempSync(join(tmpdir(), "help-sbs-"));
			mkdirSync(join(dir, "de/demo"), { recursive: true });
			mkdirSync(join(dir, "de/assets"));
			writeFileSync(join(dir, "de/_categories.yml"), "demo:\n  title: Demo\n");
			writeFileSync(join(dir, "de/assets/shot.png"), png(800, 500));
			writeFileSync(join(dir, "de/assets/icon.png"), png(24, 24));
		});
		afterEach(() => rmSync(dir, { recursive: true, force: true }));
		const html = (body: string) => {
			writeFileSync(join(dir, "de/demo/a.md"), `---\ntitle: A\n---\n\n${body}\n`);
			return loadHelpContent({ contentDir: dir }).articles[0].html as string;
		};

		it("should put each step next to its screenshot", () => {
			const out = html(
				"::: nebeneinander\n1. Erst klicken\n\n   ![Dialog](../assets/shot.png)\n\n2. Fertig\n:::\n\nDanach"
			);
			expect(out).toContain('<div class="help-sbs"><ol>');
			expect(out).toMatch(
				/<li><div class="help-sbs-row"><div class="help-sbs-text"><p>Erst klicken<\/p>\s*<\/div><div class="help-sbs-media"><p><img[^>]*alt="Dialog"/
			);
			expect(out).toContain("<li><p>Fertig</p>");
			expect(out).toContain("<p>Danach</p>");
		});

		it("should resolve images, links and callouts inside raw HTML tables", () => {
			const out = html(
				'<table><tr><td><img src="../assets/shot.png" alt="Tabelle"><a href="a.md">A</a><blockquote><p>[!NOTE]</p><p>Hinweis</p></blockquote></td></tr></table>'
			);
			expect(out).toMatch(/^<div class="help-table"><table>/);
			expect(out).toMatch(/<img src="@help-asset:assets\/shot\.png" alt="Tabelle" width="800" height="500"/);
			expect(out).toContain('href="/help/articles/demo/a"');
			expect(out).toContain('<div class="help-callout help-callout--note"');
			expect(out).not.toContain("[!NOTE]");
		});

		it("should not bundle files outside the help content", () => {
			const secret = `${basename(dir)}-geheim.env`; // next to the content folder, not in it
			writeFileSync(join(dir, "..", secret), "SECRET=1");
			const out = html(`![x](../../../${secret}) [y](../../../${secret})`);
			rmSync(join(dir, "..", secret));
			expect(out).not.toContain("@help-asset:");
			const { errors } = validateHelpContent(loadHelpContent({ contentDir: join(dir) }));
			expect(errors).toEqual(expect.arrayContaining([expect.stringContaining("außerhalb von content/help")]));
		});

		it("should keep the start number of a list", () => {
			expect(html("::: nebeneinander\n3. Drei\n4. Vier\n:::")).toContain('<ol start="3">');
		});

		it("should mark small images as symbols in the line of text", () => {
			const out = html("Klicke auf ![Stift](../assets/icon.png) und dann\n\n![Dialog](../assets/shot.png)");
			expect(out).toMatch(/<img[^>]*alt="Stift"[^>]*class="help-inline-icon"/);
			expect(out).not.toMatch(/<img[^>]*alt="Dialog"[^>]*help-inline-icon/);
		});
	});

	describe("synonyms", () => {
		let dir: string;
		beforeEach(() => {
			dir = mkdtempSync(join(tmpdir(), "help-synonyms-"));
			mkdirSync(join(dir, "de"), { recursive: true });
			writeFileSync(join(dir, "de/_categories.yml"), "demo:\n  title: Demo\n");
		});
		afterEach(() => rmSync(dir, { recursive: true, force: true }));

		it("should read word lists and accept a single word", () => {
			writeFileSync(join(dir, "de/_synonyms.yml"), "bbb: [BigBlueButton, Videokonferenz]\npw: Passwort\n");
			expect(loadHelpContent({ contentDir: dir }).synonyms).toEqual({
				bbb: ["BigBlueButton", "Videokonferenz"],
				pw: ["Passwort"],
			});
		});

		it("should warn about skipped heading levels", () => {
			mkdirSync(join(dir, "de/demo"), { recursive: true });
			writeFileSync(join(dir, "de/demo/a.md"), "---\ntitle: A\ndescription: D\n---\n\n### Zu tief\n");
			const { warnings } = validateHelpContent(loadHelpContent({ contentDir: dir }));
			expect(warnings).toEqual([expect.stringContaining("springt von Ebene 1 auf 3")]);
		});

		it("should report entries without words", () => {
			writeFileSync(join(dir, "de/_synonyms.yml"), "leer: []\nzahl: [1]\n");
			const { errors } = validateHelpContent(loadHelpContent({ contentDir: dir }));
			expect(errors).toEqual([expect.stringContaining('"leer"'), expect.stringContaining('"zahl"')]);
		});
	});

	describe("content model of the start page", () => {
		let dir: string;
		beforeEach(() => {
			dir = mkdtempSync(join(tmpdir(), "help-model-"));
			mkdirSync(join(dir, "de/demo"), { recursive: true });
			mkdirSync(join(dir, "de/probleme-beheben"), { recursive: true });
			writeFileSync(join(dir, "de/_categories.yml"), "demo:\n  title: Demo\n  group: unterricht\n");
			writeFileSync(join(dir, "de/demo/b.md"), "---\ntitle: B\ndescription: D\n---\n\n## Teil {#teil}\n\nText\n");
			writeFileSync(join(dir, "de/probleme-beheben/p.md"), "---\ntitle: P\ndescription: D\n---\n\nText\n");
		});
		afterEach(() => rmSync(dir, { recursive: true, force: true }));
		const load = () => loadHelpContent({ contentDir: dir });
		const write = (file: string, text: string) => writeFileSync(join(dir, "de", file), text);

		it("should read type, time, prerequisites, related and tenants from the frontmatter", () => {
			write(
				"demo/a.md",
				"---\ntitle: A\ndescription: D\ntype: anleitung\ntime: 2 Min.\nprerequisites: [Rolle Lehrkraft]\nrelated: [demo/b]\ntenants: [brb, thr]\n---\n\nText\n"
			);
			const a = load().articles.find((x: { id: string }) => x.id === "demo/a");
			expect(a).toMatchObject({
				type: "anleitung",
				time: "2 Min.",
				prerequisites: ["Rolle Lehrkraft"],
				related: ["demo/b"],
				tenants: ["brb", "thr"],
			});
		});

		it("should derive the type from the category and treat 'all' as no limit", () => {
			write("demo/a.md", "---\ntitle: A\ndescription: D\ntenants: [all]\n---\n\nText\n");
			const { articles } = load();
			expect(articles.find((x: { id: string }) => x.id === "probleme-beheben/p").type).toBe("problemloesung");
			expect(articles.find((x: { id: string }) => x.id === "demo/a")).toMatchObject({ type: null, tenants: [] });
		});

		it("should mark blocks for some instances", () => {
			write("demo/a.md", "---\ntitle: A\ndescription: D\n---\n\n::: nur brb thr\nNur hier\n:::\n\nFür alle\n");
			const a = load().articles.find((x: { id: string }) => x.id === "demo/a");
			expect(a.html).toContain('<div class="help-tenant" data-tenants="brb thr"><p>Nur hier</p>');
			expect(a.tenantBlocks).toEqual(["brb", "thr"]);
		});

		it("should keep the text of instance blocks apart for the search", () => {
			write(
				"demo/a.md",
				"---\ntitle: A\ndescription: D\n---\n\nFür alle\n\n::: nur brb thr\n> [!NOTE] Hinweis\n\nNur hier\n:::\n\nSchluss\n"
			);
			const [intro] = load().articles.find((x: { id: string }) => x.id === "demo/a").sections;
			expect(intro.text).toBe("Für alle\nSchluss");
			expect(intro.tenantTexts.brb).toContain("Nur hier");
			expect(intro.tenantTexts.thr).toContain("Hinweis");
		});

		it("should warn about unknown types and instances", () => {
			write("demo/a.md", "---\ntitle: A\ndescription: D\ntype: roman\ntenants: [bayern]\n---\n\nText\n");
			const { warnings } = validateHelpContent(load());
			expect(warnings).toEqual(
				expect.arrayContaining([expect.stringContaining('Typ "roman"'), expect.stringContaining('Instanz "bayern"')])
			);
		});

		it("should report related articles that do not exist", () => {
			write("demo/a.md", "---\ntitle: A\ndescription: D\nrelated: [demo/fehlt]\n---\n\nText\n");
			expect(validateHelpContent(load()).errors).toEqual([expect.stringContaining('"demo/fehlt"')]);
		});

		it("should read groups and shortcuts and check their links", () => {
			write(
				"_start.yml",
				"groups:\n  unterricht: { title: Unterricht, roles: [teacher] }\npopular:\n  all:\n    - { ref: demo/b#teil, label: Teil }\n    - { ref: demo/b#fehlt, label: Fehlt }\n"
			);
			const content = load();
			expect(content.categories[0].group).toBe("unterricht");
			expect(content.start.groups).toEqual([
				{ id: "unterricht", title: "Unterricht", description: "", roles: ["teacher"] },
			]);
			expect(validateHelpContent(content).errors).toEqual([expect.stringContaining('"demo/b#fehlt"')]);
		});

		it("should report unknown groups", () => {
			write("_categories.yml", "demo:\n  title: Demo\n  group: freizeit\n");
			expect(validateHelpContent(load()).errors).toEqual([expect.stringContaining('Gruppe "freizeit"')]);
		});

		it("should read problem solvers and check questions and solutions", () => {
			write(
				"_guides.yml",
				[
					"login:",
					"  title: Login klappt nicht?",
					"  nodes:",
					"    start:",
					"      question: Was?",
					"      options:",
					"        - { label: Weiter, next: zwei }",
					"        - { label: Lösung, ref: demo/b#teil, hint: Tipp }",
					"        - { label: Kaputt, next: fehlt }",
					"        - { label: Leer }",
					"    zwei:",
					"      question: Und?",
					"      options:",
					"        - { label: Fehlt, ref: demo/x }",
				].join("\n")
			);
			const content = load();
			expect(content.guides[0].nodes.start.options[1]).toEqual({ label: "Lösung", ref: "demo/b#teil", hint: "Tipp" });
			const { errors } = validateHelpContent(content);
			expect(errors).toEqual([
				expect.stringContaining('fehlende Frage "fehlt"'),
				expect.stringContaining("„Leer“ braucht next oder ref"),
				expect.stringContaining('"demo/x"'),
			]);
		});
	});

	describe("validation with fallback language", () => {
		let dir: string;
		beforeEach(() => {
			dir = mkdtempSync(join(tmpdir(), "help-fallback-"));
			for (const locale of ["de", "en"]) {
				mkdirSync(join(dir, locale, "demo"), { recursive: true });
				writeFileSync(join(dir, locale, "_categories.yml"), "demo:\n  title: Demo\n");
			}
			writeFileSync(join(dir, "de/demo/a.md"), "---\ntitle: A\nupdated: 2026-12-01\n---\n\n## Schritt eins\n\nText\n");
			writeFileSync(join(dir, "de/demo/b.md"), "---\ntitle: B\n---\n\n[A](a.md#schritt-eins)\n");
			// a is translated with a different heading, b is not translated
			writeFileSync(
				join(dir, "en/demo/a.md"),
				"---\ntitle: A\nupdated: 2026-11-01\ntranslation: maschine\n---\n\n## Step one\n\n[B](b.md)\n"
			);
		});
		afterEach(() => rmSync(dir, { recursive: true, force: true }));

		const validate = () =>
			validateHelpContent(
				loadHelpContent({ contentDir: dir, locale: "en" }),
				loadHelpContent({ contentDir: dir, locale: "de" })
			);

		it("should accept links to articles that are only available in the default language", () => {
			expect(validate().errors).toEqual([]);
		});

		it("should warn when an untranslated article links to an anchor the translation lacks", () => {
			expect(validate().warnings).toEqual(
				expect.arrayContaining([
					expect.stringContaining('demo/a.md: Abschnitt "#schritt-eins" fehlt in der Übersetzung'),
				])
			);
		});

		it("should warn about translations older than the original", () => {
			expect(validate().warnings).toEqual(
				expect.arrayContaining([expect.stringContaining("ist älter als die deutsche Fassung (2026-12-01)")])
			);
		});

		it("should warn about unknown translation values", () => {
			expect(validate().warnings).toEqual(
				expect.arrayContaining([expect.stringContaining('unbekannter Wert für translation "maschine"')])
			);
		});

		it("should report the link without fallback", () => {
			expect(validateHelpContent(loadHelpContent({ contentDir: dir, locale: "en" })).errors).toEqual([
				expect.stringContaining('Link auf nicht vorhandenen Artikel "demo/b"'),
			]);
		});
	});

	describe("Confluence import", () => {
		let dir: string;
		beforeEach(() => {
			dir = mkdtempSync(join(tmpdir(), "help-import-"));
		});
		afterEach(() => rmSync(dir, { recursive: true, force: true }));

		it("should not copy files from outside the export", () => {
			const exportDir = join(dir, "export");
			mkdirSync(exportDir);
			writeFileSync(join(dir, "geheim.txt"), "secret");
			writeFileSync(
				join(exportDir, "Seite_77.html"),
				'<html><head><title>Raum : Seite</title></head><body><div id="breadcrumb-section"><ol><li>Raum</li></ol></div><div id="main-content"><p><img src="../geheim.txt"><a href="attachments/../../geheim.txt">x</a></p></div></body></html>'
			);
			const outDir = join(dir, "de");
			convertConfluenceExport({ exportDir, outDir, date: "2026-01-01" });
			const all = readdirSync(outDir, { recursive: true }).map(String);
			expect(all.some((f) => f.includes("geheim"))).toBe(false);
		});

		it("should link to articles imported earlier by their Confluence page id", () => {
			const outDir = join(dir, "de");
			mkdirSync(join(outDir, "alt"), { recursive: true });
			writeFileSync(
				join(outDir, "alt/vorhanden.md"),
				'---\ntitle: Vorhanden\nsource:\n  system: confluence\n  pageId: "4242"\n---\n\nText\n'
			);
			convertConfluenceExport({
				exportDir: join(__dirname, "__fixtures__/confluence-export"),
				outDir,
				baseUrl: "https://docs.example.org",
				date: "2026-01-01",
			});
			const md = readFileSync(join(outDir, "lernen-im-team/teams-erstellen.md"), "utf8");
			expect(md).toContain("](../alt/vorhanden.md)");
		});

		it("should convert an HTML space export into valid help content", () => {
			const outDir = join(dir, "de");
			const result = convertConfluenceExport({
				exportDir: join(__dirname, "__fixtures__/confluence-export"),
				outDir,
				date: "2026-01-01",
			});

			expect(result.written).toBe(2);
			const md = readFileSync(join(outDir, "lernen-im-team/teams-erstellen.md"), "utf8");
			expect(md).toContain("title: Teams erstellen");
			expect(md).toContain('pageId: "1002"');
			expect(md).toContain("## Team anlegen");
			expect(md).toContain("> [!WARNING]");
			// also callouts inside list items keep an unescaped marker
			expect(md).toMatch(/^3\. > \[!\w+\]\n/m);
			expect(md).not.toContain("\\[!");
			expect(md).toContain("| Rolle | Darf |");
			expect(md).toContain("### Was ist ein Team?");
			expect(md).toContain("](../assets/1002/screenshot.png)");
			expect(md).not.toContain("Inhaltsverzeichnis");

			const overview = readFileSync(join(outDir, "lernen-im-team/uebersicht.md"), "utf8");
			expect(overview).toContain("[Teams erstellen](teams-erstellen.md)");

			const { errors } = validateHelpContent(loadHelpContent({ contentDir: dir }));
			expect(errors).toEqual([]);
		});

		it("should leave an existing article and its images alone without --overwrite", () => {
			const outDir = join(dir, "de");
			const options = { exportDir: join(__dirname, "__fixtures__/confluence-export"), outDir, date: "2026-01-01" };
			convertConfluenceExport(options);
			const image = join(outDir, "assets/1002/screenshot.png");
			writeFileSync(image, "curated");

			const result = convertConfluenceExport(options);

			expect(result.written).toBe(0);
			expect(readFileSync(image, "utf8")).toBe("curated");
		});
	});
});

describe("decodeTinyLink", () => {
	it("should decode Confluence short links to page ids", async () => {
		const { decodeTinyLink } = await import("./confluence-import.mjs");
		expect(decodeTinyLink("VoAkE")).toBe("270827606");
		expect(decodeTinyLink("6gthFg")).toBe("375458794");
	});

	describe("feature rules and role landings", () => {
		let dir: string;
		const known = { flags: new Set(["FEATURE_A", "FEATURE_B"]), schoolFeatures: new Set(["videoconference"]) };
		beforeEach(() => {
			dir = mkdtempSync(join(tmpdir(), "help-features-"));
			mkdirSync(join(dir, "de/demo"), { recursive: true });
			writeFileSync(join(dir, "de/_categories.yml"), "demo:\n  title: Demo\n");
			writeFileSync(
				join(dir, "de/demo/a.md"),
				"---\ntitle: A\ndescription: D\n---\n\nIntro\n\n## Eins {#eins}\n\nText\n\n### Teil {#teil}\n\nMehr\n\n## Zwei {#zwei}\n\nEnde\n"
			);
		});
		afterEach(() => rmSync(dir, { recursive: true, force: true }));
		const load = () => loadHelpContent({ contentDir: dir });
		const rules = (yaml: string) => writeFileSync(join(dir, "_features.yml"), yaml);

		it("should attach the requirements to categories, articles and sections", () => {
			rules(
				"categories:\n  demo: [FEATURE_A]\narticles:\n  demo/a: [school:videoconference]\nsections:\n  demo/a#eins: [FEATURE_B]\n"
			);
			const content = load();
			expect(content.categories[0].requires).toEqual(["FEATURE_A"]);
			const a = content.articles[0];
			expect(a.requires).toEqual(["school:videoconference"]);
			expect(a.sections.map((s: { id: string; requires?: string[] }) => [s.id, s.requires])).toEqual([
				["", undefined],
				["eins", ["FEATURE_B"]],
				["teil", ["FEATURE_B"]],
				["zwei", undefined],
			]);
			expect(validateHelpContent(content, undefined, known).errors).toEqual([]);
		});

		it("should let sub sections inherit the requirements of their section", () => {
			const sections = [
				{ id: "a", level: 2 },
				{ id: "a1", level: 3 },
				{ id: "b", level: 2 },
				{ id: "b1", level: 3 },
			];
			const result = sectionRequirements(sections, "x", { "x#a": ["FEATURE_A"], "x#b1": ["FEATURE_B"] });
			expect(Object.fromEntries(result)).toEqual({ a: ["FEATURE_A"], a1: ["FEATURE_A"], b1: ["FEATURE_B"] });
		});

		it("should report unknown flags, school features, articles and anchors", () => {
			rules(
				"categories:\n  gibts-nicht: [FEATURE_A]\narticles:\n  demo/a: [FEATURE_TIPPFEHLER, school:zauberei]\nsections:\n  demo/a#fehlt: [FEATURE_A]\n  demo/a: [FEATURE_A]\n"
			);
			const { errors } = validateHelpContent(load(), undefined, known);
			expect(errors).toEqual(
				expect.arrayContaining([
					expect.stringContaining("categories.gibts-nicht: unbekannte Kategorie"),
					expect.stringContaining('unbekanntes Feature-Flag "FEATURE_TIPPFEHLER"'),
					expect.stringContaining('unbekannte Schul-Funktion "zauberei"'),
					expect.stringContaining('sections.demo/a#fehlt: nicht vorhandener Abschnitt "demo/a#fehlt"'),
					expect.stringContaining("sections.demo/a: Abschnitt fehlt"),
				])
			);
		});

		it("should reject requirements in the wrong form", () => {
			rules("articles:\n  demo/a: [feature_a, 'school:']\nunsinn: {}\n");
			const { errors } = validateHelpContent(load(), undefined, known);
			expect(errors).toEqual(
				expect.arrayContaining([
					expect.stringContaining('ungültige Bedingung "feature_a"'),
					expect.stringContaining('ungültige Bedingung "school:"'),
					expect.stringContaining('unbekannter Abschnitt "unsinn"'),
				])
			);
		});

		it("should check the rules only once, with the default language", () => {
			rules("articles:\n  demo/a: [FEATURE_TIPPFEHLER]\n");
			const content = load();
			expect(validateHelpContent(content, content, known).errors).toEqual([]);
		});

		it("should know the flags of the env store and the school features of the API", () => {
			const names = readKnownFeatureNames();
			expect(names.flags.has("FEATURE_VIDEOCONFERENCE_ENABLED")).toBe(true);
			expect(names.schoolFeatures.has("videoconference")).toBe(true);
		});

		it("should read the landing of a role and check it", () => {
			writeFileSync(
				join(dir, "de/_start.yml"),
				"landing:\n  teacher:\n    title: Für Lehrkräfte\n    text: Alles\n    start: demo/a\n    categories: [demo]\n  gast:\n    title: X\n    start: demo/fehlt\n    categories: [nix]\n"
			);
			const content = load();
			expect(content.start.landing.teacher).toEqual({
				title: "Für Lehrkräfte",
				text: "Alles",
				start: "demo/a",
				categories: ["demo"],
			});
			const { errors } = validateHelpContent(content, undefined, known);
			expect(errors).toEqual([
				"_start.yml: landing.gast: unbekannte Rolle",
				'_start.yml: landing.gast: start verweist auf nicht vorhandener Artikel "demo/fehlt"',
				'_start.yml: landing.gast: unbekannte Kategorie "nix"',
			]);
		});
	});
});
