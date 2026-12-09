<template>
	<!--
		Inline hint at a control (prototype "Hinweis an einem Button"): a short answer right where the question comes
		up, "Mehr erfahren" opens the help panel with the whole section.
	-->
	<VMenu
		v-if="entry"
		v-model="isMenuOpen"
		:close-on-content-click="false"
		location="bottom"
		max-width="340"
		@update:model-value="onToggle"
	>
		<template #activator="{ props: activator }">
			<VBtn
				v-bind="activator"
				:icon="mdiInformationOutline"
				variant="text"
				size="x-small"
				class="help-hint"
				:aria-label="t('feature.help.hint.ariaLabel', { title })"
				data-testid="help-hint-button"
			/>
		</template>
		<VCard class="pa-4" data-testid="help-hint-card">
			<div class="font-weight-bold mb-1" :lang="entry.article.fallbackLocale">{{ title }}</div>
			<p v-if="teaser" class="text-body-2 mb-2" :lang="entry.article.fallbackLocale" data-testid="help-hint-text">
				{{ teaser }}
			</p>
			<VProgressLinear v-else-if="html === undefined" indeterminate color="primary" class="mb-2" />
			<VBtn
				variant="text"
				color="primary"
				size="small"
				class="px-0"
				:append-icon="mdiArrowRight"
				data-testid="help-hint-more"
				@click="openPanel"
			>
				{{ t("feature.help.hint.more") }}
			</VBtn>
		</VCard>
	</VMenu>
	<HelpPanel v-if="entry" v-model="isPanelOpen" :help-ref="helpRef" :page-label="pageLabel" />
</template>

<script setup lang="ts">
import { useHelpContext } from "./help-context.composable";
import HelpPanel from "./HelpPanel.vue";
import { useHelpCenterStore } from "@data-help";
import { mdiArrowRight, mdiInformationOutline } from "@icons/material";
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";

const props = defineProps<{
	/** context key (e.g. "room.invitation-link") or article id with optional #anchor */
	helpRef: string;
	/** name of the page, shown in the panel as "zu: …" */
	pageLabel?: string;
}>();

const TEASER_LENGTH = 220;

const { t } = useI18n();
const store = useHelpCenterStore();
const { entry, title, html, load } = useHelpContext(() => props.helpRef);
const isMenuOpen = ref(false);
const isPanelOpen = ref(false);

/** first sentences of the section as plain text: enough to answer the question at the control */
const teaser = computed(() => {
	if (!html.value) return entry.value?.article.description ?? "";
	const doc = new DOMParser().parseFromString(html.value, "text/html");
	const text = [...doc.querySelectorAll("p, li")]
		.map((el) => el.textContent?.replace(/\s+/g, " ").trim() ?? "")
		.filter(Boolean)
		.join(" ");
	if (text.length <= TEASER_LENGTH) return text;
	return `${text.slice(0, text.lastIndexOf(" ", TEASER_LENGTH))} …`;
});

const onToggle = (open: boolean) => {
	if (!open) return;
	load();
	store.track({ name: "help_context_open", ref: props.helpRef, kind: "hint" });
};

const openPanel = () => {
	isMenuOpen.value = false;
	isPanelOpen.value = true;
};
</script>

<style lang="scss" scoped>
.help-hint {
	color: rgb(var(--v-theme-info)) !important;
}
</style>
