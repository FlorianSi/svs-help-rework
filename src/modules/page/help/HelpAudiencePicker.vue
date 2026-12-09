<template>
	<div class="audience-picker" role="radiogroup" :aria-label="t('pages.help.audience.label')">
		<span class="audience-picker__label" aria-hidden="true">{{ t("pages.help.audience.label") }}:</span>
		<button
			v-for="(option, index) in HELP_AUDIENCES"
			:key="option"
			ref="buttons"
			type="button"
			role="radio"
			class="audience-picker__option"
			:class="{ selected: option === modelValue }"
			:aria-checked="option === modelValue"
			:tabindex="option === modelValue ? 0 : -1"
			:data-testid="`help-audience-${option}`"
			@click="select(option)"
			@keydown="onKeydown($event, index)"
		>
			{{ t(`pages.help.audience.${option}`) }}
		</button>
	</div>
</template>

<script setup lang="ts">
import { HELP_AUDIENCES, type HelpAudience } from "@data-help";
import { useTemplateRef } from "vue";
import { useI18n } from "vue-i18n";

const modelValue = defineModel<HelpAudience>({ required: true });
const { t } = useI18n();
const buttons = useTemplateRef<HTMLButtonElement[]>("buttons");

const select = (option: HelpAudience) => {
	modelValue.value = option;
};

// radio group: arrow keys move the selection (WAI-ARIA radio group pattern)
const onKeydown = (event: KeyboardEvent, index: number) => {
	const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
	if (!step) return;
	event.preventDefault();
	const next = (index + step + HELP_AUDIENCES.length) % HELP_AUDIENCES.length;
	select(HELP_AUDIENCES[next]);
	buttons.value?.[next]?.focus();
};
</script>

<style lang="scss" scoped>
.audience-picker {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: center;
	gap: 6px;
}

.audience-picker__label {
	white-space: nowrap;
	font-size: 0.92rem;
	color: rgba(var(--v-theme-on-surface), 0.75);
	margin-right: 2px;
}

.audience-picker__option {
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
	transition:
		background-color 0.12s ease,
		border-color 0.12s ease;

	&:hover {
		border-color: rgb(var(--v-theme-primary));
	}

	&:focus-visible {
		outline: 2px solid rgb(var(--v-theme-primary));
		outline-offset: 2px;
	}

	&.selected {
		background: rgb(var(--v-theme-primary));
		border-color: rgb(var(--v-theme-primary));
		color: rgb(var(--v-theme-on-primary));
		font-weight: 700;
	}
}

@media (max-width: 600px) {
	.audience-picker {
		flex-wrap: nowrap;
		overflow-x: auto;
		justify-content: flex-start;
		margin-inline: -16px;
		padding: 2px 16px;
		scrollbar-width: none;
	}

	.audience-picker__option {
		min-height: 40px;
	}
}
</style>
