<template>
	<VBtn
		v-if="entry || isLoading"
		:icon="mdiHelpCircleOutline"
		variant="text"
		:size="size"
		:aria-label="t('feature.help.contextButton.ariaLabel', { title: title || t('global.sidebar.item.helpArea') })"
		:title="t('feature.help.contextButton.ariaLabel', { title: title || t('global.sidebar.item.helpArea') })"
		:aria-expanded="isOpen"
		data-testid="help-context-button"
		@click="open"
	/>
	<HelpPanel v-if="entry" v-model="isOpen" :help-ref="helpRef" :page-label="pageLabel" />
</template>

<script setup lang="ts">
import { useHelpContext } from "./help-context.composable";
import HelpPanel from "./HelpPanel.vue";
import { useHelpCenterStore } from "@data-help";
import { mdiHelpCircleOutline } from "@icons/material";
import { ref } from "vue";
import { useI18n } from "vue-i18n";

const props = withDefaults(
	defineProps<{
		/** context key (e.g. "room.members") or article id with optional #anchor */
		helpRef: string;
		/** name of the page, shown in the panel as "zu: …" */
		pageLabel?: string;
		size?: "x-small" | "small" | "default";
	}>(),
	{ size: "small", pageLabel: undefined }
);

const { t } = useI18n();
const isOpen = ref(false);
const { entry, title, isLoading } = useHelpContext(() => props.helpRef);
const store = useHelpCenterStore();

const open = () => {
	isOpen.value = !isOpen.value;
	if (isOpen.value) store.track({ name: "help_context_open", ref: props.helpRef, kind: "panel" });
};
</script>
