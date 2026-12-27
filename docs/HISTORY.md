# History

How the game changed between versions. The current design is in [SPEC.md](SPEC.md).

## v4 to v5: subtraction

| Area | v4 | v5 |
|------|----|----|
| Math | Addition in every adventure | **Six addition and six subtraction adventures**, three of each kind (see [Operations](SPEC.md#operations)) |
| Levels | One set of nine | Nine for each operation. Subtraction has eight tricks of its own (see [Subtraction levels](SPEC.md#subtraction-levels)) |
| Races | Wrong answers from 2 to 20 | From 1 to 10 in subtraction |
| Picker | No sign of the math | A plus or minus badge on every tile |
| Saving | Record version 5 | **Record version 6** resets the six adventures that became subtraction (see [Saving](SPEC.md#saving)) |

## v3 to v4: racing adventures

v4 adds a second way to play. Everything from v3 stays the same for the six story adventures.

| Area | v3 | v4 |
|------|----|----|
| Adventures | Six, all flash cards | **Twelve**: the six story adventures, plus **six racing adventures** (see [The six racing adventures](adventures.md#racing-adventures-races)) |
| Game types | Flash cards only | Flash cards in story adventures, **races** in racing adventures (see [Races](SPEC.md#races)) |
| Answering | Type the answer on a number pad | In a race: **steer** into one of **3 lanes**, each holding an answer |
| Scoring | Stars (1–3) | Story adventures keep stars. Racing adventures give a **race place and trophy**: 1st (gold), 2nd (silver) or 3rd (bronze). Without a trophy, the next stop stays locked (see [Trophies](SPEC.md#trophies)) |
| Picker | Six tiles | Twelve tiles in two groups: **Story adventures** and **Racing adventures** |
| Progress | 126 stops | **252 stops** (12 adventures × 21 stops) |
| Saving | Record version 4 | **Record version 5** adds the racing adventures to every save (see [Saving](SPEC.md#saving)) |

## v2 to v3: all SVG, offline and desktop

v3 changes how the game is drawn and where it runs. The game itself plays the same as in v2.

| Area | v2 | v3 |
|------|----|----|
| Graphics | Scenes drawn in SVG and CSS, but map stop, quest and button icons were emoji and symbol characters | **Every graphic is SVG.** Icons are SVG files drawn for the game. There are no emoji, symbol characters or raster images in the game (see [Graphics](art.md)) |
| Files | Optional audio files in `public/` | **All non-code files** (icons, the app icon, audio and fonts) live in `assets/` |
| Platforms | A web page | A web page that can be **installed and played offline**, and a **Linux desktop app** built with **Tauri 2** (see [Platforms](SPEC.md#platforms)) |
| Desktop | None | A **Quit** button, a **Fullscreen** switch, and a window that remembers its size and position |
| Story files | Quest icons were emoji (`icon: 🏁`) | Quest icons name an SVG icon (`icon: race-flag`) |
| Testing | Smoke tests in Chromium | Smoke tests in Chromium, Firefox and WebKit |

## v1 to v2: adventures

| Area | v1 | v2 |
|------|----|----|
| Audience | K–2, ages 5–8 | About age 8, grade 2 reading level |
| Levels | 6 levels, some mixing two strategies | **9 levels**, one strategy each: +1 and +2, doubles and doubles plus one, and +10 and +9 become separate levels |
| Themes | Skins that only change the look | **Adventures**: a story, guide, map layout, music and progress of their own |
| Progress | Shared across themes | **Tracked per adventure**, inside each save file. Fact weights are shared by a save's adventures. |
| Start | Straight to the map | A **title screen** with New Game, Load and Settings |
| Saves | One anonymous record | **Four save files**, each with a preset name and a progress percentage |
| Timer | 10s per card, with an on/off toggle | Story levels are **untimed**. Only the **bonus quest** stops are timed (10s, 6s, 3s per card). The toggle is gone |
| Bonus | None | **Four bonus quests** per adventure. Each one is three timed stops with mini cutscenes of its own |
| Settings | Mute and timer buttons on the map | A **settings screen** (music on/off, sound effects on/off) that opens from the title screen, the map and a pause menu, plus a quick mute button |
| Map | Same layout in every theme, all stops visible | Different layout per adventure, fog of war, a moving player icon, camera travel, story props that appear as you play |
| Level start | Countdown only | Guide intro with an animated strategy explanation, then the countdown |
| A miss | Correct answer shown for 1.5s | Animated strategy hint for that fact |
| Story | None | Opening, between-level and ending cutscenes, which can be rewatched |
| Text | Appears all at once | Typewriter reveal, in reading order |
| Music | None | Map, level and cutscene music for each adventure |
| Build | No build step | Vite bundles the game into `dist/`; the Markdown stories compile into a JS module as part of the build |

Other v1 details that later versions dropped: a 10-second timer on every card
with an on/off toggle (and a timer button on the map), the correct answer shown
for 1.5 seconds after a miss, and themes that were only skins.

## Tooling (December 2026)

The project moved to npm tooling: Vite for the dev server and build, Biome for
lint and format, TypeScript `checkJs`, Vitest, and Playwright for local browser
tests. The generated story module stopped being committed and is built by a
Vite plugin. The planned `public/` folder was not used: optional audio lives in
`assets/audio/`. On 2026-12-15 the repository was made public and every push to
`master` started deploying to GitHub Pages.
