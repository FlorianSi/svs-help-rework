<template>
	<DefaultWireframe max-width="full" :breadcrumbs="breadcrumbs" data-testid="help-center-page">
		<template #header>
			<!-- one main action: the search. Everything below it changes with the chosen audience. -->
			<section class="help-hero" :class="{ 'help-hero--compact': !!topic }">
				<h1 class="help-hero__title" data-testid="help-center-title">{{ t("pages.help.home.title") }}</h1>
				<div role="search" :aria-label="t('pages.help.search.label')" class="help-hero__search">
					<VTextField
						v-model="query"
						:aria-label="t('pages.help.search.label')"
						:placeholder="t('pages.help.search.placeholder')"
						:prepend-inner-icon="mdiMagnify"
						type="search"
						variant="solo"
						rounded="lg"
						clearable
						:autofocus="canAutofocus"
						hide-details
						data-testid="help-search-input"
						@focus="store.ensureSearch()"
						@click:clear="query = ''"
					/>
				</div>
				<HelpAudiencePicker v-model="audience" class="mt-4" data-testid="help-audience-picker" />
				<nav
					v-if="popular.length && !trimmedQuery && !topic"
					class="help-quick"
					:aria-label="t('pages.help.popular.label')"
					data-testid="help-popular"
				>
					<span class="help-quick__label">{{ t("pages.help.popular.label") }}:</span>
					<RouterLink
						v-for="link in popular"
						:key="link.ref"
						:to="store.linkTo(link.ref)"
						class="help-quick__chip"
						data-testid="help-popular-link"
					>
						{{ link.label }}
					</RouterLink>
				</nav>
			</section>
		</template>

		<div class="help-page-width">
			<VAlert v-if="store.error" type="error" variant="tonal" class="mb-4" data-testid="help-load-error">
				{{ t("error.load") }}
			</VAlert>
			<SvsLoading :loading-state="store.content || store.error ? 'loaded' : 'loading'">
				<!-- search results -->
				<VProgressLinear
					v-if="trimmedQuery && !store.isSearchReady && !store.error"
					indeterminate
					color="primary"
					data-testid="help-search-loading"
				/>
				<section v-else-if="trimmedQuery" data-testid="help-search-results">
					<VChipGroup
						v-model="category"
						column
						selected-class="text-primary"
						:aria-label="t('pages.help.filter.category')"
						class="mb-2"
						data-testid="help-category-filter"
					>
						<VChip
							v-for="c in store.categories"
							:key="c.id"
							:value="c.id"
							:lang="c.fallbackLocale"
							filter
							variant="outlined"
							size="small"
						>
							{{ c.title }}
						</VChip>
					</VChipGroup>
					<!-- only the count is announced, not the whole list on every keystroke -->
					<p class="text-body-2 text-medium-emphasis mb-4" role="status">
						{{ t("pages.help.search.resultCount", { count: hits.length, query: trimmedQuery }, hits.length) }}
					</p>
					<ul v-if="sortedHits.length" class="help-unit-list">
						<li v-for="(hit, rank) in sortedHits" :key="hit.article.id">
							<RouterLink
								:to="articleLink(hit.article.id, hit.section.id)"
								class="help-unit-row"
								:lang="hit.article.fallbackLocale"
								data-testid="help-search-hit"
								@click="onHitClick(hit.article.id, rank)"
							>
								<span class="help-unit-row__text">
									<span class="help-unit-row__title">
										<HighlightedText :text="hit.article.title" :terms="hit.terms" />
										<span v-if="hit.section.title" class="font-weight-regular text-medium-emphasis">
											› <HighlightedText :text="hit.section.title" :terms="hit.terms" />
										</span>
									</span>
									<span class="help-unit-row__summary">
										<HighlightedText :text="hit.excerpt" :terms="hit.terms" />
									</span>
									<span class="help-unit-row__meta">
										<span v-if="hit.article.type">{{ t(`pages.help.type.${hit.article.type}`) }}</span>
										<span>{{ store.getCategory(hit.article.category)?.title }}</span>
										<span v-if="!store.isForAudience(hit.article, audience)">{{ audienceList(hit.article) }}</span>
									</span>
								</span>
								<VIcon :icon="mdiChevronRight" class="help-unit-row__chevron" />
							</RouterLink>
						</li>
					</ul>
					<EmptyState v-else :title="t('pages.help.search.noResults')" data-testid="help-search-empty">
						<template #media>
							<VIcon :icon="mdiMagnify" size="64" color="grey" />
						</template>
						<template #text>
							<p>{{ t("pages.help.search.noResultsHint") }}</p>
							<div class="d-flex justify-center flex-wrap ga-2 mt-3">
								<VBtn variant="outlined" data-testid="help-search-show-all" @click="showAll">
									{{ t("pages.help.search.showAll") }}
								</VBtn>
								<VBtn variant="text" color="primary" href="/help/contact" @click="onContact('search')">
									{{ t("pages.help.contact.link") }}
								</VBtn>
							</div>
						</template>
					</EmptyState>
					<div v-if="suggestions.length" class="d-flex justify-center align-center flex-wrap ga-2 mt-4">
						<span class="text-body-2">{{ t("pages.help.search.didYouMean") }}</span>
						<VBtn
							v-for="s in suggestions"
							:key="s"
							size="small"
							variant="tonal"
							rounded="pill"
							data-testid="help-search-suggestion"
							@click="query = s"
						>
							{{ s }}
						</VBtn>
					</div>
				</section>

				<!-- one topic: its articles as a list, other roles' articles behind a button -->
				<section v-else-if="topic" class="help-topic" data-testid="help-topic">
					<div class="d-flex align-center ga-3 mb-1">
						<VIcon :icon="getCategoryIcon(topic.icon)" color="primary" size="32" />
						<h2 class="help-topic__title" :lang="topic.fallbackLocale">{{ topic.title }}</h2>
					</div>
					<p v-if="topic.description" class="text-body-1 text-medium-emphasis mb-4" :lang="topic.fallbackLocale">
						{{ topic.description }}
					</p>
					<ul v-if="topicArticles.length" class="help-unit-list" data-testid="help-topic-list">
						<li v-for="a in topicArticles" :key="a.id">
							<RouterLink
								:to="articleLink(a.id)"
								class="help-unit-row"
								:lang="a.fallbackLocale"
								:data-testid="`help-article-link-${a.id}`"
							>
								<span class="help-unit-row__text">
									<span class="help-unit-row__title">{{ a.title }}</span>
									<span v-if="a.description" class="help-unit-row__summary">{{ a.description }}</span>
									<span class="help-unit-row__meta">
										<span v-if="a.type">{{ t(`pages.help.type.${a.type}`) }}</span>
										<span v-if="a.time">{{ t("pages.help.article.time", { time: a.time }) }}</span>
										<span v-if="!store.isForAudience(a, audience)">{{ audienceList(a) }}</span>
									</span>
								</span>
								<VIcon :icon="mdiChevronRight" class="help-unit-row__chevron" />
							</RouterLink>
						</li>
					</ul>
					<p v-else class="text-body-1 mb-2" data-testid="help-topic-empty">
						{{ t("pages.help.topic.empty") }}
					</p>
					<VBtn
						v-if="hiddenInTopic > 0 || showOtherRoles"
						variant="text"
						color="primary"
						class="mt-2 px-0"
						data-testid="help-topic-toggle-roles"
						@click="showOtherRoles = !showOtherRoles"
					>
						{{
							showOtherRoles
								? t("pages.help.topic.onlyFitting")
								: t("pages.help.topic.hidden", { count: hiddenInTopic }, hiddenInTopic)
						}}
					</VBtn>
				</section>

				<!-- start page -->
				<div v-else data-testid="help-category-overview">
					<!-- start page of the chosen role (signed in: the user's own role): where to begin, the role's topics -->
					<section
						v-if="landing"
						class="help-landing"
						:aria-label="t('pages.help.landing.label')"
						:data-testid="`help-landing-${audience}`"
					>
						<p v-if="greeting" class="help-landing__greeting" data-testid="help-landing-greeting">{{ greeting }}</p>
						<h2 class="help-landing__title" data-testid="help-landing-title">{{ landing.title }}</h2>
						<p v-if="landing.text" class="help-landing__text">{{ landing.text }}</p>
						<div class="help-landing__body">
							<VCard
								v-if="landing.start"
								variant="outlined"
								class="help-landing__start help-lift"
								:to="articleLink(landing.start.id)"
								:lang="landing.start.fallbackLocale"
								data-testid="help-landing-start"
							>
								<img
									v-if="landing.start.image"
									:src="landing.start.image"
									alt=""
									class="help-landing__start-image"
									width="96"
									height="96"
								/>
								<span class="help-landing__start-text">
									<span class="help-landing__start-label">{{ t("pages.help.landing.start") }}</span>
									<span class="help-landing__start-title">{{ landing.start.title }}</span>
									<span v-if="landing.start.description" class="help-landing__start-desc">
										{{ landing.start.description }}
									</span>
								</span>
								<VIcon :icon="mdiArrowRight" class="help-landing__start-arrow" />
							</VCard>
							<div v-if="landing.categories.length" class="help-landing__topics">
								<h3 class="help-group__title">{{ t("pages.help.landing.topics") }}</h3>
								<ul class="help-topic-cards" data-testid="help-landing-topics">
									<li v-for="c in landing.categories" :key="c.id">
										<VCard
											variant="flat"
											class="help-topic-card help-lift"
											:to="`/help?category=${c.id}${audienceQuery}`"
											:data-testid="`help-landing-topic-${c.id}`"
										>
											<VCardItem>
												<template #prepend>
													<VIcon :icon="getCategoryIcon(c.icon)" color="primary" size="24" />
												</template>
												<VCardTitle class="help-topic-card__title" :lang="c.fallbackLocale">{{ c.title }}</VCardTitle>
												<VCardSubtitle class="text-wrap" :lang="c.fallbackLocale">{{ c.description }}</VCardSubtitle>
											</VCardItem>
										</VCard>
									</li>
								</ul>
							</div>
						</div>
					</section>

					<!-- something does not work: ask for the symptom, not the topic; self-help first, then contact -->
					<section v-if="guides.length" class="help-trouble" data-testid="help-trouble">
						<div>
							<h2 class="help-section-title mb-1">{{ t("pages.help.trouble.title") }}</h2>
							<p class="text-body-2 mb-0">{{ t("pages.help.trouble.text") }}</p>
						</div>
						<ul class="help-guides">
							<li v-for="g in guides" :key="g.id">
								<RouterLink :to="`/help/guides/${g.id}`" class="help-guide" :data-testid="`help-guide-${g.id}`">
									<VIcon :icon="getCategoryIcon(g.icon)" class="help-guide__icon" />
									<span class="help-guide__title">{{ g.title }}</span>
									<VIcon :icon="mdiArrowRight" size="small" class="help-guide__arrow" />
								</RouterLink>
							</li>
						</ul>
						<p class="help-trouble__contact">
							{{ t("pages.help.trouble.contact") }}
							<a href="/help/contact" @click="onContact('start')">{{ t("pages.help.contact.link") }}</a>
						</p>
					</section>

					<!-- a category whose articles all have a picture (e.g. "Erste Schritte" per role) is shown as tiles -->
					<section v-for="c in tileCategories" :key="c.id" class="help-tiles" :data-testid="`help-category-${c.id}`">
						<h2 class="help-section-title mb-1" :lang="c.fallbackLocale">{{ c.title }}</h2>
						<p v-if="c.description" class="text-body-2 text-medium-emphasis mb-3" :lang="c.fallbackLocale">
							{{ c.description }}
						</p>
						<ul class="help-tiles__list">
							<li v-for="a in articlesOf(c.id)" :key="a.id">
								<VCard
									variant="outlined"
									class="help-tile help-lift h-100"
									:to="articleLink(a.id)"
									:lang="a.fallbackLocale"
									:data-testid="`help-article-link-${a.id}`"
								>
									<img :src="a.image" alt="" class="help-tile__image" width="96" height="96" />
									<span class="help-tile__title">{{ a.title }}</span>
								</VCard>
							</li>
						</ul>
					</section>

					<!-- browsing: topics in groups that match the roles (with a landing: the topics not shown there) -->
					<h2 v-if="visibleGroups.length" class="help-section-title mb-4" data-testid="help-topics-title">
						{{ landing ? t("pages.help.landing.allTopics") : t("pages.help.topics") }}
					</h2>
					<div class="help-groups">
						<section
							v-for="group in visibleGroups"
							:key="group.id"
							class="help-group"
							:class="{ dimmed: isDimmed(group) }"
							:data-testid="`help-group-${group.id}`"
						>
							<h3 class="help-group__title">{{ group.title }}</h3>
							<p v-if="group.description" class="help-group__desc">{{ group.description }}</p>
							<ul class="help-topic-cards">
								<li v-for="c in group.categories" :key="c.id">
									<VCard
										variant="flat"
										class="help-topic-card help-lift"
										:to="`/help?category=${c.id}${audienceQuery}`"
										:data-testid="`help-category-${c.id}`"
									>
										<VCardItem>
											<template #prepend>
												<VIcon :icon="getCategoryIcon(c.icon)" color="primary" size="24" />
											</template>
											<VCardTitle class="help-topic-card__title" :lang="c.fallbackLocale">{{ c.title }}</VCardTitle>
											<VCardSubtitle class="text-wrap" :lang="c.fallbackLocale">{{ c.description }}</VCardSubtitle>
										</VCardItem>
									</VCard>
								</li>
							</ul>
						</section>
					</div>
				</div>
			</SvsLoading>
		</div>
	</DefaultWireframe>
</template>

<script setup lang="ts">
import { getCategoryIcon } from "./help-icons";
import HelpAudiencePicker from "./HelpAudiencePicker.vue";
import HighlightedText from "./HighlightedText.vue";
import { buildPageTitle } from "@/utils/pageTitle";
import { useAppStore } from "@data-app";
import { HELP_AUDIENCES, type HelpArticle, type HelpAudience, type HelpCategory, useHelpCenterStore } from "@data-help";
import { mdiArrowRight, mdiChevronRight, mdiMagnify } from "@icons/material";
import { SvsLoading } from "@ui-containers";
import { EmptyState } from "@ui-empty-state";
import { type Breadcrumb, DefaultWireframe } from "@ui-layout";
import { refDebounced, useTitle } from "@vueuse/core";
import { computed, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const store = useHelpCenterStore();

const queryParam = (name: string) =>
	typeof route.query[name] === "string" ? (route.query[name] as string) : undefined;
const isAudience = (value: unknown): value is HelpAudience => HELP_AUDIENCES.includes(value as HelpAudience);

const query = ref(queryParam("q") ?? "");
const category = ref<string | undefined>(queryParam("category"));
// the user's own role is preselected; "all" (or another role) is a visible choice, kept in the URL
const audience = ref<HelpAudience>(isAudience(route.query.audience) ? route.query.audience : store.defaultAudience);
const showOtherRoles = ref(false);

const debouncedQuery = refDebounced(query, 150);
const trimmedQuery = computed(() => (debouncedQuery.value ?? "").trim());
const audienceQuery = computed(() => (audience.value === store.defaultAudience ? "" : `&audience=${audience.value}`));

// keep the state in the URL, so searches can be shared and the back button works
watch([debouncedQuery, category, audience], () => {
	router.replace({
		query: {
			...(trimmedQuery.value ? { q: trimmedQuery.value } : {}),
			...(category.value ? { category: category.value } : {}),
			...(audience.value !== store.defaultAudience ? { audience: audience.value } : {}),
		},
	});
});
// links within the page (topic cards, breadcrumbs) change the URL, not the refs
watch(
	() => route.query,
	() => {
		category.value = queryParam("category");
		const q = queryParam("q") ?? "";
		if (q !== trimmedQuery.value) query.value = q;
	}
);
watch(audience, (value) => {
	showOtherRoles.value = false;
	store.track({ name: "help_audience_change", audience: value });
});
watch(category, () => (showOtherRoles.value = false));

const hits = computed(() =>
	trimmedQuery.value
		? store.search(trimmedQuery.value, {
				onlyRelevant: false,
				category: category.value,
			})
		: []
);
// fitting articles first, the rest stays findable
const sortedHits = computed(() =>
	[...hits.value].sort(
		(a, b) =>
			Number(store.isForAudience(b.article, audience.value)) - Number(store.isForAudience(a.article, audience.value))
	)
);
const suggestions = computed(() =>
	trimmedQuery.value && hits.value.length === 0 ? store.autoSuggest(trimmedQuery.value) : []
);

// one event per query, once the search can answer it (the search texts load with the first query)
let lastTracked = "";
watch([trimmedQuery, () => store.isSearchReady], ([q, ready]) => {
	if (!q || !ready || q === lastTracked) return;
	lastTracked = q;
	store.track({ name: "help_search", query_length: q.length, hits: hits.value.length, place: "help_center" });
	if (hits.value.length === 0) store.track({ name: "help_search_no_result", query: q, place: "help_center" });
});

const onHitClick = (article: string, rank: number) =>
	store.track({ name: "help_search_result_click", article, rank, place: "help_center" });
const onContact = (from: string) => store.track({ name: "help_contact_open", from });

const articlesOf = (categoryId: string) =>
	store.getArticlesByCategory(categoryId).filter((a) => store.isForAudience(a, audience.value));

const hasTiles = (categoryId: string) => {
	const articles = store.getArticlesByCategory(categoryId);
	return articles.length > 0 && articles.every((a) => a.image);
};
const landing = computed(() => (audience.value === "all" ? undefined : store.landing(audience.value)));
const appStore = useAppStore();
/** "Hallo Jan!" when the landing is the one of the signed-in user's own role */
const greeting = computed(() => {
	const name = appStore.isLoggedIn ? appStore.user?.firstName : undefined;
	return name && audience.value === store.defaultAudience ? t("pages.help.landing.greeting", { name }) : "";
});

// with a role's landing the start article is shown there, the other roles' tiles would only distract
const tileCategories = computed(() =>
	landing.value ? [] : store.categories.filter((c) => hasTiles(c.id) && articlesOf(c.id).length)
);

type GroupView = { id: string; title: string; description: string; roles: string[]; categories: HelpCategory[] };
const visibleGroups = computed<GroupView[]>(() => {
	const onLanding = new Set(landing.value?.categories.map((c) => c.id) ?? []);
	const listed = store.categories.filter(
		(c) => !hasTiles(c.id) && !onLanding.has(c.id) && store.getArticlesByCategory(c.id).length
	);
	const groups: GroupView[] = store.groups.map((g) => ({
		...g,
		categories: listed.filter((c) => c.group === g.id),
	}));
	const rest = listed.filter((c) => !groups.some((g) => g.id === c.group));
	if (rest.length)
		groups.push({ id: "weitere", title: t("pages.help.topics.more"), description: "", roles: [], categories: rest });
	return groups.filter((g) => g.categories.length);
});
const isDimmed = (group: GroupView) =>
	audience.value !== "all" && group.roles.length > 0 && !group.roles.includes(audience.value);

const topic = computed(() => (category.value && !trimmedQuery.value ? store.getCategory(category.value) : undefined));
const topicArticles = computed(() => {
	if (!topic.value) return [];
	const all = store.getArticlesByCategory(topic.value.id);
	return showOtherRoles.value ? all : all.filter((a) => store.isForAudience(a, audience.value));
});
const hiddenInTopic = computed(() =>
	topic.value
		? store.getArticlesByCategory(topic.value.id).filter((a) => !store.isForAudience(a, audience.value)).length
		: 0
);

const popular = computed(() => store.popularLinks(audience.value));
const guides = computed(() =>
	store.guides.filter((g) => audience.value === "all" || !g.roles.length || g.roles.includes(audience.value))
);

/** "nur für Lehrkräfte" next to an article for other roles */
const audienceList = (article: HelpArticle) =>
	t("pages.help.article.onlyFor", {
		list: article.roles.map((r) => t(`pages.help.roles.${r}`, r)).join(", "),
	});

const breadcrumbs = computed<Breadcrumb[]>(() =>
	topic.value
		? [
				{ title: t("pages.help.title"), to: "/help" },
				{ title: topic.value.title, disabled: true },
			]
		: []
);

// on phones an autofocused field opens the keyboard and hides the page
const canAutofocus = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches ?? false;

/** way out of an empty result: no query, no category, all roles */
const showAll = () => {
	query.value = "";
	category.value = undefined;
	audience.value = "all";
};

const articleLink = (id: string, sectionId?: string) => `/help/articles/${id}${sectionId ? `#${sectionId}` : ""}`;

onMounted(() => store.ensureLoaded());
// the search texts are a separate chunk: load them with the first query (or when the field gets focus)
watch(
	trimmedQuery,
	(q) => {
		if (q) store.ensureSearch();
	},
	{ immediate: true }
);
watch(topic, (c) => useTitle(buildPageTitle(c ? `${c.title} – ${t("pages.help.title")}` : t("pages.help.title"))), {
	immediate: true,
});
</script>

<style lang="scss" scoped>
.help-page-width {
	max-width: 1200px;
	margin-inline: auto;
}

.help-hero {
	max-width: 760px;
	margin: 0 auto;
	padding: clamp(16px, 4vw, 40px) 0 clamp(8px, 2vw, 16px);
	text-align: center;
}

.help-hero__title {
	font-size: clamp(1.9rem, 4vw, 2.6rem);
	line-height: 1.1;
	margin-bottom: 22px;
}

.help-hero--compact {
	padding-top: 8px;

	.help-hero__title {
		font-size: 1.5rem;
		margin-bottom: 12px;
	}
}

.help-hero__search :deep(.v-field) {
	font-size: 1.15rem;
	box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
	border: 1px solid rgba(var(--v-theme-on-surface), 0.15);
}

.help-hero__search :deep(input) {
	min-height: 60px;
}

.help-quick {
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	align-items: center;
	gap: 8px;
	margin-top: 18px;
}

.help-quick__label {
	white-space: nowrap;
	font-size: 0.92rem;
	color: rgba(var(--v-theme-on-surface), 0.75);
}

.help-quick__chip {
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

	&:hover,
	&:focus-visible {
		background: rgb(var(--v-theme-primary));
		color: rgb(var(--v-theme-on-primary));
	}
}

.help-section-title {
	font-family: inherit;
	letter-spacing: normal;
	font-size: 1.25rem;
	font-weight: 700;
	line-height: 1.4;
}

.help-landing {
	margin: 24px 0 36px;
}

.help-landing__greeting {
	margin-bottom: 4px;
	font-size: 1rem;
	color: rgba(var(--v-theme-on-surface), 0.75);
}

.help-landing__title {
	font-family: inherit;
	letter-spacing: normal;
	font-size: 1.5rem;
	font-weight: 700;
	line-height: 1.3;
}

.help-landing__text {
	margin: 4px 0 20px;
	max-width: 70ch;
}

.help-landing__body {
	display: grid;
	grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
	gap: 24px;
	align-items: start;
}

.help-landing__start {
	display: flex;
	align-items: center;
	gap: 16px;
	padding: 20px;
	border-radius: 12px;
	border-color: rgb(var(--v-theme-primary));
}

.help-landing__start-image {
	flex: none;
	width: 72px;
	height: 72px;
	object-fit: contain;
}

.help-landing__start-text {
	display: flex;
	flex-direction: column;
	gap: 4px;
	min-width: 0;
}

.help-landing__start-label {
	font-size: 0.85rem;
	font-weight: 700;
	text-transform: uppercase;
	letter-spacing: 0.04em;
	color: rgb(var(--v-theme-primary));
}

.help-landing__start-title {
	font-size: 1.15rem;
	font-weight: 700;
}

.help-landing__start-desc {
	font-size: 0.92rem;
	color: rgba(var(--v-theme-on-surface), 0.75);
}

.help-landing__start-arrow {
	flex: none;
	margin-left: auto;
	color: rgb(var(--v-theme-primary));
}

@media (max-width: 960px) {
	.help-landing__body {
		grid-template-columns: minmax(0, 1fr);
	}
}

.help-trouble {
	margin: 24px 0 36px;
	padding: 24px;
	border-radius: 12px;
	background: rgb(var(--v-theme-primary-lighten));
	display: grid;
	grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
	gap: 16px 32px;
	align-items: center;
}

.help-guides {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: 12px;
	padding: 0;
	list-style: none;
}

.help-guide {
	display: flex;
	align-items: center;
	gap: 10px;
	height: 100%;
	min-height: 64px;
	padding: 12px 14px;
	border-radius: 10px;
	background: rgb(var(--v-theme-surface));
	color: rgb(var(--v-theme-on-surface));
	text-decoration: none;
	font-weight: 700;
	border: 1px solid transparent;
	transition: border-color 0.12s ease;

	&:hover,
	&:focus-visible {
		border-color: rgb(var(--v-theme-primary));
	}
}

.help-guide__icon,
.help-guide__arrow {
	color: rgb(var(--v-theme-primary));
	flex: none;
}

.help-guide__title {
	flex: 1;
	line-height: 1.25;
}

.help-trouble__contact {
	grid-column: 2;
	margin: 0;
	font-size: 0.95rem;

	a {
		font-weight: 700;
	}
}

.help-tiles {
	margin-bottom: 36px;
}

.help-tiles__list {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(min(140px, 100%), 1fr));
	gap: 1rem;
	padding: 0;
	list-style: none;
}

.help-tile {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 0.75rem;
	padding: 1.25rem 1rem;
	text-align: center;
}

.help-tile__image {
	width: 96px;
	height: 96px;
	object-fit: contain;
}

.help-tile__title {
	font-weight: 600;
	line-height: 1.3;
}

.help-lift {
	transition:
		transform 0.15s ease,
		box-shadow 0.15s ease,
		border-color 0.15s ease;
	border: 1px solid rgba(var(--v-theme-on-surface), 0.1) !important;

	&:hover {
		transform: translateY(-2px);
		border-color: rgb(var(--v-theme-primary)) !important;
		box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08) !important;
	}
}

