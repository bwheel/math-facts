# Math Facts Adventures

An animated math adventure game for kids around age 8 (grade 2) to practice
addition facts. Pick one of twelve adventures: six story adventures played
with flash cards (Undersea, Outer Space, Dinosaurs, Jungle Safari, Magic
Rainbow, Construction Site) and six racing adventures (Speedway, River Run,
Snowy Slopes, Balloon Flight, Park Ride, Valley Railway). Each has its own story,
guide, map and music. The player reaches the story's goal by passing nine
levels, one addition strategy each: +1, +2, doubles, doubles plus one, sums to
10, +10, +9, bridging ten, then all mixed. Before each level the guide shows
that level's trick with an animated picture, and after a miss it shows the
trick for that exact fact.

Play it at <https://bwheel.github.io/math-facts/>.

In a racing adventure each level is a race of 20 rows on a three-lane road: the
equation rides on the vehicle, three answers come down the road, and the player
steers into the right one (arrow keys or A/D, tap a side of the road, swipe, or
drag the vehicle). A player who knows the answer can hold turbo (Up, W or
Space, the turbo button, or a swipe up with the finger kept down) and the row rushes down while it is held. Each miss lets a rival pass. 0 misses wins gold, 1 silver,
2 bronze; 3 or more is 4th place, with no trophy, and the next stop stays locked.

It runs in a web browser (where it can be installed and played offline) and as
a Linux desktop app. Every graphic is SVG: scenes and characters are drawn in
code, and icons are SVG files in `assets/icons/`. There are no emoji or raster
images in the game.

Plain HTML, CSS and JavaScript modules, with no runtime dependencies and no
outside requests (npm packages are development tools only). See [docs/SPEC.md](docs/SPEC.md) for the full design.

## Run locally

Needs Node 24 (see `.nvmrc`).

```sh
npm install
npm run dev       # dev server with live reload
```

| Script | What it does |
|--------|--------------|
| `npm run dev` | Dev server with live reload (stories rebuild on save) |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Serve `dist/` locally |
| `npm test` | Unit tests (`test:watch` to rerun on changes, `coverage` for a report) |
| `npm run e2e` | Browser smoke tests in Chromium, Firefox and WebKit (local only) |
| `npm run lint` | Lint and format check (`lint:fix` to fix, `format` to format only) |
| `npm run typecheck` | Type check the JavaScript |
| `npm run stories` | Build the story module by hand |
| `npm run desktop` | Open the desktop app on the dev server, with live reload |
| `npm run desktop:build` | Build `dist/`, make the app icons and package the desktop app |
| `npm run desktop:icons` | Make the desktop icon PNGs from `assets/app-icon.svg` |

CI runs `lint`, `typecheck`, `test` and `build`; run them before pushing.

## Stories

The story text lives in Markdown, one file per adventure in `stories/`, plus
`stories/strategies.md` for the strategy lines and miss-hint templates. They
compile into `src/story/stories.gen.js`, which is generated and not committed:
`npm run dev`, `npm run build` and `npm test` build it, and the dev server
rebuilds it and reloads the page when a story file changes. To build it by hand:
`npm run stories`.

