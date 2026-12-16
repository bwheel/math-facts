# Art and icons

Read this to draw a scene, character or icon.

**Every graphic in the game is SVG.** Emoji, symbol characters used as
pictures (★, ▶, ✓, ⚙), raster images and icon fonts are not used anywhere in
the game. Emoji and symbols look different on every system, and some older
systems can't show newer ones. SVG looks the same everywhere and stays sharp at
any size. A unit test scans `src/`, `stories/` and `assets/` for emoji and
symbol characters used as pictures. Plain math and punctuation (`+ − × ≤ · …`)
are fine.

There are two kinds of SVG:

- **Drawn in code:** the animated scenes and backdrops, the guides and their
  poses, story and quest props, avatars, strategy visuals, bursts, parades, the
  fog and the map paths. In racing adventures also the road scenes, the
  vehicles and rivals, the answer markers, the finish line, the podium, the
  speedometer and the boost trails. They are inline SVG built by code, because
  they animate and take the adventure's colors. See
  [adventures.md](adventures.md) for where each piece lives.
- **Icon files:** every icon is one SVG file in `assets/icons/`.

## Assets folder

All non-code files live in `assets/`. There is no `public/` folder.

```
assets/
  icons/
    ui/            buttons and marks: gear, pause, sound-on, star, trophy, ...
    strategies/    one per trick, named in TRICK_ICONS in src/game/strategies.js
    <adventure>/   9 stop icons (named by stops[].icon in src/themes/<id>.js)
                   and 4 quest icons (named by icon: in the story file)
  app-icon.svg     the one source for the app icon
  audio/           optional music files (see adventures.md, Music)
  fonts/           the self-hosted web font, if one is used
```

Files in `assets/audio/` and `assets/fonts/` are copied into the build as
they are. Icon files are built into the sprite instead.

## Icon files

- **Drawn for this game.** All icons are original, in one flat, rounded style
  that matches the guides, with thick outlines so they read well on busy
  scenes. A stop or quest icon shows what its stop or quest is about.
- **Format rules** (checked by `scripts/icons.mjs`):
  - a square `viewBox="0 0 64 64"`, and no `width` or `height`;
  - shapes and groups only: no `<text>`, emoji, embedded images, scripts,
    links, ids, `<style>` or fonts;
  - outlines and the main color use `currentColor`, so an icon takes the color
    of the text next to it. A colored icon uses
    `style="fill:var(--icon-fill,#hex)"` (and `--icon-accent`) so an adventure
    can tint it, with a built-in fallback color.
- It must read clearly at 24px and look good at 64px and larger.
- **Names:** lowercase words with dashes, e.g. `kelp-forest.svg`. An icon's id
  is its folder plus its name: `undersea/kelp-forest`, `ui/gear`.

## Icon sprite

- A Vite plugin (`scripts/vite-plugin-icons.mjs`) combines every icon into one
  SVG sprite, with one `<symbol id="icon-undersea-kelp-forest">` per file, and
  inlines it into the page. The code draws one with `icon('ui/gear')` from
  `src/ui/art.js`. One copy of each icon, nothing extra to load, and it works
  offline.
- The sprite is generated, never committed. The dev server rebuilds it and
  reloads the page when an icon changes.
- **The build fails** when an icon breaks a format rule, or when the code or a
  story names an icon that has no file. The unit tests also fail when an icon
  file goes unused.

## Icons and accessibility

- An icon next to a word (a stop name, a switch's state) is hidden from screen
  readers (`aria-hidden="true"`).
- An icon button with no visible word (gear, pause, mute, rewatch) has a
  spoken label (`aria-label`).
- Feedback pairs color with an icon and a sound, never color alone.

## App icon

`assets/app-icon.svg` is the one source for the app icon: the browser tab, the
browser install icons, and the desktop app's window and launcher icons. It
shows the guides' colors around a big "+". The tab uses the SVG directly. The
PNG sizes are made from it at build time with `tauri icon` and never
committed. They are the only raster files, and they are never shown inside the
game.
