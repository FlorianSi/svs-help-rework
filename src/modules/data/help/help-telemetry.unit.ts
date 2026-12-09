import { resetHelpTelemetry, setHelpTelemetrySink, useHelpTelemetry } from "./help-telemetry";

describe("help-telemetry", () => {
	afterEach(() => resetHelpTelemetry());

	it("should keep the events of the session with time and context", () => {
		const { track, events } = useHelpTelemetry(() => ({ tenant: "brb" }));
		track({ name: "help_feedback", article: "raeume/raum-anlegen", helpful: true });
		expect(events.value).toHaveLength(1);
		expect(events.value[0]).toMatchObject({ name: "help_feedback", helpful: true, tenant: "brb" });
		expect(events.value[0].at).toMatch(/^\d{4}-\d{2}-\d{2}T/);
	});

	it("should pass the events to a registered sink", () => {
		const sink = vi.fn();
		setHelpTelemetrySink(sink);
		useHelpTelemetry().track({ name: "help_contact_open", from: "start" });
		expect(sink).toHaveBeenCalledWith(expect.objectContaining({ name: "help_contact_open", from: "start" }));
	});

	it("should keep at most 100 events", () => {
		const { track, events } = useHelpTelemetry();
		for (let i = 0; i < 120; i++) track({ name: "help_audience_change", audience: "all" });
		expect(events.value).toHaveLength(100);
	});
});
