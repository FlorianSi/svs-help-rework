<script setup lang="ts">
import UnitContent from "@/components/UnitContent.vue";
import { go, useHelp } from "@/composables/useHelp";
import { track } from "@/composables/useTelemetry";
import { icon } from "@/icons";
import { audienceLabel, locale, t, tenantLabel, typeLabel, type Locale } from "@/i18n";
import DOMPurify from "dompurify";
import { computed, nextTick, onMounted, ref, watch } from "vue";

const props = defineProps<{ unitId: string; section?: string }>();
const { repo, tenant, search, audience } = useHelp();
const unit = computed(() => repo.unit(props.unitId)!);
const topic = computed(() => repo.topic(unit.value.topic)!);
const siblings = computed(() => repo.siblings(unit.value, tenant.value));
const related = computed(() => repo.related(unit.value, tenant.value));
/** Ergänzt fehlende Querverweise automatisch über die Suche (auch themenübergreifend). */
const similar = computed(() => {
	const exclude = new Set([unit.value.id, ...related.value.map((r) => r.id)]);
	const q = [unit.value.title, ...unit.value.keywords.slice(0, 3)].join(" ");
	return search
		.search(q, { tenant: tenant.value, audience: audience.value, limit: 12 })
		.map((h) => h.unit)
		.filter((u) => !exclude.has(u.id))
		.slice(0, 4);
});
/** Eine Liste: redaktionelle Querverweise zuerst, automatisch ähnliche füllen auf (max. 4). */
const further = computed(() => [...related.value, ...similar.value].slice(0, 4));
const contexts = computed(() => unit.value.ui_contexts.map((c) => repo.content.ui_contexts[c]?.label).filter(Boolean));
const notInTenant = computed(() => !unit.value.tenants.includes("all") && !unit.value.tenants.includes(tenant.value));
const tenantLabels = computed(() => unit.value.tenants.filter((x) => x !== "all").map((x) => tenantLabel(x)));
/** Text liegt nicht in der Sprache der Oberfläche vor (deutscher Rückfall) bzw. ist älter als das Original */
const isFallback = computed(() => !!unit.value.lang && unit.value.lang !== locale.value);

const feedback = ref<"yes" | "no" | null>(null);
function giveFeedback(v: "yes" | "no") {
	feedback.value = v;
	track({ name: "help_feedback", unit: unit.value.id, helpful: v === "yes", tenant: tenant.value, audience: audience.value });
}
onMounted(() =>
	track({ name: "help_unit_view", unit: unit.value.id, topic: unit.value.topic, surface: "page", lang: unit.value.lang ?? "de", tenant: tenant.value, audience: audience.value }),
);
const crumbs = computed(() => [
	{ title: t("topic.crumb.home"), href: "#" },
	{ title: topic.value.title, href: `#thema-${topic.value.id}` },
	{ title: unit.value.title, disabled: true },
]);
/** Abschnitt anspringen (#einheit--abschnitt), sobald das HTML da ist */
const rendered = ref(false);
function scrollToSection(id?: string) {
	if (!id) return;
	const el = document.getElementById(id);
	if (!el) return;
	el.scrollIntoView({ behavior: rendered.value ? "smooth" : "auto", block: "start" });
	el.setAttribute("tabindex", "-1");
	el.focus({ preventScroll: true });
}
function onRendered() {
	scrollToSection(props.section);
	rendered.value = true;
}
watch(
	() => props.section,
	(s) => nextTick(() => (s ? scrollToSection(s) : window.scrollTo({ top: 0 }))),
);
const prerequisites = computed(() => (unit.value.prerequisites ?? []).map((p) => DOMPurify.sanitize(p)));
const copied = ref(false);
async function copyLink() {
	try {
		await navigator.clipboard.writeText(location.href);
		copied.value = true;
		setTimeout(() => (copied.value = false), 2000);
	} catch {
		/* Zwischenablage nicht verfügbar */
	}
}
</script>

