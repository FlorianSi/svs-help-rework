<template>
	<div
		v-if="entry && html !== undefined"
		class="help-snippet"
		:lang="entry.article.fallbackLocale"
		data-testid="help-snippet"
	>
		<component :is="`h${headingLevel}`" v-if="showTitle" class="text-subtitle-1 font-weight-bold mb-2">
			{{ title }}
		</component>
		<HelpArticleContent :html="html" />
		<RouterLink v-if="showLink && articleLink" :to="articleLink" class="text-body-2" data-testid="help-snippet-link">
			{{ t("feature.help.contextButton.openArticle") }}
		</RouterLink>
	</div>
</template>

<script setup lang="ts">
import { useHelpContext } from "./help-context.composable";
import HelpArticleContent from "./HelpArticleContent.vue";
import { useI18n } from "vue-i18n";

/** Embeds a section of a help article inline, e.g. a legend or a short explanation inside a form. */
const props = withDefaults(
	defineProps<{ helpRef: string; showTitle?: boolean; showLink?: boolean; headingLevel?: 2 | 3 | 4 }>(),
	{ showTitle: true, showLink: true, headingLevel: 3 }
);

const { t } = useI18n();
const { entry, title, html, articleLink } = useHelpContext(() => props.helpRef, { immediate: true });
</script>
