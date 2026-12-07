<script setup lang="ts">
import AudiencePicker from "@/components/AudiencePicker.vue";
import UnitCard from "@/components/UnitCard.vue";
import { useHelp } from "@/composables/useHelp";
import { TYPE_META, type UnitType } from "@/help-core/types";
import { icon } from "@/icons";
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
		<h1 class="text-h4 font-weight-bold mb-4">Suche</h1>
		<v-text-field
			v-model="q"
			:prepend-inner-icon="icon('mdiMagnify')"
			label="Wonach suchen Sie?"
			autofocus
			clearable
			hide-details
			bg-color="surface"
			class="mb-4"
			style="max-width: 720px"
			@update:model-value="query = q ?? ''"
		/>
		<AudiencePicker label="Bevorzugt für" class="mb-4" />
		<div v-if="hits.length" class="d-flex flex-wrap ga-2 mb-6">
			<v-chip :variant="!type ? 'flat' : 'outlined'" :color="!type ? 'primary' : undefined" @click="type = null">Alle ({{ hits.length }})</v-chip>
			<template v-for="(meta, t) in TYPE_META" :key="t">
				<v-chip
					v-if="typeCounts[t]"
					:variant="type === t ? 'flat' : 'outlined'"
					:color="type === t ? 'primary' : undefined"
					:prepend-icon="icon(meta.icon)"
					@click="type = t"
				>
					{{ meta.group }} ({{ typeCounts[t] }})
				</v-chip>
			</template>
		</div>
		<p v-if="q && q.length >= 2 && !search.ready" class="muted">Suche wird vorbereitet …</p>
		<p v-else-if="q && q.length >= 2 && !hits.length" class="muted">
			Keine Treffer für „{{ q }}“. Versuchen Sie ein anderes Wort – oder <a href="#kontakt">fragen Sie den Support</a>.
		</p>
		<div class="grid-tight">
			<UnitCard v-for="h in filtered" :key="h.unit.id" :unit="h.unit" :topic-title="repo.topic(h.unit.topic)?.title" />
		</div>
	</div>
</template>
