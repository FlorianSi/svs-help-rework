<script setup lang="ts">
import { useHelp } from "@/composables/useHelp";
import { TENANT_META, type Tenant } from "@/help-core/types";
import { icon } from "@/icons";
import { computed, watch } from "vue";
import SearchBox from "./components/SearchBox.vue";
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
const showHeaderSearch = computed(() => !["home", "search", "demo", "concept"].includes(view.value.name));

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
		<!-- Leiste nur für den Prototyp: gehört nicht zum Produkt -->
		<v-system-bar class="proto-bar" height="40" window>
			<span class="proto-tag d-none d-sm-inline">Prototyp</span>
			<span class="d-none d-md-inline proto-note">Inhalte KI-gestützt erstellt, noch nicht fachlich geprüft</span>
			<v-spacer />
			<nav class="proto-links" aria-label="Prototyp">
				<a href="#" :class="{ on: !isDemo && view.name !== 'concept' }">Hilfe<span class="d-none d-sm-inline">bereich</span></a>
				<a href="#demo" :class="{ on: isDemo }"><span class="d-none d-sm-inline">In-App-</span>Demo</a>
				<a href="#konzept" :class="{ on: view.name === 'concept' }">Konzept</a>
			</nav>
			<label class="proto-tenant">
				<span class="d-none d-sm-inline">Instanz</span>
				<select v-model="tenant" aria-label="Instanz / Bundesland (Prototyp)">
					<option v-for="t in tenants" :key="t.value" :value="t.value">{{ t.title }}</option>
				</select>
			</label>
		</v-system-bar>

		<v-app-bar flat color="surface" border="b" height="64">
			<div class="appbar">
				<a href="#" class="brand" aria-label="Zur Startseite des Hilfebereichs">
					<span class="brand-mark"><v-icon :icon="icon('mdiLifebuoy')" color="white" size="22" /></span>
					<span>
						<span class="d-block brand-title text-accent">Hilfe</span>
						<span class="d-block text-caption muted brand-sub">{{ product }}</span>
					</span>
				</a>
				<!-- Suche auf allen Unterseiten: neu suchen, ohne zur Startseite zurückzumüssen -->
				<div v-if="showHeaderSearch" class="header-search d-none d-md-block">
					<SearchBox :key="view.name" :placeholder="'Hilfe durchsuchen'" />
				</div>
				<v-spacer />
				<v-btn v-if="showHeaderSearch" class="d-md-none" :icon="icon('mdiMagnify')" variant="text" href="#suche" aria-label="Suchen" />
				<v-btn variant="text" href="#kontakt" :prepend-icon="icon('mdiEmailOutline')">Kontakt</v-btn>
			</div>
		</v-app-bar>

		<v-main>

			<HomePage v-if="view.name === 'home'" />
			<TopicPage v-else-if="view.name === 'topic'" :key="view.topic" :topic-id="view.topic" />
			<UnitPage v-else-if="view.name === 'unit'" :key="view.id" :unit-id="view.id" :section="view.section" />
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
.proto-bar {
	background: #2b3138 !important;
	color: #fff !important;
	font-size: 0.85rem;
	gap: 14px;
	padding: 0 clamp(12px, 2vw, 24px) !important;
}
.proto-tag {
	font-weight: 700;
	background: rgba(255, 255, 255, 0.14);
	padding: 2px 8px;
	border-radius: 4px;
}
.proto-note {
	opacity: 0.8;
}
.proto-links {
	display: flex;
	gap: 14px;
	white-space: nowrap;
}
@media (max-width: 600px) {
	.proto-bar {
		gap: 10px;
	}
	.proto-links {
		gap: 10px;
	}
}
.proto-links a {
	color: #fff;
	opacity: 0.8;
	text-decoration: none;
}
.proto-links a.on,
.proto-links a:hover {
	opacity: 1;
	text-decoration: underline;
	text-underline-offset: 4px;
}
.proto-tenant {
	display: flex;
	align-items: center;
	gap: 6px;
}
.proto-tenant select {
	color: #fff;
	background: rgba(255, 255, 255, 0.12);
	border: 1px solid rgba(255, 255, 255, 0.3);
	border-radius: 6px;
	padding: 3px 6px;
	font: inherit;
}
.proto-tenant option {
	color: #000;
}
.header-search {
	flex: 0 1 460px;
	margin-left: 32px;
}
@media (max-width: 600px) {
		.brand-sub {
		display: none !important;
	}
}
</style>
