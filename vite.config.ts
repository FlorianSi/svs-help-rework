import vue from "@vitejs/plugin-vue";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";
import vuetify from "vite-plugin-vuetify";

export default defineConfig({
	base: "./",
	plugins: [vue(), vuetify({ autoImport: true })],
	resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
	build: { chunkSizeWarningLimit: 2000, assetsInlineLimit: 0 },
	test: { environment: "jsdom", include: ["src/**/*.unit.ts"], server: { deps: { inline: ["vuetify"] } } },
});
