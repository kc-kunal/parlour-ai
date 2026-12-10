// Vite config: React, PWA manifest aur /api proxy setup karta hai
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
  // Env variables client aur root folder se load karte hain
  const clientEnv = loadEnv(mode, process.cwd(), '');
  const rootEnv = loadEnv(mode, '..', '');
  const appName = clientEnv.VITE_APP_NAME || rootEnv.VITE_APP_NAME || rootEnv.PARLOUR_NAME || 'Parlour AI';
  const apiPort = rootEnv.PORT || clientEnv.VITE_API_PORT || '5000';

  return {
    plugins: [
      react(),
      // Rose theme ke saath PWA manifest aur service worker banata hai
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icon-192.png', 'icon-512.png'],
        manifest: {
          name: appName,
          short_name: appName,
          description: 'AI Beauty Parlour Assistant and Booking App',
          theme_color: '#C2185B',
          background_color: '#FFFBFC',
          display: 'standalone',
          start_url: '/',
          icons: [
            {
              src: '/icon-192.png',
              sizes: '192x192',
              type: 'image/png',
            },
            {
              src: '/icon-512.png',
              sizes: '512x512',
              type: 'image/png',
            },
          ],
        },
      }),
    ],
    // Dev mode me /api calls ko Express server par bhejta hai
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: `http://localhost:${apiPort}`,
          changeOrigin: true,
        },
      },
    },
  };
});
