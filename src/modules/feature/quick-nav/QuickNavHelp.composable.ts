import { MIN_QUERY_LENGTH } from "./QuickNavApi.composable";
import { QuickNavEntry, QuickNavKind } from "./types";
import { type HelpSearchHit, useHelpCenterStore } from "@data-help";
import { mdiHelpCircleOutline, mdiMagnify } from "@icons/material";
import { logger } from "@util-logger";
import { computed, ComputedRef, Ref, watch } from "vue";
import { useI18n } from "vue-i18n";

/** Few enough that help does not push rooms and people off the screen; the last line leads to the rest. */
export const HELP_HIT_COUNT = 4;

const SUBTITLE_LENGTH = 90;

const shorten = (text: string): string =>
	text.length > SUBTITLE_LENGTH ? `${text.slice(0, SUBTITLE_LENGTH).trimEnd()} …` : text;

const toEntry = (hit: HelpSearchHit): QuickNavEntry => {
	const isFirstSection = hit.article.sections[0]?.id === hit.section.id;

	return {
		id: `help:${hit.article.id}#${hit.section.id}`,
		kind: QuickNavKind.HELP,
		title: hit.article.title,
		// the section is what the link jumps to, so name it unless it is the start of the article
		subtitle: isFirstSection ? shorten(hit.article.description || hit.excerpt) || undefined : hit.section.title,
		icon: mdiHelpCircleOutline,
		to: `/help/articles/${hit.article.id}#${hit.section.id}`,
	};
};

/**
 * Help articles as a source for the palette. Searches the client-side help index, so it works without
 * the quick-search endpoint. The search texts are a chunk of their own; they are loaded with the first
 * query that is long enough, not when the palette opens.
 */
export const useQuickNavHelp = (query: Ref<string>) => {
	const { t } = useI18n();
	const store = useHelpCenterStore();

	const loadSearch = async (): Promise<void> => {
		try {
			await store.ensureSearch();
		} catch (error) {
			// rooms, people and pages still work, so a missing help index is not worth a notification
			logger.error("Quick navigation could not load the help search", error);
		}
	};

	watch(query, (value) => {
		if (value.length < MIN_QUERY_LENGTH || store.isSearchReady) return;
		void loadSearch();
	});

	const entries: ComputedRef<QuickNavEntry[]> = computed(() => {
		const q = query.value;
		if (q.length < MIN_QUERY_LENGTH || !store.isSearchReady) return [];

		const hits = store.search(q, { onlyRelevant: true });
		if (hits.length === 0) return [];

		const showAll: QuickNavEntry = {
			id: "help:all",
			kind: QuickNavKind.HELP,
			title: t("feature.quickNav.help.showAll", { query: q }),
			subtitle: t("feature.quickNav.help.count", { count: hits.length }, hits.length),
			icon: mdiMagnify,
			to: `/help?q=${encodeURIComponent(q)}`,
		};

		return [...hits.slice(0, HELP_HIT_COUNT).map(toEntry), showAll];
	});

	return { entries };
};
