import HelpHint from "./HelpHint.vue";
import { createTestAppStore, helpTestContent } from "@@/tests/test-utils";
import { createTestingI18n, createTestingVuetify } from "@@/tests/test-utils/setup";
import { createTestingPinia } from "@pinia/testing";
import { flushPromises, mount } from "@vue/test-utils";
import { setActivePinia } from "pinia";
import { createRouterMock, injectRouterMock } from "vue-router-mock";

vi.mock("@/modules/data/help/help-content.loader", () => ({
	loadHelpContentModule: vi.fn(async () => helpTestContent()),
}));

describe("HelpHint", () => {
	const setup = async (helpRef: string) => {
		setActivePinia(createTestingPinia({ stubActions: false }));
		createTestAppStore();
		injectRouterMock(createRouterMock());
		const wrapper = mount(HelpHint, {
			attachTo: document.body,
			props: { helpRef },
			global: { plugins: [createTestingVuetify(), createTestingI18n()] },
		});
		await flushPromises();
		return wrapper;
	};

	it("should show the beginning of the section next to the control", async () => {
		const wrapper = await setup("rooms.create");
		await wrapper.find("[data-testid='help-hint-button']").trigger("click");
		await flushPromises();
		await vi.waitFor(() =>
			expect(document.body.querySelector("[data-testid='help-hint-text']")?.textContent).toContain("Klicke auf Plus.")
		);
		wrapper.unmount();
	});

	it("should open the side panel with 'learn more'", async () => {
		const wrapper = await setup("rooms.create");
		await wrapper.find("[data-testid='help-hint-button']").trigger("click");
		await flushPromises();
		document.body.querySelector<HTMLElement>("[data-testid='help-hint-more']")?.click();
		await flushPromises();
		expect(document.body.querySelector("[data-testid='help-context-dialog']")?.textContent).toContain("Raum erstellen");
		wrapper.unmount();
	});

	it("should render nothing for unknown references", async () => {
		const wrapper = await setup("unknown.key");
		expect(wrapper.find("[data-testid='help-hint-button']").exists()).toBe(false);
		wrapper.unmount();
	});
});
