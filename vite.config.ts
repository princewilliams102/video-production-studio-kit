import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import localRender from './local-render.mjs';
import gym from './gym-server.mjs';

export default defineConfig({
  plugins: [react(), localRender, gym],
  optimizeDeps: {
    entries: ['index.html'],
  },
  server: {
    port: 5173,
    watch: {
      ignored: ['**/skills/**', '**/infra/**', '**/worker/**'],
    },
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8788',
        changeOrigin: true,
      },
      '/mcp': {
        target: 'http://127.0.0.1:8788',
        changeOrigin: true,
      },
    },
  },
});
