#!/usr/bin/env node
/* eslint-disable no-console -- CLI script */
// @ts-check
/**
 * Optimises the images below content/help/<locale>/assets in place and updates the Markdown references
 * when the format changes (e.g. screenshot.png -> screenshot.webp).
 *
 *   npm run help:optimize-images [-- --locale de] [--dry-run]
 *
 * Needs ImageMagick (`convert`), `pngquant` and `gifsicle` for the best results; missing tools are skipped.
 */
import { DEFAULT_CONTENT_DIR } from "./help-content.mjs";
import { optimizeImage } from "./images.mjs";
import { mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative } from "node:path";

const arg = (/** @type {string} */ name) => {
	const i = process.argv.indexOf(`--${name}`);
	return i > -1 ? process.argv[i + 1] : undefined;
};
const dryRun = process.argv.includes("--dry-run");
const localeDir = join(DEFAULT_CONTENT_DIR, arg("locale") ?? "de");

/** @param {string} dir @returns {string[]} */
const walk = (dir) =>
	readdirSync(dir).flatMap((name) => {
		const full = join(dir, name);
		return statSync(full).isDirectory() ? walk(full) : [full];
	});

const images = walk(join(localeDir, "assets")).filter((f) => /\.(png|jpe?g|gif)$/i.test(f));
const markdownFiles = walk(localeDir).filter((f) => f.endsWith(".md"));
let before = 0;
let after = 0;
/** @type {[string, string][]} */
const renames = [];

for (const file of images) {
	const tmp = mkdtempSync(join(tmpdir(), "help-opt-"));
	const result = optimizeImage(file, tmp);
	before += result.before;
	if (result.after < result.before) {
		after += result.after;
		const target = join(dirname(file), result.name);
		if (!dryRun) {
			renameSync(join(tmp, result.name), target);
			if (target !== file) rmSync(file);
		}
		if (target !== file) renames.push([basename(file), result.name]);
	} else {
		after += result.before;
	}
	rmSync(tmp, { recursive: true, force: true });
}

// update references ![..](../assets/123/screenshot.png) -> .webp
if (!dryRun && renames.length) {
	for (const md of markdownFiles) {
		const original = readFileSync(md, "utf8");
		let text = original;
		for (const [from, to] of renames) text = text.split(`/${from})`).join(`/${to})`);
		if (text !== original) writeFileSync(md, text);
	}
}

console.log(
	`${images.length} Bilder in ${relative(process.cwd(), localeDir)}: ${(before / 1024 / 1024).toFixed(1)} MB -> ${(after / 1024 / 1024).toFixed(1)} MB` +
		` (${renames.length} umbenannt)${dryRun ? " [dry-run]" : ""}`
);
