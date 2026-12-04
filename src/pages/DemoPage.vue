<script setup lang="ts">
/**
 * Demo: So fühlt sich die Hilfe innerhalb der Plattform an.
 * Nachgebaute (vereinfachte) Schul-Cloud-Oberfläche mit kontextbezogener Hilfe-Seitenleiste und ⓘ-Hinweisen.
 */
import HelpHint from "@/components/HelpHint.vue";
import HelpPanel from "@/components/HelpPanel.vue";
import { useHelp } from "@/composables/useHelp";
import { TENANT_META } from "@/help-core/types";
import { icon } from "@/icons";
import { computed, ref } from "vue";

const { repo, tenant } = useHelp();
type Screen = "login" | "rooms" | "room-details" | "tasks" | "administration-students";
const screen = ref<Screen>("room-details");
const panelOpen = ref(true);
const panelUnit = ref<string | null>(null);

const nav: { id: Screen | null; label: string; icon: string }[] = [
	{ id: null, label: "Übersicht", icon: "mdiViewDashboardOutline" },
	{ id: "rooms", label: "Räume", icon: "mdiDoorOpen" },
	{ id: "tasks", label: "Aufgaben", icon: "mdiClipboardCheckOutline" },
	{ id: null, label: "Neuigkeiten", icon: "mdiNewspaperVariantOutline" },
	{ id: "administration-students", label: "Verwaltung", icon: "mdiShieldAccountOutline" },
];
const screenTitle: Record<Screen, string> = {
	login: "Anmeldung",
	rooms: "Räume",
	"room-details": "Biologie 7b",
	tasks: "Aufgaben",
	"administration-students": "Lernende verwalten",
};
const count = computed(() => repo.forContext(screen.value, tenant.value).length);
const product = computed(() => TENANT_META[tenant.value].product);

function showScreen(s: Screen | null) {
	if (!s) return;
	screen.value = s;
	panelUnit.value = null;
}
function openHelp(unit: string | null = null) {
	panelUnit.value = unit;
	panelOpen.value = true;
}
const has = (id: string) => !!repo.unit(id);

const rooms = [
	{ name: "Biologie 7b", color: "#13ba98", short: "Bi" },
	{ name: "Mathematik 8a", color: "#0a7ac9", short: "Ma" },
	{ name: "Theater-AG", color: "#ff8311", short: "Th" },
	{ name: "Klassenrat 7b", color: "#9e292b", short: "Kr" },
];
const columns = [
	{ title: "Woche 1: Zellen", cards: ["Arbeitsblatt Zellaufbau", "Video: Mikroskopieren", "Whiteboard: Zellmodell"] },
	{ title: "Woche 2: Fotosynthese", cards: ["Text: Was Pflanzen brauchen", "Aufgabe: Versuchsprotokoll"] },
	{ title: "Material", cards: ["Office-Dokument: Glossar", "Ordner: Bilder"] },
];
const tasks = [
	{ title: "Versuchsprotokoll Fotosynthese", room: "Biologie 7b", due: "Fr, 12.12.", state: "8 von 24 abgegeben" },
	{ title: "Bruchrechnung – Übung 3", room: "Mathematik 8a", due: "Mo, 15.12.", state: "Entwurf" },
	{ title: "Rollenbiografie schreiben", room: "Theater-AG", due: "Mi, 17.12.", state: "15 von 18 abgegeben" },
];
const students = [
	{ name: "Mia Beispiel", cls: "7b", reg: "Registriert" },
	{ name: "Can Muster", cls: "7b", reg: "Einverständnis fehlt" },
	{ name: "Lea Probe", cls: "8a", reg: "Registriert" },
	{ name: "Jonas Test", cls: "8a", reg: "Nicht registriert" },
];
</script>

