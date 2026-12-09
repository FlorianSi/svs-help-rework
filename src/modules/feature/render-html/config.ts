const RICH_TEXT_TAGS = [
	"h4",
	"h5",
	"p",
	"span",
	"br",
	"strong",
	"b",
	"i",
	"em",
	"u",
	"s",
	"code",
	"sup",
	"sub",
	"mark",
	"blockquote",
	"ul",
	"ol",
	"li",
	"hr",
	"table",
	"thead",
	"tbody",
	"tr",
	"td",
	"th",
	"a",
	"figure",
];

const RICH_TEXT_ATTRS = ["class", "href", "name", "target", "style", "rel"];

export default {
	richText: {
		ALLOWED_TAGS: RICH_TEXT_TAGS,
		ALLOWED_ATTR: RICH_TEXT_ATTRS,
	},
	/** Same as richText but <a> tags are stripped (text content preserved).
	 *  Use when the surrounding element is itself an anchor to avoid nesting. */
	richTextNoLinks: {
		ALLOWED_TAGS: RICH_TEXT_TAGS.filter((t) => t !== "a"),
		ALLOWED_ATTR: RICH_TEXT_ATTRS,
	},
	/** Help center articles (generated from content/help/**): headings with anchors, images, callouts, code */
	helpContent: {
		ALLOWED_TAGS: [
			...RICH_TEXT_TAGS,
			...["h2", "h3", "h6", "div", "img", "pre", "details", "summary", "dl", "dt", "dd"],
			// themeable illustrations (*.theme.svg), colours via CSS classes only
			...["svg", "g", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon", "text", "tspan", "title"],
		],
		ALLOWED_ATTR: [
			...RICH_TEXT_ATTRS.filter((a) => a !== "style"),
			...["id", "src", "alt", "title", "loading", "decoding", "data-callout", "role", "aria-label", "start"],
			...["viewBox", "width", "height", "x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "rx", "ry"],
			...["d", "points", "transform", "fill", "stroke", "stroke-width", "font-size", "font-weight", "text-anchor"],
		],
	},
};
