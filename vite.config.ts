import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages serves this repository at /rdr2-guide/. Override with BASE_PATH
// (for example BASE_PATH=/ for a custom domain) without touching this file.
const PAGES_BASE = process.env.BASE_PATH ?? '/rdr2-guide/';

export default defineConfig({
  base: PAGES_BASE,
  plugins: [
    react(),
    tailwindcss(),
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
  },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    environment: 'node',
    setupFiles: ['./src/test/setup.ts'],
    restoreMocks: true,
  },
});
