/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  // GitHub Pages project site: https://zjcz.github.io/best-price-calc-webapp/
  // Only needed for the production build; keep dev served from the root.
  base: command === 'build' ? '/best-price-calc-webapp/' : '/',
  server: {
    port: 3000,
  },
  resolve: {
    alias: [
      // @mui/icons-material ships CommonJS per-icon files at its root, which
      // Vite's optimizer exposes as an exports object instead of the component.
      // Resolve deep icon imports to the package's native ESM build instead.
      // (TypeScript still reads the types from the root .d.ts files.)
      {
        find: /^@mui\/icons-material\/(?!esm\/)/,
        replacement: '@mui/icons-material/esm/',
      },
    ],
  },
  build: {
    outDir: 'dist',
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.ts',
    css: true,
  },
}));
