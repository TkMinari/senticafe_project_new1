import { fileURLToPath } from 'node:url';
import { defineConfig, mergeConfig } from 'vite';
import baseConfig from './vite.config.js';

const root = fileURLToPath(new URL('.', import.meta.url));

export default mergeConfig(
  baseConfig,
  defineConfig({
    cacheDir: 'node_modules/.vite/customer',
    server: { port: 5173, strictPort: true },
    build: {
      outDir: 'dist/customer',
      emptyOutDir: true,
      rollupOptions: { input: `${root}/index.html` },
    },
  }),
);
