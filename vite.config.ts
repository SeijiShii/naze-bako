import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// アプリ（フロント）ビルド/開発用。テストは vitest.config.ts。
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': new URL('./src', import.meta.url).pathname },
  },
});
