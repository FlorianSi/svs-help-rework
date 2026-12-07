<script setup lang="ts">
import { useHelp } from "@/composables/useHelp";
import { useTelemetry } from "@/composables/useTelemetry";
import { TYPE_META } from "@/help-core/types";
import { icon } from "@/icons";
import { computed } from "vue";

const { repo } = useHelp();
const { events } = useTelemetry();
const c = repo.content;
const recentEvents = computed(() => [...events.value].reverse().slice(0, 8));
const eventDetail = (e: (typeof events.value)[number]) =>
	Object.entries(e)
		.filter(([k]) => !["name", "at", "tenant", "audience"].includes(k))
		.map(([k, v]) => `${k}: ${v}`)
		.join(" · ");

/** Technische Bausteine: was aus welchem Entwurf stammt (Prototyp FWU / Entwurf Jan im svs-nuxt-client) */
const merged = [
	{ part: "Inhaltsmodell: kleine Einheiten, Typen, Rollen, Instanzen", from: "Prototyp", why: "Eine Frage je Seite; Filter nach Rolle und Bundesland ohne Textkopien." },
	{ part: "Startseite mit Rollenwahl, Problem-Band, Problemlöser", from: "Prototyp", why: "Ordnet nach Situation der Besuchenden statt nach Ablage." },
	{ part: "Stabile Abschnittsanker {#anker} und Deep-Links #einheit--abschnitt", from: "Entwurf Jan", why: "Links, Kontexthilfe und KI-Quellen bleiben gültig, wenn Überschriften sich ändern." },
	{ part: "Linkprüfung bis auf den Abschnitt, Warnung bei ungenutzten Dateien", from: "Entwurf Jan", why: "Kaputte Verweise fallen beim Build auf, nicht bei Nutzenden; Repository bleibt schlank." },
	{ part: "Gestuftes Laden: Index sofort, Suchtexte bei Bedarf, HTML je Thema", from: "Entwurf Jan", why: "Schneller Start, auch eingebettet in die Plattform." },
	{ part: "Bildmaße im HTML, lazy loading, WebP", from: "beide", why: "Kein Springen beim Nachladen, kleine Bilder." },
	{ part: "HTML-Bereinigung mit DOMPurify vor der Ausgabe", from: "Entwurf Jan", why: "Zweite Sicherung, wie im nuxt-client üblich." },
	{ part: "KI-Export (Abschnitte als JSONL, llms.txt)", from: "Entwurf Jan", why: "Grundlage für Assistent oder Chat mit Quellenlinks (F5)." },
	{ part: "Messkonzept mit Ereignis-Vertrag", from: "neu", why: "Wirkung belegbar machen; zeigt, was die Plattform tracken muss." },
];

const kpis = [
	{ kpi: "Sucherfolg", how: "Anteil Suchen mit Klick auf einen Treffer (help_search → help_search_result_click)", goal: "steigt" },
	{ kpi: "Suchen ohne Treffer", how: "Anzahl und Begriffe (help_search_no_result) – wöchentlicher Redaktions-Backlog", goal: "sinkt" },
	{ kpi: "„Hat geholfen“-Quote", how: "Ja-Anteil je Einheit (help_feedback); Einheiten unter Schwelle werden überarbeitet", goal: "steigt" },
	{ kpi: "Support-Anfragen zu Themen mit Hilfe", how: "Helpdesk-Tickets je Thema vor/nach Livegang; Kontaktaufrufe aus Einheiten (help_contact_open)", goal: "sinkt (Kontrollfaktor)" },
];
const byType = computed(() => {
	const m: Record<string, number> = {};
	for (const u of c.units) m[u.type] = (m[u.type] ?? 0) + 1;
	return m;
});
const avgWords = computed(() => Math.round(c.units.reduce((n, u) => n + u.words, 0) / Math.max(1, c.units.length)));
const withContext = computed(() => c.units.filter((u) => u.ui_contexts.length).length);

