#!/usr/bin/env node
// Einmaliger Import: veraltete Confluence-Artikel als archivierte Einheiten übernehmen
// (nicht sichtbar, nicht durchsuchbar – aber vorhanden für Weiterleitungen & spätere Überarbeitung).
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const BP = process.argv[2] || "/home/claude/blueprint/nuxt-help-center-blueprint";
const OUT = path.resolve("content/units");
const index = JSON.parse(fs.readFileSync(path.join(BP, "content/articles_index.json"), "utf8"));

const topicFor = (a) => {
	if (/^(kurse|kurs-|gruppen-im-kurs|archivierte-kurse|team|zugriff-auf-team)/.test(a.slug)) return "raeume";
	if (/bettermarks|themenwerkzeug/.test(a.slug)) return "bereiche-und-inhalte";
	if (/medienregal|materialsuche/.test(a.slug)) return "dateien-und-medien";
	if (/videokonferenz/.test(a.slug)) return "videokonferenzen";
	if (/fehlerseite/.test(a.slug)) return "probleme-und-support";
	return "datenschutz-und-plattform";
};
const pick = index.filter(
	(a) => ["legacy_candidate", "internal_helper_page"].includes(a.lifecycle_hint) || a.slug === "hilfebereich-der-cloud",
);
const audienceMap = { teacher: "lehrende", student: "lernende", admin: "admins", principal: "schulleitung", all: "alle" };
for (const a of pick) {
	const src = matter(fs.readFileSync(path.join(BP, a.md_relpath), "utf8"));
	const topic = topicFor(a);
	const id = `archiv-${a.slug}`;
	const body = src.content
		.replace(/^#\s.*\n/m, "")
		.replaceAll("../../../assets/images/", "../../assets/img/")
		.replaceAll("../../../assets/documents/", "../../assets/docs/");
	const fm = {
		id,
		title: a.title.slice(0, 90),
		type: "erklaerung",
		topic,
		audience: [...new Set(a.roles.map((r) => audienceMap[r] || "alle"))],
		tenants: ["all"],
		summary: `Archivierte Fassung des früheren Artikels „${a.title}“.`.slice(0, 180),
		keywords: [],
		ui_contexts: [],
		related: [],
		order: 900,
		status: "archiviert",
		sources: [String(a.confluence_page_id)],
		updated: "2026-12-05",
	};
	fs.mkdirSync(path.join(OUT, topic), { recursive: true });
	fs.writeFileSync(path.join(OUT, topic, `${id}.md`), matter.stringify(body, fm));
}
console.log(`${pick.length} Artikel archiviert übernommen`);
