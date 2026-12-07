<script setup lang="ts">
/**
 * Startseite. Begründungen der Struktur: docs/DESIGN_DECISIONS.md
 * 1. Suche (Hauptaktion) + Rollenwahl (Personalisierung) + „Häufig gesucht“ (Abkürzungen)
 * 2. Band „Etwas klappt nicht?“: Problemlöser, danach Kontakt (dringender als Stöbern → vor den Themen)
 * 3. Themen in drei Gruppen nach Absicht, mit Stichworten (Orientierung beim Stöbern)
 */
import AudiencePicker from "@/components/AudiencePicker.vue";
import SearchBox from "@/components/SearchBox.vue";
import { useHelp } from "@/composables/useHelp";
import { icon } from "@/icons";
import { t } from "@/i18n";
import { computed } from "vue";

const { repo, tenant, audience } = useHelp();
const visible = (id: string) => {
	const u = repo.unit(id);
	return u && (u.tenants.includes("all") || u.tenants.includes(tenant.value)) ? u : undefined;
};

/** Vier Abkürzungen (passen in eine Zeile); mit gewählter Rolle steht deren Einstieg vorne. */
const quickLinks = computed(() => {
	const a = audience.value ?? "alle";
	const start = audience.value ? [`erste-schritte-${audience.value}`] : ["plattform-im-ueberblick"];
	const ids = [...start, ...(repo.content.home.top_tasks[a] ?? [])];
	return [...new Set(ids)]
		.map(visible)
		.filter((u): u is NonNullable<typeof u> => !!u)
		.slice(0, 4)
		.map((u) => ({ id: u.id, label: u.title.split(":")[0] }));
});

const groups = computed(() =>
	repo.content.home.topic_groups.map((g) => ({
		...g,
		topics: g.topics.map((id) => repo.topic(id)).filter((t): t is NonNullable<typeof t> => !!t),
		dimmed: !!audience.value && !groupFits(g.id),
	})),
);
/** Gruppen, die zur gewählten Rolle passen, bleiben voll sichtbar; die anderen treten leicht zurück (nicht versteckt). */
function groupFits(groupId: string) {
	const a = audience.value;
	if (!a || groupId === "konto") return true;
	if (groupId === "unterricht") return a === "lehrende" || a === "lernende";
	return a === "admins" || a === "schulleitung";
}

const guides = computed(() => repo.content.guides);
const du = computed(() => audience.value === "lernende");
</script>

<template>
	<div>
		<section class="hero" aria-labelledby="h-hero">
			<div class="hero-inner">
				<h1 id="h-hero" class="hero-title">{{ du ? t("home.title.du") : t("home.title") }}</h1>
				<SearchBox size="large" autofocus :placeholder="du ? t('home.search.placeholder.du') : t('home.search.placeholder')" />
				<AudiencePicker center class="mt-4" />
				<nav v-if="quickLinks.length" class="quick" :aria-label="t('home.quick.aria')">
					<span class="quick-label">{{ t("home.quick.label") }}</span>
					<a v-for="q in quickLinks" :key="q.id" :href="`#${q.id}`" class="quick-chip">{{ q.label }}</a>
				</nav>
			</div>
		</section>

		<section class="trouble" aria-labelledby="h-trouble">
			<div class="page trouble-inner">
				<div class="trouble-head">
					<h2 id="h-trouble" class="section-title mb-1">{{ t("home.trouble.title") }}</h2>
					<p class="muted mb-0">{{ t("home.trouble.text") }}</p>
				</div>
				<div class="guides">
					<a v-for="g in guides" :key="g.id" :href="`#loesen-${g.id}`" class="guide">
						<v-icon :icon="icon(g.icon ?? 'mdiWrenchOutline')" size="24" class="guide-icon" />
						<span class="guide-title">{{ g.title }}</span>
						<v-icon :icon="icon('mdiArrowRight')" size="18" class="guide-arrow" />
					</a>
				</div>
				<p class="contact-line">
					{{ t("home.trouble.contact") }} <a href="#kontakt">{{ t("home.trouble.contact.link") }}</a>
				</p>
			</div>
		</section>

		<section class="page topics-section" aria-labelledby="h-topics">
			<h2 id="h-topics" class="section-title">{{ t("home.topics") }}</h2>
			<div class="groups">
				<div v-for="g in groups" :key="g.id" class="group" :class="{ dimmed: g.dimmed }">
					<h3 class="group-title">{{ g.title }}</h3>
					<p class="group-desc">{{ g.description }}</p>
					<ul class="topic-list">
						<li v-for="t in g.topics" :key="t.id">
							<a :href="`#thema-${t.id}`" class="topic">
								<v-icon :icon="icon(t.icon)" size="22" class="topic-icon" />
								<span>
									<span class="topic-title">{{ t.title }}</span>
									<span class="topic-desc">{{ t.teaser ?? t.description }}</span>
								</span>
							</a>
						</li>
					</ul>
				</div>
			</div>
		</section>

	</div>
