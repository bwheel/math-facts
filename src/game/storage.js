// One anonymous progress record in localStorage. The key prefix keeps this
// game's data apart from other GitHub Pages projects on the same origin.

import { allFacts } from './facts.js';
import { FIRST_LEVEL_ID, LEVELS, LEVEL_GROUPS, getLevel } from './levels.js';
import { DEFAULT_THEME_ID, THEME_IDS } from '../themes/index.js';

export const STORAGE_KEY = 'mathFacts.v1';

// Version 3 keeps progress per adventure. Version 2 had one shared set of
// levels (moved into the adventure that was picked). Version 1 levels
// practiced different facts, so their unlocks, stars and bests are dropped.
export const PROGRESS_VERSION = 3;

/** Cutscene ids, in story order: the opening, one after each level, the ending. */
export const SCENE_IDS = ['opening', ...LEVELS.slice(0, -1).map((l) => `after${l.num}`), 'ending'];

/** The cutscene that plays after a level is passed for the first time. */
export function sceneAfter(level) {
  return level.index === LEVELS.length - 1 ? 'ending' : `after${level.num}`;
}

export function defaultAdventure() {
  return {
    unlocked: [FIRST_LEVEL_ID],
    levels: {}, // id -> { stars, best: { correct, avgMs } | null, plays }
    seen: [], // unlocked cutscenes (SCENE_IDS)
    openingSeen: false,
    finished: false,
    at: 0, // the map stop the player icon stands on
  };
}

export function defaultProgress() {
  return {
    version: PROGRESS_VERSION,
    adventures: Object.fromEntries(THEME_IDS.map((id) => [id, defaultAdventure()])),
    weights: {}, // fact key -> weight (only non-default weights are kept), shared
    muted: false,
    timer: true, // timer on or off; a device preference like mute
    adventure: null, // the chosen adventure; null until the player has seen the picker
  };
}

/** Whether a level has been passed in an adventure. */
export function isPassed(adv, level) {
  return (adv.levels[level.id]?.stars ?? 0) > 0;
}

/** Index of the first level not yet passed (LEVELS.length when all are). */
export function firstUnpassed(adv) {
  const i = LEVELS.findIndex((l) => !isPassed(adv, l));
  return i === -1 ? LEVELS.length : i;
}

function sanitizeLevels(raw) {
  const levels = {};
  if (!raw || typeof raw !== 'object') return levels;
  for (const [id, rec] of Object.entries(raw)) {
    if (!getLevel(id) || !rec || typeof rec !== 'object') continue;
    const stars = Number.isInteger(rec.stars) ? Math.min(3, Math.max(0, rec.stars)) : 0;
    let best = null;
    if (rec.best && Number.isFinite(rec.best.correct)) {
      best = {
        correct: rec.best.correct,
        avgMs: Number.isFinite(rec.best.avgMs) ? rec.best.avgMs : null,
      };
    }
    levels[id] = { stars, best, plays: Number.isInteger(rec.plays) ? rec.plays : 0 };
  }
  return levels;
}

function sanitizeUnlocked(raw) {
  const out = [FIRST_LEVEL_ID];
  if (!Array.isArray(raw)) return out;
  for (const id of raw) {
    if (typeof id === 'string' && getLevel(id) && !out.includes(id)) out.push(id);
  }
  return out;
}

function clampAt(adv, at) {
  const max = Math.min(firstUnpassed(adv), LEVELS.length - 1);
  return Number.isInteger(at) ? Math.min(Math.max(0, at), max) : 0;
}

function sanitizeAdventure(raw) {
  const adv = defaultAdventure();
  if (!raw || typeof raw !== 'object') return adv;
  adv.unlocked = sanitizeUnlocked(raw.unlocked);
  adv.levels = sanitizeLevels(raw.levels);
  if (Array.isArray(raw.seen)) adv.seen = SCENE_IDS.filter((id) => raw.seen.includes(id));
  adv.openingSeen = raw.openingSeen === true || adv.seen.includes('opening');
  if (adv.openingSeen && !adv.seen.includes('opening')) adv.seen.unshift('opening');
  adv.finished = raw.finished === true;
  adv.at = clampAt(adv, raw.at);
  return adv;
}

