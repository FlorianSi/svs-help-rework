<script setup lang="ts">
import AudiencePicker from "@/components/AudiencePicker.vue";
import SearchBox from "@/components/SearchBox.vue";
import UnitCard from "@/components/UnitCard.vue";
import { useHelp } from "@/composables/useHelp";
import { AUDIENCE_META } from "@/help-core/types";
import { icon } from "@/icons";
import { computed } from "vue";

const { repo, tenant, audience } = useHelp();

const counts = computed(() => repo.countByTopic(tenant.value, audience.value));
const topics = computed(() => repo.topics.filter((t) => t.id !== "einstieg" && (counts.value[t.id] ?? 0) > 0));

const topTasks = computed(() => {
	const ids = repo.content.home.top_tasks[audience.value ?? "alle"] ?? repo.content.home.top_tasks.alle ?? [];
	return ids.map((id) => repo.unit(id)).filter((u) => u && (u.tenants.includes("all") || u.tenants.includes(tenant.value))).slice(0, 6);
});

const starter = computed(() => repo.units({ tenant: tenant.value, audience: audience.value, topic: "einstieg" }).slice(0, 4));
const problems = computed(() =>
	repo.content.home.top_problems
		.map((id) => repo.unit(id))
		.filter((u): u is NonNullable<typeof u> => !!u && (u.tenants.includes("all") || u.tenants.includes(tenant.value)))
		.slice(0, 4),
);
const guides = computed(() => repo.content.guides);
const greeting = computed(() => (audience.value === "lernende" ? "Wobei können wir dir helfen?" : "Wobei können wir helfen?"));
</script>

