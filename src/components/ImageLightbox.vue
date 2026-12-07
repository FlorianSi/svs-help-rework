<script setup lang="ts">
import { icon } from "@/icons";
import { t } from "@/i18n";
import { computed } from "vue";

const props = defineProps<{ images: { src: string; alt: string }[] }>();
const index = defineModel<number | null>({ required: true });

const open = computed({
	get: () => index.value !== null,
	set: (v) => {
		if (!v) index.value = null;
	},
});
const current = computed(() => (index.value !== null ? props.images[index.value] : null));
const step = (d: number) => {
	if (index.value === null) return;
	index.value = (index.value + d + props.images.length) % props.images.length;
};
function onKey(e: KeyboardEvent) {
	if (e.key === "ArrowRight") step(1);
	if (e.key === "ArrowLeft") step(-1);
}
</script>

<template>
	<v-dialog v-model="open" max-width="1200" @keydown="onKey">
		<v-card v-if="current" class="pa-2" color="surface">
			<div class="d-flex align-center px-2 pt-1">
				<span class="text-body-2 muted">{{ t("lightbox.count", { index: (index ?? 0) + 1, total: images.length }) }}</span>
				<v-spacer />
				<v-btn :icon="icon('mdiClose')" variant="text" :aria-label="t('lightbox.close')" @click="open = false" />
			</div>
			<div class="d-flex align-center ga-2">
				<v-btn v-if="images.length > 1" :icon="icon('mdiChevronLeft')" variant="tonal" :aria-label="t('lightbox.prev')" @click="step(-1)" />
				<img :src="current.src" :alt="current.alt" class="lightbox-img" />
				<v-btn v-if="images.length > 1" :icon="icon('mdiChevronRight')" variant="tonal" :aria-label="t('lightbox.next')" @click="step(1)" />
			</div>
			<p class="text-body-2 text-center pa-3 mb-0">{{ current.alt }}</p>
		</v-card>
	</v-dialog>
</template>

<style scoped>
.lightbox-img {
	flex: 1;
	min-width: 0;
	max-height: 78vh;
	object-fit: contain;
	border-radius: 8px;
}
</style>
