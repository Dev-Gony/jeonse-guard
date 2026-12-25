import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * In `vite dev` there is no build step that emits dist/site-actions.js, so serve the
 * TypeScript entry under that path for the agent runtime. In `vite build` the second
 * entry is emitted as a fixed-name ESM module at the dist root.
 */
function devSiteActions(): Plugin {
  return {
    name: 'jeonse-guard-dev-site-actions',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/site-actions.js', async (_req, res) => {
        try {
          const result = await server.transformRequest('/src/agent/site-actions.ts');
          res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
          res.end(result?.code ?? '');
        } catch (error) {
          res.statusCode = 500;
          res.end(`console.error(${JSON.stringify(String(error))});`);
        }
      });
    },
  };
}

// Build:
//   index.html             → the checklist product (React + deterministic engine)
//   then vite.site-actions.config.ts bundles src/agent/site-actions.ts → dist/site-actions.js
// `base: './'` keeps every asset path relative so the same dist/ works at a domain root
// or a sub-path (GitHub Pages project page).
export default defineConfig({
  base: './',
  plugins: [react(), devSiteActions()],
  build: {
    target: 'es2022',
    cssCodeSplit: false,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
      },
      output: {
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
});
