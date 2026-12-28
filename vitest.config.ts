import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Kept apart from vite.config.js, so that tests need neither the Laravel plugin nor a running app.
export default defineConfig({
    esbuild: { jsx: 'automatic' },
    resolve: { alias: { '@': fileURLToPath(new URL('./resources/js', import.meta.url)) } },
    test: {
        environment: 'jsdom',
        include: ['tests/Frontend/**/*.test.{ts,tsx}'],
        setupFiles: ['tests/Frontend/setup.tsx'],
        env: { TZ: 'Asia/Dhaka' },
        restoreMocks: true,
    },
});
