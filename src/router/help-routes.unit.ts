import { routes } from "./routes";

describe("help routes", () => {
	it.each(["help", "help-article"])("route %s is public, so the help works without login", (name) => {
		const route = routes.find((r) => r.name === name);
		expect(route?.meta?.isPublic).toBe(true);
	});
});
