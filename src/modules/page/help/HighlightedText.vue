<template>
	<span>
		<template v-for="(part, i) in parts" :key="i">
			<mark v-if="part.match" class="help-highlight">{{ part.text }}</mark>
			<template v-else>{{ part.text }}</template>
		</template>
	</span>
</template>

<script setup lang="ts">
import { normalizeTerm } from "@data-help";
import { computed } from "vue";

const props = defineProps<{ text: string; terms: string[] }>();

/** highlights search terms without v-html (umlaut-insensitive, prefix match) */
const parts = computed(() => {
	const terms = props.terms.map(normalizeTerm).filter((t) => t.length > 1);
	if (!terms.length) return [{ text: props.text, match: false }];
	return props.text.split(/(\s+)/).map((word) => {
		const norm = normalizeTerm(word.replace(/[^\p{L}\p{N}-]/gu, ""));
		return { text: word, match: norm.length > 1 && terms.some((t) => norm.startsWith(t) || t.startsWith(norm)) };
	});
});
</script>

<style scoped>
.help-highlight {
	background: rgba(var(--v-theme-primary), 0.15);
	color: inherit;
	border-radius: 2px;
}
</style>
