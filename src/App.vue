<script setup lang="ts">
import { useHelp } from "@/composables/useHelp";
import { TENANT_META, type Tenant } from "@/help-core/types";
import { icon } from "@/icons";
import { computed, watch } from "vue";
import { useTheme } from "vuetify";
import ConceptPage from "./pages/ConceptPage.vue";
import ContactPage from "./pages/ContactPage.vue";
import DemoPage from "./pages/DemoPage.vue";
import GuidePage from "./pages/GuidePage.vue";
import HomePage from "./pages/HomePage.vue";
import SearchPage from "./pages/SearchPage.vue";
import TopicPage from "./pages/TopicPage.vue";
import UnitPage from "./pages/UnitPage.vue";

const { view, tenant } = useHelp();
const theme = useTheme();
const syncTheme = () => theme.change(TENANT_META[tenant.value].theme);
watch(tenant, syncTheme, { immediate: true });

const tenants = Object.entries(TENANT_META).map(([value, m]) => ({ value: value as Tenant, title: m.label }));
const product = computed(() => TENANT_META[tenant.value].product);
const isDemo = computed(() => view.value.name === "demo");

watch(
	view,
	(v) => {
		const titles: Record<string, string> = { demo: "In-App-Hilfe (Demo)", concept: "Konzept", contact: "Kontakt", search: "Suche" };
		document.title = `${titles[v.name] ?? "Hilfe"} – ${product.value}`;
	},
	{ immediate: true },
);
</script>

<template>
	<v-app>
		<v-app-bar flat color="surface" border="b" height="64">
			<div class="appbar">
				<a href="#" class="brand" aria-label="Zur Startseite des Hilfebereichs">
					<span class="brand-mark"><v-icon :icon="icon('mdiLifebuoy')" color="white" size="22" /></span>
					<span>
						<span class="d-block brand-title text-accent">Hilfe</span>
						<span class="d-block text-caption muted brand-sub">{{ product }}</span>
					</span>
				</a>
				<nav class="d-none d-md-flex ga-1 ml-6" aria-label="Hauptnavigation">
					<v-btn variant="text" href="#">Start</v-btn>
					<v-btn variant="text" href="#loesen-anmeldung">Problem lösen</v-btn>
					<v-btn variant="text" href="#kontakt">Kontakt</v-btn>
				</nav>
				<v-spacer />
				<div class="proto-controls">
					<v-btn :variant="isDemo ? 'flat' : 'tonal'" color="primary" href="#demo" :prepend-icon="icon('mdiMonitorDashboard')" class="d-none d-sm-flex">
						In-App-Demo
					</v-btn>
					<v-btn variant="text" href="#konzept" :prepend-icon="icon('mdiFileTreeOutline')" class="d-none d-lg-flex">Konzept</v-btn>
					<v-select
						v-model="tenant"
						:items="tenants"
						density="compact"
						variant="outlined"
						hide-details
						label="Instanz"
						:prepend-inner-icon="icon('mdiMapMarkerOutline')"
						class="tenant-select"
						aria-label="Instanz / Bundesland wählen (Prototyp)"
					/>
				</div>
			</div>
		</v-app-bar>

		<v-main>
			<div class="proto-banner">
				<span class="d-none d-sm-inline">Prototyp · Inhalte KI-gestützt aus der bisherigen Dokumentation erstellt und noch nicht fachlich geprüft.</span>
				<span class="d-sm-none">Prototyp · Inhalte noch nicht fachlich geprüft.</span>
				{{ " " }}<a href="#konzept">Mehr zum Konzept</a>
			</div>
			<HomePage v-if="view.name === 'home'" />
			<TopicPage v-else-if="view.name === 'topic'" :key="view.topic" :topic-id="view.topic" />
			<UnitPage v-else-if="view.name === 'unit'" :key="view.id" :unit-id="view.id" />
			<GuidePage v-else-if="view.name === 'guide'" :key="view.id" :guide-id="view.id" />
			<SearchPage v-else-if="view.name === 'search'" />
			<DemoPage v-else-if="view.name === 'demo'" />
			<ConceptPage v-else-if="view.name === 'concept'" />
			<ContactPage v-else-if="view.name === 'contact'" />
			<div v-else class="page">
				<h1>Seite nicht gefunden</h1>
				<p class="muted">Diese Hilfeseite gibt es (nicht mehr). <a href="#">Zur Startseite</a></p>
			</div>
		</v-main>

		<v-footer v-if="!isDemo" color="surface" border="t" class="py-6">
			<div class="page py-0 d-flex flex-wrap ga-6 w-100 text-body-2">
				<span class="muted">Hilfebereich · {{ product }}</span>
				<v-spacer />
				<a href="#kontakt">Kontakt & Support</a>
				<a href="#konzept">Über diesen Prototyp</a>
			</div>
		</v-footer>
	</v-app>
</template>

<style scoped>
.appbar {
	display: flex;
	align-items: center;
	width: 100%;
	max-width: 1280px;
	margin: 0 auto;
	padding: 0 clamp(12px, 2vw, 24px);
	gap: 8px;
}
.brand {
	display: flex;
	align-items: center;
	gap: 10px;
	text-decoration: none;
	color: inherit;
}
.brand-mark {
	width: 38px;
	height: 38px;
	border-radius: 10px;
	display: grid;
	place-items: center;
	background: rgb(var(--v-theme-primary));
}
.brand-title {
	font-size: 1.35rem;
	font-weight: 700;
	line-height: 1;
	color: rgb(var(--v-theme-primary));
}
.brand-sub {
	line-height: 1.2;
}
.proto-controls {
	display: flex;
	align-items: center;
	gap: 8px;
}
.tenant-select {
	width: 190px;
	flex: none;
}
.proto-banner {
	background: rgb(var(--v-theme-primary-lighten));
	color: rgb(var(--v-theme-on-surface));
	font-size: 0.85rem;
	text-align: center;
	padding: 6px 16px;
}
@media (max-width: 600px) {
	.tenant-select {
		width: 130px;
	}
	.brand-sub {
		display: none !important;
	}
}
</style>
