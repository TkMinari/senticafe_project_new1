import { fileURLToPath } from 'node:url';
import { defineConfig, mergeConfig } from 'vite';
import baseConfig from './vite.config.js';

const root = fileURLToPath(new URL('.', import.meta.url));

export default mergeConfig(
  baseConfig,
  defineConfig({
    cacheDir: 'node_modules/.vite/manager',
    server: { host: '127.0.0.1', port: 5174, strictPort: true },
    build: {
      outDir: 'dist/manager',
      emptyOutDir: true,
      rollupOptions: { input: `${root}/manager.html` },
    },
  }),
);
