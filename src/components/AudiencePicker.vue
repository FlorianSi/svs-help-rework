<script setup lang="ts">
import { useHelp } from "@/composables/useHelp";
import { AUDIENCE_META, type Audience } from "@/help-core/types";
import { icon } from "@/icons";

defineProps<{ label?: string }>();
const { audience } = useHelp();
const options: Audience[] = ["lehrende", "lernende", "schulleitung", "admins"];
const toggle = (a: Audience) => (audience.value = audience.value === a ? null : a);
</script>

<template>
	<div class="d-flex flex-wrap align-center ga-2" role="group" :aria-label="label ?? 'Ich bin …'">
		<span v-if="label" class="text-body-2 font-weight-bold mr-1">{{ label }}</span>
		<v-chip
			v-for="a in options"
			:key="a"
			:prepend-icon="icon(AUDIENCE_META[a].icon)"
			:color="audience === a ? 'primary' : undefined"
			:variant="audience === a ? 'flat' : 'outlined'"
			:aria-pressed="audience === a"
			size="default"
			@click="toggle(a)"
		>
			{{ AUDIENCE_META[a].label }}
		</v-chip>
	</div>
</template>
