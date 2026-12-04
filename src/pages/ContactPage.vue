<script setup lang="ts">
/**
 * Kontakt mit „Hilfe vor dem Ticket“: Während man das Anliegen beschreibt, schlägt die Suche passende Einheiten vor.
 * Produktiv: Versand über die vorhandene HelpdeskApi des nuxt-client (src/generated/serverApi/v3/api/helpdesk-api.ts).
 */
import UnitCard from "@/components/UnitCard.vue";
import { useHelp } from "@/composables/useHelp";
import { icon } from "@/icons";
import { computed, ref } from "vue";

const { search, tenant, audience } = useHelp();
const kind = ref<"problem" | "wish">("problem");
const subject = ref("");
const text = ref("");
const email = ref("");
const sent = ref(false);
const form = ref();

const suggestions = computed(() => {
	const q = `${subject.value} ${text.value}`.trim();
	if (q.length < 4) return [];
	const words = q.split(/\s+/).filter((w) => w.length > 3).slice(-8).join(" ");
	return search.search(words, { tenant: tenant.value, audience: audience.value, limit: 3 }).map((h) => h.unit);
});
const rules = {
	required: (v: string) => !!v?.trim() || "Bitte ausfüllen",
	email: (v: string) => !v || /.+@.+\..+/.test(v) || "Bitte eine gültige E-Mail-Adresse eingeben",
};
async function submit() {
	const { valid } = await form.value.validate();
	if (valid) sent.value = true;
}
</script>

<template>
	<div class="page contact">
		<v-breadcrumbs :items="[{ title: 'Hilfe', href: '#' }, { title: 'Kontakt', disabled: true }]" class="px-0 pt-0" density="compact" />
		<h1 class="text-h4 font-weight-bold mb-1">Kontakt & Support</h1>
		<p class="muted mb-6">Beschreiben Sie Ihr Anliegen. Oft finden Sie schon beim Schreiben die passende Antwort.</p>

		<div class="contact-grid">
			<v-card variant="flat" class="pa-6 form-card">
				<div v-if="sent" class="text-center py-8" aria-live="polite">
					<v-icon :icon="icon('mdiCheckCircleOutline')" color="success" size="56" class="mb-3" />
					<h2 class="text-h5 font-weight-bold mb-2">Danke, Ihre Nachricht ist vorbereitet.</h2>
					<p class="muted mb-4">Im Prototyp wird nichts versendet. In der Plattform geht die Meldung direkt an den Helpdesk Ihrer Schule bzw. an das Support-Team.</p>
					<v-btn variant="tonal" color="primary" @click="sent = false">Neue Nachricht</v-btn>
				</div>
				<v-form v-else ref="form" @submit.prevent="submit">
					<v-btn-toggle v-model="kind" mandatory color="primary" variant="outlined" divided class="mb-5">
						<v-btn value="problem" :prepend-icon="icon('mdiAlertOutline')">Problem melden</v-btn>
						<v-btn value="wish" :prepend-icon="icon('mdiLightbulbOnOutline')">Wunsch äußern</v-btn>
					</v-btn-toggle>
					<v-text-field v-model="subject" label="Worum geht es?" :rules="[rules.required]" class="mb-2" />
					<v-textarea
						v-model="text"
						:label="kind === 'problem' ? 'Was ist passiert? Was haben Sie erwartet?' : 'Was wünschen Sie sich?'"
						:rules="[rules.required]"
						rows="5"
						variant="outlined"
						auto-grow
						class="mb-2"
					/>
					<v-text-field v-model="email" label="E-Mail für Rückfragen (optional)" type="email" :rules="[rules.email]" class="mb-4" />
					<v-btn type="submit" color="primary" size="large">Absenden</v-btn>
				</v-form>
			</v-card>

			<aside aria-live="polite">
				<div class="text-subtitle-1 font-weight-bold mb-2 d-flex align-center ga-2">
					<v-icon :icon="icon('mdiLightbulbOnOutline')" color="primary" /> Vielleicht hilft das schon
				</div>
				<p v-if="!suggestions.length" class="text-body-2 muted">Sobald Sie Ihr Anliegen beschreiben, erscheinen hier passende Hilfen.</p>
				<div class="d-flex flex-column ga-3">
					<UnitCard v-for="u in suggestions" :key="u.id" :unit="u" />
				</div>
			</aside>
		</div>
	</div>
</template>

<style scoped>
.contact-grid {
	display: grid;
	grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
	gap: 32px;
	align-items: start;
}
.form-card {
	border: 1px solid rgba(var(--v-theme-on-surface), 0.1);
}
@media (max-width: 900px) {
	.contact-grid {
		grid-template-columns: minmax(0, 1fr);
	}
}
</style>
