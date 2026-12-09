import { readonly, ref } from "vue";

/**
 * Event contract of the help center (Messkonzept, see docs/help-center.md).
 *
 * Data-minimising: no person, account or school ids; role and instance only as categories; free text only for
 * searches without a result (to find gaps in the content). The platform does not track yet, so events stay
 * in this session until a sink is registered with `setHelpTelemetrySink`.
 */
export type HelpTelemetryEvent =
	| { name: "help_search"; query_length: number; hits: number; place: HelpPlace }
	| { name: "help_search_no_result"; query: string; place: HelpPlace }
	| { name: "help_search_result_click"; article: string; rank: number; place: HelpPlace }
	| { name: "help_article_view"; article: string; source: "direct" | "search" | "context" | "guide" }
	| { name: "help_feedback"; article: string; helpful: boolean }
	| { name: "help_contact_open"; from: string }
	| { name: "help_guide_answer"; guide: string; node: string; option: number }
	| { name: "help_guide_solved"; guide: string; solved: boolean }
	| { name: "help_context_open"; ref: string; kind: "panel" | "hint" }
	| { name: "help_audience_change"; audience: string };

export type HelpPlace = "help_center" | "panel";

export type HelpTelemetryRecord = HelpTelemetryEvent & { at: string; audience?: string; tenant?: string };

type Sink = (event: HelpTelemetryRecord) => void;

const MAX_EVENTS = 100;
const events = ref<HelpTelemetryRecord[]>([]);
let sink: Sink | undefined;

/** connects the events to the platform's tracking, once there is one */
export const setHelpTelemetrySink = (next: Sink | undefined) => {
	sink = next;
};

export const useHelpTelemetry = (context: () => { audience?: string; tenant?: string } = () => ({})) => {
	const track = (event: HelpTelemetryEvent) => {
		const record: HelpTelemetryRecord = { ...event, ...context(), at: new Date().toISOString() };
		events.value = [...events.value.slice(-(MAX_EVENTS - 1)), record];
		sink?.(record);
	};
	return { track, events: readonly(events) };
};

/** for tests */
export const resetHelpTelemetry = () => {
	events.value = [];
	sink = undefined;
};
