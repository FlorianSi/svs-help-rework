import content from "@/generated/help-content.json";
import { HelpRepository } from "@/help-core/content";
import { HelpSearch } from "@/help-core/search";
import type { Audience, HelpContent, Tenant } from "@/help-core/types";
import { computed, ref, watch } from "vue";

/**
 * Zustand des Prototyps: Inhalte, Suche, Mandant, Zielgruppe und Navigation.
 *
 * Navigation läuft über einfache Hash-Namen (#raum-erstellen, #thema-raeume, #demo), damit
 * Links auf einzelne Einheiten teilbar sind. Im nuxt-client werden daraus echte Routen
 * (/help/:topic/:id) – die Seiten rufen nur `go()` und lesen `view`.
 */
const repo = new HelpRepository(content as unknown as HelpContent);
const search = new HelpSearch(repo);

const store = {
	get(k: string) {
		try {
			return localStorage.getItem(`help.${k}`);
		} catch {
			return null;
		}
	},
	set(k: string, v: string) {
		try {
			localStorage.setItem(`help.${k}`, v);
		} catch {
			/* ohne Speicher weiterarbeiten */
		}
	},
};

const tenant = ref<Tenant>((store.get("tenant") as Tenant) || "dbc");
const audience = ref<Audience | null>((store.get("audience") as Audience) || null);
watch(tenant, (v) => store.set("tenant", v));
watch(audience, (v) => store.set("audience", v ?? ""));

const hash = ref(decodeURIComponent(location.hash.replace(/^#/, "")));
window.addEventListener("hashchange", () => {
	hash.value = decodeURIComponent(location.hash.replace(/^#/, ""));
	window.scrollTo({ top: 0 });
});

export type View =
	| { name: "home" }
	| { name: "topic"; topic: string }
	| { name: "unit"; id: string }
	| { name: "guide"; id: string }
	| { name: "search" }
	| { name: "demo" }
	| { name: "concept" }
	| { name: "contact" }
	| { name: "notfound"; hash: string };

const view = computed<View>(() => {
	const h = hash.value;
	if (!h || h === "start") return { name: "home" };
	if (h === "suche") return { name: "search" };
	if (h === "demo") return { name: "demo" };
	if (h === "konzept") return { name: "concept" };
	if (h === "kontakt") return { name: "contact" };
	if (h.startsWith("thema-") && repo.topic(h.slice(6))) return { name: "topic", topic: h.slice(6) };
	if (h.startsWith("loesen-")) return { name: "guide", id: h.slice(7) };
	if (h.startsWith("confluence-")) {
		const target = repo.resolveLegacy(h.slice(11));
		if (target?.startsWith("thema-")) return { name: "topic", topic: target.slice(6) };
		if (target) return { name: "unit", id: target };
	}
	if (repo.unit(h)) return { name: "unit", id: h };
	return { name: "notfound", hash: h };
});

const query = ref("");

export function go(target: string) {
	if (location.hash.replace(/^#/, "") === target) return;
	location.hash = target;
}

export const hrefFor = {
	unit: (id: string) => `#${id}`,
	topic: (id: string) => `#thema-${id}`,
	guide: (id: string) => `#loesen-${id}`,
};

export function useHelp() {
	return { repo, search, tenant, audience, view, query, go, hrefFor };
}
