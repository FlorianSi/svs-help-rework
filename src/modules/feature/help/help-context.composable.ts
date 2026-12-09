import { type HelpContextEntry, useHelpCenterStore } from "@data-help";
import { computed, type MaybeRefOrGetter, onMounted, toValue } from "vue";

/**
 * Resolves a help reference for contextual help.
 *
 * On mount only the small index of the user's language is loaded (to know whether there is help at all);
 * the text is loaded with `load()`, e.g. when the dialog opens.
 *
 * @param helpRef context key from an article's frontmatter (e.g. "room.members")
 *                or article id with optional anchor (e.g. "raeume/mitglieder-verwalten#rollen-im-raum")
 */
export const useHelpContext = (helpRef: MaybeRefOrGetter<string>, options: { immediate?: boolean } = {}) => {
	const store = useHelpCenterStore();

	const entry = computed<HelpContextEntry | undefined>(() =>
		store.content ? store.resolve(toValue(helpRef)) : undefined
	);

	const load = async () => {
		await store.ensureLoaded();
		if (entry.value) await store.loadArticle(entry.value.article.id);
	};

	onMounted(() => (options.immediate ? load() : store.ensureLoaded()));

	const title = computed(() => entry.value?.section?.title || entry.value?.article.title || "");

	/** undefined while the text is not loaded yet */
	const html = computed(() => (entry.value ? store.getEntryHtml(entry.value) : undefined));

	const articleLink = computed(() => {
		if (!entry.value) return undefined;
		const hash = entry.value.section ? `#${entry.value.section.id}` : "";
		return `/help/articles/${entry.value.article.id}${hash}`;
	});

	return { entry, title, html, articleLink, load, isLoading: computed(() => store.isLoading) };
};
