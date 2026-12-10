// The ids a story file may use, shared by the story build (Node) and the
// cutscene player (browser). Each adventure adds its own backdrops, props,
// actions and beats in its theme module (theme.story). No DOM access here.

import { MUSIC_MOODS } from '../audio/music.js';

export { MUSIC_MOODS };

/** Guide poses. The face kit in art.js plus style.css draw them. */
export const POSES = ['idle', 'happy', 'oops', 'cheer', 'thinking', 'surprised'];

/** Simple actions a story prop (or the guide) can do. "prop:anim" in a panel's props list. */
export const PROP_ANIMS = ['enter', 'exit', 'bounce', 'glow', 'float', 'spin', 'fade', 'grow'];

/** Every animation an action or beat may use (CSS keyframes cs-<anim> in style.css). */
export const ANIMS = [...PROP_ANIMS, 'cross', 'sink', 'rise', 'shake', 'wobble', 'hop'];

/** Beats every adventure can use. */
export const SHARED_BEATS = {
  pause: { target: 'guide', anim: null, ms: 1000 },
  hop: { target: 'guide', anim: 'hop', ms: 1200 },
  wobble: { target: 'guide', anim: 'wobble', ms: 1400 },
  spin: { target: 'guide', anim: 'spin', ms: 1400 },
};

/** Backdrops every adventure has: its scene as is. */
export const SHARED_BACKDROPS = { default: {} };

/** All the ids one adventure's story may name. */
export function storyIds(theme) {
  const s = theme.story;
  return {
    poses: new Set(POSES),
    music: new Set(MUSIC_MOODS),
    anims: new Set(PROP_ANIMS),
    backdrops: new Set([...Object.keys(SHARED_BACKDROPS), ...Object.keys(s.backdrops)]),
    props: new Set(Object.keys(s.props)),
    actions: new Set(Object.keys(s.actions)),
    beats: new Set([...Object.keys(SHARED_BEATS), ...Object.keys(s.beats)]),
  };
}

export function backdropFor(theme, id) {
  return theme.story.backdrops[id] ?? SHARED_BACKDROPS[id] ?? SHARED_BACKDROPS.default;
}

export function beatFor(theme, id) {
  return theme.story.beats[id] ?? SHARED_BEATS[id] ?? SHARED_BEATS.pause;
}
