<script setup lang="ts">
/**
 * Einbettbare In-App-Hilfe (Seitenleiste/Dialog).
 * Im nuxt-client: <HelpPanel :context="route.name" /> – zeigt automatisch die Hilfen zur aktuellen Seite,
 * eine Suche und die Einheit selbst, ohne die Plattform zu verlassen.
 */
import { useHelp } from "@/composables/useHelp";
import { track } from "@/composables/useTelemetry";
import { TYPE_META } from "@/help-core/types";
import { locale, t } from "@/i18n";
import { icon } from "@/icons";
import { computed, ref, watch } from "vue";
import UnitContent from "./UnitContent.vue";

const props = defineProps<{ context: string; initialUnit?: string | null }>();
const emit = defineEmits<{ close: [] }>();
const { repo, search, tenant, audience } = useHelp();

const stack = ref<string[]>(props.initialUnit ? [props.initialUnit] : []);
const q = ref("");
watch(
	() => [props.context, props.initialUnit],
	() => {
		stack.value = props.initialUnit ? [props.initialUnit] : [];
		q.value = "";
		showAll.value = false;
	},
);
const currentUnit = computed(() => (stack.value.length ? repo.unit(stack.value[stack.value.length - 1]) : null));
const contextLabel = computed(() => repo.content.ui_contexts[props.context]?.label ?? props.context);
const contextUnits = computed(() => repo.forContext(props.context, tenant.value, audience.value));
const hits = computed(() => (q.value.trim().length >= 2 ? search.search(q.value, { tenant: tenant.value, audience: audience.value, limit: 8 }).map((h) => h.unit) : []));
const showAll = ref(false);
watch(
	() => props.context,
	(context) =>
		track({ name: "help_context_open", context, units_offered: contextUnits.value.length, tenant: tenant.value, audience: audience.value }),
	{ immediate: true },
);
const list = computed(() =>
	hits.value.length || q.value.trim().length >= 2 ? hits.value : showAll.value ? contextUnits.value : contextUnits.value.slice(0, 7),
);

const open = (target: string) => {
	const id = target.split("--")[0]; // Abschnitts-Links (#einheit--abschnitt) öffnen im Panel die Einheit
	const u = repo.unit(id);
	if (!u) return;
	stack.value.push(id);
	track({ name: "help_unit_view", unit: id, topic: u.topic, surface: "panel", lang: u.lang ?? "de", tenant: tenant.value, audience: audience.value });
};
const back = () => stack.value.pop();
</script>

<template>
	<div class="help-panel">
		<header class="panel-head">
			<v-btn v-if="currentUnit" :icon="icon('mdiArrowLeft')" variant="text" size="small" :aria-label="t('panel.back')" @click="back" />
			<v-icon v-else :icon="icon('mdiLifebuoy')" color="primary" class="ml-2" />
			<div class="flex-grow-1 min-w-0">
				<div class="font-weight-bold text-truncate">{{ currentUnit ? currentUnit.title : t("panel.title") }}</div>
				<div v-if="!currentUnit" class="text-caption muted text-truncate">{{ t("panel.context", { label: contextLabel }) }}</div>
			</div>
			<v-btn
				v-if="currentUnit"
				:icon="icon('mdiOpenInNew')"
				variant="text"
				size="small"
				:href="`#${currentUnit.id}`"
				:title="t('panel.open')"
				:aria-label="t('panel.open')"
			/>
			<v-btn :icon="icon('mdiClose')" variant="text" size="small" :aria-label="t('panel.close')" @click="emit('close')" />
		</header>

		<div class="panel-body">
			<template v-if="currentUnit">
				<p class="text-body-2 muted mb-3" :lang="currentUnit.lang">{{ currentUnit.summary }}</p>
				<p v-if="currentUnit.lang && currentUnit.lang !== locale" class="text-caption mb-3 fallback-note">{{ t("unit.fallback") }}</p>
				<UnitContent :unit="currentUnit" :tenant="tenant" :lang="currentUnit.lang" compact @navigate="open" />
				<div v-if="currentUnit.related.length" class="mt-4">
					<div class="text-caption font-weight-bold mb-1">{{ t("panel.more") }}</div>
					<button v-for="r in repo.related(currentUnit, tenant)" :key="r.id" class="panel-item" @click="open(r.id)">
						<v-icon :icon="icon(TYPE_META[r.type].icon)" size="16" color="primary" /> {{ r.title }}
					</button>
				</div>
			</template>
			<template v-else>
				<v-text-field
					v-model="q"
					:prepend-inner-icon="icon('mdiMagnify')"
					:placeholder="t('panel.search')"
					density="compact"
					hide-details
					clearable
					class="mb-3"
					:aria-label="t('panel.search')"
				/>
				<div class="text-caption font-weight-bold mb-1">{{ q && q.length >= 2 ? t("panel.results", { q }) : t("panel.forPage") }}</div>
				<p v-if="!list.length" class="text-body-2 muted">{{ t("panel.none") }}</p>
				<button v-for="u in list" :key="u.id" class="panel-item" @click="open(u.id)">
					<v-icon :icon="icon(TYPE_META[u.type].icon)" size="18" color="primary" class="mt-1" />
					<span>
						<span class="d-block font-weight-bold">{{ u.title }}</span>
						<span class="d-block text-caption muted">{{ u.summary }}</span>
					</span>
				</button>
				<v-btn v-if="!q && !showAll && contextUnits.length > 7" variant="text" size="small" color="primary" class="mt-1" @click="showAll = true">
					{{ t("panel.all", { n: contextUnits.length }) }}
				</v-btn>
			</template>
		</div>
		<footer class="panel-foot text-caption">
			<a href="#" class="mr-3">{{ t("panel.home") }}</a>
			<a href="#kontakt">{{ t("panel.contact") }}</a>
		</footer>
	</div>
</template>

<style scoped>
.fallback-note {
	padding: 6px 10px;
	border-radius: 6px;
	background: rgb(var(--v-theme-primary-lighten));
}
.help-panel {
	display: flex;
	flex-direction: column;
	height: 100%;
	background: rgb(var(--v-theme-surface));
}
.panel-head {
	display: flex;
	align-items: center;
	gap: 6px;
	padding: 8px 6px 8px 8px;
	border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.1);
}
.panel-body {
	flex: 1;
	overflow-y: auto;
	padding: 14px 16px;
}
.panel-foot {
	padding: 10px 16px;
	border-top: 1px solid rgba(var(--v-theme-on-surface), 0.1);
}
.panel-item {
	display: flex;
	gap: 10px;
	width: 100%;
	text-align: left;
	padding: 8px;
	border-radius: 8px;
	background: none;
	border: 0;
	color: inherit;
	font: inherit;
	cursor: pointer;
}
.panel-item:hover,
.panel-item:focus-visible {
	background: rgb(var(--v-theme-primary-lighten));
}
.min-w-0 {
	min-width: 0;
}
</style>
