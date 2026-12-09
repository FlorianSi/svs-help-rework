import HelpArticleContent from "./HelpArticleContent.vue";
import { createTestingI18n, createTestingVuetify } from "@@/tests/test-utils/setup";
import { flushPromises, mount } from "@vue/test-utils";
import { createRouterMock, injectRouterMock } from "vue-router-mock";

describe("HelpArticleContent", () => {
	const setup = async (html: string) => {
		injectRouterMock(createRouterMock());
		const wrapper = mount(HelpArticleContent, {
			attachTo: document.body,
			props: { html },
			global: { plugins: [createTestingVuetify(), createTestingI18n()] },
		});
		await flushPromises();
		return wrapper;
	};

	it("should make large images enlargeable with a labelled button", async () => {
		const wrapper = await setup('<p><img src="/big.png" alt="Dialog" width="1200" height="800"></p>');
		const button = wrapper.find("button.help-image-zoom");
		expect(button.exists()).toBe(true);
		expect(button.attributes("aria-label")).toBe("pages.help.article.zoomImage");
		expect(button.find("img").attributes("alt")).toBe("Dialog");

		await button.trigger("click");
		await flushPromises();
		const dialog = document.body.querySelector("[data-testid='help-image-dialog']");
		expect(dialog?.querySelector("img")?.getAttribute("alt")).toBe("Dialog");
		wrapper.unmount();
	});

	it("should leave small images and linked images alone", async () => {
		const wrapper = await setup(
			'<p><img src="/small.png" alt="Knopf" width="200" height="40"></p><a href="/x"><img src="/big.png" alt="" width="1200"></a>'
		);
		expect(wrapper.find("button.help-image-zoom").exists()).toBe(false);
		wrapper.unmount();
	});
});