.help-groups {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: 32px;
	align-items: start;
	margin-bottom: 48px;
}

.help-group {
	transition: opacity 0.15s ease;

	&.dimmed {
		opacity: 0.55;

		&:hover,
		&:focus-within {
			opacity: 1;
		}
	}
}

.help-group__title {
	font-size: 1.05rem;
	font-weight: 700;
	margin-bottom: 2px;
}

.help-group__desc {
	font-size: 0.88rem;
	color: rgba(var(--v-theme-on-surface), 0.7);
	margin-bottom: 8px;
}

.help-topic-cards {
	display: grid;
	gap: 10px;
	padding: 0;
	list-style: none;
}

.help-topic-card__title {
	font-size: 1rem;
	font-weight: 700;
	line-height: 1.3;
	white-space: normal;
}

.help-topic {
	margin-top: 16px;
	max-width: 900px;
}

.help-topic__title {
	font-size: 1.6rem;
	font-weight: 700;
}

.help-unit-list {
	list-style: none;
	padding: 0;
	margin: 0;
}

.help-unit-row {
	display: flex;
	align-items: center;
	gap: 12px;
	padding: 12px 2px;
	border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.1);
	text-decoration: none;
	color: rgb(var(--v-theme-on-surface));

	&:hover .help-unit-row__title,
	&:hover .help-unit-row__chevron,
	&:focus-visible .help-unit-row__title {
		color: rgb(var(--v-theme-primary));
	}

	&:hover .help-unit-row__chevron {
		transform: translateX(3px);
	}
}

