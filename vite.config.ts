/// <reference types="vitest/config" />
import { defineConfig } from 'vite';

// BASE_PATH lets the same build run at a domain root or under a sub-path
// (GitHub Pages serves the site from /<repository-name>/).
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 700,
  },
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.ts'],
    setupFiles: ['tests/unit/setup.ts'],
  },
});
