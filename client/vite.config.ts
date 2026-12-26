import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Browser-facing code uses relative /api URLs; Vite forwards them to wrangler dev.
// base is /yojana-setu/ for GitHub Pages project site; local dev overrides via --base / if needed.
const apiProxy = {
  '/api': {
    target: 'http://localhost:8787',
    changeOrigin: true,
  },
};

export default defineConfig({
  plugins: [react()],
  base: '/yojana-setu/',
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
});
