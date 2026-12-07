import index from "@/generated/help-index.json";
import { HelpRepository } from "@/help-core/content";
import { HelpSearch, type SearchHit } from "@/help-core/search";
import type { Audience, HelpContent, HelpHtmlBundle, HelpSearchTexts, HelpUnit, Tenant } from "@/help-core/types";
import { computed, ref, watch } from "vue";

/**
 * Zustand des Prototyps: Inhalte, Suche, Mandant, Zielgruppe und Navigation.
 *
 * Navigation läuft über einfache Hash-Namen (#raum-erstellen, #thema-raeume, #demo), damit
 * Links auf einzelne Einheiten teilbar sind. Im nuxt-client werden daraus echte Routen
 * (/help/:topic/:id) – die Seiten rufen nur `go()` und lesen `view`.
 */
const repo = new HelpRepository(index as unknown as HelpContent);

/*
 * Gestuftes Laden (Idee aus dem Entwurf im svs-nuxt-client):
 * - der Index (Titel, Kurztexte, Abschnitte, Filter) ist sofort da,
 * - die Suchtexte kommen mit der ersten Suche (oder wenn das Suchfeld den Fokus bekommt),
 * - das HTML einer Einheit wird je Thema nachgeladen, wenn sie geöffnet wird.
 */
const searchReady = ref(false);
let engine: HelpSearch | null = null;
let searchLoading: Promise<void> | null = null;
export function loadSearch() {
	searchLoading ??= import("@/generated/help-search.json").then((m) => {
		engine = new HelpSearch(repo, m.default as HelpSearchTexts);
		searchReady.value = true;
	});
	return searchLoading;
}
/** Synchrone Suche für computed(): liefert [] bis die Suchtexte geladen sind und rechnet dann neu. */
const search = {
	get ready() {
		return searchReady.value;
	},
	search(query: string, opts: Parameters<HelpSearch["search"]>[1]): SearchHit[] {
		if (!searchReady.value) {
			if (query.trim().length >= 2) void loadSearch();
			return [];
		}
		return engine!.search(query, opts);
	},
};

const htmlModules = import.meta.glob<{ default: HelpHtmlBundle }>("@/generated/html/*.json");
const htmlCache = new Map<string, Promise<HelpHtmlBundle>>();
/** HTML einer Einheit; lädt beim ersten Mal das Paket ihres Themas. */
export function loadUnitHtml(unit: HelpUnit): Promise<string> {
	const key = Object.keys(htmlModules).find((k) => k.endsWith(`/html/${unit.topic}.json`));
	if (!key) return Promise.resolve("");
	if (!htmlCache.has(key)) htmlCache.set(key, htmlModules[key]().then((m) => m.default));
	return htmlCache.get(key)!.then((b) => b[unit.id] ?? "");
}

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

const tenant = ref<Tenant>("brb");
const audience = ref<Audience | null>((store.get("audience") as Audience) || null);
watch(tenant, (v) => store.set("tenant", v));
watch(audience, (v) => store.set("audience", v ?? ""));

const hash = ref(decodeURIComponent(location.hash.replace(/^#/, "")));
window.addEventListener("hashchange", () => {
	hash.value = decodeURIComponent(location.hash.replace(/^#/, ""));
	// Abschnitts-Links (#einheit--abschnitt) scrollt die Einheitenseite selbst
	if (!hash.value.includes("--")) window.scrollTo({ top: 0 });
});

export type View =
	| { name: "home" }
	| { name: "topic"; topic: string }
	| { name: "unit"; id: string; section?: string }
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
	// #einheit--abschnitt → Einheit öffnen und zum Abschnitt springen.
	// „--“ als Trenner, weil IDs keine doppelten Bindestriche enthalten dürfen und Artefakt-Links nur #buchstaben-und-bindestriche weitergeben.
	const [id, section] = h.split("--");
	if (repo.unit(id)) return { name: "unit", id, section };
	return { name: "notfound", hash: h };
});

const query = ref("");

export function go(target: string) {
	if (location.hash.replace(/^#/, "") === target) return;
	location.hash = target;
}

export const hrefFor = {
	unit: (id: string, section?: string) => `#${id}${section ? "--" + section : ""}`,
	topic: (id: string) => `#thema-${id}`,
	guide: (id: string) => `#loesen-${id}`,
};

export function useHelp() {
	return { repo, search, tenant, audience, view, query, go, hrefFor, loadSearch, loadUnitHtml };
}