<template>
	<div class="page unit-layout">
		<aside class="topic-nav d-none d-lg-block" :aria-label="t('unit.nav.aria')">
			<a :href="`#thema-${topic.id}`" class="d-flex align-center ga-2 mb-3 unit-link font-weight-bold">
				<v-icon :icon="icon(topic.icon)" size="20" color="primary" /> {{ topic.title }}
			</a>
			<nav>
				<a
					v-for="s in siblings"
					:key="s.id"
					:href="`#${s.id}`"
					class="nav-item"
					:class="{ current: s.id === unit.id }"
					:aria-current="s.id === unit.id ? 'page' : undefined"
				>
					{{ s.title }}<span v-if="s.lang && s.lang !== locale" class="lang-badge" :title="t('lang.de.badge')" :lang="s.lang">{{ s.lang.toUpperCase() }}</span>
				</a>
			</nav>
		</aside>

		<article class="unit-main">
			<v-breadcrumbs :items="crumbs" class="px-0 pt-0" density="compact" />
			<p class="meta-line">
				<span>{{ typeLabel(unit.type) }}</span>
				<span>{{ t("unit.audience", { list: unit.audience.map((a) => audienceLabel(a)).join(", ") }) }}</span>
				<span v-if="unit.steps_time">{{ t("unit.time", { time: unit.steps_time }, (unit.lang as Locale | undefined) ?? "de") }}</span>
				<span v-if="tenantLabels.length">{{ t("unit.only", { list: tenantLabels.join(", ") }) }}</span>
			</p>
			<h1 class="unit-title" :lang="unit.lang">{{ unit.title }}</h1>
			<p class="unit-lead" :lang="unit.lang">{{ unit.summary }}</p>

			<v-alert v-if="isFallback" type="info" variant="tonal" density="compact" class="mb-4" :icon="icon('mdiTranslate')">{{ t("unit.fallback") }}</v-alert>
			<v-alert v-else-if="unit.stale" type="warning" variant="tonal" density="compact" class="mb-4" :icon="icon('mdiTranslate')">{{ t("unit.stale") }}</v-alert>
			<v-alert v-if="notInTenant" type="info" variant="tonal" density="compact" class="mb-4">
				{{ t("unit.notInTenant", { tenant: tenantLabel(tenant) }) }}
			</v-alert>
			<v-alert v-if="unit.prerequisites?.length" variant="tonal" color="info" density="compact" class="mb-5" :icon="icon('mdiInformationOutline')">
				<strong>{{ t("unit.prerequisite") }}</strong>
				<span v-for="p in prerequisites" :key="p" class="d-block" v-html="p" />
			</v-alert>

			<UnitContent :unit="unit" :tenant="tenant" :lang="unit.lang" @navigate="go" @rendered="onRendered" />

			<v-card variant="flat" class="feedback pa-4 mt-8">
				<div v-if="!feedback" class="d-flex flex-wrap align-center ga-3">
					<span class="font-weight-bold">{{ t("unit.feedback.question") }}</span>
					<v-btn variant="outlined" :prepend-icon="icon('mdiThumbUpOutline')" @click="giveFeedback('yes')">{{ t("unit.feedback.yes") }}</v-btn>
					<v-btn variant="outlined" :prepend-icon="icon('mdiThumbDownOutline')" @click="giveFeedback('no')">{{ t("unit.feedback.no") }}</v-btn>
					<v-spacer />
					<v-btn variant="text" size="small" :prepend-icon="icon('mdiLinkVariant')" @click="copyLink">{{ copied ? t("unit.link.copied") : t("unit.link.copy") }}</v-btn>
				</div>
				<div v-else-if="feedback === 'yes'" class="d-flex align-center ga-2">
					<v-icon :icon="icon('mdiCheckCircleOutline')" color="success" /> {{ t("unit.feedback.thanks") }}
				</div>
				<div v-else>
					<p class="mb-2">{{ t("unit.feedback.sorry") }}</p>
					<v-btn color="primary" :href="`#kontakt`" @click="track({ name: 'help_contact_open', from_unit: unit.id, tenant, audience })" :prepend-icon="icon('mdiEmailOutline')">{{ t("unit.contact") }}</v-btn>
				</div>
			</v-card>



			<section v-if="further.length" class="mt-8" aria-labelledby="h-further">
				<h2 id="h-further" class="text-h6 font-weight-bold mb-2">{{ t("unit.further") }}</h2>
				<ul class="further">
					<li v-for="r in further" :key="r.id">
						<a :href="`#${r.id}`" class="further-link">
							<span class="font-weight-bold">{{ r.title }}</span>
							<span class="text-body-2 muted">{{ r.summary }}</span>
						</a>
					</li>
				</ul>
			</section>

			<details class="meta mt-8 text-body-2">
				<summary>{{ t("editor.summary") }}</summary>
				<dl>
					<dt>ID</dt>
					<dd><code>{{ unit.id }}</code></dd>
					<dt>{{ t("editor.status") }}</dt>
					<dd>{{ unit.status === "geprueft" ? t("editor.status.geprueft") : t("editor.status.entwurf") }}</dd>
					<dt>{{ t("editor.language") }}</dt>
					<dd>{{ (unit.lang ?? "de").toUpperCase() }}</dd>
					<dt>{{ t("editor.contexts") }}</dt>
					<dd>{{ contexts.length ? contexts.join(" · ") : "–" }}</dd>
					<dt>{{ t("editor.updated") }}</dt>
					<dd>{{ t("editor.updated.value", { date: unit.updated, words: unit.words, sections: unit.headings.length }) }}</dd>
					<dt v-if="unit.headings.length">{{ t("editor.anchors") }}</dt>
					<dd v-if="unit.headings.length">
						<code v-for="h in unit.headings" :key="h.id" class="mr-2">#{{ unit.id }}--{{ h.id }}</code>
					</dd>
				</dl>
			</details>
		</article>

		<aside v-if="unit.headings.length > 1" class="toc d-none d-xl-block" :aria-label="t('unit.toc')">
			<div class="text-caption font-weight-bold mb-2">{{ t("unit.toc") }}</div>
			<a v-for="h in unit.headings" :key="h.id" :href="`#${unit.id}--${h.id}`" class="toc-item" :class="{ current: h.id === section }" :style="{ paddingLeft: (h.level - 2) * 12 + 'px' }">
				{{ h.text }}
			</a>
		</aside>
	</div>
