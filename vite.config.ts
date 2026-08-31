import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: '/zikof/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        lang: 'fr',
        name: 'Zikof — Boîte à outils guitare',
        short_name: 'Zikof',
        description: "Boîte à outils pour guitaristes et ukulélistes : accords, gammes, triades, tablature, théorie et métronome.",
        start_url: '/zikof/',
        scope: '/zikof/',
        display: 'standalone',
        orientation: 'any',
        background_color: '#0a0c11',
        theme_color: '#0a0c11',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      },
    }),
  ],
})
