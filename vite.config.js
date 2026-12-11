import { defineConfig } from 'vitest/config';

import offline from './scripts/build-service-worker.mjs';
import assets from './scripts/vite-plugin-assets.mjs';
import icons from './scripts/vite-plugin-icons.mjs';
import stories from './scripts/vite-plugin-stories.mjs';

export default defineConfig({
  // Relative asset paths, so the build works at <user>.github.io/<repo>/, on a
  // local server and inside the desktop app.
  base: './',
  // Every non-code file lives in assets/ (see scripts/vite-plugin-assets.mjs).
  publicDir: false,
  plugins: [stories(), icons(), assets(), offline()],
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
