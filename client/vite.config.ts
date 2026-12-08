import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Browser-facing code uses relative /api URLs; Vite forwards them to wrangler dev.
// Production builds use the GitHub Pages project base; local development stays at /.
const apiProxy = {
  '/api': {
    target: 'http://localhost:8787',
    changeOrigin: true,
  },
};
const githubPagesFallback: Plugin = {
  name: 'github-pages-spa-fallback',
  apply: 'build',
  enforce: 'post',
  generateBundle: {
    order: 'post',
    handler(_options, bundle) {
      const indexPage = bundle['index.html'];
      if (indexPage?.type === 'asset') {
        bundle['404.html'] = { ...indexPage, fileName: '404.html' };
      }
    },
  },
};

export default defineConfig(({ mode }) => ({
  plugins: [react(), githubPagesFallback],
  base: mode === 'development' ? '/' : '/yojana-setu/',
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
