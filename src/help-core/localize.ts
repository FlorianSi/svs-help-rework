import type { HelpContent, HelpGuide, HelpOverlay } from "./types";

/**
 * Setzt das deutsche Inhaltspaket mit einer Übersetzung (Overlay) zusammen.
 * - Übersetzte Texte ersetzen die deutschen; `lang` zeigt, in welcher Sprache eine Einheit vorliegt.
 * - Was nicht übersetzt ist, bleibt deutsch (Rückfall) – die Oberfläche kennzeichnet das.
 * - Struktur (Typ, Zielgruppe, Mandanten, Verknüpfungen, Reihenfolge, Anker) kommt immer vom Original.
 */
export function localize(base: HelpContent, overlay: HelpOverlay): HelpContent {
	const units = base.units.map((u) => {
		const t = overlay.units[u.id];
		if (!t) return { ...u, lang: u.lang ?? "de" };
		return { ...u, ...t, steps_time: t.steps_time ?? undefined, lang: overlay.locale };
	});
	const guides: HelpGuide[] = base.guides.map((g) => {
		const t = overlay.guides[g.id];
		if (!t) return g;
		return {
			...g,
			title: t.title,
			summary: t.summary,
			nodes: Object.fromEntries(
				Object.entries(g.nodes).map(([nid, n]) => {
					const tn = t.nodes[nid];
					if (!tn) return [nid, n];
					return [
						nid,
						{
							...n,
							question: tn.question ?? n.question,
							text: tn.text ?? n.text,
							options: n.options?.map((o, i) => ({ ...o, label: tn.options?.[i]?.label ?? o.label, hint: tn.options?.[i]?.hint ?? o.hint })),
						},
					];
				}),
			),
		};
	});
	return {
		...base,
		locale: overlay.locale,
		units,
		guides,
		topics: base.topics.map((tp) => (overlay.topics[tp.id] ? { ...tp, teaser: undefined, ...overlay.topics[tp.id] } : tp)),
		ui_contexts: Object.fromEntries(Object.entries(base.ui_contexts).map(([k, v]) => [k, overlay.ui_contexts[k] ? { ...v, label: overlay.ui_contexts[k] } : v])),
		home: { ...base.home, topic_groups: base.home.topic_groups.map((g) => ({ ...g, ...overlay.topic_groups[g.id] })) },
	};
}
