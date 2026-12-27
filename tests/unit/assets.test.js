// Run with: npm test
// v3: every graphic is SVG. The icon files and their format rules, the sprite,
// the emoji scan, the app icon, and the offline (service worker) build.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'vitest';

import { QUESTS } from '../../src/game/quests.js';
import { TRICKS, TRICK_ICONS } from '../../src/game/strategies.js';
import { isDesktop, isFullscreen, quit } from '../../src/platform/index.js';
import { STORIES } from '../../src/story/stories.gen.js';
import { THEMES } from '../../src/themes/index.js';
import { icon, icons, stopIcon } from '../../src/ui/art.js';
import { APP_NAME, SHORT_NAME, manifest, serviceWorker } from '../../scripts/build-service-worker.mjs';
import { PICTURE_CHARS, checkIcon, checkIcons, codeIconRefs, readIcons, spriteHTML, symbolId } from '../../scripts/icons.mjs';

const ROOT = new URL('../../', import.meta.url).pathname;
const ok = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${body}</svg>`;
const shape = '<circle cx="32" cy="32" r="20" fill="currentColor"/>';

// ---------------------------------------------------------------- icon files

test('every icon file follows the format rules, and the code names no missing icon', () => {
  const { icons: files, errors } = checkIcons();
  assert.deepEqual(errors, []);
  assert.ok(files.size > 100, `${files.size} icons`);
});

test('the icon format check catches each broken rule', () => {
  assert.deepEqual(checkIcon(ok(shape)), []);
  assert.deepEqual(checkIcon(`<?xml version="1.0"?>\n<!-- a dot -->\n${ok(`<g transform="scale(2)">${shape}</g>`)}`), []);
  /** @type {[string, RegExp][]} */
  const cases = [
    [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${shape}</svg>`, /viewBox="0 0 64 64"/],
    [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">${shape}</svg>`, /width or height/],
    [ok('<text x="10" y="40">🐙</text>'), /emoji/],
    [ok('<text x="10" y="40">A</text>'), /holds text/],
    [ok(`${shape}<text x="10" y="40">A</text>`), /<text>/],
    [ok('<image href="fish.png"/>'), /<image>/],
    [ok(`${shape}<script>alert(1)</script>`), /<script>/],
    [ok(`<use href="other.svg#x"/>${shape}`), /<use>/],
    [ok(`<path d="M0 0h9" fill="url(#g)"/>`), /outside the icon/],
    [ok(`<circle cx="1" cy="1" r="1" onclick="x()"/>`), /scripts, links, ids or fonts/],
    [ok(`<circle id="dot" cx="1" cy="1" r="1"/>`), /ids/],
    [ok(`<style>@import url(x.css);</style>${shape}`), /<style>/],
    [ok('<g></g>'), /draws nothing/],
    ['<div>not an svg</div>', /single <svg>/],
    [ok(`${shape}★`), /symbol character/],
  ];
  for (const [text, pattern] of cases) {
    const errors = checkIcon(text);
    assert.ok(
      errors.some((e) => pattern.test(e)),
      `${pattern}: ${errors.join(' | ') || 'no errors'}`,
    );
  }
});

test('every map stop, quest and strategy has an icon file, and no icon file goes unused', () => {
  const { icons: files } = readIcons();
  const used = new Set(codeIconRefs().keys());
  for (const t of THEMES) {
    for (const s of t.stops) assert.ok(files.has(`${t.id}/${s.icon}`), `${t.id}: stop "${s.name}" has assets/icons/${t.id}/${s.icon}.svg`);
    for (const q of QUESTS) {
      const head = STORIES[t.id].scenes[`quest${q.num}`];
      assert.ok(files.has(`${t.id}/${head.icon}`), `${t.id}: quest "${head.name}" has assets/icons/${t.id}/${head.icon}.svg`);
      used.add(`${t.id}/${head.icon}`);
    }
    assert.equal(new Set(t.stops.map((s) => s.icon)).size, t.stops.length, `${t.id}: each stop has its own icon`);
  }
  assert.deepEqual(Object.keys(TRICK_ICONS).sort(), Object.values(TRICKS).flat().sort(), 'one icon for each trick');
  for (const name of Object.values(TRICK_ICONS)) assert.ok(files.has(`strategies/${name}`), `strategies/${name}`);
  const unused = [...files.keys()].filter((id) => !used.has(id));
  assert.deepEqual(unused, [], 'icon files nothing names');
  const folders = new Set([...files.keys()].map((id) => id.split('/')[0]));
  assert.deepEqual([...folders].sort(), ['strategies', 'ui', ...THEMES.map((t) => t.id)].sort());
});

test('the UI has the icons the spec lists', () => {
  const { icons: files } = readIcons();
  const ui = [
    'play',
    'gear',
    'sound-on',
    'sound-off',
    'music',
    'effects',
    'fullscreen',
    'pause',
    'home',
    'back',
    'quit',
    'trash',
    'check',
    'lock',
    'star',
    'star-empty',
    'trophy',
    'bolt',
    'cross',
    'clock',
  ];
  for (const name of ui) assert.ok(files.has(`ui/${name}`), `ui/${name}`);
});