const tenantStats = computed(() => {
	const only = (t: string) => c.units.filter((u) => u.tenants.length === 1 && u.tenants[0] === t).length;
	const shared = c.units.filter((u) => !u.tenants.includes("all") && u.tenants.length > 1).length;
	const blocks = c.units.filter((u) => u.has_tenant_blocks).length;
	return { brb: only("brb"), n21: only("n21"), thr: only("thr"), shared, blocks, all: c.units.filter((u) => u.tenants.includes("all")).length };
});

const principles = [
	{ icon: "mdiMagnify", title: "Suchen statt blättern", text: "Die Suche ist der Haupteingang: sofort, fehlertolerant, mit Alltagsbegriffen und alten Namen (Kurs, Team, Lern-Store)." },
	{ icon: "mdiLayersOutline", title: "Eine Frage – eine Seite", text: "Statt langer Sammelartikel kleine Einheiten mit genau einer Aufgabe oder Antwort. Übersichten entstehen automatisch." },
	{ icon: "mdiAccountGroupOutline", title: "Rolle zuerst", text: "Lehrende, Lernende, Schulleitung und Admins sehen zuerst, was sie betrifft – alles andere bleibt über die Suche erreichbar." },
	{ icon: "mdiWrenchOutline", title: "Probleme lösen, nicht nur erklären", text: "Geführte Problemlöser und eigene Problemlösungs-Einheiten führen vom Symptom zur Lösung – vor dem Support-Ticket." },
	{ icon: "mdiApplicationBracketsOutline", title: "Einmal schreiben, überall zeigen", text: "Dieselbe Einheit erscheint im Hilfebereich, als Seitenleiste in der App und als Hinweis an einem Button." },
	{ icon: "mdiSourceBranch", title: "Wartbar wie Code", text: "Markdown-Dateien im Git-Repository, automatische Prüfung bei jeder Änderung, öffentlich und ohne Login erreichbar." },
];
</script>

<template>
	<div class="page concept">
		<header class="mb-8">
			<div class="text-overline muted">Prototyp · Stand Dezember 2026</div>
			<h1 class="concept-title">Ein neuer Hilfebereich: klein, auffindbar, überall verfügbar</h1>
			<p class="lead">
				Statt langer Sammelartikel gibt es
				<strong>{{ c.stats.units }} kleine Hilfe-Einheiten</strong> mit durchschnittlich {{ avgWords }} Wörtern – durchsuchbar, nach Rollen sortiert und
				direkt in die Plattform einbettbar.
			</p>
		</header>

		<section class="stats mb-10">
			<div class="stat"><span class="num">{{ c.stats.units }}</span><span>Einheiten</span></div>
			<div class="stat"><span class="num">{{ c.topics.length }}</span><span>Themen</span></div>
			<div class="stat"><span class="num">{{ withContext }}</span><span>mit App-Bezug</span></div>
			<div class="stat"><span class="num">{{ c.stats.images }}</span><span>Screenshots</span></div>
			<div class="stat"><span class="num">{{ c.stats.sections }}</span><span>Abschnitte mit Anker</span></div>
		</section>

		<section class="mb-10">
			<h2 class="text-h5 font-weight-bold mb-4">Leitideen</h2>
			<div class="grid">
				<v-card v-for="p in principles" :key="p.title" variant="flat" class="pa-5 bordered">
					<v-avatar color="primary" variant="tonal" rounded="lg" class="mb-3"><v-icon :icon="icon(p.icon)" /></v-avatar>
					<div class="font-weight-bold mb-1">{{ p.title }}</div>
					<div class="text-body-2 muted">{{ p.text }}</div>
				</v-card>
			</div>
		</section>

		<section class="mb-10">
			<h2 class="text-h5 font-weight-bold mb-2">Inhaltsmodell</h2>
			<p class="mb-4" style="max-width: 75ch">
				Jede Einheit ist eine Markdown-Datei mit Steckbrief (Frontmatter). Der Steckbrief macht sie maschinenlesbar: Typ, Zielgruppe, Bundesland, Schlagworte für
				die Suche und die Stellen in der App, an denen sie erscheinen soll.
			</p>
			<div class="model">
				<pre class="code"><code>---
