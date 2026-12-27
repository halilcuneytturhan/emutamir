import { defineConfig } from 'vitest/config';

// Capacitor dosyaları göreli yoldan okur.
export default defineConfig({
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
  test: { include: ['test/**/*.test.ts'], testTimeout: 30000, css: { include: [/stil\.css/] } },
});
