#!/usr/bin/env node
/* eslint-disable no-console -- CLI script */
/**
 * Exports the help content as AI-ready chunks (one per section) – e.g. for embeddings / RAG,
 * a support chatbot or an MCP server. Each chunk carries enough metadata to cite and link back.
 *
 * Usage: npm run help:export-ai [-- --out dist/help --base-url https://example.org]
 * Writes:
 *   help-chunks.jsonl   one JSON object per line (section-level chunks)
 *   llms.txt            index in the llms.txt convention (title, link, description per article)
 *   llms-full.txt       all articles as plain Markdown-ish text
 */
import { ARTICLE_ROUTE_PREFIX, loadHelpContent } from "./help-content.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const arg = (name, fallback) => {
	const i = process.argv.indexOf(`--${name}`);
	return i > -1 ? process.argv[i + 1] : fallback;
};
const outDir = resolve(arg("out", "dist/help-export"));
const baseUrl = arg("base-url", "").replace(/\/$/, "");
const { locale, articles, categories } = loadHelpContent({ locale: arg("locale", "de") });
const categoryTitle = (id) => categories.find((c) => c.id === id)?.title ?? id;

/** text of a section including its `::: nur …` blocks, each marked with its instances */
const fullText = (section) =>
	[section.text, ...Object.entries(section.tenantTexts ?? {}).map(([tenant, text]) => `[nur ${tenant}] ${text}`)]
		.filter(Boolean)
		.join("\n\n");

const chunks = articles.flatMap((article) =>
	article.sections.map((section) => ({
		id: `${article.id}#${section.id}`,
		url: `${baseUrl}${ARTICLE_ROUTE_PREFIX}${article.id}${section.id ? `#${section.id}` : ""}`,
		locale,
		article_id: article.id,
		article_title: article.title,
		section_title: section.title || null,
		category: categoryTitle(article.category),
		roles: article.roles,
		tags: article.tags,
		updated: article.updated,
		machine_translated: article.translation === "machine",
		// title context helps retrieval quality when the section is embedded alone
		tenants: article.tenants?.length ? article.tenants : null,
		text: [article.title, section.title, fullText(section)].filter(Boolean).join("\n\n"),
	}))
);

const llmsTxt = [
	"# Hilfebereich",
	"",
	"> Anleitungen und Antworten rund um die Nutzung der Lernplattform.",
	"",
	...categories.flatMap((c) => {
		const list = articles.filter((a) => a.category === c.id);
		if (!list.length) return [];
		return [
			`## ${c.title}`,
			"",
			...list.map((a) => `- [${a.title}](${baseUrl}${ARTICLE_ROUTE_PREFIX}${a.id}): ${a.description}`),
			"",
		];
	}),
].join("\n");

const llmsFull = articles
	.map((a) =>
		[
			`# ${a.title}`,
			`Quelle: ${baseUrl}${ARTICLE_ROUTE_PREFIX}${a.id}`,
			a.roles.length ? `Zielgruppe: ${a.roles.join(", ")}` : "",
			"",
			...a.sections.map((s) => (s.title ? `## ${s.title}\n\n${fullText(s)}` : fullText(s))),
		]
			.filter((l) => l !== null)
			.join("\n")
	)
	.join("\n\n---\n\n");

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "help-chunks.jsonl"), chunks.map((c) => JSON.stringify(c)).join("\n") + "\n");
writeFileSync(join(outDir, "llms.txt"), llmsTxt);
writeFileSync(join(outDir, "llms-full.txt"), llmsFull);
console.log(`${chunks.length} Abschnitte aus ${articles.length} Artikeln exportiert nach ${outDir}`);
