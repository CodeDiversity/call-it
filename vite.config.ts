import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // Relative paths, so the build can be hosted from any folder.
  base: './',
  plugins: [
    react(),
    // Precaches the whole app, so a built copy reloads with no connection.
    VitePWA({
      registerType: 'autoUpdate',
      manifest: false,
      workbox: { globPatterns: ['**/*.{html,js,css,svg,woff2}'] },
    }),
  ],
  test: { environment: 'node' },
});
