<script setup lang="ts">
import { TYPE_META, type HelpUnit } from "@/help-core/types";
import { icon } from "@/icons";

defineProps<{ unit: HelpUnit; topicTitle?: string; dense?: boolean }>();
</script>

<template>
	<a :href="`#${unit.id}`" class="unit-link">
		<v-card variant="flat" class="hover-lift h-100" :class="dense ? 'pa-3' : 'pa-4'">
			<div class="d-flex align-center ga-2 mb-1 text-caption muted">
				<v-icon :icon="icon(TYPE_META[unit.type].icon)" size="16" />
				<span>{{ TYPE_META[unit.type].label }}</span>
				<template v-if="topicTitle"><span aria-hidden="true">·</span><span>{{ topicTitle }}</span></template>
				<template v-if="unit.steps_time"><span aria-hidden="true">·</span><span>{{ unit.steps_time }}</span></template>
			</div>
			<div class="font-weight-bold" :class="dense ? 'text-body-1' : 'text-subtitle-1'">{{ unit.title }}</div>
			<div v-if="!dense" class="text-body-2 muted mt-1">{{ unit.summary }}</div>
		</v-card>
	</a>
</template>
