<template>
	<DefaultWireframe max-width="full" :breadcrumbs="breadcrumbs" data-testid="help-guide-page">
		<template #header>
			<template v-if="guide">
				<h1 data-testid="help-guide-title">{{ guide.title }}</h1>
				<p v-if="guide.summary" class="text-body-1 text-medium-emphasis mb-2">{{ guide.summary }}</p>
			</template>
		</template>

		<VAlert v-if="store.error" type="error" variant="tonal" class="mb-4" data-testid="help-load-error">
			{{ t("error.load") }}
		</VAlert>
		<SvsLoading :loading-state="store.content || store.error ? 'loaded' : 'loading'">
			<div v-if="guide" class="help-guide">
				<!-- previous answers: shows where the reader is and lets them go back one step -->
				<ol v-if="steps.length" class="help-guide__trail" :aria-label="t('pages.help.guide.trail')">
					<li v-for="(step, i) in steps" :key="i">
						<span class="text-medium-emphasis">{{ step.question }}</span>
						<strong>{{ step.answer.label }}</strong>
					</li>
				</ol>

				<VCard v-if="node" variant="flat" class="help-guide__box pa-6" data-testid="help-guide-question">
					<div class="text-overline text-medium-emphasis">
						{{ t("pages.help.guide.step", { n: steps.length + 1 }) }}
					</div>
					<h2 ref="questionHeading" class="help-guide__question mb-4" tabindex="-1">{{ node.question }}</h2>
					<div class="help-guide__options">
						<VBtn
							v-for="(option, index) in node.options"
							:key="index"
							variant="outlined"
							color="primary"
							class="help-guide__option"
							:data-testid="`help-guide-option-${index}`"
							@click="choose(index)"
						>
							{{ option.label }}
						</VBtn>
					</div>
				</VCard>

				<VCard v-else-if="solution" variant="flat" class="help-guide__box pa-6" data-testid="help-guide-solution">
					<VAlert v-if="lastAnswer?.hint" type="info" variant="tonal" density="compact" class="mb-4">
						{{ lastAnswer.hint }}
					</VAlert>
					<h2
						ref="questionHeading"
						class="help-guide__question mb-1"
						tabindex="-1"
						:lang="solution.article.fallbackLocale"
					>
						{{ solution.section?.title || solution.article.title }}
					</h2>
					<p v-if="solution.section" class="text-body-2 text-medium-emphasis mb-4">{{ solution.article.title }}</p>
					<HelpArticleContent v-if="solutionHtml !== undefined" :html="solutionHtml" />
					<VProgressLinear v-else indeterminate color="primary" />
					<VBtn
						:to="store.linkTo(lastAnswer?.ref ?? '')"
						variant="text"
						color="primary"
						:append-icon="mdiArrowRight"
						class="px-0 mt-2"
						data-testid="help-guide-open-article"
					>
						{{ t("feature.help.contextButton.openArticle") }}
					</VBtn>

					<VDivider class="my-4" />
					<div v-if="solved === undefined" class="d-flex flex-wrap align-center ga-3" data-testid="help-guide-solved">
						<span class="font-weight-bold">{{ t("pages.help.guide.solved") }}</span>
						<VBtn color="primary" variant="flat" data-testid="help-guide-solved-yes" @click="markSolved(true)">
							{{ t("pages.help.guide.solved.yes") }}
						</VBtn>
						<VBtn variant="outlined" data-testid="help-guide-solved-no" @click="markSolved(false)">
							{{ t("pages.help.guide.solved.no") }}
						</VBtn>
					</div>
					<p v-else-if="solved" role="status" class="mb-0" data-testid="help-guide-thanks">
						{{ t("pages.help.feedback.thanks") }}
					</p>
					<p v-else role="status" class="mb-0" data-testid="help-guide-contact">
						{{ t("pages.help.feedback.sorry") }}
						<a href="/help/contact" @click="store.track({ name: 'help_contact_open', from: `guide:${guideId}` })">
							{{ t("pages.help.contact.link") }}
						</a>
					</p>
				</VCard>

				<div class="d-flex flex-wrap ga-2 mt-4">
					<VBtn
						v-if="answers.length"
						variant="text"
						:prepend-icon="mdiArrowLeft"
						data-testid="help-guide-back"
						@click="back"
					>
						{{ t("pages.help.guide.back") }}
					</VBtn>
					<VBtn
						v-if="answers.length"
						variant="text"
						:prepend-icon="mdiRestore"
						data-testid="help-guide-restart"
						@click="restart"
					>
						{{ t("pages.help.guide.restart") }}
					</VBtn>
				</div>

				<section v-if="otherGuides.length" class="mt-10">
					<h2 class="text-h6 mb-2">{{ t("pages.help.guide.others") }}</h2>
					<VList density="compact" class="pa-0">
						<VListItem
							v-for="g in otherGuides"
							:key="g.id"
							:to="`/help/guides/${g.id}`"
							:title="g.title"
							:subtitle="g.summary"
							class="px-0"
						/>
					</VList>
				</section>
			</div>
			<EmptyState v-else-if="store.content" :title="t('pages.help.guide.notFound')" data-testid="help-guide-not-found">
				<template #media>
					<VIcon :icon="mdiFileQuestionOutline" size="64" color="grey" />
				</template>
				<template #text>
					<RouterLink to="/help">{{ t("pages.help.article.backToOverview") }}</RouterLink>
				</template>
			</EmptyState>
		</SvsLoading>
	</DefaultWireframe>
