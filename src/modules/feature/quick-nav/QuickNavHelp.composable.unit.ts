import { HELP_HIT_COUNT, useQuickNavHelp } from "./QuickNavHelp.composable";
import { QuickNavKind } from "./types";
import de from "@/locales/de";
import { helpArticle, helpTestArticles, helpTestTexts, mountComposable } from "@@/tests/test-utils";
import { createTestingI18n } from "@@/tests/test-utils/setup";
import { createHelpSearch, useHelpCenterStore } from "@data-help";
import { createTestingPinia } from "@pinia/testing";
import { logger } from "@util-logger";
import { setActivePinia } from "pinia";
import { nextTick, ref } from "vue";

vi.mock("@util-logger");

const setup = (options: { ready?: boolean; articles?: ReturnType<typeof helpTestArticles> } = {}) => {
	setActivePinia(createTestingPinia());
	const store = useHelpCenterStore();

	const articles = options.articles ?? helpTestArticles();
	const texts = Object.fromEntries(articles.map((a) => [a.id, helpTestTexts()[a.id] ?? { "": a.description }]));
	const engine = createHelpSearch(articles, texts);

	// @ts-expect-error getters can be overridden in a testing pinia
	store.isSearchReady = options.ready ?? true;
	vi.mocked(store.search).mockImplementation((query) => engine.search(query));

	const query = ref("");
	const help = mountComposable(() => useQuickNavHelp(query), {
		global: {
			plugins: [createTestingI18n({ locale: "de", fallbackLocale: ["de"], messages: { de } })],
		},
	});

	return { store, query, help };
};

describe("useQuickNavHelp", () => {
	afterEach(() => {
		vi.clearAllMocks();
	});

	it("offers nothing and loads nothing for a query shorter than two characters", async () => {
		const { store, query, help } = setup({ ready: false });

		query.value = "R";
		await nextTick();

		expect(help.entries.value).toEqual([]);
		expect(store.ensureSearch).not.toHaveBeenCalled();
	});

	it("loads the help search with the first query that is long enough", async () => {
		const { store, query } = setup({ ready: false });

		query.value = "Ra";
		await nextTick();

		expect(store.ensureSearch).toHaveBeenCalledTimes(1);
	});

	it("does not load the help search again once it is ready", async () => {
		const { store, query } = setup({ ready: true });

		query.value = "Raum";
		await nextTick();

		expect(store.ensureSearch).not.toHaveBeenCalled();
	});

	it("links a hit to the section it was found in", async () => {
		const { query, help } = setup();

		query.value = "Plus";
		await nextTick();

		const [hit] = help.entries.value;
		expect(hit).toMatchObject({
			kind: QuickNavKind.HELP,
			title: "Einen Raum anlegen",
			subtitle: "Raum erstellen",
			to: "/help/articles/raeume/raum-anlegen#raum-erstellen",
		});
	});

	it("ends with a line that opens the help center with the same query", async () => {
		const { query, help } = setup();

		query.value = "Passwort";
		await nextTick();

		const last = help.entries.value.at(-1);
		expect(last).toMatchObject({ id: "help:all", to: "/help?q=Passwort" });
		expect(last?.title).toContain("Passwort");
	});

	it("shows at most a few hits so the other groups stay visible", async () => {
		const many = Array.from({ length: HELP_HIT_COUNT + 3 }, (_, index) =>
			helpArticle({ id: `raeume/raum-${index}`, title: `Raum ${index}` })
		);
		const { query, help } = setup({ articles: many });

		query.value = "Raum";
		await nextTick();

		const hits = help.entries.value.filter((entry) => entry.id !== "help:all");
		expect(hits).toHaveLength(HELP_HIT_COUNT);
	});

	it("offers nothing when no article matches", async () => {
		const { query, help } = setup();

		query.value = "Zzyzx";
		await nextTick();

		expect(help.entries.value).toEqual([]);
	});

	it("logs instead of failing when the help search cannot be loaded", async () => {
		const { store, query, help } = setup({ ready: false });
		vi.mocked(store.ensureSearch).mockRejectedValueOnce(new Error("offline"));

		query.value = "Raum";
		await nextTick();
		await nextTick();

		expect(logger.error).toHaveBeenCalled();
		expect(help.entries.value).toEqual([]);
	});
});
