<script setup lang="ts">
import { TYPE_META, type HelpUnit } from "@/help-core/types";
import { locale, t, typeLabel } from "@/i18n";
import { icon } from "@/icons";

defineProps<{ unit: HelpUnit; topicTitle?: string; dense?: boolean }>();
</script>

<template>
	<a :href="`#${unit.id}`" class="unit-link">
		<v-card variant="flat" class="hover-lift h-100" :class="dense ? 'pa-3' : 'pa-4'">
			<div class="d-flex align-center ga-2 mb-1 text-caption muted">
				<v-icon :icon="icon(TYPE_META[unit.type].icon)" size="16" />
				<span>{{ typeLabel(unit.type) }}</span>
				<template v-if="topicTitle"><span aria-hidden="true">·</span><span>{{ topicTitle }}</span></template>
				<template v-if="unit.steps_time"><span aria-hidden="true">·</span><span>{{ unit.steps_time }}</span></template>
				<span v-if="unit.lang && unit.lang !== locale" class="lang-badge" :title="t('lang.de.badge')" :lang="unit.lang">{{ unit.lang.toUpperCase() }}</span>
			</div>
			<div class="font-weight-bold" :class="dense ? 'text-body-1' : 'text-subtitle-1'">{{ unit.title }}</div>
			<div v-if="!dense" class="text-body-2 muted mt-1">{{ unit.summary }}</div>
		</v-card>
	</a>
</template>

<style scoped>
.lang-badge {
	margin-left: auto;
	padding: 0 6px;
	border: 1px solid rgba(var(--v-theme-on-surface), 0.35);
	border-radius: 4px;
	font-size: 0.7rem;
	font-weight: 700;
	line-height: 1.5;
}
</style>
