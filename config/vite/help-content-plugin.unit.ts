import { createHelpContentModules, findLocales, HelpContent } from "./help-content-plugin";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

describe("help content plugin", () => {
	let dir: string;
	const write = (path: string, content: string) => {
		mkdirSync(join(dir, path, ".."), { recursive: true });
		writeFileSync(join(dir, path), content);
	};

	beforeEach(() => {
		dir = mkdtempSync(join(tmpdir(), "help-plugin-"));
		for (const locale of ["de", "en"]) {
			write(`${locale}/_categories.yml`, "raeume:\n  title: Räume\n");
			write(
				`${locale}/raeume/a.md`,
				"---\ntitle: A\ncontext:\n  rooms.overview: ~\n---\n\nIntro\n\n## Schritt\n\n![Bild](../assets/a.png)\n"
			);
			write(`${locale}/raeume/b.md`, "---\ntitle: B\n---\n\nText B\n");
			write(`${locale}/assets/a.png`, "png");
		}
		mkdirSync(join(dir, "_drafts")); // no _categories.yml -> not a language
	});
	afterEach(() => rmSync(dir, { recursive: true, force: true }));

	it("should find the languages", () => {
		expect(findLocales(dir)).toEqual(["de", "en"]);
	});

	it("should load every language lazily", () => {
		const root = createHelpContentModules(dir).load("\0virtual:help-content")!;
		expect(root).toContain('export const defaultLocale = "de"');
		expect(root).toContain('"en": () => import("virtual:help-content/en")');
	});

	it("should keep texts and images out of the index", () => {
		const index = createHelpContentModules(dir).load("\0virtual:help-content/de")!;
		expect(index).toContain('"title":"A"');
		expect(index).toContain('"rooms.overview":null');
		expect(index).not.toContain("Text B");
		expect(index).not.toContain("a.png");
		expect(index).toContain('import("virtual:help-content/de/search")');
		expect(index).toContain('"raeume/a": () => import("virtual:help-content/de/article/raeume/a")');
	});

	it("should import tile pictures of articles as URLs in the index", () => {
		write("de/assets/rolle.png", "png");
		write("de/raeume/c.md", "---\ntitle: C\nimage: ../assets/rolle.png\n---\n\nText\n");
		const index = createHelpContentModules(dir).load("\0virtual:help-content/de")!;
		expect(index).toContain(`import image0 from ${JSON.stringify(`${join(dir, "de/assets/rolle.png")}?url`)}`);
		expect(index).toContain('"image":image0');
	});

	it("should keep blocks for other instances out of an instance's search texts", async () => {
		write("de/raeume/t.md", "---\ntitle: T\n---\n\nFür alle\n\n::: nur brb\nNur Brandenburg\n:::\n");
		const modules = createHelpContentModules(dir);
		const search = modules.load("\0virtual:help-content/de/search")!;
		expect(search).toContain('"":"Für alle"');
		expect(search).toContain('export const tenantTexts = {"raeume/t":{"":{"brb":"Nur Brandenburg"}}}');

		// the index merges the texts of the current instance
		const index = modules.load("\0virtual:help-content/de")!;
		const loader = /loadSearchTexts: (\(tenant\) => import\([^)]+\)\.then\([\s\S]*?\n {2}\}\)),/.exec(index)![1];
		const mod = await import(`data:text/javascript,${encodeURIComponent(search)}`);
		const loadSearchTexts = new Function("mod", `return ${loader.replace(/import\([^)]+\)/, "Promise.resolve(mod)")}`)(
			mod
		);
		expect((await loadSearchTexts("brb"))["raeume/t"][""]).toBe("Für alle Nur Brandenburg");
		expect((await loadSearchTexts("thr"))["raeume/t"][""]).toBe("Für alle");
	});

	it("should put the synonyms into the index", () => {
		write("de/_synonyms.yml", "bbb: [BigBlueButton]\n");
		const index = createHelpContentModules(dir).load("\0virtual:help-content/de")!;
		expect(index).toContain('synonyms: {"bbb":["BigBlueButton"]}');
	});

	it("should put the plain texts into the search module", () => {
		const search = createHelpContentModules(dir).load("\0virtual:help-content/de/search")!;
		expect(search).toContain('"raeume/b":{"":"Text B"}');
		expect(search).not.toContain("<p>");
	});

	it("should import only the images of the article in its module", () => {
		const modules = createHelpContentModules(dir);
		const a = modules.load("\0virtual:help-content/de/article/raeume/a")!;
		const b = modules.load("\0virtual:help-content/de/article/raeume/b")!;
		expect(a).toContain(`import asset0 from ${JSON.stringify(`${join(dir, "de/assets/a.png")}?url`)}`);
		expect(a).toContain("@help-asset:");
		expect(b).not.toContain("import ");
		expect(b).toContain("Text B");
	});

	it("should map images a translation takes from the German folder", () => {
		write("en/raeume/c.md", "---\ntitle: C\n---\n\n![Bild](../../de/assets/a.png)\n");
		const article = createHelpContentModules(dir).load("\0virtual:help-content/en/article/raeume/c")!;
		expect(article).toContain('"../de/assets/a.png": asset0');
		expect(article).toContain("@help-asset:../de/assets/a.png");
	});

	it("should resolve images whose file name contains spaces", () => {
		write("de/assets/mit leerzeichen.png", "png");
		write("de/raeume/c.md", "---\ntitle: C\n---\n\n![Bild](<../assets/mit leerzeichen.png>)\n");
		const code = createHelpContentModules(dir).load("\0virtual:help-content/de/article/raeume/c")!;
		// run the module: imports become fixed URLs, "export default" becomes the return value
		const body = code
			.replace(/import (asset\d+) from .*;/g, (_, name) => `const ${name} = "/bundled/${name}.png";`)
			.replace("export default", "return");
		const html = new Function(body)() as string;
		expect(html).toContain('src="/bundled/asset0.png"');
		expect(html).not.toContain("@help-asset:");
	});

	describe("fallback to the default language", () => {
		beforeEach(() => {
			rmSync(join(dir, "en/raeume/b.md")); // not translated
			write("de/raeume/b.md", "---\ntitle: B\ncontext:\n  room.members: ~\n  room.settings: ~\n---\n\nText B\n");
			write(
				"en/raeume/a.md",
				"---\ntitle: A (en)\ntranslation: machine\ncontext:\n  rooms.overview: ~\n  room.members: ~\n---\n\nIntro en\n\n## Step\n"
			);
			write("de/_categories.yml", "raeume:\n  title: Räume\nverwaltung:\n  title: Verwaltung\n");
			write("de/verwaltung/v.md", "---\ntitle: V\n---\n\nNur deutsch\n");
		});

		const index = () => createHelpContentModules(dir).load("\0virtual:help-content/en")!;

		it("should add untranslated articles from the default language, marked as fallback", () => {
			expect(index()).toContain('"title":"A (en)"');
			expect(index()).toMatch(/"id":"raeume\/b".*"fallbackLocale":"de"/);
			expect(index()).not.toMatch(/"id":"raeume\/a"[^}]*"fallbackLocale"/);
		});

		it("should mark machine translations", () => {
			expect(index()).toMatch(/"id":"raeume\/a"[^]*?"machineTranslated":true/);
			expect(index()).not.toMatch(/"id":"raeume\/b"[^]*?"machineTranslated"/);
		});

		it("should reuse the article chunk of the default language", () => {
			expect(index()).toContain('"raeume/b": () => import("virtual:help-content/de/article/raeume/b")');
			expect(index()).toContain('"raeume/a": () => import("virtual:help-content/en/article/raeume/a")');
		});

		it("should prefer context keys of the translated articles", () => {
			expect(index()).toMatch(/"id":"raeume\/b".*"context":\{"room.settings":null\}/);
			expect(index()).toMatch(/"id":"raeume\/a".*"room.members":null/);
		});

		it("should add categories that only exist in the default language", () => {
			expect(index()).toContain('{"id":"verwaltung","title":"Verwaltung"');
			expect(index()).toMatch(/"id":"verwaltung"[^}]*"fallbackLocale":"de"/);
		});

		it("should make fallback articles searchable", () => {
			expect(createHelpContentModules(dir).load("\0virtual:help-content/en/search")).toContain("Nur deutsch");
		});

		it("should not change the default language", () => {
			expect(createHelpContentModules(dir).load("\0virtual:help-content/de")).not.toContain("fallbackLocale");
		});
	});

	it("should put the feature requirements into the index for every language", () => {
		write("_features.yml", "categories:\n  raeume: [FEATURE_A]\nsections:\n  raeume/a#schritt: [FEATURE_B]\n");
		const modules = createHelpContentModules(dir);
		for (const locale of ["de", "en"]) {
			const index = modules.load(`\0virtual:help-content/${locale}`)!;
			expect(index).toContain('"requires":["FEATURE_A"]');
			expect(index).toContain('{"id":"schritt","title":"Schritt","level":2,"requires":["FEATURE_B"]}');
		}
	});

	it("should take the role landings of the default language when a translation has none", () => {
		write("de/_start.yml", "landing:\n  teacher:\n    title: Für Lehrkräfte\n    categories: [raeume]\n");
		const index = createHelpContentModules(dir).load("\0virtual:help-content/en")!;
		expect(index).toContain('"landing":{"teacher":{"title":"Für Lehrkräfte"');
	});

	it("should ignore other modules", () => {
		expect(createHelpContentModules(dir).load("/src/main.ts")).toBeUndefined();
	});

	it("should keep the dev server running when a file vanishes while it is being read", () => {
		const handlers: Record<string, (file: string) => void> = {};
		const warn = vi.fn();
		const server = {
			config: { logger: { warn } },
			watcher: { add: vi.fn(), on: (event: string, handler: (file: string) => void) => (handlers[event] = handler) },
			moduleGraph: { idToModuleMap: new Map() },
			ws: { send: vi.fn() },
		};
		const plugin = HelpContent({ contentDir: dir });
		(plugin.configureServer as (s: unknown) => void)(server);

		// listed by the directory scan, gone when it is read: what a bulk delete looks like to the watcher
		symlinkSync(join(dir, "does-not-exist.md"), join(dir, "de/raeume/c.md"));

		expect(() => handlers.unlink(join(dir, "de/raeume/c.md"))).not.toThrow();
		expect(warn).toHaveBeenCalledWith(expect.stringContaining("could not read the help content"));
		expect(server.ws.send).toHaveBeenCalledWith({ type: "full-reload" });
	});
});
