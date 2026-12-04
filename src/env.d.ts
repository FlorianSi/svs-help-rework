/// <reference types="vite/client" />
interface ImportMetaEnv {
	readonly VITE_NO_DOCS?: string;
}
declare module "*.vue" {
	import type { DefineComponent } from "vue";
	const component: DefineComponent<object, object, unknown>;
	export default component;
}
