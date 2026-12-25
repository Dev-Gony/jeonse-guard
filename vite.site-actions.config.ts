import { resolve } from 'node:path';
import { defineConfig } from 'vite';

/**
 * Second build step: bundle the Open Agentic Web site actions as a standalone ESM
 * module at dist/site-actions.js with its `registerActions` export kept.
 * (A plain multi-entry "app" build drops entry exports; library mode keeps them.)
 *
 * Runs after the main build with emptyOutDir: false so dist/index.html and its assets
 * stay in place.
 */
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    minify: true,
    emptyOutDir: false,
    lib: {
      entry: resolve(import.meta.dirname, 'src/agent/site-actions.ts'),
      formats: ['es'],
      fileName: () => 'site-actions.js',
    },
    rollupOptions: {
      output: {
        chunkFileNames: 'assets/site-actions-[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
});
