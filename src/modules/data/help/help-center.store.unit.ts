import { useHelpCenterStore } from "./help-center.store";
import type { HelpContentSource } from "./types";
import { createTestAppStore, createTestAppStoreWithRole, helpTestContent } from "@@/tests/test-utils";
import { RoleName } from "@api-server";
import { useAppStore, useSchoolStore } from "@data-app";
import { useEnvStore } from "@data-env";
import { createPinia, setActivePinia } from "pinia";

vi.mock("./help-content.loader", () => ({
	loadHelpContentModule: vi.fn(async (locale: string) => helpTestContent(locale)),
}));

describe("useHelpCenterStore", () => {
	const setup = async (role: RoleName = RoleName.TEACHER) => {
		setActivePinia(createPinia());
		createTestAppStoreWithRole(role);
		const store = useHelpCenterStore();
		await store.ensureLoaded();
		return store;
	};
	const source = (store: ReturnType<typeof useHelpCenterStore>) => store.content as HelpContentSource;

	beforeEach(async () => {
		const { loadHelpContentModule } = await import("./help-content.loader");
		vi.mocked(loadHelpContentModule).mockClear();
	});

	it("should load the index once", async () => {
		const store = await setup();
		const { loadHelpContentModule } = await import("./help-content.loader");
		await store.ensureLoaded();
		expect(loadHelpContentModule).toHaveBeenCalledTimes(1);
		expect(store.articles).toHaveLength(3);
		expect(store.categories.map((c) => c.id)).toEqual(["raeume", "verwaltung"]);
	});

	it("should load the index of the user's language", async () => {
		setActivePinia(createPinia());
		createTestAppStore({ me: { language: "en" as never } });
		const { loadHelpContentModule } = await import("./help-content.loader");
		await useHelpCenterStore().ensureLoaded();
		expect(loadHelpContentModule).toHaveBeenCalledWith("en");
	});

	describe("lazy loading", () => {
		it("should not load search texts or article HTML with the index", async () => {
			const store = await setup();
			expect(source(store).loadSearchTexts).not.toHaveBeenCalled();
			expect(source(store).loadArticleHtml).not.toHaveBeenCalled();
			expect(store.isSearchReady).toBe(false);
			expect(store.search("raum")).toEqual([]);
		});

		it("should load the search texts once on ensureSearch", async () => {
			const store = await setup();
			await Promise.all([store.ensureSearch(), store.ensureSearch()]);
			expect(source(store).loadSearchTexts).toHaveBeenCalledTimes(1);
			expect(store.search("raum")[0].article.id).toBe("raeume/raum-anlegen");
		});

		it("should load the HTML of an article once", async () => {
			const store = await setup();
			expect(store.getArticleHtml("raeume/raum-anlegen")).toBeUndefined();
			await Promise.all([store.loadArticle("raeume/raum-anlegen"), store.loadArticle("raeume/raum-anlegen")]);
			await store.loadArticle("raeume/raum-anlegen");
			expect(source(store).loadArticleHtml).toHaveBeenCalledTimes(1);
			expect(store.getArticleHtml("raeume/raum-anlegen")).toContain("Klicke auf Plus.");
		});

		it("should not try to load unknown articles", async () => {
			const store = await setup();
			await store.loadArticle("gibt/es-nicht");
			expect(source(store).loadArticleHtml).not.toHaveBeenCalled();
		});

		it("should treat ids like 'constructor' as unknown", async () => {
			const store = await setup();
			await store.loadArticle("constructor");
			expect(store.getArticleHtml("constructor")).toBeUndefined();
		});

		it("should remember a failed article load and allow a retry", async () => {
			const store = await setup();
			vi.mocked(source(store).loadArticleHtml).mockRejectedValueOnce(new Error("chunk"));
			await store.loadArticle("raeume/raum-anlegen");
			expect(store.hasArticleError("raeume/raum-anlegen")).toBe(true);
			expect(store.error).toBeNull();

			await store.loadArticle("raeume/raum-anlegen");
			expect(store.hasArticleError("raeume/raum-anlegen")).toBe(false);
			expect(store.getArticleHtml("raeume/raum-anlegen")).toContain("Klicke auf Plus.");
		});

		it("should cut the section of a context entry out of the article", async () => {
			const store = await setup();
			const entry = store.resolve("rooms.create")!;
			expect(store.getEntryHtml(entry)).toBeUndefined();
			await store.loadArticle(entry.article.id);
			expect(store.getEntryHtml(entry)).toBe("<p>Klicke auf Plus.</p>");
		});
	});

	describe("resolve", () => {
		it("should resolve a context key to a whole article", async () => {
			const store = await setup();
			const entry = store.resolve("rooms.overview");
			expect(entry?.article.id).toBe("raeume/raum-anlegen");
			expect(entry?.section).toBeUndefined();
		});

		it("should resolve a context key to a section", async () => {
			const store = await setup();
			expect(store.resolve("rooms.create")?.section?.id).toBe("raum-erstellen");
		});

		it("should resolve an article id with anchor", async () => {
			const store = await setup();
			const entry = store.resolve("raeume/raum-anlegen#raum-erstellen");
			expect(entry?.section?.title).toBe("Raum erstellen");
		});

		it("should return undefined for unknown references", async () => {
			const store = await setup();
			expect(store.resolve("does.not.exist")).toBeUndefined();
		});
	});

	describe("role relevance", () => {
		it("should hide admin articles for teachers when filtering", async () => {
			const store = await setup(RoleName.TEACHER);
			await store.ensureSearch();
			expect(store.getArticlesByCategory("verwaltung", true)).toHaveLength(0);
			expect(store.getArticlesByCategory("verwaltung", false)).toHaveLength(1);
			expect(store.search("passwort", { onlyRelevant: true }).map((h) => h.article.id)).toEqual([
				"erste-schritte/anmelden",
			]);
		});

		it("should show everything to administrators", async () => {
			const store = await setup(RoleName.ADMINISTRATOR);
			expect(store.getArticlesByCategory("raeume", true)).toHaveLength(2);
			expect(store.getArticlesByCategory("verwaltung", true)).toHaveLength(1);
		});
	});

	it("should find related articles by tags", async () => {
		const store = await setup();
		const nutzer = store.getArticle("verwaltung/nutzer")!;
		expect(store.relatedArticles(nutzer).map((a) => a.id)).toEqual(["erste-schritte/anmelden"]);
	});

	it("should put explicitly related articles first", async () => {
		const { loadHelpContentModule } = await import("./help-content.loader");
		const content = helpTestContent();
		content.articles[1].related = ["raeume/raum-anlegen"];
		vi.mocked(loadHelpContentModule).mockResolvedValueOnce(content);
		const store = await setup();
		const nutzer = store.getArticle("verwaltung/nutzer")!;
		expect(store.relatedArticles(nutzer).map((a) => a.id)).toEqual(["raeume/raum-anlegen", "erste-schritte/anmelden"]);
	});

	describe("audience", () => {
		it("should preselect the user's role", async () => {
			expect((await setup(RoleName.TEACHER)).defaultAudience).toBe("teacher");
			expect((await setup(RoleName.ADMINISTRATOR)).defaultAudience).toBe("administrator");
		});

		it("should show articles without roles to every audience", async () => {
			const store = await setup();
			const anmelden = store.getArticle("erste-schritte/anmelden")!;
			const nutzer = store.getArticle("verwaltung/nutzer")!;
			expect(store.isForAudience(anmelden, "student")).toBe(true);
			expect(store.isForAudience(nutzer, "teacher")).toBe(false);
			expect(store.isForAudience(nutzer, "all")).toBe(true);
		});

		it("should give the shortcuts of an audience without links to unknown articles", async () => {
			const store = await setup();
			expect(store.popularLinks("teacher").map((l) => l.label)).toEqual(["Raum erstellen"]);
			expect(store.popularLinks("student").map((l) => l.label)).toEqual(["Anmelden"]);
		});
	});

	it("should find the help for the same page by the area of the context key", async () => {
		const store = await setup();
		expect(store.entriesForPage("rooms.create").map((e) => e.key)).toEqual(["rooms.overview"]);
		expect(store.entriesForPage("room.members").map((e) => e.key)).toEqual(["rooms.overview", "rooms.create"]);
	});

	it("should provide the problem solvers", async () => {
		const store = await setup();
		expect(store.getGuide("anmeldung")?.nodes.start.options).toHaveLength(2);
		expect(store.getGuide("gibt-es-nicht")).toBeUndefined();
	});

	describe("instances", () => {
		afterEach(async () => {
			// the env store starts from a shared default object: do not leak the instance into other tests
			const { useEnvStore } = await import("@data-env");
			useEnvStore().env.SC_THEME = "default" as never;
		});

		const withTenant = async (tenant: string) => {
			setActivePinia(createPinia());
			createTestAppStoreWithRole(RoleName.TEACHER);
			const { useEnvStore } = await import("@data-env");
			useEnvStore().env.SC_THEME = tenant as never;
			const store = useHelpCenterStore();
			await store.ensureLoaded();
			return store;
		};

		it("should hide articles for other instances", async () => {
			const { loadHelpContentModule } = await import("./help-content.loader");
			const content = helpTestContent();
			content.articles[2].tenants = ["thr"];
			vi.mocked(loadHelpContentModule).mockResolvedValueOnce(content);
			const store = await withTenant("brb");
			expect(store.getArticle("erste-schritte/anmelden")).toBeUndefined();
			expect(store.articles).toHaveLength(2);
		});

		it("should remove blocks for other instances from the article HTML", async () => {
			const { loadHelpContentModule } = await import("./help-content.loader");
			const content = helpTestContent();
			content.loadArticleHtml = vi.fn(
				async () => '<p>Alle</p><div class="help-tenant" data-tenants="thr"><p>Nur THR</p></div>'
			);
			vi.mocked(loadHelpContentModule).mockResolvedValueOnce(content);
			const store = await withTenant("brb");
			await store.loadArticle("raeume/raum-anlegen");
			expect(store.getArticleHtml("raeume/raum-anlegen")).toBe("<p>Alle</p>");
		});
	});

	describe("functions that are switched off", () => {
		// the env store keeps its values in a shared object: put changed flags back
		const changedFlags: Record<string, unknown> = {};
		afterEach(() => {
			Object.assign(useEnvStore().env, changedFlags);
			Object.keys(changedFlags).forEach((key) => delete changedFlags[key]);
		});
		const withFeatures = async (
			change: (content: HelpContentSource) => void,
			{
				role = RoleName.TEACHER,
				flags = {},
				schoolFeatures,
			}: { role?: RoleName; flags?: Record<string, boolean>; schoolFeatures?: string[] } = {}
		) => {
			const { loadHelpContentModule } = await import("./help-content.loader");
			const content = helpTestContent();
			change(content);
			vi.mocked(loadHelpContentModule).mockResolvedValueOnce(content);
			setActivePinia(createPinia());
			createTestAppStoreWithRole(role);
			const env = useEnvStore().env as unknown as Record<string, unknown>;
			Object.keys(flags).forEach((key) => (changedFlags[key] = env[key]));
			Object.assign(env, flags);
			if (schoolFeatures) {
				useAppStore().$patch({ isLoggedIn: true });
				useSchoolStore().$patch({ schoolDetails: { features: schoolFeatures } as never });
			}
			const store = useHelpCenterStore();
			await store.ensureLoaded();
			return store;
		};
		const roomSection = (content: HelpContentSource, requires: string[]) => {
			content.articles[0].sections[1].requires = requires;
		};

		it("should hide an article whose flag is off", async () => {
			const store = await withFeatures((c) => (c.articles[2].requires = ["FEATURE_TLDRAW_ENABLED"]));
			expect(store.getArticle("erste-schritte/anmelden")).toBeUndefined();
		});

		it("should show the article once the flag is on", async () => {
			const store = await withFeatures((c) => (c.articles[2].requires = ["FEATURE_TLDRAW_ENABLED"]), {
				flags: { FEATURE_TLDRAW_ENABLED: true },
			});
			expect(store.getArticle("erste-schritte/anmelden")).toBeDefined();
		});

		it("should hide a category and its articles", async () => {
			const store = await withFeatures((c) => (c.categories[1].requires = ["FEATURE_VIDEOCONFERENCE_ENABLED"]), {
				role: RoleName.ADMINISTRATOR,
			});
			expect(store.categories.map((c) => c.id)).toEqual(["raeume"]);
			expect(store.getArticle("verwaltung/nutzer")).toBeUndefined();
			expect(store.getArticlesByCategory("verwaltung")).toEqual([]);
		});

		it("should leave a switched-off section out of the article, its HTML and context help", async () => {
			const store = await withFeatures((c) => roomSection(c, ["FEATURE_ROOM_COPY_ENABLED"]));
			const article = store.getArticle("raeume/raum-anlegen");
			expect(article?.sections.map((s) => s.id)).toEqual([""]);
			await store.loadArticle("raeume/raum-anlegen");
			expect(store.getArticleHtml("raeume/raum-anlegen")).toBe("<p>Intro</p>\n");
			expect(store.resolve("rooms.create")).toBeUndefined();
			expect(store.resolve("raeume/raum-anlegen#raum-erstellen")).toBeUndefined();
			// the article itself is still there
			expect(store.resolve("rooms.overview")?.article.id).toBe("raeume/raum-anlegen");
		});

		it("should not find switched-off articles or sections in the search", async () => {
			const store = await withFeatures((c) => {
				roomSection(c, ["FEATURE_ROOM_COPY_ENABLED"]);
				c.articles[2].requires = ["FEATURE_TLDRAW_ENABLED"];
			});
			await store.ensureSearch();
			expect(store.search("Plus")).toEqual([]);
			expect(store.search("anmelden").map((h) => h.article.id)).not.toContain("erste-schritte/anmelden");
		});

		it("should drop shortcuts and guide answers that lead to switched-off help", async () => {
			const store = await withFeatures((c) => roomSection(c, ["FEATURE_ROOM_COPY_ENABLED"]));
			expect(store.popularLinks("teacher")).toEqual([]);
			expect(store.getGuide("anmeldung")?.nodes.start.options.map((o) => o.label)).toEqual(["Passwort vergessen"]);
		});

		it("should hide help about a school feature the user's school has switched off", async () => {
			const store = await withFeatures((c) => (c.articles[2].requires = ["school:videoconference"]), {
				schoolFeatures: [],
			});
			expect(store.getArticle("erste-schritte/anmelden")).toBeUndefined();
		});

		it("should show help about a school feature the school has switched on", async () => {
			const store = await withFeatures((c) => (c.articles[2].requires = ["school:videoconference"]), {
				schoolFeatures: ["videoconference"],
			});
			expect(store.getArticle("erste-schritte/anmelden")).toBeDefined();
		});

		it("should show help about school features to admins, so they can switch them on", async () => {
			const store = await withFeatures((c) => (c.articles[2].requires = ["school:videoconference"]), {
				role: RoleName.ADMINISTRATOR,
				schoolFeatures: [],
			});
			expect(store.getArticle("erste-schritte/anmelden")).toBeDefined();
		});
	});

	describe("start page of a role", () => {
		it("should preselect the administrator view for superheroes", async () => {
			const store = await setup(RoleName.SUPERHERO);
			expect(store.defaultAudience).toBe("administrator");
		});

		it("should return the landing of a role with its start article and topics", async () => {
			const store = await setup();
			expect(store.landing("teacher")).toMatchObject({
				title: "Hilfe für Lehrkräfte",
				start: { id: "raeume/raum-anlegen" },
				categories: [{ id: "raeume" }],
			});
		});

		it("should have no landing for a role without one", async () => {
			const store = await setup();
			expect(store.landing("student")).toBeUndefined();
			expect(store.landing("all")).toBeUndefined();
		});

		it("should leave out topics and the start article that are hidden", async () => {
			const { loadHelpContentModule } = await import("./help-content.loader");
			const content = helpTestContent();
			content.categories[0].requires = ["FEATURE_OFF"];
			vi.mocked(loadHelpContentModule).mockResolvedValueOnce(content);
			const store = await setup();
			const landing = store.landing("teacher");
			expect(landing?.start).toBeUndefined();
			expect(landing?.categories).toEqual([]);
		});
	});
});
