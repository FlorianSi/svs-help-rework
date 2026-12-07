<script setup lang="ts">
/** Sofortsuche mit Trefferliste unter dem Feld (Tastatur: ↑ ↓ Enter, Esc). */
import { useHelp } from "@/composables/useHelp";
import { track } from "@/composables/useTelemetry";
import { TYPE_META } from "@/help-core/types";
import { locale, t, typeLabel } from "@/i18n";
import { icon } from "@/icons";
import { computed, ref, watch } from "vue";

const props = withDefaults(defineProps<{ size?: "large" | "normal"; placeholder?: string; autofocus?: boolean; maxResults?: number }>(), {
	size: "normal",
	maxResults: 7,
});
const emit = defineEmits<{ pick: [id: string]; submit: [q: string] }>();
const { search, tenant, audience, repo, query, loadSearch } = useHelp();

const q = ref(query.value);
const focused = ref(false);
const active = ref(0);
const hits = computed(() => search.search(q.value, { tenant: tenant.value, audience: audience.value, limit: props.maxResults }));
const open = computed(() => focused.value && q.value.trim().length >= 2);

function onFocus() {
	focused.value = true;
	void loadSearch(); // Suchtexte laden, sobald jemand suchen will
}
function onBlur() {
	setTimeout(() => (focused.value = false), 180);
}

// Messung: Suche erst zählen, wenn die Eingabe kurz ruht (keine Zwischenstände)
let timer: ReturnType<typeof setTimeout> | undefined;
watch([q, () => search.ready], () => {
	clearTimeout(timer);
	const term = (q.value ?? "").trim();
	if (term.length < 2 || !search.ready) return;
	timer = setTimeout(() => {
		const common = { tenant: tenant.value, audience: audience.value };
		track({ name: "help_search", results: hits.value.length, query_length: term.length, ...common });
		if (!hits.value.length) track({ name: "help_search_no_result", query: term.toLowerCase(), ...common });
	}, 900);
});

function pick(id: string, section?: string) {
	const rank = hits.value.findIndex((h) => h.unit.id === id) + 1;
	track({ name: "help_search_result_click", unit: id, rank, tenant: tenant.value, audience: audience.value });
	query.value = q.value;
	focused.value = false;
	emit("pick", id);
	location.hash = section ? `${id}--${section}` : id;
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
		if (active.value < hits.value.length && hits.value[active.value]) pick(hits.value[active.value].unit.id, hits.value[active.value].section?.id);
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
			:placeholder="placeholder ?? t('searchbox.placeholder')"
			:autofocus="autofocus"
			hide-details
			clearable
			bg-color="surface"
			:density="size === 'large' ? 'default' : 'comfortable'"
			rounded="lg"
			role="combobox"
			:aria-expanded="open"
			:aria-label="t('searchbox.aria')"
			autocomplete="off"
			@update:model-value="active = 0"
			@focus="onFocus"
			@blur="onBlur"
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
					@mousedown.prevent="pick(h.unit.id, h.section?.id)"
					@mouseenter="active = i"
				>
					<v-icon :icon="icon(TYPE_META[h.unit.type].icon)" size="20" class="mt-1" color="primary" />
					<span class="d-block text-left">
						<span class="d-block font-weight-bold">{{ h.unit.title }}<span v-if="h.unit.lang && h.unit.lang !== locale" class="lang-badge" :title="t('lang.de.badge')" :lang="h.unit.lang">{{ h.unit.lang.toUpperCase() }}</span></span>
						<span class="d-block text-body-2 muted">{{ h.unit.summary }}</span>
						<span class="d-block text-caption muted">
							{{ typeLabel(h.unit.type) }} · {{ topicTitle(h.unit.topic) }}<template v-if="h.section"> · {{ t("searchbox.section", { section: h.section.text }) }}</template>
						</span>
					</span>
				</button>
				<button class="hit all" :class="{ active: active === hits.length }" @mousedown.prevent="showAll">
					<v-icon :icon="icon('mdiKeyboardReturn')" size="18" />
					<span>{{ t("searchbox.all", { q: q ?? "" }) }}</span>
				</button>
			</template>
			<div v-else-if="!search.ready" class="pa-4 text-body-2 muted">{{ t("search.preparing") }}</div>
			<div v-else class="pa-4 text-body-2">
				{{ t("searchbox.none.before") }}
				<a href="#kontakt">{{ t("searchbox.none.link") }}</a>.
			</div>
		</v-card>
	</div>
</template>

<style scoped>
.lang-badge {
	margin-left: 8px;
	padding: 0 6px;
	border: 1px solid rgba(var(--v-theme-on-surface), 0.35);
	border-radius: 4px;
	font-size: 0.7rem;
	font-weight: 700;
	vertical-align: 1px;
}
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
