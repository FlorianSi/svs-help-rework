const prefersReducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

/**
 * Scrolls to a heading of a help article and moves the keyboard focus there, so the next Tab continues in the
 * article and screen readers read the heading (not the link that was clicked). Respects reduced motion.
 * Returns false when there is no such element.
 */
export const scrollToHelpSection = (id: string, root: ParentNode = document, options: { smooth?: boolean } = {}) => {
	const target = root instanceof Document ? root.getElementById(id) : root.querySelector(`[id="${CSS.escape(id)}"]`);
	if (!(target instanceof HTMLElement)) return false;
	const smooth = options.smooth !== false && !prefersReducedMotion();
	target.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
	if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
	target.focus({ preventScroll: true });
	return true;
};
