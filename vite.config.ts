import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages serves this repository at /rdr2-guide/. Override with BASE_PATH
// (for example BASE_PATH=/ for a custom domain) without touching this file.
const PAGES_BASE = process.env.BASE_PATH ?? '/rdr2-guide/';

/** Guide chapters behind spoiler gates, and the memorial sites list behind the epilogue gate. */
const GATED = /src\/data\/(?:chapters\/(?:ch[3-6]|ep[12])|memorials)\.ts$/;
const GATED_COUNT = 7;

/**
 * Fails the build if gated content could reach the browser before its gate
 * opens: every gated module must sit in a lazily loaded chunk that nothing
 * loaded at start-up imports statically.
 */
function gatedChunks(): Plugin {
  return {
    name: 'rdr2-gated-chunks',
    apply: 'build',
    generateBundle(_options, bundle) {
      const chunks = Object.values(bundle).flatMap((c) => (c.type === 'chunk' ? [c] : []));
      const byFile = new Map(chunks.map((c) => [c.fileName, c]));
      const startup = new Set<string>();
      const visit = (file: string): void => {
        if (startup.has(file)) return;
        startup.add(file);
        for (const dep of byFile.get(file)?.imports ?? []) visit(dep);
      };
      for (const c of chunks) if (c.isEntry) visit(c.fileName);

      const found = new Set<string>();
      for (const c of chunks) {
        for (const id of c.moduleIds) {
          if (!GATED.test(id.replaceAll('\\', '/'))) continue;
          found.add(id);
          if (startup.has(c.fileName)) this.error(`Gated module ${id} is in ${c.fileName}, which loads at start-up`);
        }
      }
      if (found.size !== GATED_COUNT) {
        this.error(`Expected ${GATED_COUNT} gated modules in lazy chunks, found ${found.size}`);
      }
    },
  };
}

export default defineConfig({
  base: PAGES_BASE,
  plugins: [
    react(),
    tailwindcss(),
    gatedChunks(),
    VitePWA({
      // We register the service worker ourselves (src/pwa/UpdatePrompt.tsx) so
      // that an update never reloads the page underneath the player.
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        id: './',
        name: 'RDR2 State-Aware Walkthrough',
        short_name: 'RDR2 Guide',
        description:
          'Offline, spoiler-safe walkthrough companion for Red Dead Redemption 2 that adapts to your progress.',
        lang: 'en-GB',
        dir: 'ltr',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#121010',
        background_color: '#121010',
        categories: ['games', 'utilities'],
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Everything the app needs ships in the precache: no runtime CDN, no
        // runtime caching rules for third-party hosts, ever.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,webmanifest}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
      devOptions: { enabled: false },
    }),
  ],
  build: {
    target: 'es2022',
    sourcemap: true,
    rolldownOptions: {
      output: {
        // React and the other libraries change less often than our own code,
        // so a separate chunk keeps both under the 500 kB warning and lets a
        // service-worker update skip the library chunk when only data changes.
        codeSplitting: {
          groups: [{ name: 'vendor', test: /node_modules/ }],
        },
      },
    },
  },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    environment: 'node',
    setupFiles: ['./src/test/setup.ts'],
    restoreMocks: true,
  },
});