Each story file holds the opening, the nine levels' lines, the chapter
cutscenes and the ending, plus four bonus quests: `# Quest N` (its `name:` and
`icon:`), `# Quest N Opening`, `# Quest N Stop 1`–`3` (intro, pass and retry
lines; quest 4's intros may use `{set}` for the level set drawn that play) and
`# Quest N Ending` (which `unlocks:` the quest's map prop).

A racing adventure's story says `kind: racing`. Its levels and quest stops have
`gold:`, `silver:`, `bronze:` and `retry:` lines instead of `pass:`, and it ends with
a `# Rivals` scene naming three rivals (`## Name`), each with its `vehicle:` (one
of the adventure's `race.vehicles`), at least three `pass:` lines (said when
they pass the player) and a `cheer:` line.

The story build fails with a clear message when a scene is missing, a cutscene has the wrong
number of panels or runs too long or short (story cutscenes 3–5 panels and
30–90 seconds, quest cutscenes 3–4 panels and 30–60 seconds), a quest has no
name or icon, a quest's icon has no SVG file in `assets/icons/<adventure>/`
(or the file breaks the icon rules), a speech bubble is over 20 words or
3 sentences, a panel has more than 2 bubbles, or an id (backdrop, pose, prop,
action, beat or music mood) is unknown. A quest's `icon:` names a file in the
adventure's icon folder: `icon: race-flag` is
`assets/icons/undersea/race-flag.svg`.

## Graphics and icons

Every graphic is SVG. The animated scenes, guides, props, avatars and strategy
pictures are drawn in code. Every icon is one SVG file in `assets/icons/`:

| Folder | Icons |
|--------|-------|
| `ui/` | Buttons and marks: gear, pause, sound, music, effects, fullscreen, quit, stars, check, cross, clock, … |
| `strategies/` | One per trick (count on, doubles, …), named in `TRICK_ICONS` in `src/game/strategies.js` |
| `<adventure>/` | Its 9 map stops (named by `stops[].icon` in `src/themes/<id>.js`) and 4 quests (named by `icon:` in its story) |

The rules for an icon file:

- a square `viewBox="0 0 64 64"`, and no `width` or `height`;
- shapes and groups only: no `<text>`, emoji, images, scripts, links, ids or fonts;
- outlines and the main color use `currentColor`; a colored icon uses
  `style="fill:var(--icon-fill,#hex)"` (and `--icon-accent`) so an adventure can
  tint it;
- reads clearly at 24px; names are lowercase words with dashes.

A Vite plugin (`scripts/vite-plugin-icons.mjs`) builds every icon into one SVG
sprite inlined in the page, and the code draws one with `icon('ui/gear')` from
`src/ui/art.js`. The sprite is generated, never committed; the dev server
reloads the page when an icon changes. The build fails when an icon breaks a
rule or the code names an icon with no file, and the unit tests check that no
icon file goes unused and that `src/`, `stories/` and `assets/` hold no emoji.

`assets/app-icon.svg` is the one source for the app icon: the browser tab, the
browser install icons and the desktop app's icons. The PNG sizes are made from
it at build time with `tauri icon` and never committed.

## Tests

The game logic, story build and adventure data have unit tests in
`tests/unit/`, run with [Vitest](https://vitest.dev). The story module is
rebuilt first, and a story error fails the run.

```sh
npm test               # run once
npm run test:watch     # rerun on changes (including story edits)
npm run coverage       # coverage report in the terminal and coverage/
```

### Browser smoke tests (local only)

`tests/e2e/` has [Playwright](https://playwright.dev) tests that build the game
and drive it in Chromium, Firefox and WebKit (close to Safari and to the
desktop app's WebKitGTK): the title screen and settings, a new game in every
adventure (slot, name, adventure, opening, map), level 1 untimed with a right
answer, a wrong answer with its hint, the pause menu and loading the save after
a reload, a race steered with the keyboard (a right answer with turbo, a miss that lets a
rival pass, pause hiding the row), a bonus quest's opening and timed round, every icon coming from the
sprite with no emoji on screen, offline play after one visit, and the
desktop-only Quit button, Ctrl+Q, Fullscreen switch and F11 (with a stand-in
for Tauri). Any page or console error fails a test. They are not run in CI.

```sh
npx playwright install chromium firefox webkit   # once
npm run e2e
npx playwright show-report        # after a failure: screenshots and traces
```

Playwright's WebKit needs Ubuntu or Debian libraries. On another Linux (e.g.
Fedora), run that project in Playwright's container:

```sh
npm run build
podman run --rm --ipc=host -v "$PWD":/work:Z -w /work mcr.microsoft.com/playwright:v1.66.0-noble \
  bash -c 'npx vite preview --port 4173 --strictPort & sleep 3; npx playwright test --project=webkit'
```

## Lint and format

[Biome](https://biomejs.dev) lints and formats the JavaScript, CSS and JSON
(`biome.json`). CI fails on lint errors or unformatted files.

```sh
npm run lint       # check lint and formatting
npm run lint:fix   # apply safe fixes and formatting
npm run format     # format only
```

## Type checking

The JavaScript is type checked by TypeScript (`tsconfig.json`, `checkJs`, no
emit). Types come from inference plus JSDoc comments; there are no `.ts` files.
CI fails on type errors.

```sh
npm run typecheck
```

## CI and deploy

GitHub Actions (`.github/workflows/deploy.yml`) runs the lint, type check, tests
and build on every push and pull request. Dependabot
(`.github/dependabot.yml`) opens weekly update PRs for npm packages and actions.

The site is hosted on GitHub Pages at <https://bwheel.github.io/math-facts/>.
Every push to `master` (and every manual run of the workflow on `master`)
builds `dist/` and deploys it, once all the checks pass. Pull requests run the
checks only. Pages is set to Settings → Pages → Source: **GitHub Actions**.

Asset paths are relative, so the site works at `<user>.github.io/<repo>/`.

## Install and offline (browser)

The production build is a progressive web app: a web app manifest
(`manifest.webmanifest`) and a service worker (`sw.js`), both made by
`scripts/build-service-worker.mjs` from the list of built files, with no
runtime library. After one visit online the whole build is stored, and the game
loads and plays offline; it can be installed with the browser's own install
button or "Add to Home Screen". A newer build downloads in the background and
starts at the next launch. Service workers only run over `https` or on
`localhost` (`npm run preview` works), and they are off in `npm run dev` and in
the desktop app.

## Desktop app (Linux)

`src-tauri/` wraps the same `dist/` build in a [Tauri 2](https://tauri.app)
window using the system's WebKitGTK. The Rust code is only the Tauri setup and
the window-state plugin (size, position, maximized and fullscreen are
remembered). The desktop app adds a Quit button on the title screen, a
Fullscreen switch in settings, F11 and Ctrl+Q; `src/platform/` is the only code
that knows which platform it runs on. Saves live in the app's own
`localStorage` under `~/.local/share/com.mathfactsadventures.app/`. The app
identifier `com.mathfactsadventures.app` must never change, or the app would
open with empty saves.

Building needs the stable Rust toolchain ([rustup](https://rustup.rs)) and the
WebKitGTK development packages:

```sh
# Fedora
sudo dnf install webkit2gtk4.1-devel openssl-devel curl wget file libappindicator-gtk3-devel librsvg2-devel rpm-build
sudo dnf group install c-development
# Ubuntu / Debian
sudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev patchelf rpm
```

```sh
npm run desktop          # the app on the dev server, with live reload
npm run desktop:build    # packages in src-tauri/target/release/bundle/ (.deb, .rpm, .AppImage)
```

The version comes from `package.json`. Pushing a version tag (e.g. `v3.0.0`),
or running `.github/workflows/desktop.yml` by hand (a draft release), builds
the three packages on Ubuntu and attaches them to a GitHub Release. The packages
are not signed and don't update themselves: install a newer one over the old
one, and the saves are kept.

**Before a release, check the desktop app by hand:** it installs, music starts
on the first tap, a level can be played, Quit works, and after a relaunch the
saves, window size and fullscreen state are kept.

## Layout

| Path | What it is |
|------|------------|
| `index.html` | All screens (title, load, new game, map, intro, game, race, results), the cutscene layer, and the dialogs (confirm, adventure picker, settings, pause) |
| `src/` | The game (below) |
| `stories/` | The story files (Markdown) |
| `assets/` | Every non-code file: `icons/` (SVG icons), `app-icon.svg`, and the optional `audio/` and `fonts/` (copied into the build as they are). There is no `public/` folder |
| `src-tauri/` | The desktop app shell: `tauri.conf.json`, `capabilities/`, the Rust entry point and Cargo files |
| `scripts/build-stories.mjs` | Compiles and checks the story files |
| `scripts/vite-plugin-stories.mjs` | Runs the story build in Vite, Vitest and the dev server |
| `scripts/icons.mjs` | Reads and checks the icon files, finds the icons the code names, builds the sprite |
| `scripts/vite-plugin-icons.mjs` | Inlines the icon sprite into the page; fails the build on icon errors |
| `scripts/vite-plugin-assets.mjs` | Serves and copies `assets/audio/` and `assets/fonts/` |
| `scripts/build-service-worker.mjs` | Web app manifest, install icons and service worker (production build only) |
| `tests/unit/` | Unit tests (Vitest) |
| `tests/e2e/` | Browser smoke tests (Playwright, local only) |
| `docs/` | `SPEC.md` (the full design) and `TOOLING-PLAN.md` |
| `.github/` | CI workflow, desktop release workflow and Dependabot |
| `vite.config.js` | Build, dev server and Vitest settings |
| `biome.json`, `tsconfig.json`, `playwright.config.js` | Lint and format, type check, and browser test settings |

### `src/`

| File | What it does |
|------|--------------|
| `main.js` | Screens and flow: title, load and new game, settings and pause, map and story steps, intro, round, miss hints, results, picker |
| **`game/`** | **Rules and data, no DOM** |
| `game/facts.js` | All facts per operation, and the fact set each level draws from |
| `game/levels.js` | Level table (fact set per level; story levels are untimed), slow-answer threshold, pass mark, stars |
| `game/quests.js` | The four bonus quests: their fact sets, three timed stops (10, 6, 3 s), quest 4's random level set |
| `game/saves.js` | The twelve preset names (each with an avatar) and the four save slots |
| `game/round.js` | Deck building (with repeats for small fact sets), scoring, personal bests and best trophies, unlocking |
| `game/race.js` | Race rules: rows and wrong answers, correct lanes, place and trophy from misses, race results, screen-reader lines |
| `game/weights.js` | Extra-practice weights (per save, shared by its adventures) and weighted picking |
| `game/storage.js` | `localStorage` record (version 5: device settings and four save slots, each with its adventures; stars per stop in story adventures, the best trophy in racing ones) under `mathFacts.v1`, progress percentage over all 252 stops, and upgrades from versions 1–4 (an old record becomes slot 1; version 4 saves gain the racing adventures) |
| `game/strategies.js` | Which strategy a level teaches and which one fits a fact; hint numbers |
| `game/pacing.js` | Typing speeds and reading holds (shared by the game and the story build) |
| **`ui/`** | **What's on screen** |
| `ui/race.js` | The race screen: road and scenery, rows, steering, rivals, place and speedometer, finish line, and the results podium |
| `ui/worldmap.js` | The adventure map: world, path and bonus branches, fog, camera, drag to look back, travel, branch reveal and player icon moves |
| `ui/menus.js` | Title screen guides, save slot tiles and the name grid |
| `ui/avatars.js` | The twelve preset avatars (SVG) |
| `ui/cutscene.js` | The cutscene player: panels, poses, props, typed bubbles, beats, skip |
| `ui/typewriter.js` | Typewriter text in reading order, with a full copy for screen readers |
| `ui/visuals.js` | Animated strategy pictures (number line, twins, ten-frames, add ten/nine, make ten, trick cards) |
| `ui/art.js` | `icon()` (draws an icon from the sprite), the UI icon set, and the guide face kit |
| **`platform/`** | |
| `platform/index.js` | The only code that knows browser from desktop: `isDesktop`, `quit()`, `isFullscreen()`, `setFullscreen()`, and the offline service worker registration |
| **`audio/`** | |
| `audio/music.js` | Generated music per adventure (map, levels, race loops, cutscene moods, results and trophy stings) |
| `audio/audio.js` | Web Audio sound effects and each racing vehicle's engine; ducks the music under effects |
| **`story/`** | |
| `story/story-kit.js` | Poses, prop actions and shared beats a story may use |
| `story/phrases.js` | Shared plus adventure encouragement, rotated without repeats |
| `story/stories.gen.js` | Generated from `stories/*.md`, not committed. Do not edit |
| **`themes/`** | |
| `themes/<id>.js` | One adventure: guide, map layout and world art, story props, backdrops, actions, beats, music |
| `themes/<id>.css` | One adventure's colors, scene styling, guide motion and timer decoration |
| `themes/index.js` | Adventure registry: story and racing adventures (documents the fields an adventure provides) |
| `themes/racing-kit.js` | Shared racing art: road markers, finish line, podium |
| `themes/scene.js` | Building blocks for animated background scenes and story props |
| **`styles/`** | |
| `styles/style.css` | Layout, controls, map, cutscenes, strategy visuals, shared motion, reduced-motion rules |
| `styles/race.css` | The race screen, trophies, the podium, picker groups and the racing map trails |

## Music

Every track is generated in code from note and pattern data in each
adventure's `music` field. To use a recorded track instead, add the file
under `assets/audio/` (e.g. `assets/audio/undersea/map.mp3`) and name it, without
`assets/`, in that adventure's `music.files`, e.g.
`files: { map: 'audio/undersea/map.mp3' }`. Track ids are
`map`, `level1`…`level9` (`race1`…`race9` in racing adventures, at half volume), the quest loops `quest1s1`…`quest4s3` (quest, stop)
and the cutscene moods `mystery`, `happy`, `adventure`, `tense` and
`triumph`. The shared title theme (title, load, new game and settings screens)
is `TITLE_MUSIC` in `src/audio/music.js`, with its own `files: { title }`. If a
file is missing or fails to load, the generated track plays.

The settings screen's Music and Sound effects switches, and the quick mute
button, are device settings saved in the record, shared by all four saves.

## Extending

Adding an operation later: add its facts and fact sets to `OPERATIONS` in
`src/game/facts.js` and a new group to `LEVEL_GROUPS` in `src/game/levels.js`.

Adding an adventure: write `src/themes/<id>.js` (see the field list at the top
of `src/themes/index.js`), `src/themes/<id>.css`, `stories/<id>.md` and its icon
folder `assets/icons/<id>/` (9 stop icons and 4 quest icons), link the
stylesheet in `index.html`, add the adventure to `STORY_THEMES` or (with
`kind: 'racing'` and a `race` field) `RACING_THEMES` in
`src/themes/index.js`, and run `npm test`. The tests check that every adventure
provides what the game needs and that every id its story uses exists. Restart
`npm run dev` after adding an adventure, so the story build sees it.
