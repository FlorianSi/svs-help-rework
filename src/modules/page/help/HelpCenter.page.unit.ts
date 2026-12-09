import HelpCenterPage from "./HelpCenter.page.vue";
import { createTestAppStoreWithRole, helpTestContent } from "@@/tests/test-utils";
import { createTestingI18n, createTestingVuetify } from "@@/tests/test-utils/setup";
import { RoleName } from "@api-server";
import { useAppStore } from "@data-app";
import { createTestingPinia } from "@pinia/testing";
import { flushPromises, mount } from "@vue/test-utils";
import { setActivePinia } from "pinia";
import { createRouterMock, injectRouterMock } from "vue-router-mock";

vi.mock("@/modules/data/help/help-content.loader", () => ({
	loadHelpContentModule: vi.fn(async () => helpTestContent()),
}));

describe("HelpCenterPage", () => {
	const setup = async (query: Record<string, string> = {}, role = RoleName.TEACHER) => {
		setActivePinia(createTestingPinia({ stubActions: false }));
		createTestAppStoreWithRole(role);
		const router = createRouterMock();
		injectRouterMock(router);
		await router.push({ path: "/help", query });
		const wrapper = mount(HelpCenterPage, {
			global: { plugins: [createTestingVuetify(), createTestingI18n()] },
		});
		await flushPromises();
		return { wrapper, router };
	};

	it("should show the topics in groups and dim groups for other roles", async () => {
		// students have no landing in the test content, so all topics are in the groups
		const { wrapper } = await setup({}, RoleName.STUDENT);
		expect(wrapper.find("[data-testid='help-category-raeume']").exists()).toBe(true);
		expect(wrapper.find("[data-testid='help-group-unterricht']").classes()).not.toContain("dimmed");
		// admin topics stay reachable, but step back for teachers
		expect(wrapper.find("[data-testid='help-group-verwaltung']").classes()).toContain("dimmed");
	});

	describe("start page of the user's role", () => {
		it("should show the landing of the signed-in user's role instead of the generic start page", async () => {
			const { wrapper } = await setup();
			const landing = wrapper.find("[data-testid='help-landing-teacher']");
			expect(landing.exists()).toBe(true);
			expect(landing.find("[data-testid='help-landing-title']").text()).toBe("Hilfe für Lehrkräfte");
			expect(landing.find("[data-testid='help-landing-start']").text()).toContain("Einen Raum anlegen");
			expect(landing.findAll("[data-testid^='help-landing-topic-']").map((t) => t.attributes("data-testid"))).toEqual([
				"help-landing-topic-raeume",
			]);
		});

		it("should list the other topics below and not repeat the role's topics", async () => {
			const { wrapper } = await setup();
			expect(wrapper.find("[data-testid='help-topics-title']").text()).toBe("pages.help.landing.allTopics");
			expect(wrapper.find("[data-testid='help-group-unterricht']").exists()).toBe(false);
			expect(wrapper.find("[data-testid='help-group-verwaltung']").exists()).toBe(true);
		});

		it("should greet the signed-in user by name", async () => {
			const { wrapper } = await setup();
			expect(wrapper.find("[data-testid='help-landing-greeting']").exists()).toBe(false);

			useAppStore().$patch({ isLoggedIn: true });
			await flushPromises();
			expect(wrapper.find("[data-testid='help-landing-greeting']").text()).toBe("pages.help.landing.greeting");
		});

		it("should show the landing of a role picked in the picker", async () => {
			const { wrapper } = await setup({}, RoleName.STUDENT);
			expect(wrapper.find("[data-testid^='help-landing-']").exists()).toBe(false);
			await wrapper.find("[data-testid='help-audience-administrator']").trigger("click");
			expect(wrapper.find("[data-testid='help-landing-administrator']").exists()).toBe(true);
			// no greeting: it is not the user's own role
			expect(wrapper.find("[data-testid='help-landing-greeting']").exists()).toBe(false);
		});

		it("should show the generic start page for everybody", async () => {
			const { wrapper } = await setup({ audience: "all" });
			expect(wrapper.find("[data-testid^='help-landing-']").exists()).toBe(false);
			expect(wrapper.find("[data-testid='help-topics-title']").text()).toBe("pages.help.topics");
		});

		it("should leave out a topic that is switched off", async () => {
			const { loadHelpContentModule } = await import("@/modules/data/help/help-content.loader");
			const content = helpTestContent();
			content.categories[0].requires = ["FEATURE_SWITCHED_OFF"];
			vi.mocked(loadHelpContentModule).mockResolvedValueOnce(content);
			const { wrapper } = await setup();
			expect(wrapper.find("[data-testid='help-landing-topic-raeume']").exists()).toBe(false);
			expect(wrapper.find("[data-testid='help-landing-start']").exists()).toBe(false);
			expect(wrapper.find("[data-testid='help-category-raeume']").exists()).toBe(false);
		});
	});

	it("should preselect the user's role and keep another choice in the URL", async () => {
		const { wrapper, router } = await setup();
		expect(wrapper.find("[data-testid='help-audience-teacher']").attributes("aria-checked")).toBe("true");

		await wrapper.find("[data-testid='help-audience-all']").trigger("click");
		await vi.waitFor(() => expect(router.replace).toHaveBeenLastCalledWith({ query: { audience: "all" } }));
		expect(wrapper.find("[data-testid='help-group-verwaltung']").classes()).not.toContain("dimmed");
	});

	it("should move the selection with the arrow keys", async () => {
		const { wrapper } = await setup({ audience: "all" });
		await wrapper.find("[data-testid='help-audience-all']").trigger("keydown", { key: "ArrowRight" });
		expect(wrapper.find("[data-testid='help-audience-teacher']").attributes("aria-checked")).toBe("true");
	});

	it("should show the shortcuts of the role and leave out unknown articles", async () => {
		const { wrapper } = await setup();
		const links = wrapper.findAll("[data-testid='help-popular-link']");
		expect(links.map((l) => l.text())).toEqual(["Raum erstellen"]);
	});

	it("should fall back to the shortcuts for everybody", async () => {
		const { wrapper } = await setup({}, RoleName.STUDENT);
		expect(wrapper.findAll("[data-testid='help-popular-link']").map((l) => l.text())).toEqual(["Anmelden"]);
	});

	it("should offer the problem solvers", async () => {
		const { wrapper } = await setup();
		expect(wrapper.find("[data-testid='help-trouble']").exists()).toBe(true);
		expect(wrapper.find("[data-testid='help-guide-anmeldung']").text()).toContain("Anmeldung klappt nicht?");
	});

	it("should show a category whose articles all have pictures as tiles", async () => {
		const { loadHelpContentModule } = await import("@/modules/data/help/help-content.loader");
		const content = helpTestContent();
		content.articles.filter((a) => a.category === "raeume").forEach((a) => (a.image = "/avatar.png"));
		vi.mocked(loadHelpContentModule).mockResolvedValueOnce(content);
		const { wrapper } = await setup({ audience: "all" });
		const tiles = wrapper.find("[data-testid='help-category-raeume']");
		expect(tiles.classes()).toContain("help-tiles");
		expect(tiles.find("img").attributes("src")).toBe("/avatar.png");
		expect(tiles.find("[data-testid='help-article-link-raeume/raum-anlegen']").text()).toContain("Einen Raum anlegen");
	});

	it("should list the articles of a topic and show those for other roles on request", async () => {
		const { wrapper } = await setup({ category: "verwaltung" });
		expect(wrapper.find("[data-testid='help-topic']").exists()).toBe(true);
		expect(wrapper.find("[data-testid='help-topic-empty']").exists()).toBe(true);

		await wrapper.find("[data-testid='help-topic-toggle-roles']").trigger("click");
		expect(wrapper.find("[data-testid='help-article-link-verwaltung/nutzer']").text()).toContain(
			"pages.help.article.onlyFor"
		);
	});

	it("should show search results for the query from the URL", async () => {
		const { wrapper } = await setup({ q: "raum" });
		await vi.waitFor(() => expect(wrapper.find("[data-testid='help-search-results']").exists()).toBe(true));
		const hits = wrapper.findAll("[data-testid='help-search-hit']");
		expect(hits.length).toBeGreaterThan(0);
		expect(hits[0].text()).toContain("Einen Raum anlegen");
	});

	it("should show an empty state without results and a way back to all articles", async () => {
		const { wrapper } = await setup({ q: "xyzxyz", category: "raeume" });
		await vi.waitFor(() => expect(wrapper.find("[data-testid='help-search-empty']").exists()).toBe(true));
		await wrapper.find("[data-testid='help-search-show-all']").trigger("click");
		await vi.waitFor(() => expect(wrapper.find("[data-testid='help-category-overview']").exists()).toBe(true));
		expect(wrapper.find("[data-testid='help-audience-all']").attributes("aria-checked")).toBe("true");
	});

	it("should record searches without a result for the editors", async () => {
		const { useHelpCenterStore } = await import("@data-help");
		const { wrapper } = await setup({ q: "xyzxyz" });
		await vi.waitFor(() => expect(wrapper.find("[data-testid='help-search-empty']").exists()).toBe(true));
		await vi.waitFor(() => expect(useHelpCenterStore().events.map((e) => e.name)).toContain("help_search_no_result"));
	});
});
