<template>
	<!--
		Side panel next to the page (prototype "In-App-Hilfe"): no scrim and no focus trap, so the page stays usable
		while the help is open. Esc and the close button close it.
	-->
	<VDialog
		v-model="isOpen"
		class="help-panel-overlay"
		:scrim="false"
		:retain-focus="false"
		persistent
		no-click-animation
		scroll-strategy="none"
		transition="slide-x-reverse-transition"
		:content-props="{ 'aria-label': t('feature.help.panel.title') }"
		data-testid="help-context-dialog"
	>
		<VCard class="help-panel" @keydown.esc.stop="isOpen = false">
			<div class="help-panel__header">
				<VBtn
					v-if="history.length"
					:icon="mdiArrowLeft"
					variant="text"
					size="small"
					:aria-label="t('feature.help.panel.back')"
					data-testid="help-panel-back"
					@click="goBack"
				/>
				<VIcon v-else :icon="mdiHelpCircleOutline" color="primary" class="mx-2" />
				<div class="flex-1-1 min-w-0">
					<div class="font-weight-bold">{{ t("feature.help.panel.title") }}</div>
					<div v-if="pageLabel" class="text-caption text-medium-emphasis text-truncate">
						{{ t("feature.help.panel.context", { label: pageLabel }) }}
					</div>
				</div>
				<VBtn
					:icon="mdiClose"
					variant="text"
					size="small"
					:aria-label="t('common.labels.close')"
					data-testid="help-context-close"
					@click="isOpen = false"
				/>
			</div>

			<div class="px-4 pb-2">
				<VTextField
					v-model="query"
					:aria-label="t('feature.help.panel.search')"
					:placeholder="t('feature.help.panel.search')"
					:prepend-inner-icon="mdiMagnify"
					type="search"
					density="compact"
					variant="outlined"
					hide-details
					clearable
					data-testid="help-panel-search"
					@focus="store.ensureSearch()"
					@click:clear="query = ''"
				/>
			</div>

			<div ref="body" class="help-panel__body">
				<!-- search inside the panel: the reader stays on the page -->
				<section v-if="trimmedQuery" data-testid="help-panel-results">
					<div class="help-panel__label" role="status">
						{{ t("feature.help.panel.results", { query: trimmedQuery }) }}
					</div>
					<VProgressLinear v-if="!store.isSearchReady" indeterminate color="primary" />
					<VList v-else-if="hits.length" density="compact" class="pa-0">
						<VListItem
							v-for="(hit, rank) in hits"
							:key="hit.article.id"
							:title="hit.section.title || hit.article.title"
							:subtitle="hit.section.title ? hit.article.title : undefined"
							:lang="hit.article.fallbackLocale"
							class="px-0"
							data-testid="help-panel-hit"
							@click="showHit(hit.article.id, hit.section.id, rank)"
						/>
					</VList>
					<p v-else class="text-body-2">{{ t("feature.help.panel.none") }}</p>
				</section>

				<template v-else-if="current">
					<h2 class="help-panel__title" :lang="current.article.fallbackLocale">{{ entryTitle(current) }}</h2>
					<p
						v-if="current.section"
						class="text-body-2 text-medium-emphasis mb-3"
						:lang="current.article.fallbackLocale"
					>
						{{ current.article.title }}
					</p>
					<p v-if="current.article.fallbackLocale" class="text-caption text-medium-emphasis mb-2">
						{{ t("pages.help.article.fallback") }}
					</p>
					<p
						v-else-if="current.article.machineTranslated"
						class="text-caption text-medium-emphasis mb-2"
						data-testid="help-context-machine-translated"
					>
						{{ t("pages.help.article.machineTranslated") }}
					</p>
					<div :lang="current.article.fallbackLocale">
						<HelpArticleContent v-if="html !== undefined" :html="html" @navigate="isOpen = false" />
						<VProgressLinear v-else indeterminate color="primary" data-testid="help-context-loading" />
					</div>
					<VBtn
						:to="linkOf(current)"
						:append-icon="mdiArrowRight"
						variant="tonal"
						color="primary"
						class="mt-4"
						data-testid="help-context-open-article"
						@click="isOpen = false"
					>
						{{ t("feature.help.contextButton.openArticle") }}
					</VBtn>

					<section v-if="forPage.length" class="mt-6" data-testid="help-panel-for-page">
						<div class="help-panel__label">{{ t("feature.help.panel.forPage") }}</div>
						<VList density="compact" class="pa-0">
							<VListItem
								v-for="entry in forPage"
								:key="entry.key"
								:title="entryTitle(entry)"
								:lang="entry.article.fallbackLocale"
								:append-icon="mdiChevronRight"
								class="px-0"
								data-testid="help-panel-for-page-item"
								@click="show(entry)"
							/>
						</VList>
					</section>
				</template>
			</div>

			<div class="help-panel__footer">
				<VBtn to="/help" variant="text" size="small" data-testid="help-panel-home" @click="isOpen = false">
					{{ t("feature.help.panel.home") }}
				</VBtn>
				<VSpacer />
				<VBtn href="/help/contact" variant="text" size="small" @click="onContact">
					{{ t("pages.help.contact.link") }}
				</VBtn>
			</div>
		</VCard>
	</VDialog>
