// The adventure registry. To add an adventure: write src/themes/<id>.js,
// src/themes/<id>.css, stories/<id>.md and the icons in assets/icons/<id>/,
// link the stylesheet in index.html, add it to STORY_THEMES or RACING_THEMES
// below, then run `npm test` (and restart `npm run dev`). The tests check that
// every adventure provides what the game needs and every story id exists.
//
// An adventure module's default export:
//   id, name, tagline, themeColor (browser bar)
//   op           what it practices, first level to last bonus stop: 'add' or
//                'sub' (src/game/facts.js; which is which is in docs/SPEC.md)
//   goWord       last word of the "Ready… Set…" countdown
//   keepGoing    encouragement on the results screen after a missed pass
//   stops        9 × { name, icon }, one per level on the map; icon names
//                assets/icons/<id>/<icon>.svg
//   phrases      { correct: [...], miss: [...] }, added to the shared phrases
//   burst        { kinds: [...particle kinds], colors: [...] }
//   sound        sound flavor id (see audio.js FLAVORS)
//   mascot()     the guide: SVG markup built with the face kit in art.js
//   parade(i)    SVG markup for one item in the big-celebration parade
//   scene(root, { reducedMotion })  builds the animated background
//   guide        { name, voice }: the guide's name (matches the story file)
//                and the pitch of its typing tick
//   playerIcon   SVG markup for the player's marker on the map
//   counter      { shape, colors: [2] }: counters in the strategy visuals
//                (bubble, star, foot, leaf, heart or brick)
//   map          { size: [w, h], stops: 9 × [x, y], via: 8 × [[x, y]…]
//                  (waypoints between stops), style: 'curve' | 'road' | 'arc',
//                  trail?: 'rainbow', labels?: 9 × 'left' | 'right',
//                  quests: 4 × { stops: 3 × [x, y], via?: up to 3 × [[x, y]…]
//                    (waypoints into each quest stop), labels?: 3 × side,
//                    prop?: [x, y] (the quest prop; default: along the
//                    branch's first leg) }: the bonus branches, which leave
//                    the main path at levels 2, 4, 7 and 9,
//                  fog: color, world(): SVG markup of the whole world }
//   story        ids the story file may use (see src/story/story-kit.js):
//                  backdrops { id: { filter?, tint? } }, props { id: SVG body
//                  on a 100×100 grid; the chapter props and four quest
//                  props }, actions { id: { target, anim } },
//                  beats { id: { target, anim, ms } }
//   music        { root (MIDI), scale, lead, pad, bass, drums, map: { bpm,
//                  chords, melody }, levelBpm, files: { trackId: 'audio/…' } }
//                (see src/audio/music.js; a named file plays instead of the
//                generated track when it loads)
//
// A racing adventure (its levels are races, src/ui/race.js) also sets
// kind: 'racing' and race: {
//   vehicle      SVG body (100×100) of the player's vehicle, with no rider
//   vehicles     { id: SVG body }: the three rivals' vehicles, each with its
//                rider (a story file's # Rivals names them by id)
//   marker       SVG body (100×100) each answer is drawn on
//   road         { surface, edge, line, side, lineStyle?, scenery: [SVG bodies] }
//   finish       the finish line SVG; podium: [gold, silver, bronze] colors
//   engine       engine sound id (see audio.js ENGINES) }
// The building blocks are in src/themes/racing-kit.js.

import balloon from './balloon.js';
import construction from './construction.js';
import dinosaurs from './dinosaurs.js';
import jungle from './jungle.js';
import park from './park.js';
import railway from './railway.js';
import rainbow from './rainbow.js';
import river from './river.js';
import slopes from './slopes.js';
import space from './space.js';
import speedway from './speedway.js';
import undersea from './undersea.js';

/** The six story adventures (flash cards), then the six racing adventures (races). */
export const STORY_THEMES = [undersea, space, dinosaurs, jungle, rainbow, construction];
export const RACING_THEMES = [speedway, river, slopes, balloon, park, railway];
export const THEMES = [...STORY_THEMES, ...RACING_THEMES];
export const THEME_IDS = THEMES.map((t) => t.id);
export const RACING_IDS = RACING_THEMES.map((t) => t.id);

/** Whether an adventure's levels are races. */
export const isRacing = (/** @type {any} */ theme) => theme?.kind === 'racing';
export const DEFAULT_THEME_ID = 'undersea';

export function getTheme(id) {
  return THEMES.find((t) => t.id === id) ?? THEMES.find((t) => t.id === DEFAULT_THEME_ID);
}

/** The map stop for a level. */
export function stopFor(theme, level) {
  return theme.stops[(level.num - 1) % theme.stops.length];
}
