// Vite plugin: compiles stories/*.md into src/story/stories.gen.js.
// - `vite build` (and `vite` dev start-up): builds once and fails on story errors.
// - Dev server: rebuilds when a story file changes; Vite then reloads the page.
//   Story errors show in the browser overlay and the terminal, and the last good
//   file is kept so the game keeps running.
// Changes to the theme or story-kit modules the build checks against need a
// dev server restart, since this plugin runs them in Node once.
import { readFileSync, writeFileSync } from 'node:fs';
import { relative } from 'node:path';

import { OUT_FILE, STORY_DIR, buildStories } from './build-stories.mjs';

/** Builds the stories. Writes the file only when its contents change. */
function generate() {
  const { code, errors } = buildStories();
  if (errors.length) return { errors };
  let current = null;
  try {
    current = readFileSync(OUT_FILE, 'utf8');
  } catch {
    /* not generated yet */
  }
  if (current !== code) writeFileSync(OUT_FILE, code);
  return { errors, changed: current !== code };
}

const failure = (errors) => `Story build failed:\n  ${errors.join('\n  ')}`;

/** @returns {import('vite').Plugin} */
export default function stories() {
  return {
    name: 'math-facts:stories',

    buildStart() {
      const { errors } = generate();
      if (errors.length) this.error(failure(errors));
    },

    configureServer(server) {
      server.watcher.add(STORY_DIR);
      const onChange = (file) => {
        if (!file.startsWith(STORY_DIR) || !file.endsWith('.md')) return;
        const { errors, changed } = generate();
        const name = relative(server.config.root, file);
        if (errors.length) {
          server.config.logger.error(failure(errors), { timestamp: true });
          server.ws.send({ type: 'error', err: { message: failure(errors), stack: '', plugin: 'math-facts:stories', id: name } });
        } else if (changed) {
          server.config.logger.info(`stories rebuilt (${name})`, { timestamp: true });
        }
      };
      server.watcher.on('change', onChange);
      server.watcher.on('add', onChange);
      server.watcher.on('unlink', onChange);
    },
  };
}