.help-unit-row__text {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	gap: 2px;
}

.help-unit-row__title {
	font-weight: 700;
	font-size: 1.02rem;
}

.help-unit-row__summary {
	font-size: 0.9rem;
	color: rgba(var(--v-theme-on-surface), 0.72);
	display: -webkit-box;
	-webkit-line-clamp: 2;
	line-clamp: 2;
	-webkit-box-orient: vertical;
	overflow: hidden;
}

.help-unit-row__meta {
	font-size: 0.8rem;
	color: rgba(var(--v-theme-on-surface), 0.6);

	span:not(:last-child)::after {
		content: "·";
		margin: 0 6px;
	}
}

.help-unit-row__chevron {
	color: rgba(var(--v-theme-on-surface), 0.35);
	transition:
		transform 0.15s ease,
		color 0.15s ease;
}

@media (max-width: 1100px) {
	.help-groups {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	.help-trouble {
		grid-template-columns: minmax(0, 1fr);
	}

	.help-trouble__contact {
		grid-column: 1;
	}
}

@media (max-width: 700px) {
	.help-groups,
	.help-guides {
		grid-template-columns: minmax(0, 1fr);
	}

	.help-quick {
		flex-wrap: nowrap;
		justify-content: flex-start;
		overflow-x: auto;
		padding: 2px 0;
		scrollbar-width: none;
	}
}
</style>
