import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/agenda-premium/',
  build: {
    // The Firebase SDK chunk is inherently >500kB even tree-shaken to just
    // auth+firestore; splitting it out (below) is the actual win for
    // caching. Raising this just stops the warning for a size that's
    // expected and already addressed, not fought further.
    chunkSizeWarningLimit: 700,
    // Firebase (auth+firestore) is the real weight here and is needed on
    // first paint either way — this doesn't shrink the download, but
    // splitting it from app code means a future app-only deploy doesn't
    // force everyone to re-fetch the SDK too (better repeat-visit caching).
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/firebase') || id.includes('node_modules/@firebase')) {
            return 'firebase'
          }
        },
      },
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'app-sw.ts',
      includeAssets: ['favicon.svg', 'favicon.ico', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: 'AUREL',
        short_name: 'AUREL',
        description: 'AUREL — tu vida, organizada con elegancia. Calendario, hábitos, finanzas, fuerza, nutrición, estudio y más, en un solo sitio.',
        theme_color: '#4A4FC4',
        background_color: '#FAF9F5',
        display: 'standalone',
        start_url: '/agenda-premium/',
        scope: '/agenda-premium/',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico}'],
      },
    }),
  ],
})
