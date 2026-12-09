import type { HelpContentSource } from "./types";

/**
 * Loads the help content of one language, generated from content/help/<locale>/** by the Vite plugin.
 * Falls back to the default language when there is no content for `locale`.
 *
 * Every language, its search texts and every article are separate chunks, so the browser only downloads
 * what is shown. To serve the content from a separate content repository later, only this file changes
 * (e.g. fetch("/help-content/<locale>/index.json")).
 */
export const loadHelpContentModule = async (locale: string): Promise<HelpContentSource> => {
	const { locales, defaultLocale } = await import("virtual:help-content");
	const load = locales[locale] ?? locales[defaultLocale];
	return (await load()).default;
};
