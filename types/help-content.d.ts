declare module "virtual:help-content" {
	import type { HelpContentSource } from "@data-help";
	/** one lazy chunk per language */
	export const locales: Record<string, () => Promise<{ default: HelpContentSource }>>;
	export const defaultLocale: string;
}
