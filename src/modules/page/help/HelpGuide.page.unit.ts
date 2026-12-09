import HelpGuidePage from "./HelpGuide.page.vue";
import { createTestAppStoreWithRole, helpTestContent } from "@@/tests/test-utils";
import { createTestingI18n, createTestingVuetify } from "@@/tests/test-utils/setup";
import { RoleName } from "@api-server";
import { useHelpCenterStore } from "@data-help";
import { createTestingPinia } from "@pinia/testing";
import { flushPromises, mount } from "@vue/test-utils";
import { setActivePinia } from "pinia";
import { createRouterMock, injectRouterMock } from "vue-router-mock";

vi.mock("@/modules/data/help/help-content.loader", () => ({
	loadHelpContentModule: vi.fn(async () => helpTestContent()),
}));

describe("HelpGuidePage", () => {
	const setup = async (guideId = "anmeldung", query: Record<string, string> = {}) => {
		setActivePinia(createTestingPinia({ stubActions: false }));
		createTestAppStoreWithRole(RoleName.TEACHER);
		const router = createRouterMock();
		injectRouterMock(router);
		await router.push({ path: `/help/guides/${guideId}`, query });
		const wrapper = mount(HelpGuidePage, {
			props: { guideId },
			global: {
				plugins: [createTestingVuetify(), createTestingI18n()],
				stubs: { HelpArticleContent: { template: "<div data-testid='content'>{{ html }}</div>", props: ["html"] } },
			},
		});
		await flushPromises();
		return { wrapper, router };
	};

	it("should start with the first question", async () => {
		const { wrapper } = await setup();
		expect(wrapper.find("[data-testid='help-guide-title']").text()).toBe("Anmeldung klappt nicht?");
		expect(wrapper.find("[data-testid='help-guide-question']").text()).toContain("Was passt am besten?");
		expect(wrapper.find("[data-testid='help-guide-back']").exists()).toBe(false);
	});

	it("should keep the answers in the URL", async () => {
		const { wrapper, router } = await setup();
		await wrapper.find("[data-testid='help-guide-option-0']").trigger("click");
		expect(router.push).toHaveBeenLastCalledWith({ query: { a: "0" } });
	});

	it("should show the next question and the previous answers", async () => {
		const { wrapper } = await setup("anmeldung", { a: "0" });
		expect(wrapper.find("[data-testid='help-guide-question']").text()).toContain("Für wen?");
		expect(wrapper.text()).toContain("Passwort vergessen");
	});

	it("should show the section of the solution with its hint", async () => {
		const { wrapper } = await setup("anmeldung", { a: "0,0" });
		const solution = wrapper.find("[data-testid='help-guide-solution']");
		expect(solution.text()).toContain("Das geht selbst.");
		await vi.waitFor(() => expect(solution.find("[data-testid='content']").text()).toContain("Mit Passwort anmelden"));
	});

	it("should show only the section the answer points to", async () => {
		const { wrapper } = await setup("anmeldung", { a: "1" });
		await vi.waitFor(() => expect(wrapper.find("[data-testid='content']").text()).toContain("Klicke auf Plus."));
		expect(wrapper.find("[data-testid='content']").text()).not.toContain("Intro");
	});

	it("should ask whether the problem is solved and offer the support otherwise", async () => {
		const { wrapper } = await setup("anmeldung", { a: "1" });
		await wrapper.find("[data-testid='help-guide-solved-no']").trigger("click");
		expect(wrapper.find("[data-testid='help-guide-contact']").exists()).toBe(true);
		expect(useHelpCenterStore().events.at(-1)).toMatchObject({ name: "help_guide_solved", solved: false });
	});

	it("should go back one step", async () => {
		const { wrapper, router } = await setup("anmeldung", { a: "0,0" });
		await wrapper.find("[data-testid='help-guide-back']").trigger("click");
		expect(router.push).toHaveBeenLastCalledWith({ query: { a: "0" } });
	});

	it("should ignore invalid answers in the URL", async () => {
		const { wrapper } = await setup("anmeldung", { a: "7" });
		expect(wrapper.find("[data-testid='help-guide-question']").text()).toContain("Was passt am besten?");
	});

	it("should say when a guide does not exist", async () => {
		const { wrapper } = await setup("gibt-es-nicht");
		expect(wrapper.find("[data-testid='help-guide-not-found']").exists()).toBe(true);
	});
});
