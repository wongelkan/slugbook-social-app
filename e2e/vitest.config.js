import {defineConfig} from 'vitest/config';

export default defineConfig({
  test: {
    setupFiles: ['./test/setup.js'],
    testTimeout: 20000,
    hookTimeout: 45000,
  },
});
