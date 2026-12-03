// Entrypoint del Worker: el handler de Astro más las clases de Durable Object.
// wrangler.json apunta aquí con "main"; sin este archivo el adaptador usaría
// "@astrojs/cloudflare/entrypoints/server" y no exportaría CallbackStore.
import { handle } from "@astrojs/cloudflare/handler";

export { CallbackStore } from "./lib/callback-store";

export default { fetch: handle };