</template>

<script setup lang="ts">
import HelpArticleContent from "./HelpArticleContent.vue";
import { type HelpContextEntry, useHelpCenterStore } from "@data-help";
import {
	mdiArrowLeft,
	mdiArrowRight,
	mdiChevronRight,
	mdiClose,
	mdiHelpCircleOutline,
	mdiMagnify,
} from "@icons/material";
import { refDebounced } from "@vueuse/core";
import { computed, ref, useTemplateRef, watch } from "vue";
import { useI18n } from "vue-i18n";

const props = defineProps<{
	/** context key (e.g. "room.members") or article id with optional #anchor */
	helpRef: string;
	/** name of the page, shown as "zu: …" */
	pageLabel?: string;
}>();
const isOpen = defineModel<boolean>({ default: false });

const { t } = useI18n();
const store = useHelpCenterStore();

/** entry shown; starts with the one of helpRef, the reader can move to related entries and back */
const current = ref<HelpContextEntry>();
const history = ref<HelpContextEntry[]>([]);
const query = ref("");
const debounced = refDebounced(query, 150);
const trimmedQuery = computed(() => (debounced.value ?? "").trim());
const hits = computed(() => (trimmedQuery.value ? store.search(trimmedQuery.value).slice(0, 8) : []));

const forPage = computed(() => store.entriesForPage(props.helpRef).filter((e) => e.key !== current.value?.key));
const html = computed(() => (current.value ? store.getEntryHtml(current.value) : undefined));
const body = useTemplateRef<HTMLElement>("body");

const entryTitle = (entry: HelpContextEntry) => entry.section?.title || entry.article.title;
const linkOf = (entry: HelpContextEntry) =>
	store.linkTo(`${entry.article.id}${entry.section ? `#${entry.section.id}` : ""}`);

const show = (entry: HelpContextEntry, remember = true) => {
	if (remember && current.value) history.value.push(current.value);
	current.value = entry;
	query.value = "";
	store.loadArticle(entry.article.id);
	body.value?.scrollTo?.({ top: 0 });
};
const goBack = () => {
	const previous = history.value.pop();
	if (previous) show(previous, false);
};
const showHit = (articleId: string, sectionId: string, rank: number) => {
	store.track({ name: "help_search_result_click", article: articleId, rank, place: "panel" });
	const entry = store.resolve(sectionId ? `${articleId}#${sectionId}` : articleId);
	if (entry) show(entry);
};
const onContact = () => store.track({ name: "help_contact_open", from: `panel:${props.helpRef}` });

watch(trimmedQuery, (q) => {
	if (q) store.ensureSearch();
});

let lastTracked = "";
watch([trimmedQuery, () => store.isSearchReady], ([value, ready]) => {
	if (!value || !ready || value === lastTracked) return;
	lastTracked = value;
	store.track({ name: "help_search", query_length: value.length, hits: hits.value.length, place: "panel" });
	if (!hits.value.length) store.track({ name: "help_search_no_result", query: value, place: "panel" });
});

// every opening starts with the help for this place
watch(
	isOpen,
	async (open) => {
		if (!open) return;
		await store.ensureLoaded();
		history.value = [];
		query.value = "";
		const entry = store.resolve(props.helpRef);
		if (entry) show(entry, false);
	},
	{ immediate: true }
);
</script>

<style lang="scss" scoped>
.help-panel {
	display: flex;
	flex-direction: column;
	height: 100%;
	border-radius: 0 !important;
	border-left: 1px solid rgba(var(--v-theme-on-surface), 0.12);
}

.help-panel__header {
	display: flex;
	align-items: center;
	gap: 4px;
	padding: 8px 8px 8px 8px;
}

.help-panel__body {
	flex: 1 1 auto;
	overflow-y: auto;
	padding: 8px 16px 16px;
	overscroll-behavior: contain;
}

.help-panel__title {
	font-size: 1.2rem;
	font-weight: 700;
	line-height: 1.3;
	margin-bottom: 4px;
}

.help-panel__label {
	font-size: 0.8rem;
	font-weight: 700;
	text-transform: uppercase;
	letter-spacing: 0.04em;
	color: rgba(var(--v-theme-on-surface), 0.6);
	margin-bottom: 4px;
}

.help-panel__footer {
	display: flex;
	align-items: center;
	padding: 4px 8px;
	border-top: 1px solid rgba(var(--v-theme-on-surface), 0.12);
}
</style>

<style lang="scss">
// the dialog content is teleported, so this cannot be scoped
.help-panel-overlay > .v-overlay__content {
	position: fixed;
	top: var(--topbar-height, 64px);
	right: 0;
	bottom: 0;
	margin: 0 !important;
	width: min(420px, 100vw) !important;
	max-width: 100vw !important;
	max-height: none !important;
	height: auto;
	box-shadow: -8px 0 24px rgba(0, 0, 0, 0.12);
}
</style>
