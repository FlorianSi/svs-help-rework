<script setup lang="ts">
import AudiencePicker from "@/components/AudiencePicker.vue";
import UnitCard from "@/components/UnitCard.vue";
import { useHelp } from "@/composables/useHelp";
import { TYPE_META, type UnitType } from "@/help-core/types";
import { icon } from "@/icons";
import { t, typeGroup } from "@/i18n";
import { computed, ref } from "vue";

const { search, tenant, audience, query, repo } = useHelp();
const q = ref(query.value);
const type = ref<UnitType | null>(null);
const hits = computed(() => search.search(q.value, { tenant: tenant.value, audience: audience.value, limit: 60 }));
const filtered = computed(() => hits.value.filter((h) => !type.value || h.unit.type === type.value));
const typeCounts = computed(() => {
	const m: Partial<Record<UnitType, number>> = {};
	for (const h of hits.value) m[h.unit.type] = (m[h.unit.type] ?? 0) + 1;
	return m;
});
</script>

<template>
	<div class="page">
		<h1 class="text-h4 font-weight-bold mb-4">{{ t("search.title") }}</h1>
		<v-text-field
			v-model="q"
			:prepend-inner-icon="icon('mdiMagnify')"
			:label="t('search.label')"
			autofocus
			clearable
			hide-details
			bg-color="surface"
			class="mb-4"
			style="max-width: 720px"
			@update:model-value="query = q ?? ''"
		/>
		<AudiencePicker :label="t('audience.preferred')" class="mb-4" />
		<div v-if="hits.length" class="d-flex flex-wrap ga-2 mb-6">
			<v-chip :variant="!type ? 'flat' : 'outlined'" :color="!type ? 'primary' : undefined" @click="type = null">{{ t("search.all", { n: hits.length }) }}</v-chip>
			<template v-for="(meta, tp) in TYPE_META" :key="tp">
				<v-chip
					v-if="typeCounts[tp]"
					:variant="type === tp ? 'flat' : 'outlined'"
					:color="type === tp ? 'primary' : undefined"
					:prepend-icon="icon(meta.icon)"
					@click="type = tp"
				>
					{{ typeGroup(String(tp)) }} ({{ typeCounts[tp] }})
				</v-chip>
			</template>
		</div>
		<p v-if="q && q.length >= 2 && !search.ready" class="muted">{{ t("search.preparing") }}</p>
		<p v-else-if="q && q.length >= 2 && !hits.length" class="muted">
			{{ t("search.none.before", { q: q ?? "" }) }} <a href="#kontakt">{{ t("search.none.link") }}</a>.
		</p>
		<div class="grid-tight">
			<UnitCard v-for="h in filtered" :key="h.unit.id" :unit="h.unit" :topic-title="repo.topic(h.unit.topic)?.title" />
		</div>
	</div>
</template>
