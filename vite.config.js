import { defineConfig } from 'vite';

export default defineConfig({
  // Relative asset paths, so the build works at <user>.github.io/<repo>/ or any other path.
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