</template>

<script setup lang="ts">
import { buildPageTitle } from "@/utils/pageTitle";
import { type HelpGuide, type HelpGuideOption, useHelpCenterStore } from "@data-help";
import { HelpArticleContent } from "@feature-help";
import { mdiArrowLeft, mdiArrowRight, mdiFileQuestionOutline, mdiRestore } from "@icons/material";
import { SvsLoading } from "@ui-containers";
import { EmptyState } from "@ui-empty-state";
import { type Breadcrumb, DefaultWireframe } from "@ui-layout";
import { useTitle } from "@vueuse/core";
import { computed, nextTick, onMounted, ref, useTemplateRef, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";

const props = defineProps<{ guideId: string }>();

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const store = useHelpCenterStore();

const guide = computed(() => store.getGuide(props.guideId));

/** chosen option per question, kept in the URL (?a=1,0): the back button and shared links work */
const answers = computed<number[]>(() =>
	typeof route.query.a === "string" && route.query.a !== ""
		? route.query.a
				.split(",")
				.map(Number)
				.filter((n) => Number.isInteger(n) && n >= 0)
		: []
);

type Step = { nodeId: string; question: string; answer: HelpGuideOption };

/** walks the questions along the chosen answers; stops at an invalid answer */
const walk = computed(() => {
	const steps: Step[] = [];
	let nodeId: string | undefined = "start";
	for (const index of answers.value) {
		const current: HelpGuide["nodes"][string] | undefined = nodeId ? guide.value?.nodes[nodeId] : undefined;
		const answer: HelpGuideOption | undefined = current?.options[index];
		if (!current || !answer || !nodeId) break;
		steps.push({ nodeId, question: current.question, answer });
		nodeId = answer.next;
	}
	return { steps, nodeId };
});
const steps = computed(() => walk.value.steps);
const lastAnswer = computed(() => steps.value.at(-1)?.answer);
const node = computed(() => {
	if (lastAnswer.value?.ref) return undefined;
	return walk.value.nodeId ? guide.value?.nodes[walk.value.nodeId] : undefined;
});
const solution = computed(() => (lastAnswer.value?.ref ? store.resolve(lastAnswer.value.ref) : undefined));
const solutionHtml = computed(() => (solution.value ? store.getEntryHtml(solution.value) : undefined));

const solved = ref<boolean>();
const otherGuides = computed(() => store.guides.filter((g) => g.id !== props.guideId));

const setAnswers = (list: number[]) =>
	router.push({ query: list.length ? { a: list.slice(0, steps.value.length + 1).join(",") } : {} });

const choose = (index: number) => {
	store.track({ name: "help_guide_answer", guide: props.guideId, node: walk.value.nodeId ?? "", option: index });
	setAnswers([...steps.value.map((_, i) => answers.value[i]), index]);
};
const back = () => setAnswers(answers.value.slice(0, Math.max(0, steps.value.length - 1)));
const restart = () => setAnswers([]);

const markSolved = (value: boolean) => {
	solved.value = value;
	store.track({ name: "help_guide_solved", guide: props.guideId, solved: value });
};

// a new question or the solution: move the focus there, so keyboard and screen reader users continue there
const questionHeading = useTemplateRef<HTMLElement>("questionHeading");
watch(answers, async () => {
	solved.value = undefined;
	await nextTick();
	questionHeading.value?.focus();
});

watch(
	() => [solution.value, store.content] as const,
	([entry]) => {
		if (entry) store.loadArticle(entry.article.id);
	},
	{ immediate: true }
);

const breadcrumbs = computed<Breadcrumb[]>(() => [
	{ title: t("pages.help.title"), to: "/help" },
	{ title: t("pages.help.guide.crumb"), disabled: true },
]);

watch(guide, (g) => useTitle(buildPageTitle(g?.title ?? t("pages.help.title"))), { immediate: true });
onMounted(() => store.ensureLoaded());
</script>

<style lang="scss" scoped>
.help-guide {
	margin-top: 24px;
	max-width: 900px;
}

.help-guide__box {
	border: 1px solid rgba(var(--v-theme-on-surface), 0.12);
	border-radius: 12px;
}

.help-guide__question {
	margin-top: 0;
	font-size: 1.3rem;
	font-weight: 700;
	line-height: 1.3;
	outline: none;
}

.help-guide__options {
	display: grid;
	gap: 10px;
	grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
}

.help-guide__option {
	justify-content: flex-start;
	text-align: left;
	white-space: normal;
	height: auto !important;
	min-height: 52px;
	padding: 10px 16px;
	text-transform: none;
	letter-spacing: normal;

	:deep(.v-btn__content) {
		white-space: normal;
	}
}

.help-guide__trail {
	list-style: none;
	padding: 0;
	margin-bottom: 16px;
	display: flex;
	flex-direction: column;
	gap: 4px;
	font-size: 0.92rem;

	li {
		display: flex;
		gap: 8px;
		flex-wrap: wrap;
	}
}
</style>
