<script setup lang="ts">
/**
 * Rollenwahl – überall dasselbe Bedienelement mit sichtbarem Zustand.
 * Wirkung: Suchreihenfolge, „Häufig gesucht“ und Themenlisten passen sich an. Standard: „Alle“.
 */
import { useHelp } from "@/composables/useHelp";
import type { Audience } from "@/help-core/types";
import { audienceLabel, t } from "@/i18n";

const props = defineProps<{ label?: string; center?: boolean }>();
const { audience } = useHelp();
const options: (Audience | null)[] = [null, "lernende", "lehrende", "schulleitung", "admins"];
const labelOf = (a: Audience | null) => audienceLabel(a ?? "alle");
</script>

<template>
	<div class="role-picker" :class="{ center }" role="radiogroup" :aria-label="label ?? t('audience.label')">
		<span class="rp-label">{{ label ?? t("audience.label") }}:</span>
		<button
			v-for="a in options"
			:key="a ?? 'alle'"
			type="button"
			role="radio"
			class="rp-option"
			:class="{ selected: audience === a }"
			:aria-checked="audience === a"
			@click="audience = a"
		>
			{{ labelOf(a) }}
		</button>
	</div>
</template>

<style scoped>
.role-picker {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 6px;
}
.role-picker.center {
	justify-content: center;
}
.rp-label {
	white-space: nowrap;
	font-size: 0.92rem;
	color: rgba(var(--v-theme-on-surface), 0.75);
	margin-right: 2px;
}
.rp-option {
	flex: none;
	font: inherit;
	font-size: 0.95rem;
	min-height: 36px;
	padding: 4px 14px;
	border-radius: 999px;
	border: 1px solid rgba(var(--v-theme-on-surface), 0.22);
	background: rgb(var(--v-theme-surface));
	color: rgb(var(--v-theme-on-surface));
	cursor: pointer;
	transition: background-color 0.12s ease, border-color 0.12s ease;
}
.rp-option:hover {
	border-color: rgb(var(--v-theme-primary));
}
.rp-option.selected {
	background: rgb(var(--v-theme-primary));
	border-color: rgb(var(--v-theme-primary));
	color: #fff;
	font-weight: 700;
}
@media (max-width: 600px) {
	.role-picker {
		flex-wrap: nowrap;
		overflow-x: auto;
		justify-content: flex-start !important;
		margin-inline: -16px;
		padding: 2px 16px;
		scrollbar-width: none;
	}
	.rp-option {
		min-height: 40px;
	}
}
</style>