</template>

<script lang="ts">
export default { computed: { document: () => document } };
</script>

<style scoped>
.lang-badge {
	margin-left: 6px;
	padding: 0 5px;
	border: 1px solid rgba(var(--v-theme-on-surface), 0.35);
	border-radius: 4px;
	font-size: 0.68rem;
	font-weight: 700;
	vertical-align: 1px;
}
.unit-layout {
	display: grid;
	grid-template-columns: 250px minmax(0, 1fr) 200px;
	gap: 40px;
	align-items: start;
}
@media (max-width: 1919px) {
	.unit-layout {
		grid-template-columns: 250px minmax(0, 1fr);
	}
}
@media (max-width: 1279px) {
	.unit-layout {
		grid-template-columns: minmax(0, 1fr);
	}
}
.unit-main {
	max-width: calc(var(--content-max-width) + 40px);
}
.unit-title {
	font-size: clamp(1.75rem, 3vw, var(--heading-1));
	line-height: 1.12;
	margin-bottom: 8px;
}
.unit-lead {
	font-size: 1.2rem;
	color: rgba(var(--v-theme-on-surface), 0.8);
	margin-bottom: 24px;
	max-width: var(--content-max-width);
}
.topic-nav,
.toc {
	position: sticky;
	top: 88px;
	max-height: calc(100vh - 110px);
	overflow-y: auto;
	font-size: 0.92rem;
}
.nav-item,
.toc-item {
	display: block;
	padding: 6px 10px;
	border-radius: 6px;
	color: rgba(var(--v-theme-on-surface), 0.85);
	text-decoration: none;
	border-left: 2px solid transparent;
	line-height: 1.3;
}
.nav-item:hover,
.toc-item:hover {
	background: rgba(var(--v-theme-on-surface), 0.05);
}
.nav-item.current {
	border-left-color: rgb(var(--v-theme-primary));
	background: rgb(var(--v-theme-primary-lighten));
	color: rgb(var(--v-theme-primary));
	font-weight: 700;
}
.meta-line {
	display: flex;
	flex-wrap: wrap;
	gap: 4px 0;
	font-size: 0.9rem;
	color: rgba(var(--v-theme-on-surface), 0.72);
	margin-bottom: 6px;
}
.meta-line span:not(:last-child)::after {
	content: "·";
	margin: 0 8px;
	opacity: 0.6;
}
.further {
	list-style: none;
	padding: 0;
	margin: 0;
	max-width: var(--content-max-width);
}
.further-link {
	display: flex;
	flex-direction: column;
	padding: 10px 0;
	border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.1);
	text-decoration: none;
	color: rgb(var(--v-theme-on-surface));
}
.further-link:hover .font-weight-bold {
	color: rgb(var(--v-theme-primary));
	text-decoration: underline;
}
.feedback {
	border: 1px solid rgba(var(--v-theme-on-surface), 0.1);
	max-width: var(--content-max-width);
}
.meta summary {
	cursor: pointer;
	color: rgba(var(--v-theme-on-surface), 0.7);
}
.meta dl {
	display: grid;
	grid-template-columns: max-content 1fr;
	gap: 4px 16px;
	margin-top: 8px;
}
.meta dt {
	font-weight: 700;
}
</style>