<template>
	<div>
		<section class="hero">
			<div class="page hero-inner">
				<div class="hero-copy">
					<h1 class="hero-title">{{ greeting }}</h1>
					<p class="hero-lead">Kurze Antworten statt langer Seiten – suchen Sie einfach, was Sie gerade tun möchten.</p>
					<SearchBox size="large" autofocus />
					<AudiencePicker class="mt-5" label="Ich bin …" />
				</div>
				<div class="hero-art" aria-hidden="true">
					<svg viewBox="0 0 320 240" width="100%">
						<defs>
							<linearGradient id="g1" x1="0" x2="1" y1="0" y2="1">
								<stop offset="0" stop-color="rgb(var(--v-theme-primary))" stop-opacity=".95" />
								<stop offset="1" stop-color="rgb(var(--v-theme-primary-darken-1))" />
							</linearGradient>
						</defs>
						<rect x="40" y="26" width="240" height="190" rx="16" fill="#fff" stroke="rgba(0,0,0,.08)" />
						<rect x="40" y="26" width="240" height="34" rx="16" fill="url(#g1)" />
						<rect x="40" y="44" width="240" height="16" fill="url(#g1)" />
						<rect x="58" y="76" width="120" height="12" rx="6" fill="rgb(var(--v-theme-primary-lighten))" />
						<g v-for="i in 3" :key="i">
							<circle :cx="70" :cy="84 + i * 30" r="10" fill="rgb(var(--v-theme-primary-lighten))" />
							<text :x="70" :y="88 + i * 30" text-anchor="middle" font-size="11" font-weight="700" fill="rgb(var(--v-theme-primary))">{{ i }}</text>
							<rect :x="90" :y="79 + i * 30" :width="150 - i * 22" height="10" rx="5" fill="#e6e8ea" />
						</g>
						<rect x="58" y="188" width="70" height="14" rx="7" fill="rgb(var(--v-theme-primary))" />
						<circle cx="262" cy="206" r="34" fill="url(#g1)" />
						<path d="M250 206l8 8 16-17" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round" />
					</svg>
				</div>
			</div>
		</section>

		<div class="page">
			<section v-if="topTasks.length" class="mb-10" aria-labelledby="h-top">
				<div class="d-flex align-baseline ga-3 mb-3 flex-wrap">
					<h2 id="h-top" class="text-h6 font-weight-bold">Häufige Anliegen</h2>
					<span v-if="audience" class="text-body-2 muted">für {{ AUDIENCE_META[audience].label }}</span>
				</div>
				<div class="grid">
					<UnitCard v-for="u in topTasks" :key="u!.id" :unit="u!" :topic-title="repo.topic(u!.topic)?.title" />
				</div>
			</section>

			<section class="mb-10 two-col">
				<div aria-labelledby="h-problem">
					<h2 id="h-problem" class="text-h6 font-weight-bold mb-3">Etwas klappt nicht?</h2>
					<a v-for="g in guides" :key="g.id" :href="`#loesen-${g.id}`" class="unit-link">
						<v-card variant="flat" class="hover-lift pa-4 mb-3 guide-card">
							<div class="d-flex ga-3 align-center">
								<v-avatar color="primary" variant="tonal" size="44"><v-icon :icon="icon(g.icon ?? 'mdiWrenchOutline')" /></v-avatar>
								<div>
									<div class="font-weight-bold">{{ g.title }}</div>
									<div class="text-body-2 muted">{{ g.summary }}</div>
								</div>
								<v-spacer />
								<v-icon :icon="icon('mdiArrowRight')" color="primary" />
							</div>
						</v-card>
					</a>
					<div class="d-flex flex-column ga-2">
						<UnitCard v-for="u in problems" :key="u.id" :unit="u" dense />
					</div>
				</div>
				<div v-if="starter.length" aria-labelledby="h-start">
					<h2 id="h-start" class="text-h6 font-weight-bold mb-3">Neu hier? Erste Schritte</h2>
					<div class="d-flex flex-column ga-2">
						<UnitCard v-for="u in starter" :key="u.id" :unit="u" dense />
					</div>
				</div>
			</section>

			<section aria-labelledby="h-topics">
				<h2 id="h-topics" class="text-h6 font-weight-bold mb-3">Alle Themen</h2>
				<div class="grid">
					<a v-for="t in topics" :key="t.id" :href="`#thema-${t.id}`" class="unit-link">
						<v-card variant="flat" class="hover-lift pa-5 h-100">
							<div class="d-flex align-center ga-3 mb-2">
								<v-avatar color="primary" variant="tonal" rounded="lg" size="42"><v-icon :icon="icon(t.icon)" /></v-avatar>
								<div class="font-weight-bold text-subtitle-1">{{ t.title }}</div>
							</div>
							<div class="text-body-2 muted">{{ t.description }}</div>
							<div class="text-caption mt-3" style="color: rgb(var(--v-theme-primary))">{{ counts[t.id] }} Hilfen</div>
						</v-card>
					</a>
				</div>
			</section>

			<v-card variant="flat" class="mt-10 pa-6 contact-band" rounded="lg">
				<div class="d-flex flex-wrap align-center ga-4">
					<v-icon :icon="icon('mdiEmailOutline')" size="32" color="primary" />
					<div>
						<div class="font-weight-bold text-subtitle-1">Nichts Passendes gefunden?</div>
						<div class="text-body-2 muted">Schildern Sie Ihr Anliegen – wir schlagen Ihnen schon beim Schreiben passende Hilfen vor.</div>
					</div>
					<v-spacer />
					<v-btn color="primary" href="#kontakt">Support kontaktieren</v-btn>
				</div>
			</v-card>
		</div>
	</div>
</template>

<style scoped>
.hero {
	background:
		radial-gradient(1200px 400px at 85% -10%, rgba(var(--v-theme-primary), 0.12), transparent 60%),
		linear-gradient(180deg, rgb(var(--v-theme-surface)) 0%, rgb(var(--v-theme-surface-light)) 100%);
	border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.08);
}
.hero-inner {
	display: grid;
	grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
	gap: 40px;
	align-items: center;
	padding-top: clamp(28px, 5vw, 64px);
	padding-bottom: clamp(28px, 5vw, 56px);
}
.hero-title {
	font-size: clamp(2rem, 4vw, 2.9rem);
	line-height: 1.08;
	margin-bottom: 10px;
}
.hero-lead {
	font-size: 1.15rem;
	margin-bottom: 22px;
	color: rgba(var(--v-theme-on-surface), 0.8);
	max-width: 52ch;
}
.hero-art {
	max-width: 360px;
	justify-self: end;
	width: 100%;
}
.two-col {
	display: grid;
	grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
	gap: 32px;
}
.guide-card {
	background: rgb(var(--v-theme-primary-lighten)) !important;
}
.contact-band {
	border: 1px solid rgba(var(--v-theme-on-surface), 0.1);
}
@media (max-width: 900px) {
	.hero-inner,
	.two-col {
		grid-template-columns: minmax(0, 1fr);
	}
	.hero-art {
		display: none;
	}
}
</style>
