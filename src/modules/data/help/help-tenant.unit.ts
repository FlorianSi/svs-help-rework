import { filterTenantBlocks, isForTenant } from "./help-tenant";

describe("help-tenant", () => {
	const html = '<p>Für alle</p><div class="help-tenant" data-tenants="brb thr"><p>BRB und THR</p></div>';

	it("should keep the blocks of the instance and remove the others", () => {
		expect(filterTenantBlocks(html, "brb")).toContain("BRB und THR");
		expect(filterTenantBlocks(html, "n21")).toBe("<p>Für alle</p>");
	});

	it("should keep everything without a known instance", () => {
		expect(filterTenantBlocks(html, undefined)).toBe(html);
	});

	it("should treat articles without tenants as available everywhere", () => {
		expect(isForTenant(undefined, "brb")).toBe(true);
		expect(isForTenant([], "brb")).toBe(true);
		expect(isForTenant(["thr"], "brb")).toBe(false);
		expect(isForTenant(["thr"], undefined)).toBe(true);
	});
});
