<template>
	<div
		ref="root"
		v-dompurify-html:helpContent="html"
		class="help-article-content"
		data-testid="help-article-content"
		@click="onClick"
	/>
	<VDialog
		v-model="zoomOpen"
		max-width="min(1400px, 95vw)"
		:content-props="{ 'aria-label': zoomed?.label }"
		data-testid="help-image-dialog"
	>
		<VCard>
			<div class="d-flex justify-end pa-1">
				<VBtn
					:icon="mdiClose"
					:aria-label="t('common.labels.close')"
					variant="text"
					size="small"
					data-testid="help-image-dialog-close"
					@click="zoomOpen = false"
				/>
			</div>
			<img v-if="zoomed" :src="zoomed.src" :alt="zoomed.alt" class="help-image-zoomed" />
		</VCard>
	</VDialog>
</template>

<script setup lang="ts">
import { scrollToHelpSection } from "./help-scroll";
import { mdiClose } from "@icons/material";
import { nextTick, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";

const props = defineProps<{ html: string }>();
const { t } = useI18n();
const emit = defineEmits<{ (e: "navigate", to: string): void }>();

const root = ref<HTMLElement>();
const router = useRouter();

/** images are shown at most at ZOOM_FROM px; larger ones can be opened in full size */
const ZOOM_FROM = 520;
const zoomOpen = ref(false);
const zoomed = ref<{ src: string; alt: string; label: string }>();

/** wraps large images in a button, so they can be enlarged with mouse and keyboard */
const addZoomButtons = () => {
	let unnamed = 0;
	for (const img of root.value?.querySelectorAll<HTMLImageElement>("img") ?? []) {
		if (img.closest("a, button") || img.classList.contains("help-inline-icon")) continue;
		if (Number(img.getAttribute("width")) <= ZOOM_FROM) continue;
		const button = document.createElement("button");
		button.type = "button";
		button.className = "help-image-zoom";
		// without alt text, number the buttons so they are not N identical "Enlarge image" entries
		button.setAttribute(
			"aria-label",
			img.alt
				? t("pages.help.article.zoomImage", { alt: img.alt })
				: t("pages.help.article.zoomImageNoAlt", { n: ++unnamed })
		);
		img.replaceWith(button);
		button.append(img);
	}
};
watch(
	() => props.html,
	async () => {
		await nextTick();
		addZoomButtons();
	},
	{ immediate: true, flush: "post" }
);

/** internal help links are plain <a href> in the HTML -> navigate with the router instead of a full page load */
const onClick = (event: MouseEvent) => {
	const zoom = (event.target as HTMLElement | null)?.closest<HTMLButtonElement>("button.help-image-zoom");
	const img = zoom?.querySelector("img");
	if (img) {
		zoomed.value = { src: img.currentSrc || img.src, alt: img.alt, label: zoom?.getAttribute("aria-label") ?? "" };
		zoomOpen.value = true;
		return;
	}
	const link = (event.target as HTMLElement | null)?.closest("a");
	const href = link?.getAttribute("href");
	if (!link || !href || link.target === "_blank" || event.ctrlKey || event.metaKey) return;
	if (href.startsWith("/help/")) {
		event.preventDefault();
		emit("navigate", href);
		router.push(href);
	} else if (href.startsWith("#")) {
		event.preventDefault();
		if (root.value) scrollToHelpSection(decodeURIComponent(href.slice(1)), root.value);
		history.replaceState(history.state, "", href);
	}
};
</script>

<style lang="scss" scoped>
.help-article-content {
	line-height: 1.6;
	max-width: 85ch;
	// side-by-side blocks follow the width of the article area, not the window (also in the context help panel)
	container: help-article / inline-size;

	:deep(h2) {
		font-size: 1.375rem;
		margin: 2rem 0 0.75rem;
		scroll-margin-top: 80px;
	}

	:deep(h3) {
		font-size: 1.125rem;
		margin: 1.5rem 0 0.5rem;
		scroll-margin-top: 80px;
	}

	:deep(p),
	:deep(ul),
	:deep(ol) {
		margin-bottom: 0.875rem;
	}

	:deep(ul),
	:deep(ol) {
		padding-left: 1.5rem;
	}

	:deep(li) {
		margin-bottom: 0.25rem;
	}

	:deep(img) {
		max-width: min(100%, 520px);
		max-height: 480px;
		width: auto;
		height: auto;
		object-fit: contain;
		border: 1px solid rgba(var(--v-theme-on-surface), 0.12);
		border-radius: 8px;
		margin: 0.5rem 0 1rem;
	}

	:deep(img.help-inline-icon) {
		display: inline;
		height: 1.5em;
		width: auto;
		margin: 0 0.15em;
		border: 0;
		border-radius: 0;
		vertical-align: middle;
	}

	:deep(.help-image-zoom) {
		display: block;
		padding: 0;
		border: 0;
		background: none;
		cursor: zoom-in;
		max-width: 100%;

		img {
			display: block;
		}

		&:focus-visible {
			outline: 2px solid rgb(var(--v-theme-primary));
			outline-offset: 2px;
			border-radius: 8px;
		}
	}

	// "::: nebeneinander": text left, its screenshot right; stacked when the article area is narrow
	:deep(.help-sbs-row) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0 1.5rem;
		margin-bottom: 0.5rem;
	}

	@container help-article (min-width: 640px) {
		:deep(.help-sbs-row) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			align-items: start;
		}

		:deep(.help-sbs-media img),
		:deep(.help-sbs-media .help-image-zoom) {
			max-width: 100%;
		}
	}

	:deep(.help-sbs-media p) {
		margin-bottom: 0;
	}

	// themeable illustrations (*.theme.svg): colours follow the active theme
	:deep(.help-themed-svg) {
		display: block;
		max-width: min(100%, 640px);
		height: auto;
		border: 1px solid rgba(var(--v-theme-on-surface), 0.12);
		border-radius: 8px;
		margin: 0.5rem 0 1rem;
		font-family: inherit;
	}

	:deep(.help-svg-surface) {
		fill: rgb(var(--v-theme-surface));
	}

	:deep(.help-svg-fg) {
		fill: rgb(var(--v-theme-on-surface));
	}

	:deep(.help-svg-line) {
		fill: rgba(var(--v-theme-on-surface), 0.12);
	}

	:deep(.help-svg-primary) {
		fill: rgb(var(--v-theme-primary));
	}

	:deep(.help-svg-primary-tint) {
		fill: rgba(var(--v-theme-primary), 0.08);
	}

	:deep(.help-svg-on-primary) {
		fill: rgb(var(--v-theme-on-primary));
	}

	// markers that point at something (arrows, frames) stay the same in every theme
	:deep(.help-svg-annotation) {
		stroke: #ffc400;
	}

	:deep(.help-svg-annotation-fill) {
		fill: #ffc400;
	}

	// separators from the import: quiet, so they do not compete with the header line
	:deep(hr) {
		border: 0;
		border-top: 1px solid rgba(var(--v-theme-on-surface), 0.08);
		margin: 1.5rem 0;
	}

	:deep(.help-table) {
		overflow-x: auto;
		margin-bottom: 1rem;
	}

	:deep(table) {
		border-collapse: collapse;
		width: 100%;
	}

	:deep(th),
	:deep(td) {
		border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.12);
		padding: 0.5rem 0.75rem;
		text-align: left;
		vertical-align: top;
	}

	:deep(th) {
		font-weight: 600;
		background: rgba(var(--v-theme-on-surface), 0.04);
	}

	:deep(code) {
		background: rgba(var(--v-theme-on-surface), 0.06);
		border-radius: 4px;
		padding: 0.1em 0.35em;
		font-size: 0.9em;
	}

	:deep(pre) {
		background: rgba(var(--v-theme-on-surface), 0.06);
		border-radius: 8px;
		padding: 0.75rem 1rem;
		overflow-x: auto;
		margin-bottom: 1rem;
	}

	:deep(.help-callout) {
		border-left: 4px solid rgb(var(--v-theme-info));
		background: rgba(var(--v-theme-info), 0.08);
		border-radius: 4px;
		padding: 0.75rem 1rem;
		margin: 1rem 0;

		> :last-child {
			margin-bottom: 0;
		}
	}

	:deep(.help-callout__title) {
		font-weight: 600;
		margin-bottom: 0.25rem;
	}

	:deep(.help-callout--tip) {
		border-color: rgb(var(--v-theme-success));
		background: rgba(var(--v-theme-success), 0.08);
	}

	:deep(.help-callout--important) {
		border-color: rgb(var(--v-theme-primary));
		background: rgba(var(--v-theme-primary), 0.08);
	}

	:deep(.help-callout--warning),
	:deep(.help-callout--caution) {
		border-color: rgb(var(--v-theme-warning));
		background: rgba(var(--v-theme-warning), 0.1);
	}
}

.help-image-zoomed {
	display: block;
	max-width: 100%;
	max-height: 85vh;
	margin: 0 auto 1rem;
	object-fit: contain;
}
</style>
