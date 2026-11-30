import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  root: fileURLToPath(new URL('./app', import.meta.url)),
  base: './',
  plugins: [react()],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    assetsInlineLimit: 0,
    rollupOptions: {
      output: { assetFileNames: (asset) => asset.names.some((name) => name.endsWith('.css'))
        ? 'assets/[name]-[hash][extname]'
        : 'assets/[name][extname]' },
    },
  },
});
