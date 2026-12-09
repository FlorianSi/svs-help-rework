/**
 * Cuts the content of one section out of the article HTML: everything after the section's heading up to the
 * next h2/h3 (same split as at build time). "" returns the intro before the first heading.
 */
export const extractSectionHtml = (articleHtml: string, sectionId: string): string => {
	const parts = articleHtml.split(/(?=<h[23] id=")/);
	if (sectionId === "") return /^<h[23] id="/.test(parts[0] ?? "") ? "" : (parts[0] ?? "").trim();
	const part = parts.find((p) => p.startsWith(`<h2 id="${sectionId}"`) || p.startsWith(`<h3 id="${sectionId}"`));
	return part ? trimListEdges(part.replace(/^<h[23][^>]*>[\s\S]*?<\/h[23]>\n?/, "")) : "";
};

/**
 * A heading inside a list item ("1. ### Titel" from the import) splits the list: the section then ends with the
 * opening <li> of the next item, which shows up as an empty bullet. Drop such openings at the end and the
 * matching closings at the start.
 */
const count = (html: string, token: string) => html.split(token).length - 1;

const trimListEdges = (html: string): string => {
	let out = html.trim();
	for (let previous = ""; previous !== out;) {
		previous = out;
		out = out
			.replace(/(?:<li>|<(?:ol|ul)(?:\s[^>]*)?>)\s*$/, "")
			.replace(/^(?:<\/li>|<\/ol>|<\/ul>)\s*/, "")
			.trim();
		// a closing tag at the end without its opening in this section belongs to the list around the heading
		const closing = /<\/(li|ol|ul)>$/.exec(out);
		if (closing && count(out, `</${closing[1]}>`) > count(out, `<${closing[1]}`))
			out = out.slice(0, closing.index).trim();
	}
	return out;
};
