#!/usr/bin/env node
/**
 * Baut aus content/units/**.md das maschinenlesbare Inhaltspaket für den Hilfebereich.
 *
 *   node scripts/build-content.mjs           → validiert + schreibt src/generated/help-content.json + public/help-img/*.webp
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
const OUT_JSON = path.join(ROOT, "src", "generated", "help-content.json");
const OUT_IMG = path.join(ROOT, "public", "help-img");
const OUT_DOC = path.join(ROOT, "public", "help-docs");

const args = process.argv.slice(2);
const CHECK_ONLY = args.includes("--check");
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
		tenants: z.array(z.enum(["all", "dbc", "brb", "n21", "thr"])).min(1),
		summary: z.string().min(10).max(180),
		keywords: z.array(z.string()).default([]),
		ui_contexts: z.array(z.string()).default([]),
		related: z.array(z.string()).max(6).default([]),
		order: z.number().int().default(100),
		status: z.enum(["entwurf", "geprueft", "archiviert"]),
		sources: z.array(z.coerce.string()).default([]),
		updated: z.coerce.string(),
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
		const text = toks[i + 1].children.map((c) => c.content).join("");
		let id = slugify(text) || "abschnitt";
		while (used.has(id)) id += "-2";
		used.add(id);
		toks[i].attrSet("id", id);
		state.env.headings = state.env.headings || [];
		state.env.headings.push({ level: Number(toks[i].tag.slice(1)), text, id });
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
	if (fm.status !== "archiviert" && /^#\s/m.test(body)) warn(rel, "enthält #-Überschrift (Titel kommt aus dem Frontmatter)");
	// Fett gesetzte UI-Bezeichnungen (exakt aus de.ts) sind von der Sprachregel ausgenommen
	const prose = body.replace(/\*\*[^*]+\*\*/g, "");
	if (fm.status !== "archiviert")
		for (const [re, msg] of FORBIDDEN) if (re.test(re.source.startsWith("!") ? body : prose) || (re.source.includes("Schüler") && re.test(fm.title + fm.summary))) warn(rel, msg);

	const words = body.replace(/!\[[^\]]*\]\([^)]*\)/g, "").split(/\s+/).filter(Boolean).length;
	if (fm.status !== "archiviert") {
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
		else if (fm.status !== "archiviert") (kind === "img" ? usedImages : usedDocs).add(file);
	}
	const unitLinks = [...body.matchAll(/\]\(unit:([a-z0-9-]+)(#[a-z0-9-]+)?\)/g)].map((m) => m[1]);
	const badLinks = [...body.matchAll(/\]\((https?:\/\/[^)]+|\/help\/[^)]+)\)/g)].map((m) => m[1]);
	for (const l of badLinks) if (fm.status !== "archiviert" && /dbildungscloud\.de\/x\/|\/help\//.test(l)) warn(rel, `Altlink ${l}`);

	units.push({ fm, body, rel, unitLinks, words });
}

// Querverweise prüfen
for (const u of units) {
	if (ONLY_TOPIC && u.fm.topic !== ONLY_TOPIC) continue;
	if (u.fm.status === "archiviert") continue;
	for (const l of u.unitLinks) if (!ids.has(l)) (ONLY_TOPIC ? warn : err)(u.rel, `Link auf unbekannte Einheit unit:${l}`);
	for (const r of u.fm.related) if (!ids.has(r)) warn(u.rel, `related: unbekannte Einheit ${r}`);
}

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
for (const f of usedImages) {
	const out = path.join(OUT_IMG, webpName(f));
	if (fs.existsSync(out)) continue;
	await sharp(path.join(IMG_SRC, f), { animated: /\.gif$/i.test(f) })
		.resize({ width: 1400, withoutEnlargement: true })
		.webp({ quality: 78 })
		.toFile(out);
	converted++;
}
for (const f of usedDocs) {
	const out = path.join(OUT_DOC, f);
	if (!fs.existsSync(out)) fs.copyFileSync(path.join(DOC_SRC, f), out);
}

const titleOf = Object.fromEntries(units.map((u) => [u.fm.id, u.fm.title]));
const out = [];
for (const u of units) {
	if (u.fm.status === "archiviert") continue;
	let src = u.body
		.replace(/\]\(\.\.\/\.\.\/assets\/img\/([^)\s]+)\)/g, (_, f) => `](help-img/${webpName(decodeURIComponent(f))})`)
		.replace(/\]\(\.\.\/\.\.\/assets\/docs\/([^)\s]+)\)/g, (_, f) => `](help-docs/${f})`)
		.replace(/\]\(unit:([a-z0-9-]+)(#[a-z0-9-]+)?\)/g, (_, id) => `](#${id})`);
	const env = {};
	let html = md.render(src, env);
	html = html
		.replace(/<img src="([^"]+)" alt="([^"]*)">/g, '<img src="$1" alt="$2" loading="lazy" data-zoomable>')
		.replace(/<a href="(https?:[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener"');
	const text = md
		.render(u.body.replace(/!\[[^\]]*\]\([^)]*\)/g, ""))
		.replace(/<[^>]+>/g, " ")
		.replace(/&[a-z]+;/g, " ")
		.replace(/\s+/g, " ")
		.trim();
	out.push({
		...u.fm,
		sources: u.fm.sources,
		related: u.fm.related.filter((r) => titleOf[r] && units.find((x) => x.fm.id === r)?.fm.status !== "archiviert"),
		headings: (env.headings || []).filter((h) => h.level <= 3),
		html,
		text,
		words: u.words,
	});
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

const redirects = {};
// Alte Confluence-ID → aktive Einheit; nur archivierte Nachfolger → Themenseite
for (const u of units.filter((x) => x.fm.status !== "archiviert")) for (const s of u.fm.sources) redirects[s] ??= u.fm.id;
for (const u of units.filter((x) => x.fm.status === "archiviert")) for (const s of u.fm.sources) redirects[s] ??= `thema-${u.fm.topic}`;

fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
fs.writeFileSync(
	OUT_JSON,
	JSON.stringify(
		{
			schema_version: "1.0",
			generated_at: new Date().toISOString(),
			topics,
			ui_contexts: uiContexts,
			units: out,
			legacy_redirects: redirects,
			guides,
			home,
			stats: {
				units: out.length,
				archived: units.length - out.length,
				reviewed: out.filter((u) => u.status === "geprueft").length,
				images: usedImages.size,
			},
		},
		null,
		0,
	),
);
console.log(`→ ${path.relative(ROOT, OUT_JSON)} (${out.length} Einheiten, ${usedImages.size} Bilder, ${converted} neu konvertiert)`);
