<script setup lang="ts">
import UnitCard from "@/components/UnitCard.vue";
import UnitContent from "@/components/UnitContent.vue";
import { go, useHelp } from "@/composables/useHelp";
import { AUDIENCE_META, TENANT_META, TYPE_META } from "@/help-core/types";
import { icon } from "@/icons";
import { computed, ref } from "vue";

const props = defineProps<{ unitId: string }>();
const { repo, tenant, search, audience } = useHelp();
const unit = computed(() => repo.unit(props.unitId)!);
const topic = computed(() => repo.topic(unit.value.topic)!);
const siblings = computed(() => repo.siblings(unit.value, tenant.value));
const idx = computed(() => siblings.value.findIndex((u) => u.id === unit.value.id));
const prev = computed(() => siblings.value[idx.value - 1]);
const next = computed(() => siblings.value[idx.value + 1]);
const related = computed(() => repo.related(unit.value, tenant.value));
/** Ergänzt fehlende Querverweise automatisch über die Suche (auch themenübergreifend). */
const similar = computed(() => {
	const exclude = new Set([unit.value.id, ...related.value.map((r) => r.id)]);
	const q = [unit.value.title, ...unit.value.keywords.slice(0, 3)].join(" ");
	return search
		.search(q, { tenant: tenant.value, audience: audience.value, limit: 12 })
		.map((h) => h.unit)
		.filter((u) => !exclude.has(u.id))
		.slice(0, Math.max(0, 4 - Math.min(related.value.length, 2)));
});
const contexts = computed(() => unit.value.ui_contexts.map((c) => repo.content.ui_contexts[c]?.label).filter(Boolean));
const notInTenant = computed(() => !unit.value.tenants.includes("all") && !unit.value.tenants.includes(tenant.value));
const tenantLabels = computed(() => unit.value.tenants.filter((t) => t !== "all").map((t) => TENANT_META[t as keyof typeof TENANT_META]?.label));

