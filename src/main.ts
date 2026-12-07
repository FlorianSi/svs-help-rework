import "@fontsource/pt-sans/latin-400.css";
import "@fontsource/pt-sans/latin-700.css";
import "@fontsource/pt-sans-narrow/latin-700.css";
import "vuetify/styles";
import "./styles/help.scss";

import { createApp } from "vue";
import { createVuetify, type ThemeDefinition } from "vuetify";
import { aliases, mdi } from "vuetify/iconsets/mdi-svg";
import App from "./App.vue";
import { initLocale } from "./composables/useHelp";

// Farben 1:1 aus nuxt-client src/themes/*.ts (baseTheme + federalStateTheme)
const base = {
	primary: "#9e292b",
	"primary-darken-1": "#800416",
	"primary-lighten": "#f5eaea",
	white: "#ffffff",
	info: "#0a7ac9",
	success: "#13ba98",
	warning: "#ff8311",
	error: "#ed0122",
	"surface-variant": "#4E555D",
	"on-surface-variant": "#F7F7F8",
};
const variables = { "high-emphasis-opacity": 1, "medium-emphasis-opacity": 0.8, "disabled-opacity": 0.6 };
const federalState: ThemeDefinition = {
	dark: false,
	colors: {
		...base,
		primary: "#2370CB",
		"primary-darken-1": "#1e599c",
		"primary-darken-2": "#00489a",
		"primary-lighten": "#e9f1fa",
		"on-surface": "#0f3551",
		"on-background": "#0f3551",
		"surface-light": "#f2f5f9",
		"on-surface-light": "#0f3551",
	},
	variables,
};

const vuetify = createVuetify({
	theme: { defaultTheme: "federalState", themes: { federalState } },
	icons: { defaultSet: "mdi", aliases, sets: { mdi } },
	defaults: {
		VBtn: { rounded: "lg", class: "text-none" },
		VCard: { rounded: "lg" },
		VChip: { rounded: "lg" },
		VTextField: { variant: "outlined", density: "comfortable" },
	},
});

await initLocale();
createApp(App).use(vuetify).mount("#app");
