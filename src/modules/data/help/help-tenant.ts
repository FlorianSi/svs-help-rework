/**
 * Removes the blocks of other instances from article HTML.
 *
 * Authors limit a block to some instances with `::: nur brb thr` … `:::`; the parser turns it into
 * `<div class="help-tenant" data-tenants="brb thr">`. Without a tenant (unknown instance) all blocks stay.
 */
export const filterTenantBlocks = (html: string, tenant: string | undefined): string => {
	if (!tenant || !html.includes("data-tenants=")) return html;
	const doc = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html");
	doc.querySelectorAll<HTMLElement>("[data-tenants]").forEach((el) => {
		const tenants = (el.dataset.tenants ?? "").split(/\s+/).filter(Boolean);
		if (!tenants.includes(tenant)) el.remove();
	});
	return doc.body.innerHTML;
};

/** an article without `tenants` is for every instance */
export const isForTenant = (tenants: string[] | undefined, tenant: string | undefined): boolean =>
	!tenants?.length || !tenant || tenants.includes(tenant);
