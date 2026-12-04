<script setup lang="ts">
/**
 * Rendert den Inhalt einer Einheit (vorgerendertes HTML) und ergänzt:
 * - Ein-/Ausblenden landesspezifischer Blöcke je Mandant
 * - Klick-Lightbox für Screenshots (mit Blättern durch alle Bilder der Einheit)
 * - Abfangen interner Links (#id), damit die Einheit auch eingebettet (In-App-Panel) funktioniert
 */
import { TENANT_META, type HelpUnit, type Tenant } from "@/help-core/types";
import { computed, nextTick, onMounted, ref, watch } from "vue";
import ImageLightbox from "./ImageLightbox.vue";

const props = defineProps<{ unit: HelpUnit; tenant: Tenant; compact?: boolean }>();
const emit = defineEmits<{ navigate: [id: string] }>();

const root = ref<HTMLElement>();
const images = ref<{ src: string; alt: string }[]>([]);
const lightboxIndex = ref<number | null>(null);

const html = computed(() => props.unit.html);

function enhance() {
	const el = root.value;
	if (!el) return;
	el.querySelectorAll<HTMLElement>(".tenant-block").forEach((b) => {
		const tenants = (b.dataset.tenants || "").split(/\s+/);
		const show = tenants.includes(props.tenant);
		b.hidden = !show;
		b.dataset.label = "Nur " + tenants.map((t) => TENANT_META[t as Tenant]?.label ?? t).join(", ");
	});
	// In der Artefakt-Vorschau sind Downloads gesperrt → Dokument-Links als Hinweis darstellen
	if (import.meta.env.VITE_NO_DOCS)
		el.querySelectorAll<HTMLAnchorElement>('a[href^="help-docs/"]').forEach((a) => {
			const span = document.createElement("span");
			span.className = "doc-link";
			span.textContent = `${a.textContent} (Download in der Vollversion)`;
			a.replaceWith(span);
		});
	const imgs = [...el.querySelectorAll<HTMLImageElement>("img[data-zoomable]")];
	images.value = imgs.map((i) => ({ src: i.getAttribute("src") || "", alt: i.alt }));
	imgs.forEach((img, idx) => {
		img.tabIndex = 0;
		img.setAttribute("role", "button");
		img.setAttribute("aria-label", `Bild vergrößern: ${img.alt}`);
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

onMounted(enhance);
watch([html, () => props.tenant], () => nextTick(enhance));
</script>

<template>
	<div>
		<!-- Inhalt wird zur Build-Zeit aus Markdown erzeugt (markdown-it, html: false) – kein Nutzer-HTML -->
		<div ref="root" class="help-prose" :class="{ compact }" @click="onClick" v-html="html" />
		<ImageLightbox v-model="lightboxIndex" :images="images" />
	</div>
</template>
