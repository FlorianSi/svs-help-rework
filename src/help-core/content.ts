import type { Audience, HelpContent, HelpUnit, Tenant, UnitType } from "./types";
import { TYPE_META } from "./types";

/**
 * Zugriff auf das Inhaltspaket. Reine Funktionen ohne Framework-Abhängigkeit –
 * dieselben Funktionen nutzt die Hilfeseite und (später) die In-App-Hilfe im nuxt-client.
 */
export class HelpRepository {
	readonly byId: Map<string, HelpUnit>;

	constructor(readonly content: HelpContent) {
		this.byId = new Map(content.units.map((u) => [u.id, u]));
	}

	get topics() {
		return this.content.topics;
	}

	topic(id: string) {
		return this.content.topics.find((t) => t.id === id);
	}

	unit(id: string) {
		return this.byId.get(id);
	}

	/** Einheit im aktuellen Mandanten sichtbar? */
	static visibleIn(u: HelpUnit, tenant: Tenant) {
		return u.tenants.includes("all") || u.tenants.includes(tenant);
	}

	/** Passt die Einheit zur gewählten Zielgruppe? (`alle` passt immer) */
	static fitsAudience(u: HelpUnit, audience: Audience | null) {
		if (!audience || audience === "alle") return true;
		return u.audience.includes("alle") || u.audience.includes(audience);
	}

	units(opts: { tenant: Tenant; audience?: Audience | null; topic?: string; type?: UnitType }) {
		return this.content.units
			.filter((u) => HelpRepository.visibleIn(u, opts.tenant))
			.filter((u) => !opts.topic || u.topic === opts.topic)
			.filter((u) => !opts.type || u.type === opts.type)
			.filter((u) => HelpRepository.fitsAudience(u, opts.audience ?? null))
			.sort(byOrder);
	}

	/** Einheiten eines Themas, gruppiert nach Typ (Verstehen, Schritt für Schritt, …). */
	grouped(topic: string, tenant: Tenant, audience: Audience | null) {
		const list = this.units({ tenant, audience, topic });
		const groups = new Map<UnitType, HelpUnit[]>();
		for (const u of list) groups.set(u.type, [...(groups.get(u.type) ?? []), u]);
		return [...groups.entries()]
			.sort(([a], [b]) => TYPE_META[a].order - TYPE_META[b].order)
			.map(([type, units]) => ({ type, ...TYPE_META[type], units }));
	}

	/**
	 * Kern der In-App-Hilfe: Welche Einheiten gehören zu einer Stelle in der Plattform?
	 * `context` ist der Routenname im nuxt-client (z. B. "room-details").
	 */
	forContext(context: string, tenant: Tenant, audience: Audience | null = null) {
		const home = CONTEXT_TOPIC.find(([re]) => re.test(context))?.[1];
		const rank = (u: HelpUnit) =>
			(HelpRepository.fitsAudience(u, audience) ? 0 : 100) +
			(u.topic === home ? 0 : 20) +
			PANEL_TYPE_ORDER[u.type] * 3 +
			Math.min(u.ui_contexts.length, 6); // spezifische Einheiten zuerst
		return this.content.units
			.filter((u) => u.ui_contexts.includes(context) && HelpRepository.visibleIn(u, tenant))
			.sort((a, b) => rank(a) - rank(b) || byOrder(a, b));
	}

	related(u: HelpUnit, tenant: Tenant) {
		const explicit = u.related.map((id) => this.unit(id)).filter((x): x is HelpUnit => !!x && HelpRepository.visibleIn(x, tenant));
		return explicit;
	}

	/** Nachbarn im selben Thema (für „Weiter“-Navigation). */
	siblings(u: HelpUnit, tenant: Tenant) {
		return this.units({ tenant, topic: u.topic });
	}

	resolveLegacy(confluenceId: string) {
		return this.content.legacy_redirects[confluenceId];
	}

	countByTopic(tenant: Tenant, audience: Audience | null) {
		const m: Record<string, number> = {};
		for (const u of this.units({ tenant, audience })) m[u.topic] = (m[u.topic] ?? 0) + 1;
		return m;
	}
}

/** Welches Thema gehört „zuerst“ zu einer Seite der App? (für die Sortierung der In-App-Hilfe) */
const CONTEXT_TOPIC: [RegExp, string][] = [
	[/^(login|registration|account)$/, "anmelden-und-konto"],
	[/^room|^rooms/, "raeume"],
	[/^boards|^collabora|^folder/, "bereiche-und-inhalte"],
	[/^tasks/, "aufgaben"],
	[/^video/, "videokonferenzen"],
	[/^media|^fwu|^files/, "dateien-und-medien"],
	[/^news|^calendar/, "neuigkeiten-und-termine"],
	[/^administration-migration|^user-login-migration/, "umstieg-und-migration"],
	[/^administration/, "schulverwaltung"],
	[/^help-contact/, "probleme-und-support"],
];
const PANEL_TYPE_ORDER: Record<UnitType, number> = { erklaerung: 0, anleitung: 1, problemloesung: 2, referenz: 3, einstieg: 4 };

const byOrder = (a: HelpUnit, b: HelpUnit) => a.order - b.order || a.title.localeCompare(b.title, "de");