test('the sprite holds one symbol per icon file, and icon() draws from it', () => {
  const { icons: files } = readIcons();
  const sprite = spriteHTML(files);
  assert.equal(sprite.match(/<symbol /g).length, files.size);
  assert.ok(sprite.includes('<symbol id="icon-undersea-kelp-forest" viewBox="0 0 64 64">'));
  assert.ok(!/display:\s*none/.test(sprite), 'hidden without display:none, so every browser draws the symbols');
  assert.equal(symbolId('ui/gear'), 'icon-ui-gear');
  const gear = icon('ui/gear');
  assert.match(gear, /^<svg class="ic" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><use href="#icon-ui-gear"\/><\/svg>$/);
  assert.match(stopIcon('space', 'moon'), /class="ic ic-color".*href="#icon-space-moon"/);
  for (const [key, markup] of Object.entries(icons)) {
    const id = /href="#icon-([a-z]+)-([a-z0-9-]+)"/.exec(markup);
    assert.ok(id && files.has(`${id[1]}/${id[2]}`), `icons.${key}`);
  }
});

// ---------------------------------------------------------------- no emoji

/** Every text file under a folder. */
function textFiles(dir) {
  return readdirSync(join(ROOT, dir), { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile() && /\.(js|mjs|css|md|svg|html|json)$/.test(d.name))
    .map((d) => join(d.parentPath, d.name));
}

test('no emoji or symbol characters used as pictures in src/, stories/, assets/ or the page', () => {
  const found = [];
  for (const file of [...textFiles('src'), ...textFiles('stories'), ...textFiles('assets'), join(ROOT, 'index.html')]) {
    readFileSync(file, 'utf8')
      .split('\n')
      .forEach((line, i) => {
        const m = line.match(PICTURE_CHARS);
        if (m) found.push(`${file.slice(ROOT.length)}:${i + 1}: ${m[0]}`);
      });
  }
  assert.deepEqual(found, []);
});

test('the emoji scan tells pictures from plain math and punctuation', () => {
  for (const ch of ['🐙', '⭐', '★', '☆', '✓', '✔', '✗', '▶', '⏸', '♪', '♫', '⚙', '🔊', '☔', '9️⃣']) assert.ok(PICTURE_CHARS.test(ch), ch);
  for (const ch of ['+', '−', '×', '≤', '·', '…', '–', '“', '’', 'é']) assert.ok(!PICTURE_CHARS.test(ch), ch);
});

test('no raster images or icon fonts in the game', () => {
  const files = readdirSync(join(ROOT, 'assets'), { recursive: true }).map(String);
  assert.deepEqual(
    files.filter((f) => /\.(png|jpe?g|gif|webp|ico|bmp)$/i.test(f)),
    [],
  );
  const code = [...textFiles('src'), join(ROOT, 'index.html')].map((f) => readFileSync(f, 'utf8')).join('\n');
  assert.ok(!/\.(png|jpe?g|gif|webp)\b['")]/i.test(code), 'no raster image is named in the code');
});

// ---------------------------------------------------------------- app icon

test('the app icon is one SVG, also used as the browser tab icon', () => {
  const svg = readFileSync(join(ROOT, 'assets', 'app-icon.svg'), 'utf8');
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 512 512">/);
  assert.ok(!PICTURE_CHARS.test(svg) && !/<text|<image/.test(svg));
  assert.match(readFileSync(join(ROOT, 'index.html'), 'utf8'), /<link rel="icon" href="assets\/app-icon\.svg" type="image\/svg\+xml">/);
  const tauri = JSON.parse(readFileSync(join(ROOT, 'src-tauri', 'tauri.conf.json'), 'utf8'));
  assert.equal(tauri.identifier, 'com.mathfactsadventures.app', 'the app identifier never changes: saves are filed under it');
  assert.equal(tauri.version, '../package.json', 'one version number');
  assert.equal(tauri.productName, APP_NAME);
});

// ---------------------------------------------------------------- offline

test('the web app manifest installs the game in its own window', () => {
  const m = manifest();
  assert.equal(m.name, APP_NAME);
  assert.equal(m.short_name, SHORT_NAME);
  assert.equal(m.display, 'standalone');
  assert.equal(m.start_url, './', 'relative, so it works at any path');
  assert.ok(m.icons.some((i) => i.sizes === '512x512' && i.type === 'image/png'));
  assert.ok(m.icons.some((i) => i.type === 'image/svg+xml'));
});

test('the service worker stores every built file, and a new build gets a new cache', () => {
  const sw = serviceWorker(['index.html', 'assets/index-abc.js', 'audio/undersea/map.mp3'], 'v1');
  assert.match(sw, /const CACHE = 'math-facts-v1';/);
  assert.match(sw, /const FILES = \["\.\/","index\.html","assets\/index-abc\.js","audio\/undersea\/map\.mp3"\];/);
  assert.ok(!/skipWaiting/.test(sw), 'never takes over a page during play: a new build starts at the next launch');
  assert.match(sw, /ignoreVary: true/, 'module scripts match their stored copies');
  assert.ok(!/localStorage/.test(sw), 'never touches saves');
  assert.ok(!/importScripts|https?:\/\//.test(sw), 'no runtime library and nothing from outside');
  assert.notEqual(serviceWorker(['index.html'], 'v1'), serviceWorker(['index.html'], 'v2'));
});

// ---------------------------------------------------------------- platform

test('outside the desktop app, the platform module says browser and does nothing', async () => {
  assert.equal(isDesktop, false);
  assert.equal(await isFullscreen(), false);
  await quit();
  const main = readFileSync(join(ROOT, 'src', 'main.js'), 'utf8');
  const others = textFiles('src')
    .filter((f) => !f.includes('/platform/'))
    .filter((f) => /__TAURI__|@tauri-apps/.test(readFileSync(f, 'utf8')));
  assert.deepEqual(others, [], 'only src/platform/ knows about Tauri');
  assert.match(main, /from '\.\/platform\/index\.js'/);
});
