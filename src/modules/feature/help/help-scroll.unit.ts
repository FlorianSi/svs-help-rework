import { scrollToHelpSection } from "./help-scroll";

describe("scrollToHelpSection", () => {
	beforeEach(() => {
		document.body.innerHTML = '<h2 id="schritt">Schritt</h2><a id="link" href="#schritt">Link</a>';
		Element.prototype.scrollIntoView = vi.fn();
	});

	it("should scroll to the heading and move the focus there", () => {
		document.getElementById("link")!.focus();
		expect(scrollToHelpSection("schritt")).toBe(true);
		const heading = document.getElementById("schritt")!;
		expect(heading.scrollIntoView).toHaveBeenCalled();
		expect(heading.getAttribute("tabindex")).toBe("-1");
		expect(document.activeElement).toBe(heading);
	});

	it("should return false for unknown ids", () => {
		expect(scrollToHelpSection("fehlt")).toBe(false);
	});
});
