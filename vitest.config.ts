import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'node', // 既定（db/サービス層）。UI は下記 glob で jsdom。
    environmentMatchGlobs: [
      ['src/components/**', 'jsdom'],
      ['src/features/**', 'jsdom'],
      ['**/*.test.tsx', 'jsdom'],
    ],
    setupFiles: ['src/test/setup-dom.ts'],
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      thresholds: { lines: 80, branches: 70, functions: 80, statements: 80 },
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/**/*.d.ts', 'src/test/**', 'src/db/migrations/**'],
    },
  },
  resolve: {
    alias: { '@': new URL('./src', import.meta.url).pathname },
  },
});
