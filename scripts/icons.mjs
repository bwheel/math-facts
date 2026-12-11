// The icon files in assets/icons/: reading them, checking the format rules,
// finding which icons the game names, and building the SVG sprite.
// Node built-ins only. Used by the Vite plugin (scripts/vite-plugin-icons.mjs),
// the story build (quest icons) and the unit tests.
//
// An icon's id is its folder plus its name: assets/icons/ui/gear.svg is
// "ui/gear", drawn in the game with icon('ui/gear') from src/ui/art.js. The
// sprite holds one <symbol id="icon-ui-gear"> per file.

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { TRICK_ICONS } from '../src/game/strategies.js';
import { THEMES } from '../src/themes/index.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const ICON_DIR = join(ROOT, 'assets', 'icons');
const SRC_DIR = join(ROOT, 'src');

const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SHAPES = ['path', 'circle', 'ellipse', 'rect', 'polygon', 'polyline', 'line'];
const ALLOWED = new Set(['svg', 'g', ...SHAPES]);

/**
 * Emoji, and symbol characters used as pictures (stars, ticks, notes, play and
 * pause marks, gears and so on). Plain math and punctuation (+ − × ≤ · …) are fine.
 */
export const PICTURE_CHARS =
  /\p{Extended_Pictographic}|\u{FE0F}|\u{20E3}|[\u{2605}\u{2606}\u{2713}-\u{2718}\u{25B6}\u{25C0}\u{25BA}\u{25C4}\u{23F8}-\u{23FA}\u{2669}-\u{266C}\u{2699}]/u;

/** A valid icon name: lowercase words with dashes, e.g. kelp-forest. */
export const isIconName = (name) => NAME.test(name);

/** "ui/gear" → "icon-ui-gear", the sprite symbol's id. */
export const symbolId = (id) => `icon-${id.replace('/', '-')}`;

/** assets/icons/<folder>/<name>.svg for an icon id. */
export const iconPath = (id) => join(ICON_DIR, `${id}.svg`);

/**
 * Checks one icon file against the format rules in docs/SPEC.md (Icon files).
 * @param {string} text the file's contents
 * @returns {string[]} what is wrong, empty when it is fine
 */
