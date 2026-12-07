import { ref } from "vue";
import de, { type MessageKey } from "./de";
import en from "./en";

/**
 * Sprachen des Hilfebereichs. Eine weitere Sprache braucht: einen Eintrag hier, `src/i18n/<code>.ts`,
 * Übersetzungen unter content/i18n/<code>/ (siehe CONTENT_GUIDE.md). Im Schulcloud-Client stehen laut
 * Konfiguration (I18N__AVAILABLE_LANGUAGES) de, en, es und uk zur Verfügung.
 */
export type Locale = "de" | "en";
export const LOCALES: { code: Locale; name: string }[] = [
	{ code: "de", name: "Deutsch" },
	{ code: "en", name: "English" },
];
export const DEFAULT_LOCALE: Locale = "de";

const messages: Record<Locale, Record<MessageKey, string>> = { de, en };

/** Aktuelle Sprache der Oberfläche (reaktiv) */
export const locale = ref<Locale>(DEFAULT_LOCALE);

export const isLocale = (v: unknown): v is Locale => LOCALES.some((l) => l.code === v);

/** Übersetzt einen Schlüssel; „eins | mehrere“ wählt über `count`, Platzhalter {name} werden ersetzt. */
/** `lang`: Text in einer bestimmten Sprache ausgeben (z. B. Zeitangabe eines deutschen Rückfall-Artikels) */
export function t(key: MessageKey, params: Record<string, string | number> = {}, lang?: Locale): string {
	let msg = messages[lang ?? locale.value][key] ?? messages[DEFAULT_LOCALE][key] ?? key;
	if (msg.includes(" | ") && typeof params.count === "number") {
		const parts = msg.split(" | ");
		msg = params.count === 1 ? parts[0] : (parts[1] ?? parts[0]);
	}
	return msg.replace(/\{(\w+)\}/g, (_, k: string) => String(params[k] ?? `{${k}}`));
}

export const typeLabel = (type: string) => t(`type.${type}` as MessageKey);
export const typeGroup = (type: string) => t(`type.${type}.group` as MessageKey);
export const audienceLabel = (a: string) => t(`audience.${a}` as MessageKey);
export const tenantLabel = (tenant: string) => t(`tenant.${tenant}` as MessageKey);
export type { MessageKey };