const feedback = ref<"yes" | "no" | null>(null);
const crumbs = computed(() => [
	{ title: "Hilfe", href: "#" },
	{ title: topic.value.title, href: `#thema-${topic.value.id}` },
	{ title: unit.value.title, disabled: true },
]);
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
		<aside class="topic-nav d-none d-lg-block" aria-label="Weitere Hilfen in diesem Thema">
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
					{{ s.title }}
				</a>
			</nav>
		</aside>

		<article class="unit-main">
			<v-breadcrumbs :items="crumbs" class="px-0 pt-0" density="compact" />
			<div class="d-flex flex-wrap ga-2 mb-3">
				<v-chip size="small" color="primary" variant="tonal" :prepend-icon="icon(TYPE_META[unit.type].icon)">{{ TYPE_META[unit.type].label }}</v-chip>
				<v-chip v-for="a in unit.audience" :key="a" size="small" variant="outlined" :prepend-icon="icon(AUDIENCE_META[a].icon)">
					{{ AUDIENCE_META[a].label }}
				</v-chip>
				<v-chip v-if="unit.steps_time" size="small" variant="text" :prepend-icon="icon('mdiClockOutline')">{{ unit.steps_time }}</v-chip>
				<v-chip v-if="tenantLabels.length" size="small" variant="text" :prepend-icon="icon('mdiMapMarkerOutline')">
					Nur {{ tenantLabels.join(", ") }}
				</v-chip>
			</div>
			<h1 class="unit-title">{{ unit.title }}</h1>
			<p class="unit-lead">{{ unit.summary }}</p>

			<v-alert v-if="notInTenant" type="info" variant="tonal" density="compact" class="mb-4">
				Diese Hilfe gilt nicht für {{ TENANT_META[tenant].label }}.
			</v-alert>
			<v-alert v-if="unit.prerequisites?.length" variant="tonal" color="info" density="compact" class="mb-5" :icon="icon('mdiInformationOutline')">
				<strong>Voraussetzung:</strong>
				<span v-for="p in unit.prerequisites" :key="p" class="d-block" v-html="p.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')" />
			</v-alert>

			<UnitContent :unit="unit" :tenant="tenant" @navigate="go" />

			<v-card variant="flat" class="feedback pa-4 mt-8">
				<div v-if="!feedback" class="d-flex flex-wrap align-center ga-3">
					<span class="font-weight-bold">Hat Ihnen das geholfen?</span>
					<v-btn variant="outlined" :prepend-icon="icon('mdiThumbUpOutline')" @click="feedback = 'yes'">Ja</v-btn>
					<v-btn variant="outlined" :prepend-icon="icon('mdiThumbDownOutline')" @click="feedback = 'no'">Nein</v-btn>
					<v-spacer />
					<v-btn variant="text" size="small" :prepend-icon="icon('mdiLinkVariant')" @click="copyLink">{{ copied ? "Link kopiert" : "Link kopieren" }}</v-btn>
				</div>
				<div v-else-if="feedback === 'yes'" class="d-flex align-center ga-2">
					<v-icon :icon="icon('mdiCheckCircleOutline')" color="success" /> Danke für Ihre Rückmeldung!
				</div>
				<div v-else>
					<p class="mb-2">Schade. Was hat gefehlt? Wir helfen Ihnen gern persönlich weiter.</p>
					<v-btn color="primary" :href="`#kontakt`" :prepend-icon="icon('mdiEmailOutline')">Support kontaktieren</v-btn>
				</div>
			</v-card>

			<nav class="pager mt-6" aria-label="Vorherige und nächste Hilfe">
				<a v-if="prev" :href="`#${prev.id}`" class="unit-link pager-item">
					<span class="text-caption muted d-flex align-center ga-1"><v-icon :icon="icon('mdiArrowLeft')" size="14" /> Vorherige</span>
					<span class="font-weight-bold">{{ prev.title }}</span>
				</a>
				<span v-else />
				<a v-if="next" :href="`#${next.id}`" class="unit-link pager-item text-right">
					<span class="text-caption muted d-flex align-center justify-end ga-1">Nächste <v-icon :icon="icon('mdiArrowRight')" size="14" /></span>
					<span class="font-weight-bold">{{ next.title }}</span>
				</a>
			</nav>

			<section v-if="related.length" class="mt-8" aria-labelledby="h-rel">
				<h2 id="h-rel" class="text-h6 font-weight-bold mb-3">Das könnte als Nächstes helfen</h2>
				<div class="grid-tight">
					<UnitCard v-for="r in related" :key="r.id" :unit="r" />
				</div>
			</section>

			<section v-if="similar.length" class="mt-8" aria-labelledby="h-sim">
				<h2 id="h-sim" class="text-h6 font-weight-bold mb-3">Ähnliche Hilfen</h2>
				<div class="d-flex flex-column ga-2" style="max-width: var(--content-max-width)">
					<UnitCard v-for="r in similar" :key="r.id" :unit="r" :topic-title="repo.topic(r.topic)?.title" dense />
				</div>
			</section>

			<details class="meta mt-8 text-body-2">
				<summary>Für die Redaktion</summary>
				<dl>
					<dt>ID</dt>
					<dd><code>{{ unit.id }}</code></dd>
					<dt>Status</dt>
					<dd>{{ unit.status === "geprueft" ? "Fachlich geprüft" : "Entwurf – fachlich noch nicht geprüft" }}</dd>
					<dt>Erscheint in der App</dt>
					<dd>{{ contexts.length ? contexts.join(" · ") : "–" }}</dd>
					<dt>Quelle</dt>
					<dd>Confluence-Seite {{ unit.sources.join(", ") || "–" }} · aktualisiert {{ unit.updated }} · {{ unit.words }} Wörter</dd>
				</dl>
			</details>
		</article>

		<aside v-if="unit.headings.length > 1" class="toc d-none d-xl-block" aria-label="Auf dieser Seite">
			<div class="text-caption font-weight-bold mb-2">Auf dieser Seite</div>
			<a v-for="h in unit.headings" :key="h.id" :href="`#${unit.id}`" class="toc-item" :style="{ paddingLeft: (h.level - 2) * 12 + 'px' }" @click.prevent="document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth' })">
				{{ h.text }}
			</a>
		</aside>
	</div>
</template>

<script lang="ts">
export default { computed: { document: () => document } };
</script>

<style scoped>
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
.feedback {
	border: 1px solid rgba(var(--v-theme-on-surface), 0.1);
	max-width: var(--content-max-width);
}
.pager {
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 16px;
	max-width: var(--content-max-width);
}
.pager-item {
	display: flex;
	flex-direction: column;
	gap: 2px;
	padding: 12px 14px;
	border-radius: 8px;
	border: 1px solid rgba(var(--v-theme-on-surface), 0.1);
	background: rgb(var(--v-theme-surface));
}
.pager-item:hover {
	border-color: rgb(var(--v-theme-primary));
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
