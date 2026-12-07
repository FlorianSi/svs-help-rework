#!/usr/bin/env node
/**
 * Baut aus content/units/**.md das maschinenlesbare Inhaltspaket für den Hilfebereich.
 *
 *   node scripts/build-content.mjs           → validiert + schreibt src/generated/ (Index, Suchtexte, HTML je Thema) + public/help-img/*.webp
 *   node scripts/build-content.mjs --ai      → zusätzlich KI-Export nach ai-export/ (help-chunks.jsonl, llms.txt, llms-full.txt)
 *   node scripts/build-content.mjs --check   → nur validieren (Fehler → Exit-Code 1)
 *   node scripts/build-content.mjs --check --topic raeume   → nur ein Thema prüfen (Links in andere Themen werden toleriert)
 *
 * Das erzeugte JSON ist der Vertrag zwischen Redaktion und allen Oberflächen
 * (eigenständige Hilfeseite, In-App-Hilfe im nuxt-client, später ggf. API).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import MarkdownIt from "markdown-it";
import yaml from "yaml";
import { z } from "zod";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONTENT = path.join(ROOT, "content");
const UNITS_DIR = path.join(CONTENT, "units");
const IMG_SRC = path.join(CONTENT, "assets", "img");
const DOC_SRC = path.join(CONTENT, "assets", "docs");
const OUT_DIR = path.join(ROOT, "src", "generated");
const OUT_AI = path.join(ROOT, "ai-export");
const OUT_IMG = path.join(ROOT, "public", "help-img");
const OUT_DOC = path.join(ROOT, "public", "help-docs");

const args = process.argv.slice(2);
const CHECK_ONLY = args.includes("--check");
const AI_EXPORT = args.includes("--ai");
const ONLY_TOPIC = args.includes("--topic") ? args[args.indexOf("--topic") + 1] : null;

const topics = yaml.parse(fs.readFileSync(path.join(CONTENT, "topics.yml"), "utf8"));
const uiContexts = yaml.parse(fs.readFileSync(path.join(CONTENT, "ui-contexts.yml"), "utf8"));
const topicIds = topics.map((t) => t.id);

// ---------- Schema ----------
const idRe = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const Unit = z
	.object({
		id: z.string().regex(idRe, "id: nur a-z, 0-9 und Bindestriche"),
		title: z.string().min(3).max(90),
		type: z.enum(["anleitung", "erklaerung", "referenz", "problemloesung", "einstieg"]),
		topic: z.enum(topicIds),
		audience: z.array(z.enum(["lehrende", "lernende", "schulleitung", "admins", "alle"])).min(1),
		tenants: z.array(z.enum(["all", "brb", "n21", "thr"])).min(1),
		summary: z.string().min(10).max(180),
		keywords: z.array(z.string()).default([]),
		ui_contexts: z.array(z.string()).default([]),
		related: z.array(z.string()).max(6).default([]),
		order: z.number().int().default(100),
		status: z.enum(["entwurf", "geprueft"]),
		// YAML liest 2026-12-05 als Datum → als ISO-Datum (JJJJ-MM-TT) weitergeben
		updated: z.union([z.date(), z.string()]).transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)),
		steps_time: z.string().optional(),
		prerequisites: z.array(z.string()).optional(),
	})
	.strict();

// ---------- Markdown ----------
const md = new MarkdownIt({ html: false, linkify: false, typographer: true });

const slugify = (s) =>
	s
		.toLowerCase()
		.replace(/ä/g, "ae")
		.replace(/ö/g, "oe")
		.replace(/ü/g, "ue")
		.replace(/ß/g, "ss")
		.replace(/<[^>]+>/g, "")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "");

// Überschriften mit IDs (Abschnitte sind einzeln adressierbar → In-App-Einbindung per #anker)
md.core.ruler.push("heading_ids", (state) => {
	const used = new Set();
	const toks = state.tokens;
	for (let i = 0; i < toks.length; i++) {
		if (toks[i].type !== "heading_open") continue;
		const inline = toks[i + 1];
		// Fester Anker: „## Rollen im Raum {#rollen}“ – bleibt stabil, auch wenn sich die Überschrift ändert
		let fixed = null;
		const last = inline.children[inline.children.length - 1];
		const m = last?.type === "text" && last.content.match(/\s*\{#([a-z0-9]+(?:-[a-z0-9]+)*)\}\s*$/);
		if (m) {
			fixed = m[1];
			last.content = last.content.slice(0, m.index);
			inline.content = inline.content.replace(/\s*\{#[^}]+\}\s*$/, "");
		}
		const text = inline.children.map((c) => c.content).join("");
		let id = fixed || slugify(text) || "abschnitt";
		if (fixed && used.has(id)) state.env.duplicateAnchors = [...(state.env.duplicateAnchors || []), id];
		while (used.has(id)) id += "-2";
		used.add(id);
		toks[i].attrSet("id", id);
		state.env.headings = state.env.headings || [];
		state.env.headings.push({ level: Number(toks[i].tag.slice(1)), text, id, fixed: !!fixed });
	}
});

// GitHub-Callouts: > [!TIP] …
const CALLOUTS = { NOTE: "Hinweis", TIP: "Tipp", IMPORTANT: "Wichtig", WARNING: "Achtung", CAUTION: "Vorsicht" };
md.core.ruler.after("block", "callouts", (state) => {
	const toks = state.tokens;
	for (let i = 0; i < toks.length; i++) {
		if (toks[i].type !== "blockquote_open") continue;
		const inline = toks[i + 2];
		if (!inline || inline.type !== "inline") continue;
		const m = inline.content.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/);
		if (!m) continue;
		const kind = m[1].toLowerCase();
		toks[i].attrSet("class", `callout callout--${kind}`);
		toks[i].attrSet("data-label", CALLOUTS[m[1]]);
		inline.content = inline.content.slice(m[0].length);
		if (inline.children?.length) {
			const first = inline.children[0];
			first.content = first.content.replace(m[0].trim(), "").replace(/^\s+/, "");
			if (inline.children[1]?.type === "softbreak" && !first.content) inline.children.splice(0, 2);
		}
	}
});

// ::: tenant brb n21 … :::
md.block.ruler.before("fence", "tenant_block", (state, startLine, endLine, silent) => {
	const start = state.bMarks[startLine] + state.tShift[startLine];
	const line = state.src.slice(start, state.eMarks[startLine]);
	const m = line.match(/^:::\s*tenant\s+([a-z0-9 ]+)$/);
	if (!m) return false;
	if (silent) return true;
	let next = startLine + 1;
	while (next < endLine) {
		const s = state.bMarks[next] + state.tShift[next];
		if (state.src.slice(s, state.eMarks[next]).trim() === ":::") break;
		next++;
	}
	const open = state.push("tenant_open", "div", 1);
	open.attrSet("class", "tenant-block");
	open.attrSet("data-tenants", m[1].trim());
	open.map = [startLine, next];
	const oldMax = state.lineMax;
	state.lineMax = next;
	state.md.block.tokenize(state, startLine + 1, next);
	state.lineMax = oldMax;
	state.push("tenant_close", "div", -1);
	state.line = next + 1;
	return true;
});

// ---------- Prüfregeln ----------
const FORBIDDEN = [
	[/docs\.dbildungscloud\.de|confluence/i, "Verweis auf Confluence/docs.dbildungscloud.de"],
	[/Schüler:innen|Schüler\*innen|SchülerInnen|Nutzer:innen|Lehrer:innen/, "gegenderte Form – neutralen Begriff verwenden (Lernende, Nutzende, Lehrende)"],
	[/\bSuS\b/, "Abkürzung SuS – „Lernende“ verwenden"],
	[/!\[(Bild|image|)\]\(/i, "Bild ohne aussagekräftigen Alt-Text"],
	[/In diesem (Artikel|Abschnitt) (erfahren|zeigen)/i, "Einleitungsfloskel"],
];

const errors = [];
const warnings = [];
const err = (f, m) => errors.push(`✖ ${f}: ${m}`);
const warn = (f, m) => warnings.push(`⚠ ${f}: ${m}`);

// ---------- Einlesen ----------
const files = [];
const walk = (dir) => {
	if (!fs.existsSync(dir)) return;
	for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
		const p = path.join(dir, e.name);
		if (e.isDirectory()) walk(p);
		else if (e.name.endsWith(".md")) files.push(p);
	}
};
walk(UNITS_DIR);

const units = [];
const ids = new Map();
const usedImages = new Set();
const usedDocs = new Set();

for (const file of files) {
	const rel = path.relative(ROOT, file);
	const raw = fs.readFileSync(file, "utf8");
	let parsed;
	try {
		parsed = matter(raw);
	} catch (e) {
		err(rel, `Frontmatter nicht lesbar: ${e.message}`);
		continue;
	}
	const res = Unit.safeParse(parsed.data);
	if (!res.success) {
		for (const issue of res.error.issues) err(rel, `Frontmatter ${issue.path.join(".")}: ${issue.message}`);
		continue;
	}
	const fm = res.data;
	if (path.basename(file, ".md") !== fm.id) err(rel, `Dateiname muss ${fm.id}.md sein`);
	if (path.basename(path.dirname(file)) !== fm.topic) err(rel, `liegt nicht im Ordner des Themas ${fm.topic}`);
	if (ids.has(fm.id)) err(rel, `doppelte id ${fm.id} (auch in ${ids.get(fm.id)})`);
	ids.set(fm.id, rel);
	for (const c of fm.ui_contexts) if (!uiContexts[c]) err(rel, `unbekannter ui_context „${c}“ (siehe content/ui-contexts.yml)`);

	const body = parsed.content.trim();
	if (/^#\s/m.test(body)) warn(rel, "enthält #-Überschrift (Titel kommt aus dem Frontmatter)");
	// Fett gesetzte UI-Bezeichnungen (exakt aus de.ts) sind von der Sprachregel ausgenommen
	const prose = body.replace(/\*\*[^*]+\*\*/g, "");
	for (const [re, msg] of FORBIDDEN) if (re.test(re.source.startsWith("!") ? body : prose) || (re.source.includes("Schüler") && re.test(fm.title + fm.summary))) warn(rel, msg);

	const words = body.replace(/!\[[^\]]*\]\([^)]*\)/g, "").split(/\s+/).filter(Boolean).length;
	{
		if (words > 400) warn(rel, `${words} Wörter – bitte aufteilen (Ziel 60–250)`);
		if (words < 25 && fm.type !== "einstieg") warn(rel, `nur ${words} Wörter`);
		if (fm.type === "anleitung" && !/^\s*1\.\s/m.test(body)) warn(rel, "Anleitung ohne nummerierte Schritte");
	}
	if (fm.audience.length === 1 && fm.audience[0] === "lernende" && /\b(Sie|Ihr|Ihre|Ihren|Ihnen)\b/.test(body.replace(/^\s*>.*$/gm, ""))) warn(rel, "Lernenden-Einheit siezt (bitte duzen)");

	// Bilder & Dokumente
	const assets = [...body.matchAll(/\]\((\.\.\/\.\.\/assets\/(img|docs)\/([^)\s]+))\)/g)];
	for (const [, , kind, name] of assets) {
		const file = decodeURIComponent(name);
		const src = path.join(kind === "img" ? IMG_SRC : DOC_SRC, file);
		if (!fs.existsSync(src)) err(rel, `fehlende Datei assets/${kind}/${file}`);
		else (kind === "img" ? usedImages : usedDocs).add(file);
	}
	const unitLinks = [...body.matchAll(/\]\(unit:([a-z0-9-]+)(?:#([a-z0-9-]+))?\)/g)].map((m) => ({ id: m[1], anchor: m[2] }));
	const badLinks = [...body.matchAll(/\]\((https?:\/\/[^)]+|\/help\/[^)]+)\)/g)].map((m) => m[1]);
	for (const l of badLinks) if (/dbildungscloud\.de\/x\/|\/help\//.test(l)) warn(rel, `Altlink ${l}`);

	// Abschnitte und Anker (gleiche Regeln wie beim Rendern)
	const env = {};
	md.parse(body, env);
	const headings = env.headings || [];
	for (const a of env.duplicateAnchors || []) err(rel, `fester Anker {#${a}} doppelt vergeben`);

	units.push({ fm, body, rel, unitLinks, words, headings });
}

