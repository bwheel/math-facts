// Vite plugin, `vite build` only: makes the browser version installable and
// playable offline (a progressive web app).
// - The web app manifest (manifest.webmanifest): name, app icon, theme color,
//   standalone display.
// - The install icons: PNG sizes made from assets/app-icon.svg with `tauri icon`
//   (the Tauri CLI, a dev tool). They are never shown inside the game.
// - The service worker (sw.js), made from the list of built files with no
//   runtime library. On the first visit it stores the whole build; after that
//   the game loads and plays offline. A newer build is downloaded in the
//   background and used from the next launch: the page is never reloaded
//   during play, and saves (localStorage) are never touched.
// src/platform/ registers it, in the browser only: never in the dev server or
// the desktop app.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const APP_ICON = join(ROOT, 'assets', 'app-icon.svg');
const TAURI = join(ROOT, 'node_modules', '.bin', 'tauri');

export const APP_NAME = 'Math Facts Adventures';
export const SHORT_NAME = 'Math Facts';
const THEME_COLOR = '#1679b8';

/** The install icons: [file in the build, size]. */
const PNG_ICONS = [
  ['icons/icon-192.png', 192],
  ['icons/icon-512.png', 512],
  ['icons/apple-touch-icon.png', 180],
];

/** Renders the app icon at each PNG size. */
function pngIcons() {
  const out = mkdtempSync(join(tmpdir(), 'math-facts-icons-'));
  try {
    const sizes = [...new Set(PNG_ICONS.map(([, size]) => size))];
    execFileSync(TAURI, ['icon', APP_ICON, '-o', out, ...sizes.flatMap((s) => ['-p', String(s)])], { stdio: 'pipe' });
    return PNG_ICONS.map(([fileName, size]) => ({ fileName, source: readFileSync(join(out, `${size}x${size}.png`)) }));
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
}

export function manifest() {
  return {
    name: APP_NAME,
    short_name: SHORT_NAME,
    description: 'Addition and subtraction adventures for kids, with a guide, a map and a story in every adventure.',
    id: './',
    start_url: './',
    scope: './',
    display: 'standalone',
    background_color: THEME_COLOR,
    theme_color: THEME_COLOR,
    icons: [
      { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: 'icons/app-icon.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
  };
}

/**
 * The service worker's code, for a build's files.
 * @param {string[]} files paths relative to the build folder
 * @param {string} version changes whenever any file does
 */
export function serviceWorker(files, version) {
  return `// Made by scripts/build-service-worker.mjs. Do not edit.
const CACHE = 'math-facts-${version}';
const FILES = ${JSON.stringify(['./', ...files])};

// Store the whole build. The new worker then waits until every page using the
// old one is closed, so a newer build starts at the next launch.
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
});

// Drop older builds' files, and look after the open page from now on.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('math-facts-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Stored files first; anything else from the network.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const page = req.mode === 'navigate';
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      // ignoreVary: module scripts send an Origin header the stored copies were fetched without.
      const hit = (await cache.match(req, { ignoreSearch: page, ignoreVary: true })) ?? (page ? await cache.match('./') : undefined);
      return hit ?? fetch(req);
    }),
  );
});
`;
}

/** @returns {import('vite').Plugin} */
export default function offline() {
  return {
    name: 'math-facts:offline',
    apply: 'build',
    enforce: 'post',

    transformIndexHtml: {
      order: 'post',
      handler: () => [
        { tag: 'link', attrs: { rel: 'manifest', href: './manifest.webmanifest' }, injectTo: 'head' },
        { tag: 'link', attrs: { rel: 'apple-touch-icon', href: './icons/apple-touch-icon.png' }, injectTo: 'head' },
      ],
    },

    generateBundle() {
      let icons;
      try {
        icons = pngIcons();
      } catch (e) {
        this.error(`Could not make the install icons from assets/app-icon.svg with the Tauri CLI (npm ci installs it): ${e.message}`);
      }
      for (const { fileName, source } of icons) this.emitFile({ type: 'asset', fileName, source });
      this.emitFile({ type: 'asset', fileName: 'icons/app-icon.svg', source: readFileSync(APP_ICON) });
      this.emitFile({ type: 'asset', fileName: 'manifest.webmanifest', source: `${JSON.stringify(manifest(), null, 2)}\n` });
    },

    // Once every file is written: the service worker stores all of them.
    writeBundle({ dir }) {
      const files = readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((d) => d.isFile())
        .map((d) => relative(dir, join(d.parentPath, d.name)).split(sep).join('/'))
        .filter((f) => f !== 'sw.js')
        .sort();
      // A version that changes whenever any file does.
      const hash = createHash('sha256');
      for (const f of files) hash.update(f).update(readFileSync(join(dir, f)));
      writeFileSync(join(dir, 'sw.js'), serviceWorker(files, hash.digest('hex').slice(0, 12)));
    },
  };
}