id: raum-erstellen
title: Einen Raum erstellen
type: anleitung
topic: raeume
audience: [lehrende]
tenants: [all]
summary: Legen Sie einen neuen Raum an …
keywords: [Kurs anlegen, Klassenraum]
ui_contexts: [rooms, rooms-new]
related: [mitglieder-zu-einem-raum-hinzufuegen]
status: entwurf
---

1. Klicken Sie in der Seitenleiste auf **Räume**.
2. Klicken Sie auf **Raum erstellen**.
…</code></pre>
				<div>
					<table class="types">
						<thead>
							<tr><th>Typ</th><th>Wofür</th><th class="text-right">Anzahl</th></tr>
						</thead>
						<tbody>
							<tr v-for="(m, t) in TYPE_META" :key="t">
								<td><v-icon :icon="icon(m.icon)" size="18" color="primary" class="mr-1" /> {{ m.label }}</td>
								<td class="muted">
									{{ { einstieg: "Start je Rolle", erklaerung: "Was ist …? Wie funktioniert …?", anleitung: "Eine Handlung in Schritten", referenz: "Rollen, Rechte, Felder", problemloesung: "Symptom → Ursache → Lösung" }[t] }}
								</td>
								<td class="text-right">{{ byType[t] ?? 0 }}</td>
							</tr>
						</tbody>
					</table>
					<p class="text-body-2 muted mt-3">
						Zielgruppen: Lehrende, Lernende, Schulleitung, Admins · Instanzen: Brandenburg, Niedersachsen, Thüringen. Landesspezifische Absätze
						werden je Instanz ein- oder ausgeblendet.
					</p>
				</div>
			</div>
		</section>

		<section class="mb-10">
			<h2 class="text-h5 font-weight-bold mb-2">Eine Hilfe, die sich an das Bundesland anpasst</h2>
			<p class="mb-4" style="max-width: 75ch">
				Die Plattform wird in mehreren Ländern betrieben, und vieles unterscheidet sich: Support-Adressen, Fristen im Schuljahreswechsel, Anmeldesysteme,
				Einverständniserklärungen. Bisher gab es dafür eine gemeinsame Hilfe mit Hinweisen wie „in Brandenburg …, in Niedersachsen …“. Hier sieht jede Instanz
				nur das, was für sie gilt.
			</p>
			<table class="types decisions">
				<tbody>
					<tr><td><strong>Wie</strong></td><td>Jede Einheit und jeder Absatz trägt eine Länderangabe im Markdown (<code>tenants: [brb, n21]</code> bzw. ein Block <code>::: tenant thr</code>). Gibt es keine Angabe, gilt der Inhalt für alle.</td></tr>
					<tr><td><strong>Woher kommt die Instanz</strong></td><td>Im Produkt aus der Domain bzw. dem Login. Nutzende wählen nichts aus. Die Auswahl oben in der dunklen Leiste gibt es nur im Prototyp, um die Unterschiede zu zeigen.</td></tr>
					<tr><td><strong>Wirkung</strong></td><td>Suche, Themenlisten, Problemlöser und In-App-Hilfe zeigen nur Passendes. Die Produktbezeichnung im Kopf passt sich an. Optisch sind alle drei Instanzen gleich.</td></tr>
					<tr><td><strong>Im Prototyp</strong></td><td>{{ tenantStats.all }} Einheiten gelten für alle. Nur für ein Land: Brandenburg {{ tenantStats.brb }}, Niedersachsen {{ tenantStats.n21 }}, Thüringen {{ tenantStats.thr }}. Für mehrere Länder: {{ tenantStats.shared }}. Landesspezifische Absätze in {{ tenantStats.blocks }} Einheiten.</td></tr>
					<tr><td><strong>Ausprobieren</strong></td><td>Wechseln Sie oben die Instanz und öffnen Sie <a href="#schuljahreswechsel-laender-und-support">Länderspezifische Hilfen zum Schuljahreswechsel</a>: Je Instanz erscheint nur der eigene Absatz.</td></tr>
					<tr><td><strong>Nutzen</strong></td><td>Keine Verwirrung durch Hinweise auf andere Länder, kürzere Seiten, und neue Instanzen lassen sich ergänzen, ohne Texte zu kopieren.</td></tr>
				</tbody>
			</table>
		</section>

		<section class="mb-10">
			<h2 class="text-h5 font-weight-bold mb-2">Warum die Startseite so aufgebaut ist</h2>
			<p class="mb-4" style="max-width: 75ch">Jedes Element hat eine Aufgabe für eine bestimmte Situation der Besuchenden. Ausführlich begründet in <code>docs/DESIGN_DECISIONS.md</code>.</p>
			<table class="types decisions">
				<thead>
					<tr><th>Situation</th><th>Element</th><th>Warum so</th></tr>
				</thead>
				<tbody>
					<tr><td>Ich habe eine konkrete Frage</td><td>Große Suche</td><td>Die eine Hauptaktion – sofort, fehlertolerant, versteht Alltags- und Altbegriffe.</td></tr>
					<tr><td>Ich will nur, was mich betrifft</td><td>Rollenwahl unter der Suche</td><td>Sichtbarer Zustand neben dem, was er verändert: Suche, Abkürzungen, Themen. Standard „Alle“.</td></tr>
					<tr><td>Ich brauche das, was alle brauchen</td><td>„Häufig gesucht“</td><td>Fünf Abkürzungen je Rolle; für Neue steht der Einstieg vorne.</td></tr>
					<tr><td>Ich schaue mich um</td><td>Themen in drei Gruppen</td><td>Gruppen entsprechen den Rollen; Kurzbeschreibungen zeigen, was sich dahinter verbirgt.</td></tr>
					<tr><td>Etwas funktioniert nicht</td><td>Problem-Band</td><td>Fragt nach dem Symptom statt nach dem Thema; erst Selbsthilfe, dann Kontakt.</td></tr>
				</tbody>
			</table>
		</section>

		<section class="mb-10">
			<h2 class="text-h5 font-weight-bold mb-4">Pflege und Auslieferung</h2>
			<div class="flow">
				<div class="flow-step">
					<v-icon :icon="icon('mdiPencilOutline')" color="primary" />
					<div class="font-weight-bold">Schreiben</div>
					<div class="text-body-2 muted">Markdown im Git-Repository – per Editor, Web-Oberfläche oder KI-Vorschlag.</div>
				</div>
				<div class="flow-step">
					<v-icon :icon="icon('mdiFormatListChecks')" color="primary" />
					<div class="font-weight-bold">Prüfen</div>
					<div class="text-body-2 muted">Automatischer Check: Schema, Links, Bilder, Länge, Sprache (z. B. neutrale Begriffe).</div>
				</div>
				<div class="flow-step">
					<v-icon :icon="icon('mdiDatabaseOutline')" color="primary" />
					<div class="font-weight-bold">Bauen</div>
					<div class="text-body-2 muted">Ein gestuftes Inhaltspaket (Index, Suchtexte, HTML je Thema, WebP) plus KI-Export.</div>
				</div>
				<div class="flow-step">
					<v-icon :icon="icon('mdiMonitorDashboard')" color="primary" />
					<div class="font-weight-bold">Ausliefern</div>
					<div class="text-body-2 muted">Öffentlicher Hilfebereich (statisch, ohne Login) und In-App-Hilfe im nuxt-client.</div>
				</div>
			</div>
		</section>

		<section class="mb-10 two">
			<div>
				<h2 class="text-h5 font-weight-bold mb-2">Hilfe, die mit jedem Release Schritt hält</h2>
				<p class="mb-3">
					Weil Hilfe und App am selben Vokabular hängen (Routennamen, UI-Texte aus <code>de.ts</code>), lässt sich bei jedem Release automatisch erkennen, welche
					Einheiten betroffen sind:
				</p>
				<ol class="plain-steps">
					<li>Release-Tag → Änderungen in Code und UI-Texten ermitteln.</li>
					<li>Über <code>ui_contexts</code> und eine Code-Zuordnung betroffene Einheiten finden.</li>
					<li>Eine KI schlägt angepasste Texte vor (nur belegte Änderungen).</li>
					<li>Automatische Prüfung, dann Draft-Pull-Request zur menschlichen Freigabe.</li>
				</ol>
				<p class="text-body-2 muted mt-2">Konzeptionell vorbereitet, im Prototyp noch nicht umgesetzt.</p>
			</div>
			<div>
				<h2 class="text-h5 font-weight-bold mb-2">Was dieser Prototyp (noch) nicht ist</h2>
				<ul class="plain-list">
					<li>Inhalte sind KI-gestützt aus der alten Dokumentation entstanden und <strong>fachlich noch nicht geprüft</strong> (Status „Entwurf“).</li>
					<li>Screenshots stammen aus der alten Dokumentation; neue, einheitliche Bilder entstehen später automatisch.</li>
					<li>Feedback und Kontaktformular senden nichts – produktiv laufen sie über die vorhandene Helpdesk-Schnittstelle.</li>
					<li>Die In-App-Demo ist eine vereinfachte Nachbildung der Plattform.</li>
					<li>Alte Confluence-Seiten werden nicht übernommen und nicht umgeleitet: Der Hilfebereich startet neu.</li>
					<li>Die Messung ist vorbereitet, aber die Plattform trackt heute noch nicht; die Ereignisse bleiben im Prototyp in dieser Sitzung.</li>
				</ul>
			</div>
		</section>

		<section class="mb-10">
			<h2 class="text-h5 font-weight-bold mb-2">Das Beste aus zwei Entwürfen</h2>
			<p class="mb-4" style="max-width: 75ch">
				Parallel ist im Repository <code>svs-nuxt-client</code> ein Entwurf direkt im Client entstanden (Branch von Jan). Dieser Prototyp übernimmt dessen
				technische Stärken und behält das eigene Inhalts- und Nutzermodell. Begründung mit Für und Wider: <code>docs/DESIGN_DECISIONS.md</code>.
			</p>
			<table class="types decisions">
				<thead>
					<tr><th>Baustein</th><th>Herkunft</th><th>Warum</th></tr>
				</thead>
				<tbody>
					<tr v-for="m in merged" :key="m.part"><td>{{ m.part }}</td><td class="text-no-wrap">{{ m.from }}</td><td>{{ m.why }}</td></tr>
				</tbody>
			</table>
		</section>

		<section id="messkonzept" class="mb-10">
			<h2 class="text-h5 font-weight-bold mb-2">Messkonzept</h2>
			<table class="types decisions mb-4">
				<tbody>
					<tr><td><strong>Ziel</strong></td><td>Nutzende lösen Fragen und Probleme selbst, schnell und ohne Support.</td></tr>
					<tr><td><strong>Hypothese</strong></td><td>Wer Räume, Bereiche und Aufgaben ohne Hürde einrichten und nutzen kann, nutzt sie regelmäßiger. Eine auffindbare Hilfe senkt diese Hürde.</td></tr>
					<tr><td><strong>Handlungsfeld</strong></td><td>F3 Einfach unterrichten &amp; lernen (Selbsthilfe im Arbeitsablauf), F1 Verlässlich (weniger Supportlast), mit dem KI-Export Grundlage für F5.</td></tr>
					<tr><td><strong>Nordstern</strong></td><td>Wöchentlich aktive Unterrichtsräume: indirekte Wirkung über weniger Abbrüche beim Einrichten und Nutzen von Räumen. Prüfbar, sobald beides gemessen wird: Kontexthilfe-Aufrufe in Räumen und Aktivität der Räume danach.</td></tr>
					<tr><td><strong>Ausgangswert</strong></td><td>Unbekannt. Die Plattform trackt heute nicht; die Ausgangswerte entstehen in den ersten Wochen nach Einführung der Ereignisse. Tickets je Thema kommen aus dem Helpdesk [bitte prüfen, ob dort Themen erfasst werden].</td></tr>
				</tbody>
			</table>
			<table class="types decisions mb-4">
				<thead>
					<tr><th>Kennzahl</th><th>Messweise</th><th>Erwartung</th></tr>
				</thead>
				<tbody>
					<tr v-for="k in kpis" :key="k.kpi"><td><strong>{{ k.kpi }}</strong></td><td>{{ k.how }}</td><td class="text-no-wrap">{{ k.goal }}</td></tr>
				</tbody>
			</table>
			<p class="text-body-2 muted mb-3" style="max-width: 75ch">
				Datensparsam: keine Personen-, Konto- oder Schulkennungen; Rolle und Instanz nur als Kategorie; Freitext nur bei Suchen ohne Treffer. Der
				Ereignis-Vertrag steht in <code>src/composables/useTelemetry.ts</code> und <code>docs/MESSKONZEPT.md</code>.
			</p>
			<v-card variant="flat" class="pa-4 bordered">
				<div class="font-weight-bold mb-2">Ereignisse in dieser Sitzung ({{ events.length }})</div>
				<div v-if="!events.length" class="text-body-2 muted">Noch keine. Suchen Sie etwas oder öffnen Sie eine Einheit, dann kommen Sie hierher zurück.</div>
				<ul v-else class="events">
					<li v-for="(e, i) in recentEvents" :key="i"><code>{{ e.name }}</code> <span class="muted">{{ eventDetail(e) }}</span></li>
				</ul>
			</v-card>
		</section>

		<v-card variant="flat" class="pa-6 bordered">
			<div class="d-flex flex-wrap align-center ga-4">
				<div>
					<div class="font-weight-bold text-subtitle-1">Ausprobieren</div>
					<div class="text-body-2 muted">Suchen Sie z. B. nach „kurs anlegen“, „passwort vergessen“ oder „bbb ton“ – oder wechseln Sie oben die Instanz.</div>
				</div>
				<v-spacer />
				<v-btn color="primary" href="#">Zum Hilfebereich</v-btn>
				<v-btn variant="outlined" color="primary" href="#demo">In-App-Demo</v-btn>
			</div>
		</v-card>
	</div>