export function checkIcon(text) {
  const errors = [];
  if (PICTURE_CHARS.test(text)) errors.push('holds an emoji or symbol character; icons are drawn with shapes');
  const body = text
    .replace(/<\?xml[^>]*\?>/, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();
  const root = /^<svg\b([^>]*)>([\s\S]*)<\/svg>$/.exec(body);
  if (!root) return [...errors, 'is not a single <svg> element'];
  const [, attrs, inner] = root;
  if (!/\bviewBox="0 0 64 64"/.test(attrs)) errors.push('needs viewBox="0 0 64 64"');
  if (/\s(width|height)=/.test(attrs)) errors.push('has a width or height; icons size with CSS');
  if (/[^\s<>]/.test(inner.replace(/<[^>]*>/g, ''))) errors.push('holds text; icons are drawn with shapes');
  const tags = [...inner.matchAll(/<([a-zA-Z][\w:-]*)/g)].map((m) => m[1]);
  for (const tag of new Set(tags)) if (!ALLOWED.has(tag)) errors.push(`uses <${tag}>; only shapes and groups are allowed`);
  if (!tags.some((t) => SHAPES.includes(t))) errors.push('draws nothing');
  if (/\s(on\w+|href|xlink:href|id|font-family|font-size|font)=/i.test(body)) errors.push('has scripts, links, ids or fonts');
  if (/url\(|@import|<style/i.test(body)) errors.push('links to something outside the icon');
  return errors;
}

/**
 * Reads every icon file.
 * @returns {{ icons: Map<string, string>, errors: string[] }} id → file contents
 */
export function readIcons() {
  /** @type {Map<string, string>} */
  const icons = new Map();
  const errors = [];
  if (!existsSync(ICON_DIR)) return { icons, errors: ['assets/icons/ is missing'] };
  for (const folder of readdirSync(ICON_DIR, { withFileTypes: true })) {
    const where = relative(ROOT, join(ICON_DIR, folder.name));
    if (!folder.isDirectory()) {
      errors.push(`${where}: icons go in a folder (ui, strategies or an adventure)`);
      continue;
    }
    for (const file of readdirSync(join(ICON_DIR, folder.name)).sort()) {
      const at = `${where}/${file}`;
      const name = file.replace(/\.svg$/, '');
      if (!file.endsWith('.svg')) errors.push(`${at}: only .svg files are allowed`);
      else if (!isIconName(name)) errors.push(`${at}: names are lowercase words with dashes, e.g. kelp-forest.svg`);
      else {
        const text = readFileSync(join(ICON_DIR, folder.name, file), 'utf8');
        for (const e of checkIcon(text)) errors.push(`${at}: ${e}`);
        icons.set(`${folder.name}/${name}`, text);
      }
    }
  }
  return { icons, errors };
}

function jsFiles(dir) {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((d) => d.isFile() && d.name.endsWith('.js') && !d.name.endsWith('.gen.js'))
    .map((d) => join(d.parentPath, d.name));
}

/**
 * The icons the code names: icon('ui/gear') calls in src/, each adventure's
 * stop icons and the strategy icons. Quest icons come from the story files
 * (the story build checks those).
 * @returns {Map<string, string>} id → where it is named
 */
export function codeIconRefs() {
  /** @type {Map<string, string>} */
  const refs = new Map();
  for (const file of jsFiles(SRC_DIR)) {
    const text = readFileSync(file, 'utf8');
    for (const m of text.matchAll(/\bicon\(\s*'([a-z0-9-]+\/[a-z0-9-]+)'/g)) refs.set(m[1], relative(ROOT, file));
  }
  for (const t of THEMES) {
    t.stops.forEach((s, i) => refs.set(`${t.id}/${s.icon}`, `src/themes/${t.id}.js (stop ${i + 1})`));
  }
  for (const [trick, name] of Object.entries(TRICK_ICONS)) refs.set(`strategies/${name}`, `src/game/strategies.js (${trick})`);
  return refs;
}

/**
 * Every icon problem the build fails on: format rules, and icons the code
 * names that have no file.
 * @returns {{ icons: Map<string, string>, errors: string[] }}
 */
export function checkIcons() {
  const { icons, errors } = readIcons();
  for (const [id, where] of codeIconRefs()) {
    if (!isIconName(id.split('/')[1] ?? '')) errors.push(`${where}: "${id}" is not an icon name (lowercase words with dashes)`);
    else if (!icons.has(id)) errors.push(`${where}: names icon "${id}", but assets/icons/${id}.svg does not exist`);
  }
  return { icons, errors };
}

/** The sprite's own <svg> attributes: hidden, but not display:none (Safari and Firefox would drop the symbols). */
export const SPRITE_ATTRS = {
  xmlns: 'http://www.w3.org/2000/svg',
  id: 'icon-sprite',
  'aria-hidden': 'true',
  style: 'position:absolute;width:0;height:0;overflow:hidden',
};

/**
 * The sprite's contents: one <symbol> per icon.
 * @param {Map<string, string>} icons
 */
export function spriteSymbols(icons) {
  return [...icons]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, text]) => {
      const inner = text
        .replace(/<\?xml[^>]*\?>/, '')
        .replace(/<!--[\s\S]*?-->/g, '')
        .trim()
        .replace(/^<svg\b[^>]*>/, '')
        .replace(/<\/svg>$/, '')
        .replace(/>\s+</g, '><')
        .trim();
      return `<symbol id="${symbolId(id)}" viewBox="0 0 64 64">${inner}</symbol>`;
    })
    .join('');
}

/**
 * The whole sprite: one hidden <svg>, to inline in a page.
 * @param {Map<string, string>} icons
 */
export function spriteHTML(icons) {
  const attrs = Object.entries(SPRITE_ATTRS)
    .map(([k, v]) => `${k}="${v}"`)
    .join(' ');
  return `<svg ${attrs}>${spriteSymbols(icons)}</svg>`;
}