<template>
	<div class="page demo-page">
		<div class="d-flex flex-wrap align-end ga-4 mb-4">
			<div>
				<h1 class="text-h4 font-weight-bold mb-1">Hilfe direkt in der Plattform</h1>
				<p class="muted mb-0" style="max-width: 70ch">
					Dieselben Hilfe-Einheiten erscheinen dort, wo sie gebraucht werden: als Seitenleiste passend zur aktuellen Seite und als
					<v-icon :icon="icon('mdiInformationOutline')" size="16" color="info" />-Hinweis an einzelnen Bedienelementen. Klicken Sie sich durch die nachgebaute Oberfläche.
				</p>
			</div>
		</div>

		<div class="screen-switch mb-3" role="tablist" aria-label="Beispielseite wählen">
			<v-chip
				v-for="s in ['login', 'rooms', 'room-details', 'tasks', 'administration-students'] as Screen[]"
				:key="s"
				:color="screen === s ? 'primary' : undefined"
				:variant="screen === s ? 'flat' : 'outlined'"
				role="tab"
				:aria-selected="screen === s"
				@click="showScreen(s)"
			>
				{{ screenTitle[s] }}
			</v-chip>
		</div>

		<div class="device" :class="{ 'with-panel': panelOpen }">
			<!-- ===== nachgebaute Plattform ===== -->
			<div class="app-frame">
				<template v-if="screen === 'login'">
					<div class="login-screen">
						<v-card class="login-card pa-8" elevation="2">
							<div class="text-h5 font-weight-bold mb-1">Anmelden</div>
							<div class="text-body-2 muted mb-5">{{ product }}</div>
							<v-text-field label="E-Mail-Adresse" model-value="" density="comfortable" class="mb-2" />
							<v-text-field label="Passwort" type="password" density="comfortable" class="mb-1" />
							<div class="d-flex align-center justify-space-between mb-4 text-body-2">
								<a href="#demo" @click.prevent="openHelp(has('passwort-vergessen-zuruecksetzen') ? 'passwort-vergessen-zuruecksetzen' : null)">Passwort vergessen?</a>
							</div>
							<v-btn color="primary" block size="large">Anmelden</v-btn>
							<v-btn variant="text" block class="mt-3" :prepend-icon="icon('mdiHelpCircleOutline')" @click="openHelp(has('ich-kann-mich-nicht-anmelden') ? 'ich-kann-mich-nicht-anmelden' : null)">
								Probleme bei der Anmeldung?
							</v-btn>
						</v-card>
					</div>
				</template>

				<template v-else>
					<aside class="side">
						<div class="side-logo"><span class="logo-dot" /> {{ product }}</div>
						<button
							v-for="n in nav"
							:key="n.label"
							class="side-item"
							:class="{ active: n.id === screen || (n.id === 'rooms' && screen === 'room-details'), muted: !n.id }"
							:disabled="!n.id"
							@click="showScreen(n.id)"
						>
							<v-icon :icon="icon(n.icon)" size="20" /> {{ n.label }}
						</button>
						<div class="side-sep" />
						<button class="side-item" :class="{ active: panelOpen }" @click="openHelp()">
							<v-icon :icon="icon('mdiHelpCircleOutline')" size="20" /> Hilfebereich
						</button>
					</aside>

					<section class="content">
						<header class="topbar">
							<div class="text-h6 font-weight-bold">{{ screenTitle[screen] }}</div>
							<v-spacer />
							<v-btn
								:icon="icon('mdiHelpCircleOutline')"
								:color="panelOpen ? 'primary' : undefined"
								:variant="panelOpen ? 'tonal' : 'text'"
								aria-label="Hilfe zu dieser Seite"
								title="Hilfe zu dieser Seite"
								@click="panelOpen ? (panelOpen = false) : openHelp()"
							>
							</v-btn>
							<v-badge v-if="!panelOpen && count" :content="count" color="info" inline class="mr-1" />
							<v-avatar color="primary" size="32" class="ml-2 text-caption">LB</v-avatar>
						</header>

						<!-- Raumübersicht -->
						<div v-if="screen === 'rooms'" class="pa-5">
							<div class="room-grid">
								<button v-for="r in rooms" :key="r.name" class="room-tile" @click="showScreen('room-details')">
									<span class="room-icon" :style="{ background: r.color }">{{ r.short }}</span>
									<span class="text-body-2 font-weight-bold">{{ r.name }}</span>
								</button>
							</div>
							<div class="fab-row">
								<HelpHint unit="raum-erstellen" @more="openHelp" />
								<v-btn color="primary" :prepend-icon="icon('mdiPlus')" size="large" rounded="xl">Raum erstellen</v-btn>
							</div>
						</div>

						<!-- Raum mit Bereich -->
						<div v-else-if="screen === 'room-details'" class="pa-5">
							<div class="d-flex align-center ga-2 mb-4 flex-wrap">
								<v-chip size="small" variant="tonal" color="primary">Bereich: Unterrichtsreihe Zellen</v-chip>
								<v-spacer />
								<v-btn variant="outlined" size="small" :prepend-icon="icon('mdiAccountMultipleOutline')">Mitglieder</v-btn>
								<HelpHint unit="mitglieder-zu-einem-raum-hinzufuegen" @more="openHelp" />
								<v-btn variant="text" size="small" :icon="icon('mdiDotsVertical')" aria-label="Raum-Menü" />
								<HelpHint unit="raum-kopieren" @more="openHelp" />
							</div>
							<div class="board">
								<div v-for="c in columns" :key="c.title" class="board-col">
									<div class="text-body-2 font-weight-bold mb-2">{{ c.title }}</div>
									<div v-for="card in c.cards" :key="card" class="board-card">{{ card }}</div>
									<button class="add-card"><v-icon :icon="icon('mdiPlus')" size="16" /> Karte hinzufügen</button>
								</div>
								<div class="board-col add-col">
									<v-icon :icon="icon('mdiPlus')" /> Abschnitt
									<HelpHint unit="abschnitte-und-karten-hinzufuegen" @more="openHelp" />
								</div>
							</div>
						</div>

						<!-- Aufgaben -->
						<div v-else-if="screen === 'tasks'" class="pa-5">
							<div v-for="t in tasks" :key="t.title" class="task-row">
								<v-icon :icon="icon('mdiClipboardCheckOutline')" color="primary" />
								<div class="flex-grow-1">
									<div class="font-weight-bold">{{ t.title }}</div>
									<div class="text-caption muted">{{ t.room }} · Abgabe {{ t.due }}</div>
								</div>
								<v-chip size="small" variant="tonal">{{ t.state }}</v-chip>
							</div>
							<div class="fab-row">
								<HelpHint unit="aufgabe-erstellen" @more="openHelp" />
								<v-btn color="primary" :prepend-icon="icon('mdiPlus')" rounded="xl">Aufgabe erstellen</v-btn>
							</div>
						</div>

						<!-- Verwaltung -->
						<div v-else-if="screen === 'administration-students'" class="pa-5">
							<div class="d-flex ga-2 mb-3 align-center flex-wrap">
								<v-btn color="primary" size="small" :prepend-icon="icon('mdiAccountPlusOutline')">Lernende hinzufügen</v-btn>
								<HelpHint unit="nutzende-hinzufuegen-ueberblick" @more="openHelp" />
								<v-btn variant="outlined" size="small">CSV-Import</v-btn>
								<HelpHint unit="nutzende-csv-importieren" @more="openHelp" />
							</div>
							<table class="mock-table">
								<thead>
									<tr><th>Name</th><th>Klasse</th><th>Registrierung</th></tr>
								</thead>
								<tbody>
									<tr v-for="s in students" :key="s.name">
										<td>{{ s.name }}</td>
										<td>{{ s.cls }}</td>
										<td>{{ s.reg }}</td>
									</tr>
								</tbody>
							</table>
							<p class="text-caption muted mt-2">Beispieldaten</p>
						</div>
					</section>
				</template>
			</div>

			<!-- ===== Hilfe-Seitenleiste ===== -->
			<div v-if="panelOpen" class="panel-slot">
				<HelpPanel :context="screen === 'login' ? 'login' : screen" :initial-unit="panelUnit" @close="panelOpen = false" />
			</div>
		</div>

		<section class="explain mt-8">
			<div>
				<h2 class="text-h6 font-weight-bold mb-2">Wie kommt die Hilfe an die richtige Stelle?</h2>
				<p class="mb-2">
					Jede Einheit nennt im Feld <code>ui_contexts</code> die Seiten der Plattform, zu denen sie passt – als Routennamen des nuxt-client (z. B.
					<code>room-details</code>). Die Seitenleiste fragt einfach „Welche Hilfen gibt es für die aktuelle Seite?“.
				</p>
				<p class="mb-0 muted">Gerade angezeigt: {{ count }} Hilfen für <code>{{ screen }}</code>.</p>
			</div>
			<pre class="code"><code>&lt;!-- Seitenleiste in der Topbar des nuxt-client --&gt;
