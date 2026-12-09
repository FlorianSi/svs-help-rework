import { matchRange, useQuickNav } from "./QuickNav.composable";
import { QuickNavKind } from "./types";
import de from "@/locales/de";
import { initializeAxios } from "@/utils/api";
import {
	createTestAppStoreWithPermissions,
	createTestEnvStore,
	helpTestArticles,
	helpTestTexts,
	mockAxiosInstance,
	mountComposable,
} from "@@/tests/test-utils";
import { createTestingI18n } from "@@/tests/test-utils/setup";
import { Permission, SchulcloudTheme } from "@api-server";
import { createHelpSearch, useHelpCenterStore } from "@data-help";
import { createTestingPinia } from "@pinia/testing";
import { AxiosInstance } from "axios";
import { setActivePinia } from "pinia";
import { Mocked } from "vitest";
import { nextTick } from "vue";

vi.mock("@util-logger");

const setup = (permissions: Permission[] = []) => {
	const pinia = createTestingPinia();
	setActivePinia(pinia);
	createTestAppStoreWithPermissions(permissions, pinia);
	createTestEnvStore({
		ALERT_STATUS_URL: "https://status.dbildungscloud.de",
		ACCESSIBILITY_REPORT_EMAIL: "email",
		FEATURE_MEDIA_SHELF_ENABLED: true,
		SC_THEME: SchulcloudTheme.BRB,
		DOCUMENT_BASE_DIR: "https://example.com/documents/",
	});

	const axios: Mocked<AxiosInstance> = mockAxiosInstance();
	initializeAxios(axios);

	// the real German texts, because what this composable does is match against them
	const quickNav = mountComposable(() => useQuickNav(), {
		global: {
			plugins: [createTestingI18n({ locale: "de", fallbackLocale: ["de"], messages: { de } })],
		},
	});

	// every test starts from a closed, empty palette, and the state is shared on purpose
	quickNav.close();

	return { axios, quickNav };
};

const titlesOf = (groups: { entries: { title: string }[] }[]) =>
	groups.flatMap((group) => group.entries.map((entry) => entry.title));

describe("matchRange", () => {
	it("finds the query where it literally stands", () => {
		expect(matchRange("Ökosystem See", "See")).toEqual([10, 13]);
	});

	it("points at the umlaut the query was spelled without", () => {
		// the range has to cover "Räum", not "aum", or the highlight sits one character off
		expect(matchRange("Räume", "Raum")).toEqual([0, 4]);
	});

	it("counts in characters, so an umlaut before the match does not shift it", () => {
		expect(matchRange("Öko See", "See")).toEqual([4, 7]);
	});

	it("gives nothing when the query is not in the title", () => {
		expect(matchRange("Räume", "Chemie")).toBeUndefined();
	});

	it("gives nothing for an empty query", () => {
		expect(matchRange("Räume", "")).toBeUndefined();
	});
});

describe("QuickNav Composable", () => {
	describe("when nothing has been typed", () => {
		it("suggests a few pages to jump to", () => {
			const { quickNav } = setup();

			expect(quickNav.groups.value).toHaveLength(1);
			expect(quickNav.groups.value[0].entries.length).toBeGreaterThan(0);
			expect(quickNav.groups.value[0].entries.every((entry) => entry.kind === QuickNavKind.NAVIGATION)).toBe(true);
		});
	});

	describe("when a query matches a page", () => {
		it("keeps only the matching pages", () => {
			const { quickNav } = setup();

			quickNav.query.value = "Räume";

			expect(titlesOf(quickNav.groups.value)).toContain("Räume");
			expect(titlesOf(quickNav.groups.value)).not.toContain("Aufgaben");
		});
	});

	describe("when the query is spelled without the umlaut", () => {
		it("still matches", () => {
			const { quickNav } = setup();

			quickNav.query.value = "raume";

			expect(titlesOf(quickNav.groups.value)).toContain("Räume");
		});
	});

	describe("when the user may create a room", () => {
		it("offers that as an action", () => {
			const { quickNav } = setup([Permission.SCHOOL_CREATE_ROOM]);

			quickNav.query.value = "Raum";

			const actions = quickNav.flatEntries.value.filter((entry) => entry.kind === QuickNavKind.ACTION);

			expect(actions).toHaveLength(1);
			expect(actions[0].to).toBe("/rooms/new");
		});
	});

	describe("when the user may not create a room", () => {
		it("does not offer it", () => {
			const { quickNav } = setup();

			quickNav.query.value = "Raum";

			expect(quickNav.flatEntries.value.filter((entry) => entry.kind === QuickNavKind.ACTION)).toEqual([]);
		});
	});

	describe("when nothing matches", () => {
		it("shows no groups at all", () => {
			const { quickNav } = setup();

			quickNav.query.value = "zzzzzz";

			expect(quickNav.groups.value).toEqual([]);
		});
	});

	describe("selection", () => {
		it("starts on the first entry", () => {
			const { quickNav } = setup();

			expect(quickNav.selectedEntry.value).toBe(quickNav.flatEntries.value[0]);
		});

		it("moves down and wraps around at the end", () => {
			const { quickNav } = setup();
			const last = quickNav.flatEntries.value.length;

			quickNav.moveSelection(1);

			expect(quickNav.selectedEntry.value).toBe(quickNav.flatEntries.value[1]);

			quickNav.moveSelection(last - 1);

			expect(quickNav.selectedEntry.value).toBe(quickNav.flatEntries.value[0]);
		});

		it("moves up from the first entry to the last", () => {
			const { quickNav } = setup();

			quickNav.moveSelection(-1);

			expect(quickNav.selectedEntry.value).toBe(quickNav.flatEntries.value.at(-1));
		});

		it("returns to the first entry when the query changes", () => {
			const { quickNav } = setup();

			quickNav.moveSelection(1);
			quickNav.query.value = "Räume";

			expect(quickNav.selectedEntry.value).toBe(quickNav.flatEntries.value[0]);
		});
	});

	describe("when a help article matches", () => {
		it("lists it in its own group with a link to all help results", async () => {
			const { quickNav } = setup();
			const store = useHelpCenterStore();
			const engine = createHelpSearch(helpTestArticles(), helpTestTexts());
			// @ts-expect-error getters can be overridden in a testing pinia
			store.isSearchReady = true;
			vi.mocked(store.search).mockImplementation((query) => engine.search(query));

			quickNav.query.value = "Plus";
			await nextTick();

			const help = quickNav.groups.value.find((group) => group.label === "Hilfe");
			expect(help?.entries.map((entry) => entry.kind)).toEqual([QuickNavKind.HELP, QuickNavKind.HELP]);
			expect(help?.entries[0].to).toBe("/help/articles/raeume/raum-anlegen#raum-erstellen");
		});
	});

	describe("when the palette is closed", () => {
		it("empties the query so it opens fresh next time", () => {
			const { quickNav } = setup();

			quickNav.open();
			quickNav.query.value = "Räume";
			quickNav.close();

			expect(quickNav.isOpen.value).toBe(false);
			expect(quickNav.query.value).toBe("");
		});
	});
});
