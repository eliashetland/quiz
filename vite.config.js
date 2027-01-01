import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'

export default defineConfig({
  // Relative asset paths, so the build also works under /quiz/ on GitHub Pages.
  base: './',
  plugins: [svelte()],
  // The browser stores autosaved work per address, port included, so the port must never drift.
  server: { port: 5199, strictPort: true, open: true },
})