&lt;HelpPanel :context="route.name" /&gt;

&lt;!-- Hinweis an einem Button --&gt;
&lt;v-btn&gt;Mitglieder&lt;/v-btn&gt;
&lt;HelpHint unit="mitglieder-zu-einem-raum-hinzufuegen" /&gt;

// Daten: dasselbe JSON wie der Hilfebereich
repo.forContext("room-details", tenant, audience)</code></pre>
		</section>
	</div>
</template>

<style scoped>
.demo-page {
	max-width: 1320px;
}
.screen-switch {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
}
.device {
	display: grid;
	grid-template-columns: minmax(0, 1fr);
	border: 1px solid rgba(var(--v-theme-on-surface), 0.15);
	border-radius: 14px;
	overflow: hidden;
	background: rgb(var(--v-theme-surface));
	box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
	height: 640px;
}
.device.with-panel {
	grid-template-columns: minmax(0, 1fr) 380px;
}
.app-frame {
	display: grid;
	grid-template-columns: 220px minmax(0, 1fr);
	min-height: 0;
	background: #f7f8f8;
}
.side {
	background: #fff;
	border-right: 1px solid rgba(0, 0, 0, 0.08);
	padding: 12px 8px;
	display: flex;
	flex-direction: column;
	gap: 2px;
}
.side-logo {
	display: flex;
	align-items: center;
	gap: 8px;
	font-weight: 700;
	font-size: 0.9rem;
	padding: 6px 10px 16px;
	color: rgb(var(--v-theme-primary));
}
.logo-dot {
	width: 22px;
	height: 22px;
	border-radius: 6px;
	background: rgb(var(--v-theme-primary));
	flex: none;
}
.side-item {
	display: flex;
	align-items: center;
	gap: 12px;
	padding: 9px 12px;
	border-radius: 8px;
	font: inherit;
	font-size: 0.95rem;
	color: rgb(var(--v-theme-on-surface));
	background: none;
	border: 0;
	text-align: left;
	cursor: pointer;
}
.side-item:hover:not(:disabled) {
	background: rgba(0, 0, 0, 0.04);
}
.side-item.active {
	background: rgb(var(--v-theme-primary-lighten));
	color: rgb(var(--v-theme-primary));
	font-weight: 700;
}
.side-item.muted {
	opacity: 0.55;
	cursor: default;
}
.side-sep {
	flex: 1;
}
.content {
	display: flex;
	flex-direction: column;
	min-height: 0;
	overflow-y: auto;
	position: relative;
}
.topbar {
	display: flex;
	align-items: center;
	padding: 10px 16px 10px 20px;
	background: #fff;
	border-bottom: 1px solid rgba(0, 0, 0, 0.08);
	position: sticky;
	top: 0;
	z-index: 2;
}
.panel-slot {
	border-left: 1px solid rgba(var(--v-theme-on-surface), 0.12);
	min-height: 0;
	overflow: hidden;
}
.room-grid {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
	gap: 20px;
}
.room-tile {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 8px;
	background: none;
	border: 0;
	font: inherit;
	color: inherit;
	cursor: pointer;
}
.room-icon {
	width: 72px;
	height: 72px;
	border-radius: 16px;
	color: #fff;
	font-weight: 700;
	font-size: 1.4rem;
	display: grid;
	place-items: center;
}
.fab-row {
	display: flex;
	justify-content: flex-end;
	align-items: center;
	gap: 6px;
	margin-top: 28px;
}
.board {
	display: flex;
	gap: 14px;
	overflow-x: auto;
	padding-bottom: 8px;
}
.board-col {
	flex: 0 0 220px;
	background: #eef0f1;
	border-radius: 10px;
	padding: 12px;
}
.board-card {
	background: #fff;
	border-radius: 8px;
	padding: 10px 12px;
	margin-bottom: 8px;
	font-size: 0.9rem;
	box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}
