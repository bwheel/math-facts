// Vite plugin: the optional audio files and the self-hosted font in assets/
// go into the build as they are, at the same paths without the assets/ part
// (assets/audio/undersea/map.mp3 is served as audio/undersea/map.mp3).
// - Dev server: serves them from assets/.
// - `vite build`: copies them into dist/.
// Icons are not copied one by one: they are built into the sprite
// (scripts/vite-plugin-icons.mjs). There is no public/ folder.
import { createReadStream, existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = join(ROOT, 'assets');
/** The folders in assets/ that are copied as they are. */
export const COPIED = ['audio', 'fonts'];

const TYPES = {
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.oga': 'audio/ogg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

/** Every copied file, as its path in the build (always with / separators). */
export function copiedFiles() {
  const files = [];
  for (const folder of COPIED) {
    const dir = join(ASSETS, folder);
    if (!existsSync(dir)) continue;
    for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile() || entry.name.startsWith('.')) continue;
      files.push(relative(ASSETS, join(entry.parentPath, entry.name)).split(sep).join('/'));
    }
  }
  return files.sort();
}

/** @returns {import('vite').Plugin} */
export default function assets() {
  return {
    name: 'math-facts:assets',

    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = decodeURIComponent((req.url ?? '').split('?')[0]).replace(/^\/+/, '');
        if (!COPIED.some((f) => path.startsWith(`${f}/`)) || path.includes('..')) return next();
        const file = join(ASSETS, path);
        if (!existsSync(file) || !statSync(file).isFile()) return next();
        res.setHeader('Content-Type', TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream');
        createReadStream(file).pipe(res);
      });
    },

    generateBundle() {
      for (const fileName of copiedFiles()) {
        this.emitFile({ type: 'asset', fileName, source: readFileSync(join(ASSETS, fileName)) });
      }
    },
  };
}
