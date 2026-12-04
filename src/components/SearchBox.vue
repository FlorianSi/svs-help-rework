<script setup lang="ts">
/** Sofortsuche mit Trefferliste unter dem Feld (Tastatur: ↑ ↓ Enter, Esc). */
import { useHelp } from "@/composables/useHelp";
import { TYPE_META } from "@/help-core/types";
import { icon } from "@/icons";
import { computed, ref } from "vue";

const props = withDefaults(defineProps<{ size?: "large" | "normal"; placeholder?: string; autofocus?: boolean; maxResults?: number }>(), {
	size: "normal",
	placeholder: "Suchen, z. B. „Passwort vergessen“ oder „Raum erstellen“",
	maxResults: 7,
});
const emit = defineEmits<{ pick: [id: string]; submit: [q: string] }>();
const { search, tenant, audience, repo, query } = useHelp();

const q = ref(query.value);
const focused = ref(false);
const active = ref(0);
const hits = computed(() => search.search(q.value, { tenant: tenant.value, audience: audience.value, limit: props.maxResults }));
const open = computed(() => focused.value && q.value.trim().length >= 2);

function pick(id: string) {
	query.value = q.value;
	focused.value = false;
	emit("pick", id);
	location.hash = id;
}
function onKey(e: KeyboardEvent) {
	if (!open.value) return;
	if (e.key === "ArrowDown") {
		e.preventDefault();
		active.value = Math.min(active.value + 1, hits.value.length);
	} else if (e.key === "ArrowUp") {
		e.preventDefault();
		active.value = Math.max(active.value - 1, 0);
	} else if (e.key === "Enter") {
		e.preventDefault();
		if (active.value < hits.value.length && hits.value[active.value]) pick(hits.value[active.value].unit.id);
		else showAll();
	} else if (e.key === "Escape") focused.value = false;
}
function showAll() {
	query.value = q.value;
	focused.value = false;
	emit("submit", q.value);
	location.hash = "suche";
}
const topicTitle = (id: string) => repo.topic(id)?.title ?? "";
</script>

<template>
	<div class="search-box" :class="`search-box--${size}`">
		<v-text-field
			v-model="q"
			:prepend-inner-icon="icon('mdiMagnify')"
			:placeholder="placeholder"
			:autofocus="autofocus"
			hide-details
			clearable
			bg-color="surface"
			:density="size === 'large' ? 'default' : 'comfortable'"
			rounded="lg"
			role="combobox"
			:aria-expanded="open"
			aria-label="Hilfe durchsuchen"
			autocomplete="off"
			@update:model-value="active = 0"
			@focus="focused = true"
			@blur="setTimeout(() => (focused = false), 180)"
			@keydown="onKey"
		/>
		<v-card v-if="open" class="search-results" elevation="8" rounded="lg" role="listbox">
			<template v-if="hits.length">
				<button
					v-for="(h, i) in hits"
					:key="h.unit.id"
					class="hit"
					:class="{ active: i === active }"
					role="option"
					:aria-selected="i === active"
					@mousedown.prevent="pick(h.unit.id)"
					@mouseenter="active = i"
				>
					<v-icon :icon="icon(TYPE_META[h.unit.type].icon)" size="20" class="mt-1" color="primary" />
					<span class="d-block text-left">
						<span class="d-block font-weight-bold">{{ h.unit.title }}</span>
						<span class="d-block text-body-2 muted">{{ h.unit.summary }}</span>
						<span class="d-block text-caption muted">{{ TYPE_META[h.unit.type].label }} · {{ topicTitle(h.unit.topic) }}</span>
					</span>
				</button>
				<button class="hit all" :class="{ active: active === hits.length }" @mousedown.prevent="showAll">
					<v-icon :icon="icon('mdiKeyboardReturn')" size="18" />
					<span>Alle Ergebnisse für „{{ q }}“ anzeigen</span>
				</button>
			</template>
			<div v-else class="pa-4 text-body-2">
				Keine passende Hilfe gefunden. Versuchen Sie ein anderes Wort oder
				<a href="#kontakt">schreiben Sie uns</a>.
			</div>
		</v-card>
	</div>
</template>

<script lang="ts">
export default { methods: { setTimeout: (fn: () => void, ms: number) => window.setTimeout(fn, ms) } };
</script>

<style scoped>
.search-box {
	position: relative;
	width: 100%;
}
.search-box--large :deep(.v-field) {
	font-size: 1.15rem;
	box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}
.search-box--large :deep(input) {
	min-height: 60px;
}
.search-results {
	position: absolute;
	top: calc(100% + 6px);
	left: 0;
	right: 0;
	z-index: 20;
	max-height: min(70vh, 560px);
	overflow-y: auto;
	padding: 6px;
}
.hit {
	display: flex;
	gap: 12px;
	width: 100%;
	padding: 10px 12px;
	border-radius: 8px;
	text-align: left;
	color: inherit;
	font: inherit;
	background: none;
	border: 0;
	cursor: pointer;
}
.hit.active {
	background: rgb(var(--v-theme-primary-lighten));
}
.hit.all {
	align-items: center;
	color: rgb(var(--v-theme-primary));
	font-weight: 700;
	font-size: 0.95rem;
}
</style>
