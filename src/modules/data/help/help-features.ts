/**
 * Help about a function that can be switched off is only shown where it is switched on
 * (rules in content/help/_features.yml, see docs/help-center.md).
 */
export type HelpFeatureState = {
	/** server configuration (useEnvStore().env): FEATURE_… flags */
	flags: Record<string, unknown>;
	/** features switched on for the user's school; undefined = not known (not signed in) */
	schoolFeatures?: ReadonlySet<string>;
	/** administrators can switch school features on, so they see that help anyway */
	canEnableSchoolFeatures: boolean;
};

/**
 * true if every requirement is met:
 *   FEATURE_X              flag is true
 *   !FEATURE_X             flag is not true
 *   school:videoconference school feature is on (unknown school or administrator: shown)
 */
export const isHelpAvailable = (requires: readonly string[] | undefined, state: HelpFeatureState): boolean =>
	(requires ?? []).every((requirement) => {
		if (requirement.startsWith("school:")) {
			if (!state.schoolFeatures || state.canEnableSchoolFeatures) return true;
			return state.schoolFeatures.has(requirement.slice("school:".length));
		}
		if (requirement.startsWith("!")) return state.flags[requirement.slice(1)] !== true;
		return state.flags[requirement] === true;
	});

const headingLevel = (el: Element): number | undefined => {
	const match = /^H([1-6])$/.exec(el.tagName);
	return match ? Number(match[1]) : undefined;
};

/**
 * Removes sections from article HTML: the heading with the given id and everything after it up to the next
 * heading of the same or a higher level (in the same container, e.g. a callout or list item).
 */
export const removeSections = (html: string, sectionIds: readonly string[]): string => {
	if (!sectionIds.length) return html;
	const doc = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html");
	for (const id of sectionIds) {
		const heading = doc.getElementById(id);
		const level = heading ? headingLevel(heading) : undefined;
		if (!heading || !level) continue;
		const container = heading.parentElement;
		let next = heading.nextSibling;
		heading.remove();
		while (next) {
			const after = next.nextSibling;
			const nextLevel = next instanceof Element ? headingLevel(next) : undefined;
			if (nextLevel && nextLevel <= level) break;
			next.remove();
			next = after;
		}
		// a heading inside a list item ("1. ## Titel") leaves an empty item behind
		if (container && container !== doc.body && container.tagName === "LI" && !container.textContent?.trim()) {
			container.remove();
		}
	}
	return doc.body.innerHTML;
};