// Querverweise prüfen
for (const u of units) {
	if (ONLY_TOPIC && u.fm.topic !== ONLY_TOPIC) continue;
	for (const { id, anchor } of u.unitLinks) {
		const target = units.find((x) => x.fm.id === id);
		if (!target) (ONLY_TOPIC ? warn : err)(u.rel, `Link auf unbekannte Einheit unit:${id}`);
		else if (anchor && !target.headings.some((h) => h.id === anchor))
			err(u.rel, `Link unit:${id}#${anchor}: Abschnitt gibt es nicht (vorhanden: ${target.headings.map((h) => h.id).join(", ") || "keine"})`);
	}
	for (const r of u.fm.related) if (!ids.has(r)) warn(u.rel, `related: unbekannte Einheit ${r}`);
}

// Dateien in content/assets, die keine Einheit verwendet, blähen Repository und Build auf
if (!ONLY_TOPIC)
	for (const [dir, used, kind] of [
		[IMG_SRC, usedImages, "img"],
		[DOC_SRC, usedDocs, "docs"],
	])
		if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) if (!used.has(f)) warn(`content/assets/${kind}/${f}`, "wird von keiner Einheit verwendet – löschen");

const shown = (list) => (ONLY_TOPIC ? list.filter((l) => l.includes(`/units/${ONLY_TOPIC}/`)) : list);
const outErrors = shown(errors);
const outWarnings = shown(warnings);
for (const w of outWarnings) console.log(w);
for (const e of outErrors) console.log(e);
const scoped = ONLY_TOPIC ? units.filter((u) => u.fm.topic === ONLY_TOPIC) : units;
console.log(
	`\n${scoped.length} Einheiten${ONLY_TOPIC ? ` im Thema ${ONLY_TOPIC}` : ""} · ${outErrors.length} Fehler · ${outWarnings.length} Warnungen`,
);
if (outErrors.length) process.exit(1);
if (CHECK_ONLY) process.exit(0);

