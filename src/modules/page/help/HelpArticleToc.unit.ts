import HelpArticleToc from "./HelpArticleToc.vue";
import { createTestingI18n, createTestingVuetify } from "@@/tests/test-utils/setup";
import { mount } from "@vue/test-utils";

const items = [
	{ id: "eins", title: "Eins", level: 2 },
	{ id: "zwei", title: "Zwei", level: 3 },
];

describe("HelpArticleToc", () => {
	const setup = (props: { collapsible?: boolean; activeId?: string } = {}) =>
		mount(HelpArticleToc, {
			props: { items, label: "Inhalt", ...props },
			global: { plugins: [createTestingVuetify(), createTestingI18n()] },
		});

	it("should mark the current section", () => {
		const wrapper = setup({ activeId: "zwei" });
		const links = wrapper.findAll("a");
		expect(links[0].attributes("aria-current")).toBeUndefined();
		expect(links[1].attributes("aria-current")).toBe("location");
		expect(wrapper.find("li.active").text()).toBe("Zwei");
	});

	it("should emit the section and close the collapsible box", async () => {
		const wrapper = setup({ collapsible: true, activeId: "eins" });
		const details = wrapper.find("details");
		expect(details.exists()).toBe(true);
		expect(wrapper.find("summary").text()).toContain("Eins");

		(details.element as HTMLDetailsElement).open = true;
		await details.trigger("toggle");
		await wrapper.findAll("a")[1].trigger("click");

		expect(wrapper.emitted("select")).toEqual([["zwei"]]);
		expect((details.element as HTMLDetailsElement).open).toBe(false);
	});
});
