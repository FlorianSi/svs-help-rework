<template>
	<nav
		class="help-toc"
		:class="{ 'help-toc--collapsible': collapsible }"
		:aria-label="label"
		data-testid="help-article-toc"
	>
		<details v-if="collapsible" :open="open" class="help-toc__details" @toggle="onToggle">
			<summary class="help-toc__summary" data-testid="help-article-toc-toggle">
				<span>{{ label }}</span>
				<span v-if="activeTitle" class="help-toc__current text-medium-emphasis">{{ activeTitle }}</span>
				<VIcon :icon="mdiChevronDown" size="20" class="help-toc__chevron" />
			</summary>
			<ul class="help-toc__list">
				<li v-for="item in items" :key="item.id" :class="itemClass(item)">
					<a :href="`#${item.id}`" :aria-current="ariaCurrent(item)" @click.prevent="select(item.id)">
						{{ plain(item.title) }}
					</a>
				</li>
			</ul>
		</details>
		<template v-else>
			<p class="help-toc__heading text-overline">{{ label }}</p>
			<ul class="help-toc__list">
				<li v-for="item in items" :key="item.id" :class="itemClass(item)">
					<a :href="`#${item.id}`" :aria-current="ariaCurrent(item)" @click.prevent="select(item.id)">
						{{ plain(item.title) }}
					</a>
				</li>
			</ul>
		</template>
	</nav>
</template>

<script setup lang="ts">
import type { HelpSection } from "@data-help";
import { mdiChevronDown } from "@icons/material";
import { computed, ref } from "vue";

const props = defineProps<{
	items: HelpSection[];
	activeId?: string;
	label: string;
	/** small screens: a closed "On this page" box above the article instead of the sticky column */
	collapsible?: boolean;
}>();

const emit = defineEmits<{ select: [id: string] }>();

const open = ref(false);
/** "❓ Welche Dateiformate …" -> "Welche Dateiformate …": emoji from the import are noise in a list of links */
const plain = (title: string) => title.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, "");
const activeTitle = computed(() => {
	const title = props.items.find((i) => i.id === props.activeId)?.title;
	return title && plain(title);
});

const itemClass = (item: HelpSection) => [`level-${item.level}`, { active: item.id === props.activeId }];
const ariaCurrent = (item: HelpSection) => (item.id === props.activeId ? "location" : undefined);

const onToggle = (event: Event) => {
	open.value = (event.target as HTMLDetailsElement).open;
};

const select = (id: string) => {
	open.value = false;
	emit("select", id);
};
</script>

<style lang="scss" scoped>
.help-toc__heading {
	margin-bottom: 0.5rem;
}

.help-toc__list {
	list-style: none;
	padding: 0;
	margin: 0;
	border-left: 2px solid rgba(var(--v-theme-on-surface), 0.12);

	li {
		font-size: 0.875rem;
		line-height: 1.35;

		&.level-3 a {
			padding-left: 1.5rem;
			font-size: 0.8125rem;
		}
	}

	a {
		display: block;
		margin-left: -2px;
		padding: 0.3rem 0 0.3rem 0.75rem;
		border-left: 2px solid transparent;
		color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
		text-decoration: none;

		&:hover {
			color: rgb(var(--v-theme-on-surface));
		}
	}

	li.active > a {
		border-left-color: rgb(var(--v-theme-primary));
		color: rgb(var(--v-theme-primary));
		font-weight: 600;
	}
}

.help-toc__details {
	border: 1px solid rgba(var(--v-theme-on-surface), 0.12);
	border-radius: 8px;
	background: rgb(var(--v-theme-surface));

	&[open] .help-toc__chevron {
		transform: rotate(180deg);
	}

	.help-toc__list {
		margin: 0 1rem 0.75rem;
	}
}

.help-toc__summary {
	display: flex;
	align-items: center;
	gap: 0.75rem;
	padding: 0.75rem 1rem;
	cursor: pointer;
	list-style: none;
	font-weight: 600;

	&::-webkit-details-marker {
		display: none;
	}
}

.help-toc__current {
	flex: 1;
	min-width: 0;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	font-weight: 400;
	font-size: 0.875rem;
}

.help-toc__chevron {
	margin-left: auto;
	transition: transform 0.15s ease-out;

	@media (prefers-reduced-motion: reduce) {
		transition: none;
	}
}
</style>
