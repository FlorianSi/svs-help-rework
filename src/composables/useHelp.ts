import index from "@/generated/help-index.json";
import { HelpRepository } from "@/help-core/content";
import { localize } from "@/help-core/localize";
import { HelpSearch, type SearchHit } from "@/help-core/search";
import type { Audience, HelpContent, HelpHtmlBundle, HelpOverlay, HelpSearchTexts, HelpUnit, Tenant } from "@/help-core/types";
import { DEFAULT_LOCALE, isLocale, locale, type Locale } from "@/i18n";
import { computed, ref, shallowRef, watch } from "vue";

/**
 * Zustand des Prototyps: Inhalte, Suche, Mandant, Zielgruppe, Sprache und Navigation.
 *
 * Navigation läuft über einfache Hash-Namen (#raum-erstellen, #thema-raeume, #demo), damit
 * Links auf einzelne Einheiten teilbar sind. Im nuxt-client werden daraus echte Routen
 * (/help/:topic/:id) – die Seiten rufen nur `go()` und lesen `view`.
 *
 * Sprache: Deutsch ist als Paket eingebaut. Weitere Sprachen kommen als Overlay (nur Texte) und werden erst
 * geladen, wenn jemand sie wählt; was dort fehlt, bleibt deutsch (Rückfall, siehe help-core/localize.ts).
 */
const baseContent = index as unknown as HelpContent;
const current = shallowRef(new HelpRepository(baseContent));
/**
 * Dünne Hülle um das aktuelle Repository: Die Seiten greifen wie bisher auf `repo.unit(...)` zu,
 * rechnen aber neu, sobald die Sprache wechselt (Zugriff läuft über das reaktive `current`).
 */
const repo = new Proxy({} as HelpRepository, {
	get(_, key) {
		const r = current.value as unknown as Record<string | symbol, unknown>;
		const v = r[key];
		return typeof v === "function" ? (v as (...a: unknown[]) => unknown).bind(r) : v;
	},
});

/*
 * Gestuftes Laden (Idee aus dem Entwurf im svs-nuxt-client):
 * - der Index (Titel, Kurztexte, Abschnitte, Filter) ist sofort da,
 * - die Suchtexte kommen mit der ersten Suche (oder wenn das Suchfeld den Fokus bekommt),
 * - das HTML einer Einheit wird je Thema nachgeladen, wenn sie geöffnet wird.
 * Alles gilt je Sprache; die Suche hält pro Sprache einen eigenen Index.
 */
const engines = shallowRef<Partial<Record<Locale, HelpSearch>>>({});
const searchLoading = new Map<Locale, Promise<void>>();
const searchModules = import.meta.glob<{ default: HelpSearchTexts }>("@/generated/**/help-search.json");
export function loadSearch() {
	const loc = locale.value;
	if (!searchLoading.has(loc)) {
		const key = Object.keys(searchModules).find((k) => (loc === DEFAULT_LOCALE ? k.endsWith("/generated/help-search.json") : k.endsWith(`/generated/${loc}/help-search.json`)))!;
		const repoAtLoad = current.value;
		searchLoading.set(
			loc,
			searchModules[key]().then((m) => {
				engines.value = { ...engines.value, [loc]: new HelpSearch(repoAtLoad, m.default, loc) };
			}),
		);
	}
	return searchLoading.get(loc)!;
}
/** Synchrone Suche für computed(): liefert [] bis die Suchtexte geladen sind und rechnet dann neu. */
const search = {
	get ready() {
		return !!engines.value[locale.value];
	},
	search(query: string, opts: Parameters<HelpSearch["search"]>[1]): SearchHit[] {
		const engine = engines.value[locale.value];
		if (!engine) {
			if (query.trim().length >= 2) void loadSearch();
			return [];
		}
		return engine.search(query, opts);
	},
};

const htmlModules = import.meta.glob<{ default: HelpHtmlBundle }>("@/generated/**/html/*.json");
const htmlCache = new Map<string, Promise<HelpHtmlBundle>>();
/** HTML einer Einheit; lädt beim ersten Mal das Paket ihres Themas – in der Sprache, in der die Einheit vorliegt. */
export function loadUnitHtml(unit: HelpUnit): Promise<string> {
	const lang = unit.lang ?? DEFAULT_LOCALE;
	const suffix = lang === DEFAULT_LOCALE ? `/generated/html/${unit.topic}.json` : `/generated/${lang}/html/${unit.topic}.json`;
	const key = Object.keys(htmlModules).find((k) => k.endsWith(suffix));
	if (!key) return Promise.resolve("");
	if (!htmlCache.has(key)) htmlCache.set(key, htmlModules[key]().then((m) => m.default));
	return htmlCache.get(key)!.then((b) => b[unit.id] ?? "");
}

const overlayModules = import.meta.glob<{ default: HelpOverlay }>("@/generated/*/overlay.json");
/** Wechselt die Sprache: lädt bei Bedarf das Overlay, setzt das Paket neu zusammen und aktualisiert Seite und Suche. */
export async function setLocale(next: Locale) {
	if (next === locale.value) return;
	if (next === DEFAULT_LOCALE) current.value = new HelpRepository(baseContent);
	else {
		const key = Object.keys(overlayModules).find((k) => k.endsWith(`/generated/${next}/overlay.json`));
		if (!key) return;
		const overlay = (await overlayModules[key]()).default;
		current.value = new HelpRepository(localize(baseContent, overlay));
	}
	// Suchindizes nehmen das Repository der jeweiligen Sprache → alte verwerfen
	engines.value = {};
	searchLoading.clear();
	locale.value = next;
	document.documentElement.lang = next;
	store.set("locale", next);
}
/** Gespeicherte Sprache wiederherstellen (vor dem Start der App, damit nichts umspringt) */
export async function initLocale() {
	const saved = store.get("locale");
	if (isLocale(saved) && saved !== DEFAULT_LOCALE) await setLocale(saved);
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
	return { repo, search, tenant, audience, view, query, go, hrefFor, loadSearch, loadUnitHtml, locale, setLocale };
}
