import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Browser-facing code uses relative /api URLs; Vite forwards them to wrangler dev.
const apiProxy = {
  '/api': {
    target: 'http://localhost:8787',
    changeOrigin: true,
  },
};

export default defineConfig(({ mode }) => ({
  // Keep Vite dev at the preview root; production builds use the repository Pages path.
  base: mode === 'development' ? '/' : '/yojana-setu/',
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    allowedHosts: true,
    proxy: apiProxy,
  },
  preview: {
    host: '0.0.0.0',
    allowedHosts: true,
    proxy: apiProxy,
  },
}));
