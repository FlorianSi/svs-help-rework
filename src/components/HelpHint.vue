<script setup lang="ts">
/**
 * Kleiner Hilfe-Hinweis direkt an einem Bedienelement (ⓘ).
 * Zeigt Titel + Kurztext einer Einheit; „Mehr erfahren“ öffnet die volle Einheit im Panel.
 * Im nuxt-client: <HelpHint unit="mitglieder-zu-einem-raum-hinzufuegen" />
 */
import { useHelp } from "@/composables/useHelp";
import { icon } from "@/icons";
import { t } from "@/i18n";
import { computed, ref } from "vue";

const props = defineProps<{ unit: string }>();
const emit = defineEmits<{ more: [id: string] }>();
const { repo } = useHelp();
const u = computed(() => repo.unit(props.unit));
const open = ref(false);
</script>

<template>
	<v-menu v-if="u" v-model="open" location="bottom" :close-on-content-click="false" max-width="320">
		<template #activator="{ props: p }">
			<v-btn v-bind="p" :icon="icon('mdiInformationOutline')" variant="text" size="x-small" density="comfortable" :aria-label="t('hint.aria', { title: u.title })" class="help-hint" />
		</template>
		<v-card class="pa-4" rounded="lg">
			<div class="font-weight-bold mb-1">{{ u.title }}</div>
			<div class="text-body-2 muted mb-3">{{ u.summary }}</div>
			<v-btn size="small" color="primary" variant="tonal" @click="open = false; emit('more', u.id)">{{ t("hint.more") }}</v-btn>
		</v-card>
	</v-menu>
</template>

<style scoped>
.help-hint {
	color: rgb(var(--v-theme-info)) !important;
}
</style>
