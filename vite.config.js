import { defineConfig } from 'vite';

import stories from './scripts/vite-plugin-stories.mjs';

export default defineConfig({
  // Relative asset paths, so the build works at <user>.github.io/<repo>/ or any other path.
  base: './',
  plugins: [stories()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
