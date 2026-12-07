import { describe, expect, it } from "vitest";
import index from "@/generated/help-index.json";
import texts from "@/generated/help-search.json";
import { HelpRepository } from "./content";
import { HelpSearch, bestSection, normalize } from "./search";
import type { HelpContent, HelpHtmlBundle } from "./types";

const repo = new HelpRepository(index as unknown as HelpContent);
const search = new HelpSearch(repo, texts as Record<string, string>);
const bundles = import.meta.glob<HelpHtmlBundle>("@/generated/html/*.json", { eager: true, import: "default" });
const html: Record<string, string> = Object.assign({}, ...Object.values(bundles));

describe("Inhaltspaket", () => {
	it("hat eindeutige IDs und nur bekannte Themen", () => {
		const ids = repo.content.units.map((u) => u.id);
		expect(new Set(ids).size).toBe(ids.length);
		const topics = new Set(repo.topics.map((t) => t.id));
		expect(repo.content.units.every((u) => topics.has(u.topic))).toBe(true);
	});
	it("ist gestuft: der Index enthält weder HTML noch Volltext", () => {
		const u = repo.content.units[0] as unknown as Record<string, unknown>;
		expect(u.html).toBeUndefined();
		expect(u.text).toBeUndefined();
	});
	it("hat für jede Einheit HTML im Paket ihres Themas und Suchtext", () => {
		for (const u of repo.content.units) {
			const bundle = Object.entries(bundles).find(([k]) => k.endsWith(`/html/${u.topic}.json`))?.[1];
			expect(bundle?.[u.id], u.id).toBeTruthy();
			expect((texts as Record<string, string>)[u.id], u.id).toBeTruthy();
		}
	});
	it("enthält keine Confluence-Bezüge mehr", () => {
		expect(Object.values(html).some((h) => /docs\.dbildungscloud\.de|confluence/i.test(h))).toBe(false);
		expect(repo.content.units.some((u) => "sources" in u)).toBe(false);
	});
	it("Abschnittsanker sind je Einheit eindeutig und Querverweise zeigen auf existierende Abschnitte", () => {
		for (const u of repo.content.units) {
			const anchors = u.headings.map((h) => h.id);
			expect(new Set(anchors).size, u.id).toBe(anchors.length);
		}
		for (const [id, h] of Object.entries(html))
			for (const [, target, section] of h.matchAll(/href="#([a-z0-9]+(?:-[a-z0-9]+)*)(?:--([a-z0-9-]+))?"/g)) {
				if (target.startsWith("thema-") || target.startsWith("loesen-") || ["kontakt", "suche", "demo", "konzept"].includes(target)) continue;
				const t = repo.unit(target);
				expect(t, `${id} → ${target}`).toBeDefined();
				if (section) expect(t!.headings.some((x) => x.id === section), `${id} → ${target}/${section}`).toBe(true);
			}
	});
	it("Bilder haben Breite, Höhe und lazy loading (kein Springen beim Laden)", () => {
		const imgs = Object.values(html).flatMap((h) => h.match(/<img [^>]+>/g) ?? []);
		expect(imgs.length).toBeGreaterThan(0);
		expect(imgs.every((i) => /width="\d+" height="\d+"/.test(i) && /loading="lazy"/.test(i))).toBe(true);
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
		expect(normalize("Räume")).toBe(normalize("Raeume"));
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
	it("liefert einen passenden Abschnitt für Deep-Links", () => {
		const unit = repo.content.units.find((u) => u.headings.length > 1)!;
		const h = unit.headings[1];
		const term = normalize(h.text.split(/[^\p{L}\p{N}]+/u).find((w) => w.length > 4) ?? h.text);
		expect(bestSection(unit, [term])?.id).toBeDefined();
	});
});
