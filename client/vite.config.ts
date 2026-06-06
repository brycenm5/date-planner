import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// During development the client runs on :5173 and proxies /api to the
// Express server on :4000. In production everything is served same-origin
// behind Nginx, so the relative /api paths work unchanged.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:4000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