</template>

<style scoped>
.events {
	list-style: none;
	padding: 0;
	margin: 0;
	font-size: 0.875rem;
	display: grid;
	gap: 4px;
}
.events code {
	font-size: 0.8rem;
}
.concept {
	max-width: 1120px;
}
.concept-title {
	font-size: clamp(2rem, 4vw, 2.75rem);
	line-height: 1.1;
	margin: 6px 0 12px;
	max-width: 24ch;
}
.lead {
	font-size: 1.2rem;
	max-width: 65ch;
	color: rgba(var(--v-theme-on-surface), 0.85);
}
.stats {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
	gap: 12px;
}
.stat {
	background: rgb(var(--v-theme-surface));
	border: 1px solid rgba(var(--v-theme-on-surface), 0.1);
	border-radius: 12px;
	padding: 16px 18px;
	display: flex;
	flex-direction: column;
	font-size: 0.9rem;
}
.stat .num {
	font-size: 2.2rem;
	font-weight: 700;
	line-height: 1.1;
	color: rgb(var(--v-theme-primary));
}
.bordered {
	border: 1px solid rgba(var(--v-theme-on-surface), 0.1);
}
.model,
.two {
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
	margin: 0;
}
.types {
	width: 100%;
	border-collapse: collapse;
	background: rgb(var(--v-theme-surface));
	border-radius: 10px;
	overflow: hidden;
	font-size: 0.95rem;
}
.types th,
.types td {
	padding: 10px 12px;
	border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.08);
	text-align: left;
}
.flow {
	display: grid;
	grid-template-columns: repeat(4, minmax(0, 1fr));
	gap: 12px;
	counter-reset: f;
}
.flow-step {
	background: rgb(var(--v-theme-surface));
	border: 1px solid rgba(var(--v-theme-on-surface), 0.1);
	border-radius: 12px;
	padding: 16px;
	display: flex;
	flex-direction: column;
	gap: 6px;
	position: relative;
}
.flow-step:not(:last-child)::after {
	content: "→";
	position: absolute;
	right: -11px;
	top: 18px;
	color: rgb(var(--v-theme-primary));
	font-weight: 700;
	background: rgb(var(--v-theme-surface-light));
	padding: 0 2px;
}
.plain-steps,
.plain-list {
	padding-left: 1.3em;
	line-height: 1.6;
}
@media (max-width: 900px) {
	.model,
	.two,
	.flow {
		grid-template-columns: minmax(0, 1fr);
	}
	.flow-step::after {
		display: none;
	}
}
</style>
