import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    exclude: ['**/node_modules/**', '_to_delete/**'],
    // เทสต์ domain รันบน node (เร็ว) ส่วนเทสต์ component ประกาศ jsdom ที่หัวไฟล์เอง
    environment: 'node',
    globals: true,
    css: false,
    setupFiles: ['./vitest.setup.ts'],
  },
});
