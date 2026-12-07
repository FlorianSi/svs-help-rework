<script setup lang="ts">
/** Geführter Problemlöser: beantwortet Schritt für Schritt Fragen und landet bei passenden Einheiten. */
import UnitCard from "@/components/UnitCard.vue";
import UnitContent from "@/components/UnitContent.vue";
import { go, useHelp } from "@/composables/useHelp";
import type { GuideOption } from "@/help-core/types";
import { icon } from "@/icons";
import { locale, t } from "@/i18n";
import { computed, ref } from "vue";

const props = defineProps<{ guideId: string }>();
const { repo, tenant } = useHelp();
const guide = computed(() => repo.content.guides.find((g) => g.id === props.guideId));
const path = ref<{ node: string; choice?: GuideOption }[]>([]);
const current = ref<string>(guide.value?.start ?? "");
const result = ref<GuideOption | null>(null);

const node = computed(() => guide.value?.nodes[current.value]);
const resultUnits = computed(() =>
	(result.value?.units ?? []).map((id) => repo.unit(id)).filter((u) => u && (u.tenants.includes("all") || u.tenants.includes(tenant.value))),
);

function choose(o: GuideOption) {
	path.value.push({ node: current.value, choice: o });
	if (o.next) current.value = o.next;
	else result.value = o;
}
function back() {
	const last = path.value.pop();
	if (!last) return;
	result.value = null;
	current.value = last.node;
}
function restart() {
	path.value = [];
	result.value = null;
	current.value = guide.value?.start ?? "";
}
</script>

<template>
	<div class="page guide">
		<template v-if="guide">
			<v-breadcrumbs :items="[{ title: t('topic.crumb.home'), href: '#' }, { title: t('guide.crumb'), disabled: true }]" class="px-0 pt-0" density="compact" />
			<h1 class="text-h4 font-weight-bold mb-1">{{ guide.title }}</h1>
			<p class="muted mb-6">{{ guide.summary }}</p>

			<ol class="trail mb-4" :aria-label="t('guide.trail.aria')">
				<li v-for="(p, i) in path" :key="i">
					<span class="muted">{{ guide.nodes[p.node].question }}</span>
					<strong>{{ p.choice?.label }}</strong>
				</li>
			</ol>

			<v-card v-if="!result && node" variant="flat" class="question pa-6">
				<div class="text-caption muted mb-1">{{ t("guide.step", { n: path.length + 1 }) }}</div>
				<h2 class="text-h5 font-weight-bold mb-2">{{ node.question }}</h2>
				<p v-if="node.text" class="muted mb-4">{{ node.text }}</p>
				<div class="options">
					<v-btn v-for="o in node.options" :key="o.label" variant="outlined" size="large" class="option" @click="choose(o)">
						{{ o.label }}
					</v-btn>
				</div>
			</v-card>

			<section v-else-if="result" aria-live="polite">
				<v-alert v-if="result.hint" variant="tonal" color="primary" class="mb-5" :icon="icon('mdiLightbulbOnOutline')">{{ result.hint }}</v-alert>
				<template v-if="resultUnits[0]">
					<h2 class="text-h5 font-weight-bold mb-1" :lang="resultUnits[0]!.lang">{{ resultUnits[0]!.title }}</h2>
					<p class="muted mb-4" :lang="resultUnits[0]!.lang">{{ resultUnits[0]!.summary }}</p>
					<v-alert v-if="resultUnits[0]!.lang && resultUnits[0]!.lang !== locale" type="info" variant="tonal" density="compact" class="mb-4" :icon="icon('mdiTranslate')">{{ t("unit.fallback") }}</v-alert>
					<v-card variant="flat" class="pa-5 mb-6 answer">
						<UnitContent :unit="resultUnits[0]!" :tenant="tenant" :lang="resultUnits[0]!.lang" @navigate="go" />
					</v-card>
				</template>
				<template v-if="resultUnits.length > 1">
					<h3 class="text-h6 font-weight-bold mb-3">{{ t("guide.also") }}</h3>
					<div class="grid-tight mb-6">
						<UnitCard v-for="u in resultUnits.slice(1)" :key="u!.id" :unit="u!" />
					</div>
				</template>
				<v-card variant="flat" class="pa-4 answer">
					<div class="d-flex flex-wrap align-center ga-3">
						<span class="font-weight-bold">{{ t("guide.solved") }}</span>
						<v-btn color="primary" variant="tonal" href="#">{{ t("guide.solved.yes") }}</v-btn>
						<v-btn variant="outlined" href="#kontakt" :prepend-icon="icon('mdiEmailOutline')">{{ t("guide.solved.no") }}</v-btn>
					</div>
				</v-card>
			</section>

			<div class="d-flex ga-2 mt-5">
				<v-btn v-if="path.length" variant="text" :prepend-icon="icon('mdiArrowLeft')" @click="back">{{ t("guide.back") }}</v-btn>
				<v-btn v-if="path.length" variant="text" :prepend-icon="icon('mdiHistory')" @click="restart">{{ t("guide.restart") }}</v-btn>
			</div>
		</template>
		<p v-else>{{ t("guide.missing") }} <a href="#">{{ t("app.notfound.home") }}</a></p>
	</div>
</template>

<style scoped>
.guide {
	max-width: 900px;
}
.question,
.answer {
	border: 1px solid rgba(var(--v-theme-on-surface), 0.1);
}
.options {
	display: grid;
	gap: 10px;
	grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
}
.option {
	justify-content: flex-start;
	text-align: left;
	white-space: normal;
	height: auto !important;
	min-height: 52px;
	padding: 10px 16px;
}
.option :deep(.v-btn__content) {
	white-space: normal;
}
.trail {
	list-style: none;
	padding: 0;
	display: flex;
	flex-direction: column;
	gap: 4px;
	font-size: 0.92rem;
}
.trail li {
	display: flex;
	gap: 8px;
	flex-wrap: wrap;
}
</style>