</template>

<style scoped>
/* ---------- Suche ---------- */
.hero {
	padding: clamp(36px, 6vw, 64px) clamp(16px, 3vw, 32px) clamp(28px, 4vw, 40px);
}
.hero-inner {
	max-width: 720px;
	margin: 0 auto;
	text-align: center;
}
.hero-title {
	font-size: clamp(1.9rem, 4vw, 2.6rem);
	line-height: 1.1;
	margin-bottom: 22px;
}
.quick {
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	align-items: center;
	gap: 8px;
	margin: 18px -80px 0;
}
.quick-label {
	white-space: nowrap;
	font-size: 0.92rem;
	color: rgba(var(--v-theme-on-surface), 0.75);
}
.quick-chip {
	flex: none;
	display: inline-flex;
	align-items: center;
	min-height: 36px;
	padding: 4px 14px;
	border-radius: 999px;
	background: rgb(var(--v-theme-primary-lighten));
	color: rgb(var(--v-theme-primary));
	text-decoration: none;
	font-size: 0.93rem;
	white-space: nowrap;
}
.quick-chip:hover {
	background: rgb(var(--v-theme-primary));
	color: #fff;
}

/* ---------- Themen ---------- */
.topics-section {
	padding-top: 0;
	padding-bottom: 40px;
}
.section-title {
	font-size: 1.45rem;
	font-weight: 700;
	margin-bottom: 18px;
}
.groups {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: 32px;
	align-items: start;
}
.group {
	transition: opacity 0.15s ease;
}
.group.dimmed {
	opacity: 0.55;
}
.group.dimmed:hover,
.group.dimmed:focus-within {
	opacity: 1;
}
.group-title {
	font-size: 1.05rem;
	font-weight: 700;
	margin-bottom: 2px;
}
.group-desc {
	font-size: 0.88rem;
	color: rgba(var(--v-theme-on-surface), 0.7);
	margin-bottom: 8px;
}
.topic-list {
	list-style: none;
	padding: 0;
	margin: 0;
}
.topic {
	display: flex;
	gap: 12px;
	align-items: flex-start;
	padding: 10px 8px;
	margin: 0 -8px;
	border-radius: 8px;
	text-decoration: none;
	color: rgb(var(--v-theme-on-surface));
}
.topic:hover {
	background: rgba(var(--v-theme-on-surface), 0.04);
}
.topic-icon {
	color: rgb(var(--v-theme-primary));
	margin-top: 1px;
	flex: none;
}
.topic-title {
	display: block;
	font-weight: 700;
	font-size: 1.02rem;
}
.topic:hover .topic-title {
	color: rgb(var(--v-theme-primary));
	text-decoration: underline;
}
.topic-desc {
	display: block;
	font-size: 0.88rem;
	line-height: 1.4;
	color: rgba(var(--v-theme-on-surface), 0.72);
}

/* ---------- Probleme ---------- */
.trouble {
	background: rgb(var(--v-theme-primary-lighten));
	margin-bottom: 36px;
}
.trouble-inner {
	padding-top: 24px;
	padding-bottom: 24px;
	display: grid;
	grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
	gap: 16px 32px;
	align-items: center;
}
.guides {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: 12px;
}
.guide {
	display: flex;
	align-items: center;
	gap: 10px;
	min-height: 64px;
	padding: 12px 14px;
	border-radius: 10px;
	background: rgb(var(--v-theme-surface));
	color: rgb(var(--v-theme-on-surface));
	text-decoration: none;
	font-weight: 700;
	border: 1px solid transparent;
	transition: border-color 0.12s ease;
}
.guide:hover {
	border-color: rgb(var(--v-theme-primary));
}
.guide-icon {
	color: rgb(var(--v-theme-primary));
	flex: none;
}
.guide-title {
	flex: 1;
	line-height: 1.25;
}
.guide-arrow {
	color: rgb(var(--v-theme-primary));
	flex: none;
}
.contact-line {
	grid-column: 2;
	margin: 0;
	font-size: 0.95rem;
}
.contact-line a {
	font-weight: 700;
}

@media (max-width: 960px) {
	.groups {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
	.trouble-inner {
		grid-template-columns: minmax(0, 1fr);
	}
	.contact-line {
		grid-column: 1;
	}
}
@media (max-width: 640px) {
	.groups,
	.guides {
		grid-template-columns: minmax(0, 1fr);
	}
	/* Chips als eine wischbare Zeile statt drei umbrechender Zeilen */
	.quick {
		flex-wrap: nowrap;
		justify-content: flex-start;
		overflow-x: auto;
		margin-inline: -16px;
		padding: 2px 16px;
		scrollbar-width: none;
	}
	.groups {
		gap: 20px;
	}
}
</style>
