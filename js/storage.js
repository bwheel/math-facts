// One anonymous progress record in localStorage. The key prefix keeps this
// game's data apart from other GitHub Pages projects on the same origin.

import { allFacts } from './facts.js';
import { FIRST_LEVEL_ID, LEVEL_GROUPS, getLevel } from './levels.js';
import { THEME_IDS } from './themes/index.js';

export const STORAGE_KEY = 'mathFacts.v1';

// Version 2 grouped levels by fact set. Version 1 levels practiced different
// facts, so their unlocks, stars and bests are dropped when loading.
export const PROGRESS_VERSION = 2;

export function defaultProgress() {
  return {
    version: PROGRESS_VERSION,
    unlocked: [FIRST_LEVEL_ID],
    levels: {}, // id -> { stars, best: { correct, avgMs } | null, plays }
    weights: {}, // fact key -> weight (only non-default weights are kept)
    muted: false,
    timer: true, // timer on or off; a device preference like mute
    theme: null, // theme id; null until the player has seen the picker
  };
}

function sanitize(raw) {
  const p = defaultProgress();
  if (!raw || typeof raw !== 'object') return p;

  const sameLevels = raw.version === PROGRESS_VERSION;
  if (sameLevels && Array.isArray(raw.unlocked)) {
    for (const id of raw.unlocked) {
      if (typeof id === 'string' && getLevel(id) && !p.unlocked.includes(id)) p.unlocked.push(id);
    }
  }
  if (sameLevels && raw.levels && typeof raw.levels === 'object') {
    for (const [id, rec] of Object.entries(raw.levels)) {
      if (!getLevel(id) || !rec || typeof rec !== 'object') continue;
      const stars = Number.isInteger(rec.stars) ? Math.min(3, Math.max(0, rec.stars)) : 0;
      let best = null;
      if (rec.best && Number.isFinite(rec.best.correct)) {
        best = {
          correct: rec.best.correct,
          avgMs: Number.isFinite(rec.best.avgMs) ? rec.best.avgMs : null,
        };
      }
      p.levels[id] = { stars, best, plays: Number.isInteger(rec.plays) ? rec.plays : 0 };
    }
  }
  if (raw.weights && typeof raw.weights === 'object') {
    const known = new Set(LEVEL_GROUPS.flatMap((g) => allFacts(g.op).map((f) => f.key)));
    for (const [key, w] of Object.entries(raw.weights)) {
      if (known.has(key) && Number.isFinite(w) && w > 0) p.weights[key] = w;
    }
  }
  p.muted = raw.muted === true;
  p.timer = raw.timer !== false;
  p.theme = THEME_IDS.includes(raw.theme) ? raw.theme : null;
  return p;
}

export function loadProgress(storage = globalThis.localStorage) {
  try {
    const text = storage?.getItem(STORAGE_KEY);
    return sanitize(text ? JSON.parse(text) : null);
  } catch {
    return defaultProgress();
  }
}

export function saveProgress(progress, storage = globalThis.localStorage) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Storage full or blocked (e.g. private mode): keep playing without saving.
  }
}

export function clearProgress(storage = globalThis.localStorage) {
  try {
    storage?.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
  return defaultProgress();
}
