import { describe, expect, it } from "vitest";
import content from "@/generated/help-content.json";
import { HelpRepository } from "./content";
import { HelpSearch, normalize } from "./search";
import type { HelpContent } from "./types";

const repo = new HelpRepository(content as unknown as HelpContent);
const search = new HelpSearch(repo);

describe("Inhaltspaket", () => {
	it("enthält nur sichtbare (nicht archivierte) Einheiten mit eindeutigen IDs", () => {
		const ids = repo.content.units.map((u) => u.id);
		expect(new Set(ids).size).toBe(ids.length);
		expect(repo.content.units.every((u) => u.status !== "archiviert")).toBe(true);
	});
	it("jede Einheit gehört zu einem bekannten Thema", () => {
		const topics = new Set(repo.topics.map((t) => t.id));
		expect(repo.content.units.every((u) => topics.has(u.topic))).toBe(true);
	});
	it("enthält keine Confluence-Altlinks im ausgelieferten HTML", () => {
		expect(repo.content.units.some((u) => /docs\.dbildungscloud\.de/.test(u.html))).toBe(false);
	});
	it("leitet alte Confluence-IDs auf Einheiten um", () => {
		const [id, target] = Object.entries(repo.content.legacy_redirects)[0];
		expect(repo.resolveLegacy(id)).toBe(target);
	});
});

describe("Mandanten- und Rollenfilter", () => {
	it("blendet landesspezifische Einheiten in anderen Instanzen aus", () => {
		const n21Only = repo.content.units.find((u) => u.tenants.length === 1 && u.tenants[0] === "n21");
		expect(n21Only).toBeDefined();
		expect(repo.units({ tenant: "n21" }).some((u) => u.id === n21Only!.id)).toBe(true);
		expect(repo.units({ tenant: "thr" }).some((u) => u.id === n21Only!.id)).toBe(false);
	});
	it("filtert nach Zielgruppe, „alle“ passt immer", () => {
		const forStudents = repo.units({ tenant: "brb", audience: "lernende" });
		expect(forStudents.length).toBeGreaterThan(0);
		expect(forStudents.every((u) => u.audience.includes("lernende") || u.audience.includes("alle"))).toBe(true);
	});
});

describe("In-App-Kontext", () => {
	it("liefert Hilfen zu einer Plattform-Seite, Raum-Themen zuerst", () => {
		const list = repo.forContext("room-details", "brb");
		expect(list.length).toBeGreaterThan(0);
		expect(list[0].topic).toBe("raeume");
	});
});

describe("Suche", () => {
	it("normalisiert Umlaute und Endungen", () => {
		expect(normalize("Räume")).toBe(normalize("Raume"));
		expect(normalize("Passwörter").startsWith("passwort")).toBe(true);
	});
	it("findet Passwort-Hilfen", () => {
		const hits = search.search("passwort vergessen", { tenant: "brb" });
		expect(hits[0].unit.title.toLowerCase()).toContain("passwort");
	});
	it("versteht alte Begriffe über Synonyme (Kurs → Raum)", () => {
		const hits = search.search("kurs anlegen", { tenant: "brb", limit: 5 });
		expect(hits.some((h) => h.unit.id === "raum-erstellen")).toBe(true);
	});
	it("ist fehlertolerant", () => {
		const hits = search.search("videokonferens", { tenant: "brb" });
		expect(hits.length).toBeGreaterThan(0);
	});
	it("bevorzugt Problemlösungen bei Problem-Formulierungen", () => {
		const hits = search.search("anmelden geht nicht", { tenant: "brb", limit: 3 });
		expect(hits.some((h) => h.unit.type === "problemloesung")).toBe(true);
	});
});
