<script setup lang="ts">
/**
 * Rendert den Inhalt einer Einheit (vorgerendertes HTML) und ergänzt:
 * - Ein-/Ausblenden landesspezifischer Blöcke je Mandant
 * - Klick-Lightbox für Screenshots (mit Blättern durch alle Bilder der Einheit)
 * - Abfangen interner Links (#id, #id--abschnitt), damit die Einheit auch eingebettet (In-App-Panel) funktioniert
 *
 * Das HTML wird je Thema nachgeladen (loadUnitHtml) und vor der Ausgabe mit DOMPurify bereinigt –
 * auch wenn es aus dem eigenen Repository stammt (zweite Sicherung, wie im nuxt-client üblich).
 */
import { loadUnitHtml } from "@/composables/useHelp";
import type { HelpUnit, Tenant } from "@/help-core/types";
import { locale, t, tenantLabel } from "@/i18n";
import DOMPurify from "dompurify";
import { nextTick, ref, watch } from "vue";
import ImageLightbox from "./ImageLightbox.vue";

const props = defineProps<{ unit: HelpUnit; tenant: Tenant; compact?: boolean }>();
const emit = defineEmits<{ navigate: [id: string]; rendered: [] }>();

const root = ref<HTMLElement>();
const images = ref<{ src: string; alt: string }[]>([]);
const lightboxIndex = ref<number | null>(null);

const html = ref("");
const loading = ref(true);

const PURIFY = {
	ADD_ATTR: ["target", "loading", "decoding", "data-zoomable", "data-tenants", "data-label"],
	FORBID_TAGS: ["style", "form", "input", "iframe"],
};

async function load() {
	loading.value = true;
	const id = props.unit.id;
	const raw = await loadUnitHtml(props.unit);
	if (id !== props.unit.id) return; // inzwischen andere Einheit gewählt
	html.value = DOMPurify.sanitize(raw, PURIFY);
	loading.value = false;
	await nextTick();
	enhance();
	emit("rendered");
}

function enhance() {
	const el = root.value;
	if (!el) return;
	el.querySelectorAll<HTMLElement>(".tenant-block").forEach((b) => {
		const tenants = (b.dataset.tenants || "").split(/\s+/);
		const show = tenants.includes(props.tenant);
		b.hidden = !show;
		b.dataset.label = t("content.only", { list: tenants.map((x) => tenantLabel(x)).join(", ") });
	});
	// In der Artefakt-Vorschau sind Downloads gesperrt → Dokument-Links als Hinweis darstellen
	if (import.meta.env.VITE_NO_DOCS)
		el.querySelectorAll<HTMLAnchorElement>('a[href^="help-docs/"]').forEach((a) => {
			const span = document.createElement("span");
			span.className = "doc-link";
			span.textContent = t("content.docNoDownload", { text: a.textContent ?? "" });
			a.replaceWith(span);
		});
	const imgs = [...el.querySelectorAll<HTMLImageElement>("img[data-zoomable]")];
	images.value = imgs.map((i) => ({ src: i.getAttribute("src") || "", alt: i.alt }));
	imgs.forEach((img, idx) => {
		img.tabIndex = 0;
		img.setAttribute("role", "button");
		img.setAttribute("aria-label", t("content.zoom", { alt: img.alt }));
		img.onclick = () => (lightboxIndex.value = idx);
		img.onkeydown = (e) => {
			if (e.key === "Enter" || e.key === " ") {
				e.preventDefault();
				lightboxIndex.value = idx;
			}
		};
	});
}

function onClick(e: MouseEvent) {
	const a = (e.target as HTMLElement).closest("a");
	if (!a) return;
	const href = a.getAttribute("href") || "";
	if (href.startsWith("#") && href.length > 1) {
		e.preventDefault();
		emit("navigate", href.slice(1));
	}
}

// Neu laden, wenn die Einheit oder ihre Sprache wechselt (Sprachwechsel in der Menüleiste)
watch(() => [props.unit.id, props.unit.lang], load, { immediate: true });
watch(locale, () => nextTick(enhance));
watch(() => props.tenant, () => nextTick(enhance));
</script>

<template>
	<div>
		<v-skeleton-loader v-if="loading" type="paragraph, image, paragraph" class="bg-transparent" />
		<!-- Inhalt: zur Build-Zeit aus Markdown erzeugt (markdown-it, html: false) und hier mit DOMPurify bereinigt -->
		<div v-show="!loading" ref="root" class="help-prose" :class="{ compact }" @click="onClick" v-html="html" />
		<ImageLightbox v-model="lightboxIndex" :images="images" />
	</div>
</template>
