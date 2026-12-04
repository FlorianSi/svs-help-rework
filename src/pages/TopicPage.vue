<script setup lang="ts">
import AudiencePicker from "@/components/AudiencePicker.vue";
import UnitCard from "@/components/UnitCard.vue";
import { useHelp } from "@/composables/useHelp";
import { icon } from "@/icons";
import { computed, ref } from "vue";

const props = defineProps<{ topicId: string }>();
const { repo, tenant, audience } = useHelp();
const topic = computed(() => repo.topic(props.topicId)!);
const showAll = ref(false);
const effectiveAudience = computed(() => (showAll.value ? null : audience.value));
const groups = computed(() => repo.grouped(props.topicId, tenant.value, effectiveAudience.value));
const total = computed(() => groups.value.reduce((n, g) => n + g.units.length, 0));
const hidden = computed(() => repo.units({ tenant: tenant.value, topic: props.topicId }).length - total.value);
const crumbs = computed(() => [
	{ title: "Hilfe", href: "#" },
	{ title: topic.value.title, disabled: true },
]);
</script>

<template>
	<div class="page">
		<v-breadcrumbs :items="crumbs" class="px-0 pt-0" density="compact" />
		<header class="d-flex ga-4 align-center mb-4">
			<v-avatar color="primary" variant="tonal" rounded="lg" size="56"><v-icon :icon="icon(topic.icon)" size="30" /></v-avatar>
			<div>
				<h1 class="text-h4 font-weight-bold">{{ topic.title }}</h1>
				<p class="muted mb-0">{{ topic.description }}</p>
			</div>
		</header>

		<div class="d-flex flex-wrap align-center ga-4 mb-6">
			<AudiencePicker label="Anzeigen für" />
			<v-chip v-if="hidden > 0 && !showAll" variant="text" :prepend-icon="icon('mdiFilterVariant')" @click="showAll = true">
				{{ hidden }} weitere für andere Rollen einblenden
			</v-chip>
			<v-chip v-if="showAll && audience" variant="text" @click="showAll = false">Nur passende anzeigen</v-chip>
		</div>

		<p v-if="!groups.length" class="muted">Für diese Auswahl gibt es hier noch keine Hilfen.</p>
		<section v-for="g in groups" :key="g.type" class="mb-8">
			<h2 class="text-h6 font-weight-bold mb-3 d-flex align-center ga-2">
				<v-icon :icon="icon(g.icon)" size="22" color="primary" /> {{ g.group }}
				<span class="text-body-2 muted font-weight-regular">({{ g.units.length }})</span>
			</h2>
			<div class="grid-tight">
				<UnitCard v-for="u in g.units" :key="u.id" :unit="u" />
			</div>
		</section>
	</div>
</template>
