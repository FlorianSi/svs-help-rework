import type { Audience, Tenant } from "@/help-core/types";
import { locale } from "@/i18n";
import { ref } from "vue";

/**
 * Messkonzept des Hilfebereichs: Vertrag der Ereignisse (siehe docs/MESSKONZEPT.md).
 *
 * Datensparsam: keine Personen-, Konto- oder Schul-IDs, keine Freitexte außer Suchbegriffen
 * ohne Treffer (die braucht die Redaktion, um Lücken zu schließen). Rolle und Instanz nur als Kategorie.
 *
 * Im Prototyp landen die Ereignisse nur im Speicher dieser Sitzung (sichtbar auf der Konzeptseite).
 * Produktiv würde `track()` an die Tracking-Lösung der Plattform übergeben – die gibt es heute noch nicht.
 */
type Common = { tenant: Tenant; audience: Audience | null; locale?: string };
export type HelpEvent =
	| ({ name: "help_search"; results: number; query_length: number } & Common)
	| ({ name: "help_search_no_result"; query: string } & Common)
	| ({ name: "help_search_result_click"; unit: string; rank: number } & Common)
	| ({ name: "help_unit_view"; unit: string; topic: string; surface: "page" | "panel"; lang: string } & Common)
	| ({ name: "help_feedback"; unit: string; helpful: boolean } & Common)
	| ({ name: "help_context_open"; context: string; units_offered: number } & Common)
	| ({ name: "help_contact_open"; from_unit: string | null } & Common);

export type TrackedEvent = HelpEvent & { at: string };

const events = ref<TrackedEvent[]>([]);

export function track(event: HelpEvent) {
	const e = { ...event, locale: locale.value, at: new Date().toISOString() } as TrackedEvent;
	events.value = [...events.value.slice(-199), e];
	if (import.meta.env.DEV) console.debug("[help-telemetry]", e);
}

export function useTelemetry() {
	return { events, track };
}