/**
 * Version 2 had six levels. Each became one or two of the nine levels, which
 * take over its stars, best and plays.
 */
export const V2_LEVELS = {
  add1: ['add1', 'add2'], // Plus 1 and Plus 2
  add2: ['add5'], // Sums to 10
  add3: ['add3', 'add4'], // Doubles and Near Doubles
  add4: ['add6', 'add7'], // Plus 9 and Plus 10
  add5: ['add8'], // Bridge Ten
  add6: ['add9'], // All Mixed
};

/** A version 2 record's levels become one adventure's progress. */
function adventureFromV2(raw) {
  const adv = defaultAdventure();
  const old = raw.levels && typeof raw.levels === 'object' ? raw.levels : {};
  const moved = {};
  for (const [oldId, newIds] of Object.entries(V2_LEVELS)) {
    if (!old[oldId]) continue;
    for (const id of newIds) moved[id] = old[oldId];
  }
  adv.levels = sanitizeLevels(moved);
  // Unlocked in order up to the first level not passed; the player icon stands there.
  const at = Math.min(firstUnpassed(adv), LEVELS.length - 1);
  adv.unlocked = LEVELS.slice(0, at + 1).map((l) => l.id);
  adv.at = at;
  // The opening and the cutscenes of the passed levels before the player
  // icon are unlocked (rewatchable) but never auto-play.
  adv.openingSeen = true;
  adv.seen = ['opening'];
  const all = firstUnpassed(adv) === LEVELS.length;
  for (const lvl of LEVELS) {
    if (lvl.index < at || all) adv.seen.push(sceneAfter(lvl));
  }
  adv.seen = SCENE_IDS.filter((id) => adv.seen.includes(id));
  adv.finished = all;
  return adv;
}

function sanitize(raw) {
  const p = defaultProgress();
  if (!raw || typeof raw !== 'object') return p;

  if (raw.version === PROGRESS_VERSION) {
    if (raw.adventures && typeof raw.adventures === 'object') {
      for (const id of THEME_IDS) p.adventures[id] = sanitizeAdventure(raw.adventures[id]);
    }
    p.adventure = THEME_IDS.includes(raw.adventure) ? raw.adventure : null;
  } else {
    const picked = THEME_IDS.includes(raw.theme) ? raw.theme : null;
    if (raw.version === 2) p.adventures[picked ?? DEFAULT_THEME_ID] = adventureFromV2(raw);
    p.adventure = picked;
  }

  if (raw.weights && typeof raw.weights === 'object') {
    const known = new Set(LEVEL_GROUPS.flatMap((g) => allFacts(g.op).map((f) => f.key)));
    for (const [key, w] of Object.entries(raw.weights)) {
      if (known.has(key) && Number.isFinite(w) && w > 0) p.weights[key] = w;
    }
  }
  p.muted = raw.muted === true;
  p.timer = raw.timer !== false;
  return p;
}

/** @typedef {Pick<Storage, 'getItem' | 'setItem'>} ProgressStorage localStorage, or a stand-in with the same two methods. */

/** @param {ProgressStorage} [storage] */
export function loadProgress(storage = globalThis.localStorage) {
  try {
    const text = storage?.getItem(STORAGE_KEY);
    return sanitize(text ? JSON.parse(text) : null);
  } catch {
    return defaultProgress();
  }
}

/** @param {ProgressStorage} [storage] */
export function saveProgress(progress, storage = globalThis.localStorage) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Storage full or blocked (e.g. private mode): keep playing without saving.
  }
}

/**
 * Resets one adventure: its levels, stars, bests and cutscenes. Other
 * adventures, the weights, mute, timer and the chosen adventure are kept.
 */
export function resetAdventure(progress, id) {
  progress.adventures[id] = defaultAdventure();
  return progress;
}
