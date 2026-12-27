// Demo mode: every feature open for showing the game and testing it, without
// playing through the levels. It has its own record, under the same key as the
// real one but in sessionStorage: it lasts as long as the browser tab, and the
// real saves in localStorage are never read or written. Demo mode is on while
// that record exists. No DOM access here.

import { CARDS_PER_ROUND, LEVELS } from './levels.js';
import { QUESTS, stopsOf } from './quests.js';
import { PRESETS } from './saves.js';
import {
  ALL_STOPS,
  QUEST_SCENE_IDS,
  SCENE_IDS,
  STORAGE_KEY,
  branchReady,
  defaultAdventure,
  defaultRecord,
  newSave,
  questOpen,
  saveRecord,
  sceneAfter,
} from './storage.js';
import { DEFAULT_THEME_ID, THEMES, getTheme, isRacing } from '../themes/index.js';

/** @typedef {Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>} DemoStorage sessionStorage, or a stand-in. */

/** The answer time on demo bests and on the cards of a round finished early. */
const DEMO_MS = 2000;

/** sessionStorage, or null where the browser blocks it (reading it can throw). */
export function demoStorage() {
  try {
    return globalThis.sessionStorage ?? null;
  } catch {
    return null;
  }
}

/** @param {DemoStorage | null} [storage] */
export function demoOn(storage = demoStorage()) {
  try {
    return Boolean(storage?.getItem(STORAGE_KEY));
  } catch {
    return false;
  }
}

/**
 * Turns demo mode on with a fresh demo record. If it is already on, its record
 * is kept. Returns whether demo mode is on (blocked storage can't hold it).
 * @param {DemoStorage | null} [storage]
 */
export function startDemo(storage = demoStorage()) {
  if (!demoOn(storage) && storage) saveRecord(demoRecord(), storage);
  return demoOn(storage);
}

/** @param {DemoStorage | null} [storage] */
export function stopDemo(storage = demoStorage()) {
  try {
    storage?.removeItem(STORAGE_KEY);
  } catch {
    // Blocked storage never held a demo record.
  }
}

/**
 * The page address's demo switch: `?demo` turns demo mode on and `?demo=off`
 * turns it off. Returns the address's query without it, or null when it has none.
 * @param {string} search location.search
 * @param {DemoStorage | null} [storage]
 */
export function applyDemoQuery(search, storage = demoStorage()) {
  const params = new URLSearchParams(search);
  const value = params.get('demo');
  if (value === null) return null;
  if (value === 'off') stopDemo(storage);
  else startDemo(storage);
  params.delete('demo');
  const rest = params.toString();
  return rest ? `?${rest}` : '';
}

// ---------------------------------------------------------------- progress

/** The demo record: save slot 1 has every stop passed, and the others are empty. */
export function demoRecord() {
  const rec = defaultRecord();
  const save = newSave(PRESETS[0].id, DEFAULT_THEME_ID);
  for (const t of THEMES) save.adventures[t.id] = demoAdventure(t.id, 'complete');
  rec.slots[0] = save;
  return rec;
}

/**
 * An adventure's progress as if it had been played up to a point: 'new' (not
 * started), a level's number (standing on it, with the levels before it passed
 * and no quest stop played), or 'complete' (every level and quest stop passed).
 * @param {string} themeId
 * @param {'new' | 'complete' | number} point
 */
export function demoAdventure(themeId, point) {
  const adv = defaultAdventure();
  if (point === 'new') return adv;
  const all = point === 'complete';
  const passed = all ? ALL_STOPS : LEVELS.slice(0, Number(point) - 1);
  const best = isRacing(getTheme(themeId))
    ? { trophy: 'gold', misses: 0, plays: 1 }
    : { stars: 3, best: { correct: CARDS_PER_ROUND, avgMs: DEMO_MS }, plays: 1 };
  for (const stop of passed) adv.levels[stop.id] = structuredClone(best);
  adv.at = all ? LEVELS.length - 1 : Number(point) - 1;
  adv.icon = LEVELS[adv.at].id;
  adv.openingSeen = true;
  adv.finished = all;
  adv.seen = all ? [...SCENE_IDS, ...QUEST_SCENE_IDS] : ['opening', ...LEVELS.slice(0, adv.at).map(sceneAfter)];
  adv.unlocked = LEVELS.slice(0, adv.at + 1).map((l) => l.id);
  for (const q of QUESTS) {
    if (!questOpen(adv, q)) continue;
    const stops = all ? stopsOf(q.num) : stopsOf(q.num).slice(0, 1);
    adv.unlocked.push(...stops.map((s) => s.id));
  }
  adv.branches = QUESTS.map((q) => ({ shown: branchReady(adv, q), at: all ? 2 : 0 }));
  return adv;
}

// ---------------------------------------------------------------- finishing a round early

/** The misses behind each result the demo panel offers, best first (the last one doesn't pass). */
export const DEMO_MISSES = { story: [0, 1, 2, 5], racing: [0, 1, 2, 3] };

/**
 * A round's or race's results with this many misses, the missed facts first.
 * @param {any[]} facts the round's deck, or the facts of a race's rows
 * @param {number} misses
 */
export function demoResults(facts, misses) {
  return facts.map((fact, i) => {
    const outcome = /** @type {'correct' | 'incorrect'} */ (i < misses ? 'incorrect' : 'correct');
    const given = outcome === 'correct' ? fact.answer : fact.answer - 1;
    return { fact, outcome, ms: DEMO_MS, given: String(given) };
  });
}
