import { defineConfig } from 'vitest/config';

import stories from './scripts/vite-plugin-stories.mjs';

export default defineConfig({
  // Relative asset paths, so the build works at <user>.github.io/<repo>/ or any other path.
  base: './',
  plugins: [stories()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  test: {
    include: ['tests/unit/**/*.test.js'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      include: ['src/**/*.js', 'scripts/**/*.mjs'],
      exclude: ['src/story/stories.gen.js'],
      reporter: ['text', 'html'],
    },
  },
});
