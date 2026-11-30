import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon-192.png', 'icon-512.png', 'apple-touch-icon.png'],
      manifest: {
        name: '1000 Ngày Đầu Đời',
        short_name: '1000 Ngày',
        description: 'Hướng dẫn ăn uống cho bé theo từng tuần, dựa trên nguồn chính thống.',
        lang: 'vi',
        start_url: './',
        display: 'standalone',
        background_color: '#f4f8ff',
        theme_color: '#5b8def',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
        ]
      },
      workbox: { globPatterns: ['**/*.{js,css,html,png,svg,woff2,json}'], navigateFallback: 'index.html' }
    })
  ],
  test: { environment: 'node' }
});
