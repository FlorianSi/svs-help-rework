#!/usr/bin/env node
/* eslint-disable no-console -- CLI script */
// Checks the help content for broken links, missing sections, duplicate context keys, …
// Usage: npm run help:validate [-- --strict]   (--strict: warnings fail too)
import { DEFAULT_LOCALE, findLocales, loadHelpContent, validateHelpContent } from "./help-content.mjs";

const strict = process.argv.includes("--strict");
let failed = false;
const fallback = loadHelpContent({ locale: DEFAULT_LOCALE });
for (const locale of findLocales()) {
	const content = loadHelpContent({ locale });
	const isDefault = locale === DEFAULT_LOCALE;
	const { errors, warnings } = validateHelpContent(content, isDefault ? undefined : fallback);
	if (!isDefault) {
		const translated = new Set(content.articles.map((a) => a.id));
		const missing = fallback.articles.filter((a) => !translated.has(a.id)).length;
		if (missing)
			console.log(`ℹ  ${locale}: ${missing} Artikel noch nicht übersetzt, werden auf ${DEFAULT_LOCALE} angezeigt`);
	}

	warnings.forEach((w) => console.warn(`⚠  ${locale}: ${w}`));
	errors.forEach((e) => console.error(`✖  ${locale}: ${e}`));
	console.log(
		`${locale}: ${content.articles.length} Artikel in ${content.categories.length} Kategorien geprüft: ${errors.length} Fehler, ${warnings.length} Warnungen`
	);
	failed ||= errors.length > 0 || (strict && warnings.length > 0);
}
process.exit(failed ? 1 : 0);