.add-card {
	font: inherit;
	font-size: 0.85rem;
	color: rgb(var(--v-theme-primary));
	background: none;
	border: 0;
	cursor: pointer;
	display: flex;
	align-items: center;
	gap: 4px;
}
.add-col {
	background: none;
	border: 2px dashed rgba(0, 0, 0, 0.12);
	display: flex;
	align-items: flex-start;
	gap: 6px;
	color: rgba(var(--v-theme-on-surface), 0.7);
}
.task-row {
	display: flex;
	align-items: center;
	gap: 14px;
	background: #fff;
	border-radius: 10px;
	padding: 12px 16px;
	margin-bottom: 10px;
	border: 1px solid rgba(0, 0, 0, 0.06);
}
.mock-table {
	width: 100%;
	border-collapse: collapse;
	background: #fff;
	border-radius: 10px;
	overflow: hidden;
	font-size: 0.92rem;
}
.mock-table th,
.mock-table td {
	padding: 10px 14px;
	text-align: left;
	border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}
.mock-table th {
	background: #fafafa;
}
.login-screen {
	grid-column: 1 / -1;
	display: grid;
	place-items: center;
	background:
		radial-gradient(600px 300px at 20% 10%, rgba(var(--v-theme-primary), 0.12), transparent 60%),
		#f3f4f4;
}
.login-card {
	width: min(400px, 90%);
}
.explain {
	display: grid;
	grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
	gap: 32px;
	align-items: start;
}
.code {
	background: #1f2328;
	color: #e6edf3;
	padding: 18px 20px;
	border-radius: 10px;
	font-size: 0.85rem;
	line-height: 1.55;
	overflow-x: auto;
}
@media (max-width: 1000px) {
	.device.with-panel {
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: 1fr 380px;
		height: 1000px;
	}
	.panel-slot {
		border-left: 0;
		border-top: 1px solid rgba(var(--v-theme-on-surface), 0.12);
	}
	.explain {
		grid-template-columns: minmax(0, 1fr);
	}
}
@media (max-width: 700px) {
	.app-frame {
		grid-template-columns: minmax(0, 1fr);
	}
	.side {
		display: none;
	}
}
</style>
