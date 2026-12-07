<script setup lang="ts">
import AudiencePicker from "@/components/AudiencePicker.vue";
import { useHelp } from "@/composables/useHelp";
import { icon } from "@/icons";
import { t, typeGroup } from "@/i18n";
import { computed, ref } from "vue";

const props = defineProps<{ topicId: string }>();
const { repo, tenant, audience } = useHelp();
const topic = computed(() => repo.topic(props.topicId)!);
const showAll = ref(false);
const effectiveAudience = computed(() => (showAll.value ? null : audience.value));
const filter = ref("");
const norm = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
/** Filter im Thema: große Themen haben 20+ Anleitungen – filtern ist schneller als scrollen. */
const groups = computed(() => {
	const f = norm(filter.value.trim());
	return repo
		.grouped(props.topicId, tenant.value, effectiveAudience.value)
		.map((g) => ({ ...g, units: f ? g.units.filter((u) => norm(`${u.title} ${u.summary} ${u.keywords.join(" ")}`).includes(f)) : g.units }))
		.filter((g) => g.units.length);
});
const total = computed(() => groups.value.reduce((n, g) => n + g.units.length, 0));
const hidden = computed(() => repo.units({ tenant: tenant.value, topic: props.topicId }).length - total.value);
const crumbs = computed(() => [
	{ title: t("topic.crumb.home"), href: "#" },
	{ title: topic.value.title, disabled: true },
]);
</script>

<template>
	<div class="page topic-page">
		<v-breadcrumbs :items="crumbs" class="px-0 pt-0" density="compact" />
		<header class="mb-5">
			<h1 class="topic-h1 d-flex align-center ga-3"><v-icon :icon="icon(topic.icon)" size="32" color="primary" /> {{ topic.title }}</h1>
			<p class="muted mb-0">{{ topic.description }}</p>
		</header>

		<div class="toolbar">
			<v-text-field
				v-model="filter"
				:prepend-inner-icon="icon('mdiFilterVariant')"
				:placeholder="t('topic.filter.placeholder', { title: topic.title })"
				hide-details
				clearable
				density="compact"
				class="topic-filter"
				:aria-label="t('topic.filter.aria', { title: topic.title })"
			/>
			<AudiencePicker />
			<v-chip v-if="hidden > 0 && !showAll" variant="text" :prepend-icon="icon('mdiFilterVariant')" @click="showAll = true">
				{{ t("topic.hidden", { count: hidden }) }}
			</v-chip>
			<v-chip v-if="showAll && audience" variant="text" @click="showAll = false">{{ t("topic.onlyFitting") }}</v-chip>
		</div>

		<p v-if="!groups.length" class="muted">
			{{ t("topic.empty") }} <a href="#suche">{{ t("topic.empty.link") }}</a>
		</p>
		<section v-for="g in groups" :key="g.type" class="group">
			<h2 class="group-title">
				{{ typeGroup(g.type) }} <span class="muted font-weight-regular">({{ g.units.length }})</span>
			</h2>
			<ul class="unit-list">
				<li v-for="u in g.units" :key="u.id">
					<a :href="`#${u.id}`" class="unit-row">
						<span class="unit-text">
							<span class="unit-title">{{ u.title }}</span>
							<span class="unit-summary">{{ u.summary }}</span>
						</span>
						<v-icon :icon="icon('mdiChevronRight')" size="20" class="unit-chevron" />
					</a>
				</li>
			</ul>
		</section>
	</div>
</template>

<style scoped>
.topic-page {
	max-width: 860px;
}
.topic-h1 {
	font-size: clamp(1.75rem, 3vw, 2.2rem);
	margin-bottom: 4px;
}
.group {
	margin-bottom: 36px;
}
.group-title {
	font-size: 1.2rem;
	font-weight: 700;
	padding-bottom: 8px;
	border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.25);
}
.unit-list {
	list-style: none;
	padding: 0;
	margin: 0;
	display: grid;
}
.toolbar {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 12px 24px;
	margin-bottom: 28px;
}
.topic-filter {
	flex: 0 1 320px;
}
.unit-row {
	display: flex;
	align-items: center;
	gap: 12px;
	padding: 12px 2px;
	border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.1);
	text-decoration: none;
	color: rgb(var(--v-theme-on-surface));
	height: 100%;
}
.unit-text {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	gap: 2px;
}
.unit-title {
	font-weight: 700;
	font-size: 1.02rem;
}
.unit-summary {
	font-size: 0.9rem;
	color: rgba(var(--v-theme-on-surface), 0.72);
	display: -webkit-box;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
	overflow: hidden;
}
.unit-chevron {
	color: rgba(var(--v-theme-on-surface), 0.35);
	transition: transform 0.15s ease, color 0.15s ease;
}
.unit-row:hover .unit-title,
.unit-row:hover .unit-chevron {
	color: rgb(var(--v-theme-primary));
}
.unit-row:hover .unit-chevron {
	transform: translateX(3px);
}

</style>
