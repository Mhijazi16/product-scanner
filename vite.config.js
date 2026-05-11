import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  server: {
    allowedHosts: ['good-lion.slim.show'],
  },
  optimizeDeps: {
    include: ['barcode-detector/ponyfill', 'zxing-wasm'],
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'ممر — ماسح المنتجات',
        short_name: 'ممر',
        description: 'امسح أي باركود في المول واحصل على السعر فوراً',
        dir: 'rtl',
        lang: 'ar',
        theme_color: '#D97706',
        background_color: '#FBFAF6',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,json,svg,png}'],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
      },
    }),
  ],
});
