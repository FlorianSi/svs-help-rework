import HelpContextButton from "./HelpContextButton.vue";
import { createTestAppStore, helpTestContent } from "@@/tests/test-utils";
import { createTestingI18n, createTestingVuetify } from "@@/tests/test-utils/setup";
import { createTestingPinia } from "@pinia/testing";
import { flushPromises, mount } from "@vue/test-utils";
import { setActivePinia } from "pinia";
import { createRouterMock, injectRouterMock } from "vue-router-mock";

vi.mock("@/modules/data/help/help-content.loader", () => ({
	loadHelpContentModule: vi.fn(async () => helpTestContent()),
}));

describe("HelpContextButton", () => {
	const setup = async (helpRef: string) => {
		setActivePinia(createTestingPinia({ stubActions: false }));
		createTestAppStore();
		injectRouterMock(createRouterMock());
		const wrapper = mount(HelpContextButton, {
			attachTo: document.body,
			props: { helpRef },
			global: {
				plugins: [createTestingVuetify(), createTestingI18n()],
				stubs: { HelpArticleContent: { template: "<div data-testid='content'>{{ html }}</div>", props: ["html"] } },
			},
		});
		await flushPromises();
		return wrapper;
	};

	it("should show the section of a context key in the side panel", async () => {
		const wrapper = await setup("rooms.create");
		await wrapper.find("[data-testid='help-context-button']").trigger("click");
		await flushPromises();

		const dialog = document.body.querySelector("[data-testid='help-context-dialog']");
		expect(dialog?.textContent).toContain("Raum erstellen");
		expect(dialog?.textContent).toContain("Klicke auf Plus.");
		wrapper.unmount();
	});

	it("should link to the full article with anchor", async () => {
		const wrapper = await setup("rooms.create");
		await wrapper.find("[data-testid='help-context-button']").trigger("click");
		await flushPromises();
		const link = wrapper
			.findAllComponents({ name: "VBtn" })
			.find((b) => b.attributes("data-testid") === "help-context-open-article");
		expect(link?.props("to")).toBe("/help/articles/raeume/raum-anlegen#raum-erstellen");
		wrapper.unmount();
	});

	it("should render nothing for unknown references", async () => {
		const wrapper = await setup("unknown.key");
		expect(wrapper.find("[data-testid='help-context-button']").exists()).toBe(false);
		wrapper.unmount();
	});

	it("should list other help for the same page and show it in the panel", async () => {
		const wrapper = await setup("rooms.create");
		await wrapper.find("[data-testid='help-context-button']").trigger("click");
		await flushPromises();

		const items = [...document.body.querySelectorAll<HTMLElement>("[data-testid='help-panel-for-page-item']")];
		// "rooms.overview" belongs to the same area as "rooms.create", "administration.students" does not
		expect(items.map((i) => i.textContent?.trim())).toEqual(["Einen Raum anlegen"]);

		items[0].click();
		await flushPromises();
		expect(document.body.querySelector("[data-testid='help-panel-back']")).not.toBeNull();
		wrapper.unmount();
	});

	it("should search the help inside the panel", async () => {
		const wrapper = await setup("rooms.create");
		await wrapper.find("[data-testid='help-context-button']").trigger("click");
		await flushPromises();
		const input = document.body.querySelector<HTMLInputElement>("[data-testid='help-panel-search'] input");
		input!.value = "passwort";
		input!.dispatchEvent(new Event("input"));
		await vi.waitFor(() =>
			expect(document.body.querySelectorAll("[data-testid='help-panel-hit']").length).toBeGreaterThan(0)
		);
		wrapper.unmount();
	});

	it("should record that the help was opened", async () => {
		const { useHelpCenterStore } = await import("@data-help");
		const wrapper = await setup("rooms.create");
		await wrapper.find("[data-testid='help-context-button']").trigger("click");
		expect(useHelpCenterStore().events.at(-1)).toMatchObject({
			name: "help_context_open",
			ref: "rooms.create",
			kind: "panel",
		});
		wrapper.unmount();
	});
});