// ---------- Ausgabe ----------
const sharp = (await import("sharp")).default;
fs.mkdirSync(OUT_IMG, { recursive: true });
fs.mkdirSync(OUT_DOC, { recursive: true });
const webpName = (f) => f.replace(/\.[a-z]+$/i, "") + ".webp";
let converted = 0;
/** Bildmaße je Ausgabedatei → width/height im HTML, damit beim Nachladen (loading=lazy) nichts springt */
const dims = {};
for (const f of usedImages) {
	const name = webpName(f);
	const out = path.join(OUT_IMG, name);
	if (!fs.existsSync(out)) {
		await sharp(path.join(IMG_SRC, f), { animated: /\.gif$/i.test(f) })
			.resize({ width: 1400, withoutEnlargement: true })
			.webp({ quality: 78 })
			.toFile(out);
		converted++;
	}
	const meta = await sharp(out).metadata();
	dims[name] = { w: meta.width, h: meta.pageHeight ?? meta.height };
}
for (const f of usedDocs) {
	const out = path.join(OUT_DOC, f);
	if (!fs.existsSync(out)) fs.copyFileSync(path.join(DOC_SRC, f), out);
}

const ids2 = new Set(units.map((u) => u.fm.id));
const toText = (markdown) =>
	md
		.render(markdown.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\s*\{#[a-z0-9-]+\}\s*$/gm, ""))
		.replace(/<\/?(strong|em|code|a)\b[^>]*>/g, "")
		.replace(/<[^>]+>/g, " ")
		.replace(/&amp;/g, "&")
		.replace(/&[a-z]+;/g, " ")
		.replace(/\s+/g, " ")
		.trim();

const index = [];
const searchTexts = {};
const htmlByTopic = {};
const aiChunks = [];
for (const u of units) {
	const src = u.body
		.replace(/\]\(\.\.\/\.\.\/assets\/img\/([^)\s]+)\)/g, (_, f) => `](help-img/${webpName(decodeURIComponent(f))})`)
		.replace(/\]\(\.\.\/\.\.\/assets\/docs\/([^)\s]+)\)/g, (_, f) => `](help-docs/${f})`)
		// Querverweise: unit:id → #id, unit:id#abschnitt → #id--abschnitt (Abschnitt direkt anspringen)
		.replace(/\]\(unit:([a-z0-9-]+)(?:#([a-z0-9-]+))?\)/g, (_, id, a) => `](#${id}${a ? "--" + a : ""})`);
	const env = {};
	let html = md.render(src, env);
	html = html
		.replace(/<img src="([^"]+)" alt="([^"]*)">/g, (_, s, alt) => {
			const d = dims[s.replace(/^help-img\//, "")];
			const size = d ? ` width="${d.w}" height="${d.h}"` : "";
			return `<img src="${s}" alt="${alt}"${size} loading="lazy" decoding="async" data-zoomable>`;
		})
		.replace(/<a href="(https?:[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener"');
	(htmlByTopic[u.fm.topic] ??= {})[u.fm.id] = html;
	searchTexts[u.fm.id] = toText(u.body);
	index.push({
		...u.fm,
		related: u.fm.related.filter((r) => ids2.has(r)),
		prerequisites: u.fm.prerequisites?.map((x) => md.renderInline(x)),
		headings: (env.headings || []).filter((h) => h.level <= 3).map(({ level, text, id }) => ({ level, text, id })),
		has_tenant_blocks: html.includes("tenant-block"),
		words: u.words,
	});

	// KI-Export: ein Abschnitt = ein Chunk (gleiche Anker wie im Hilfebereich)
	if (AI_EXPORT) {
		const hs = (env.headings || []).filter((h) => h.level <= 3);
		const parts = u.body.split(/^(?=#{2,3}\s)/m);
		let hi = 0;
		for (const part of parts) {
			const isSection = /^#{2,3}\s/.test(part);
			const h = isSection ? hs[hi++] : null;
			const text = toText(part.replace(/^#{2,3}\s.*$/m, ""));
			if (!text) continue;
			aiChunks.push({
				id: h ? `${u.fm.id}#${h.id}` : u.fm.id,
				unit: u.fm.id,
				title: u.fm.title,
				section: h?.text ?? null,
				url: `#${u.fm.id}${h ? "--" + h.id : ""}`,
				topic: u.fm.topic,
				audience: u.fm.audience,
				tenants: u.fm.tenants,
				status: u.fm.status,
				updated: u.fm.updated,
				text,
			});
		}
	}
}

// Geführte Problemlöser (Entscheidungsbäume) & kuratierte Startseite
const guides = [];
const GUIDES_DIR = path.join(CONTENT, "guides");
if (fs.existsSync(GUIDES_DIR))
	for (const f of fs.readdirSync(GUIDES_DIR).filter((f) => f.endsWith(".yml"))) {
		const g = yaml.parse(fs.readFileSync(path.join(GUIDES_DIR, f), "utf8"));
		for (const [nid, n] of Object.entries(g.nodes))
			for (const o of n.options ?? []) {
				if (o.next && !g.nodes[o.next]) err(`guides/${f}`, `Knoten ${nid}: unbekanntes Ziel ${o.next}`);
				for (const uid of o.units ?? []) if (!ids.has(uid)) err(`guides/${f}`, `Knoten ${nid}: unbekannte Einheit ${uid}`);
			}
		guides.push(g);
	}
const home = yaml.parse(fs.readFileSync(path.join(CONTENT, "home.yml"), "utf8"));
for (const [aud, list] of Object.entries(home.top_tasks)) for (const uid of list) if (!ids.has(uid)) warn("home.yml", `top_tasks.${aud}: unbekannte Einheit ${uid}`);
home.top_problems = (home.top_problems ?? []).filter((x) => ids.has(x));
for (const g of home.topic_groups ?? []) for (const t of g.topics) if (!topicIds.includes(t)) err("home.yml", `topic_groups: unbekanntes Thema ${t}`);
home.top_tasks = Object.fromEntries(Object.entries(home.top_tasks).map(([k, l]) => [k, l.filter((x) => ids.has(x))]));
if (errors.length) {
	errors.forEach((e) => console.log(e));
	process.exit(1);
}

// Gestuft ladbares Inhaltspaket: Index sofort, Suchtexte bei der ersten Suche, HTML je Thema beim Öffnen
fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT_DIR, "html"), { recursive: true });
const write = (rel, data) => fs.writeFileSync(path.join(OUT_DIR, rel), JSON.stringify(data));
write("help-index.json", {
	schema_version: "2.0",
	generated_at: new Date().toISOString(),
	topics,
	ui_contexts: uiContexts,
	units: index,
	guides,
	home,
	stats: {
		units: index.length,
		reviewed: index.filter((u) => u.status === "geprueft").length,
		images: usedImages.size,
		sections: index.reduce((n, u) => n + u.headings.length, 0),
		fixed_anchors: units.reduce((n, u) => n + u.headings.filter((h) => h.fixed).length, 0),
	},
});
write("help-search.json", searchTexts);
for (const [topic, map] of Object.entries(htmlByTopic)) write(`html/${topic}.json`, map);

const kb = (rel) => Math.round(fs.statSync(path.join(OUT_DIR, rel)).size / 1024);
console.log(
	`→ src/generated: Index ${kb("help-index.json")} KB, Suchtexte ${kb("help-search.json")} KB, HTML in ${Object.keys(htmlByTopic).length} Themenpaketen (${index.length} Einheiten, ${usedImages.size} Bilder, ${converted} neu konvertiert)`,
);

if (AI_EXPORT) {
	fs.mkdirSync(OUT_AI, { recursive: true });
	fs.writeFileSync(path.join(OUT_AI, "help-chunks.jsonl"), aiChunks.map((c) => JSON.stringify(c)).join("\n") + "\n");
	const byTopic = topics.map((t) => [t, index.filter((u) => u.topic === t.id)]).filter(([, l]) => l.length);
	const llms = [
		"# Hilfebereich Schul-Cloud (Prototyp)",
		"",
		"> Kurze Hilfe-Einheiten für Lehrende, Lernende, Schulleitung und Admins der Landesinstanzen Brandenburg, Niedersachsen und Thüringen. Status: Entwurf, fachlich nicht geprüft.",
		"",
		...byTopic.flatMap(([t, list]) => [`## ${t.title}`, "", ...list.map((u) => `- [${u.title}](#${u.id}): ${u.summary}`), ""]),
	].join("\n");
	fs.writeFileSync(path.join(OUT_AI, "llms.txt"), llms);
	const full = index.map((u) => `# ${u.title}\n\n${u.summary}\n\n${searchTexts[u.id]}\n`).join("\n");
	fs.writeFileSync(path.join(OUT_AI, "llms-full.txt"), full);
	console.log(`→ ai-export/: ${aiChunks.length} Abschnitte (help-chunks.jsonl), llms.txt, llms-full.txt`);
}
