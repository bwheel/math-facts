// Vite plugin: combines every icon in assets/icons/ into one SVG sprite and
// inlines it at the top of the page's <body>. The game draws an icon with
// <svg><use href="#icon-…"/></svg> (icon() in src/ui/art.js).
// - `vite build` (and `vite` dev start-up): fails with a clear message when an
//   icon breaks a format rule, or the code names an icon that has no file.
// - Dev server: rebuilds the sprite and reloads the page when an icon changes.
//   Icon errors show in the browser overlay and the terminal.
// The sprite is generated, never committed. Quest icons are named in the story
// files, so the story build checks those (scripts/build-stories.mjs).
import { relative } from 'node:path';

import { ICON_DIR, SPRITE_ATTRS, checkIcons, spriteSymbols } from './icons.mjs';

const failure = (errors) => `Icon check failed:\n  ${errors.join('\n  ')}`;

/** @returns {import('vite').Plugin} */
export default function icons() {
  let sprite = '';
  let errors = [];
  const build = () => {
    const result = checkIcons();
    errors = result.errors;
    sprite = spriteSymbols(result.icons);
  };

  return {
    name: 'math-facts:icons',

    buildStart() {
      build();
      if (errors.length) this.error(failure(errors));
    },

    transformIndexHtml() {
      return [{ tag: 'svg', injectTo: 'body-prepend', attrs: SPRITE_ATTRS, children: sprite }];
    },

    configureServer(server) {
      server.watcher.add(ICON_DIR);
      const onChange = (file) => {
        if (!file.startsWith(ICON_DIR)) return;
        build();
        const name = relative(server.config.root, file);
        if (errors.length) {
          server.config.logger.error(failure(errors), { timestamp: true });
          server.ws.send({ type: 'error', err: { message: failure(errors), stack: '', plugin: 'math-facts:icons', id: name } });
        } else {
          server.config.logger.info(`icons rebuilt (${name})`, { timestamp: true });
          server.ws.send({ type: 'full-reload' });
        }
      };
      server.watcher.on('change', onChange);
      server.watcher.on('add', onChange);
      server.watcher.on('unlink', onChange);
    },
  };
}
