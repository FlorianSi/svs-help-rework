// @ts-check
/**
 * Image optimisation for help content.
 *
 * Measured on the Confluence screenshots (118 PNG, 4.2 MB):
 *   - removing metadata: ~0 % (the files contain hardly any)
 *   - WebP quality 80:                 −54 %
 *   - pngquant (palette, 70–90 %):    −63 %
 *   - smallest of the candidates:     −71 %   <- what this module does
 * Animated GIFs (7.7 MB): gifsicle lossy −49 % (stays a GIF, no frontend change needed).
 *
 * Every step is optional: tools that are not installed are skipped and the original is kept.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, extname, join } from "node:path";

const MAX_WIDTH = 1200;

/** @type {Record<string, boolean>} */
const available = {};
/** @param {string} cmd */
const has = (cmd) =>
	(available[cmd] ??= (() => {
		try {
			execFileSync(cmd, ["--version"], { stdio: "ignore" });
			return true;
		} catch {
			try {
				execFileSync(cmd, ["-version"], { stdio: "ignore" });
				return true;
			} catch {
				return false;
			}
		}
	})());

/**
 * @param {string} cmd
 * @param {string[]} args
 */
const run = (cmd, args) => {
	try {
		execFileSync(cmd, args, { stdio: "ignore" });
		return true;
	} catch {
		return false;
	}
};

/**
 * Writes the smallest acceptable variant of `source` into `targetDir`.
 * @param {string} source
 * @param {string} targetDir
 * @returns {{ name: string, before: number, after: number }}
 */
export const optimizeImage = (source, targetDir) => {
	const ext = extname(source).toLowerCase();
	const stem = basename(source, extname(source));
	const tmp = mkdtempSync(join(tmpdir(), "help-img-"));
	const before = statSync(source).size;
	/** @type {string[]} */
	const candidates = [source];

	if ([".png", ".jpg", ".jpeg"].includes(ext)) {
		const resized = join(tmp, `${stem}.png`);
		// screenshots: limit width, drop metadata (cheap, even if there is little)
		const base =
			has("convert") && run("convert", [source, "-strip", "-resize", `${MAX_WIDTH}x>`, resized]) ? resized : source;
		if (base !== source) candidates.push(base);
		if (has("pngquant")) {
			const quant = join(tmp, `${stem}.q.png`);
			if (run("pngquant", ["--quality=70-90", "--strip", "--force", "--output", quant, base])) candidates.push(quant);
		}
		if (has("convert")) {
			const webp = join(tmp, `${stem}.webp`);
			if (run("convert", [base, "-strip", "-quality", "80", webp])) candidates.push(webp);
		}
	} else if (ext === ".gif" && has("gifsicle")) {
		const gif = join(tmp, `${stem}.gif`);
		if (
			run("gifsicle", ["-O3", "--lossy=40", "--colors", "128", `--resize-fit-width=${MAX_WIDTH}`, source, "-o", gif])
		) {
			candidates.push(gif);
		}
	}

	const best = candidates.filter(existsSync).sort((a, b) => statSync(a).size - statSync(b).size)[0];
	const name = `${stem}${extname(best).toLowerCase()}`;
	copyFileSync(best, join(targetDir, name));
	const after = statSync(join(targetDir, name)).size;
	rmSync(tmp, { recursive: true, force: true });
	return { name, before, after };
};
