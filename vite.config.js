import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  build: {
    outDir: 'dist',
    minify: true,
  },
  server: {
    port: 3000,
    open: false,
  },
});
