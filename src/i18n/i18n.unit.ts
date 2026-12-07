import { afterEach, describe, expect, it } from "vitest";
import index from "@/generated/help-index.json";
import overlayJson from "@/generated/en/overlay.json";
import enTexts from "@/generated/en/help-search.json";
import { HelpRepository } from "@/help-core/content";
import { localize } from "@/help-core/localize";
import { HelpSearch } from "@/help-core/search";
import type { HelpContent, HelpHtmlBundle, HelpOverlay } from "@/help-core/types";
import de from "./de";
import en from "./en";
import { DEFAULT_LOCALE, locale, t } from "./index";

const base = index as unknown as HelpContent;
const overlay = overlayJson as unknown as HelpOverlay;
const enContent = localize(base, overlay);
const enRepo = new HelpRepository(enContent);
const enSearch = new HelpSearch(enRepo, enTexts as Record<string, string>, "en");
const enHtml = import.meta.glob<HelpHtmlBundle>("@/generated/en/html/*.json", { eager: true, import: "default" });
const placeholders = (s: string) => [...s.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort().join();

afterEach(() => (locale.value = DEFAULT_LOCALE));

describe("Oberflächentexte", () => {
	it("Englisch hat zu jedem deutschen Schlüssel einen Text mit denselben Platzhaltern", () => {
		for (const [key, value] of Object.entries(de)) {
			const text = (en as Record<string, string>)[key];
			expect(text, key).toBeTruthy();
			expect(placeholders(text), key).toBe(placeholders(value));
		}
		expect(Object.keys(en).length).toBe(Object.keys(de).length);
	});
	it("t() setzt Platzhalter ein, wählt die Mehrzahl und folgt der Sprache", () => {
		expect(t("panel.all", { n: 7 })).toBe("Alle 7 Hilfen zu dieser Seite");
		locale.value = "en";
		expect(t("panel.all", { n: 7 })).toBe("All 7 help articles for this page");
		expect(t("search.all", { n: 3 })).toBe("All (3)");
	});
});

describe("Übersetzung (Englisch)", () => {
	it("setzt übersetzte Einheiten zusammen und lässt den Rest deutsch (Rückfall)", () => {
		const translated = Object.keys(overlay.units);
		expect(translated.length).toBeGreaterThanOrEqual(10);
		for (const id of translated) expect(enRepo.unit(id)!.lang, id).toBe("en");
		const untranslated = enContent.units.filter((u) => !overlay.units[u.id]);
		expect(untranslated.length).toBeGreaterThan(0);
		for (const u of untranslated) expect(u.lang, u.id).toBe("de");
		expect(enContent.units.length).toBe(base.units.length);
	});
	it("erbt Struktur vom Original: Typ, Zielgruppe, Mandanten, Verknüpfungen, Reihenfolge, Anker", () => {
		for (const id of Object.keys(overlay.units)) {
			const o = base.units.find((u) => u.id === id)!;
			const u = enRepo.unit(id)!;
			expect({ type: u.type, audience: u.audience, tenants: u.tenants, related: u.related, order: u.order, topic: u.topic }, id).toEqual({
				type: o.type,
				audience: o.audience,
				tenants: o.tenants,
				related: o.related,
				order: o.order,
				topic: o.topic,
			});
			expect(u.headings.map((h) => h.id), id).toEqual(o.headings.map((h) => h.id));
			expect(u.title, id).not.toBe(o.title);
		}
	});
	it("hat HTML und Suchtext für jede übersetzte Einheit", () => {
		const html: Record<string, string> = Object.assign({}, ...Object.values(enHtml));
		for (const id of Object.keys(overlay.units)) {
			expect(html[id], id).toBeTruthy();
			expect((enTexts as Record<string, string>)[id], id).toBeTruthy();
			expect(html[id], id).not.toMatch(/docs\.dbildungscloud\.de|confluence/i);
		}
	});
	it("übersetzt Themen, Kontexte, Startseiten-Gruppen und Problemlöser – Verzweigungen bleiben erhalten", () => {
		expect(enRepo.topic("raeume")!.title).toBe("Rooms");
		expect(enContent.ui_contexts["rooms-new"].label).toBe("Create room");
		expect(enContent.home.topic_groups.map((g) => g.id)).toEqual(base.home.topic_groups.map((g) => g.id));
		expect(enContent.home.topic_groups[0].title).toBe("Account & help");
		const g = enContent.guides.find((x) => x.id === "anmeldung")!;
		const g0 = base.guides.find((x) => x.id === "anmeldung")!;
		expect(g.title).toBe("Login not working?");
		expect(g.nodes.start.options![1].label).toBe("I forgot my password");
		expect(g.nodes.start.options![1].next).toBe(g0.nodes.start.options![1].next);
		expect(g.nodes.wer.options![0].units).toEqual(g0.nodes.wer.options![0].units);
	});
	it("kennzeichnet englische Callouts auf Englisch", () => {
		const html: Record<string, string> = Object.assign({}, ...Object.values(enHtml));
		expect(html["raum-erstellen"]).toContain('data-label="Tip"');
	});
});

describe("Suche (Englisch)", () => {
	const top = (q: string, n = 3) => enSearch.search(q, { tenant: "brb", limit: n }).map((h) => h.unit.id);
	it("findet englische Alltagsbegriffe", () => {
		expect(top("forgot password")).toContain("passwort-vergessen-zuruecksetzen");
		expect(top("create room")[0]).toBe("raum-erstellen");
		expect(top("rooms")).toContain("was-ist-ein-raum");
		expect(top("join video conference")).toContain("videokonferenz-beitreten");
		expect(top("cannot log in")).toContain("ich-kann-mich-nicht-anmelden");
	});
	it("nutzt Synonyme (login → sign in) und springt zum passenden Abschnitt", () => {
		expect(top("sign in problems", 5)).toContain("ich-kann-mich-nicht-anmelden");
		const hit = enSearch.search("registration", { tenant: "brb", limit: 5 }).find((h) => h.unit.id === "ich-kann-mich-nicht-anmelden");
		expect(hit?.section?.id).toBe("registrierung");
	});
	it("findet deutsche Einheiten im englischen Index über ihren deutschen Titel (Rückfall)", () => {
		const hits = enSearch.search("Passwort ändern", { tenant: "brb", limit: 5 });
		expect(hits.length).toBeGreaterThan(0);
		expect(hits.some((h) => h.unit.lang === "de")).toBe(true);
	});
});

describe("Sprachpaket", () => {
	it("der deutsche Index bleibt unverändert und kennt die Gruppen-IDs", () => {
		expect(DEFAULT_LOCALE).toBe("de");
		expect(base.home.topic_groups.every((g) => !!g.id)).toBe(true);
		expect(base.units.every((u) => !u.lang)).toBe(true);
	});
});
