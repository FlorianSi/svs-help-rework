<script setup lang="ts">
/**
 * Startseite – bewusst reduziert: Suche, Rollen-Einstieg, Themenliste, eine Zeile für Probleme/Kontakt.
 * Alles Weitere (Häufige Anliegen je Rolle, Problemlöser) liegt eine Ebene tiefer.
 */
import SearchBox from "@/components/SearchBox.vue";
import { useHelp } from "@/composables/useHelp";
import type { Audience } from "@/help-core/types";
import { icon } from "@/icons";
import { computed } from "vue";

const { repo, tenant, audience } = useHelp();

const roles: { id: Audience; label: string; icon: string; unit: string }[] = [
	{ id: "lernende", label: "Lernende", icon: "mdiSchoolOutline", unit: "erste-schritte-lernende" },
	{ id: "lehrende", label: "Lehrende", icon: "mdiHumanMaleBoard", unit: "erste-schritte-lehrende" },
	{ id: "admins", label: "Admins", icon: "mdiShieldAccountOutline", unit: "erste-schritte-admins" },
	{ id: "schulleitung", label: "Schulleitung", icon: "mdiBriefcaseOutline", unit: "erste-schritte-schulleitung" },
];

const counts = computed(() => repo.countByTopic(tenant.value, null));
const topics = computed(() => repo.topics.filter((t) => t.id !== "einstieg" && (counts.value[t.id] ?? 0) > 0));

/** „Häufig gesucht“: die ersten Einträge der kuratierten Liste für die gewählte Rolle */
const popular = computed(() => {
	const ids = repo.content.home.top_tasks[audience.value ?? "alle"] ?? repo.content.home.top_tasks.alle ?? [];
	return ids
		.map((id) => repo.unit(id))
		.filter((u): u is NonNullable<typeof u> => !!u && (u.tenants.includes("all") || u.tenants.includes(tenant.value)))
		.slice(0, 4);
});
const greeting = computed(() => (audience.value === "lernende" ? "Wobei können wir dir helfen?" : "Wie können wir helfen?"));
</script>

<template>
	<div class="home">
		<section class="hero" aria-labelledby="h-hero">
			<h1 id="h-hero" class="hero-title">{{ greeting }}</h1>
			<SearchBox size="large" autofocus :placeholder="audience === 'lernende' ? 'Wonach suchst du?' : 'Wonach suchen Sie?'" />
			<p v-if="popular.length" class="popular">
				<span class="muted">Häufig gesucht:</span>
				<template v-for="(u, i) in popular" :key="u.id">
					<a :href="`#${u.id}`">{{ u.title.split(":")[0] }}</a><span v-if="i < popular.length - 1" class="sep" aria-hidden="true">·</span>
				</template>
			</p>
		</section>

		<section class="block" aria-labelledby="h-start">
			<h2 id="h-start" class="block-title">Erste Schritte</h2>
			<div class="roles">
				<a
					v-for="r in roles"
					:key="r.id"
					:href="`#${r.unit}`"
					class="role"
					:class="{ active: audience === r.id }"
					@click="audience = r.id"
				>
					<span class="role-icon"><v-icon :icon="icon(r.icon)" size="30" /></span>
					<span class="role-label">{{ r.label }}</span>
				</a>
			</div>
		</section>

		<section class="block" aria-labelledby="h-topics">
			<h2 id="h-topics" class="block-title">Themen</h2>
			<ul class="topics">
				<li v-for="t in topics" :key="t.id">
					<a :href="`#thema-${t.id}`" class="topic">
						<v-icon :icon="icon(t.icon)" size="22" class="topic-icon" />
						<span class="topic-title">{{ t.title }}</span>
						<v-icon :icon="icon('mdiChevronRight')" size="20" class="topic-chevron" />
					</a>
				</li>
			</ul>
		</section>

		<p class="help-line">
			<v-icon :icon="icon('mdiLifebuoy')" size="18" class="mr-1" />
			Etwas klappt nicht?
			<a href="#loesen-anmeldung">Problem Schritt für Schritt lösen</a>
			<span class="sep" aria-hidden="true">·</span>
			<a href="#kontakt">Support kontaktieren</a>
		</p>
	</div>
</template>

<style scoped>
.home {
	max-width: 960px;
	margin: 0 auto;
	padding: 0 clamp(16px, 3vw, 32px) 56px;
}
.hero {
	text-align: center;
	padding: clamp(40px, 7vw, 72px) 0 clamp(32px, 5vw, 48px);
	max-width: 720px;
	margin: 0 auto;
}
.hero-title {
	font-size: clamp(1.9rem, 4vw, 2.6rem);
	line-height: 1.1;
	margin-bottom: 24px;
}
.popular {
	margin: 16px -40px 0;
	font-size: 0.92rem;
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	gap: 4px 8px;
}
.popular a,
.help-line a {
	text-decoration: none;
}
.popular a:hover,
.help-line a:hover {
	text-decoration: underline;
}
.sep {
	color: rgba(var(--v-theme-on-surface), 0.4);
}
.block {
	margin-bottom: 40px;
}
.block-title {
	font-size: 1.45rem;
	font-weight: 700;
	text-align: center;
	padding-bottom: 10px;
	margin-bottom: 8px;
	border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.25);
}
.roles {
	display: grid;
	grid-template-columns: repeat(4, minmax(0, 1fr));
	gap: 8px;
	padding-top: 12px;
}
.role {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 10px;
	padding: 14px 8px;
	border-radius: 12px;
	text-decoration: none;
	color: rgb(var(--v-theme-on-surface));
	transition: background-color 0.15s ease;
}
.role:hover {
	background: rgba(var(--v-theme-on-surface), 0.04);
}
.role-icon {
	width: 64px;
	height: 64px;
	border-radius: 50%;
	display: grid;
	place-items: center;
	background: rgb(var(--v-theme-primary-lighten));
	color: rgb(var(--v-theme-primary));
	transition: background-color 0.15s ease, color 0.15s ease;
}
.role:hover .role-icon,
.role.active .role-icon {
	background: rgb(var(--v-theme-primary));
	color: #fff;
}
.role-label {
	font-size: 1.02rem;
}
.role.active .role-label {
	font-weight: 700;
}
.topics {
	list-style: none;
	padding: 0;
	margin: 0;
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	column-gap: 48px;
}
.topic {
	display: flex;
	align-items: center;
	gap: 14px;
	padding: 14px 4px;
	border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.12);
	text-decoration: none;
	color: rgb(var(--v-theme-on-surface));
	font-size: 1.08rem;
}
.topic-icon {
	color: rgb(var(--v-theme-primary));
}
.topic-title {
	flex: 1;
}
.topic-chevron {
	color: rgba(var(--v-theme-on-surface), 0.35);
	transition: transform 0.15s ease, color 0.15s ease;
}
.topic:hover .topic-title {
	color: rgb(var(--v-theme-primary));
}
.topic:hover .topic-chevron {
	color: rgb(var(--v-theme-primary));
	transform: translateX(3px);
}
.help-line {
	text-align: center;
	font-size: 0.98rem;
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	align-items: center;
	gap: 4px 8px;
	color: rgba(var(--v-theme-on-surface), 0.8);
	margin: 8px 0 0;
}
@media (max-width: 700px) {
	.topics {
		grid-template-columns: minmax(0, 1fr);
	}
	.popular {
		margin-inline: 0;
	}
	.roles {
		gap: 0;
	}
	.role {
		padding: 10px 2px;
	}
	.role-icon {
		width: 52px;
		height: 52px;
	}
	.role-label {
		font-size: 0.9rem;
	}
}
</style>
