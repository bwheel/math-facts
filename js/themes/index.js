// The theme registry. To add a theme: write js/themes/<id>.js and
// css/themes/<id>.css, link the stylesheet in index.html, and list it here.
//
// A theme module's default export:
//   id, name, tagline, emoji (favicon), themeColor (browser bar)
//   goWord       last word of the "Ready… Set…" countdown
//   keepGoing    encouragement on the results screen after a missed pass
//   stops        6 × { name, icon }, one per level on the map
//   phrases      { correct: [...], miss: [...] }, added to the shared phrases
//   burst        { kinds: [...particle kinds], colors: [...] }
//   sound        sound flavor id (see audio.js FLOURISHES)
//   mascot()     SVG markup built with the face kit in art.js
//   parade(i)    SVG markup for one item in the big-celebration parade
//   scene(root, { reducedMotion })  builds the animated background

import construction from './construction.js';
import dinosaurs from './dinosaurs.js';
import jungle from './jungle.js';
import rainbow from './rainbow.js';
import space from './space.js';
import undersea from './undersea.js';

export const THEMES = [undersea, space, dinosaurs, jungle, rainbow, construction];
export const THEME_IDS = THEMES.map((t) => t.id);
export const DEFAULT_THEME_ID = 'undersea';

export function getTheme(id) {
  return THEMES.find((t) => t.id === id) ?? THEMES.find((t) => t.id === DEFAULT_THEME_ID);
}

/** The map stop for a level. Later operations reuse the same six stops. */
export function stopFor(theme, level) {
  return theme.stops[(level.num - 1) % theme.stops.length];
}
