// The saved record in localStorage: device settings plus four save slots.
// The key prefix keeps this game's data apart from other GitHub Pages
// projects on the same origin. No DOM access here.

import { OPS, allFacts } from './facts.js';
import { FIRST_LEVEL_ID, LEVELS, getLevel, levelsFor } from './levels.js';
import { QUESTS, QUEST_STOPS, branchIndex, getStop, stopsOf } from './quests.js';
import { PRESETS, SLOT_COUNT, getPreset } from './saves.js';
import { TROPHIES, stopScore } from './race.js';
import { DEFAULT_THEME_ID, THEMES, THEME_IDS, isRacing } from '../themes/index.js';

export const STORAGE_KEY = 'mathFacts.v1';

// Version 6 holds device settings and four save slots, each with its own
// adventures (progress per adventure, quest stops included) and weights.
// Story adventures keep stars per stop, racing adventures the best trophy.
// Version 5 had the same shape, but every adventure practiced addition; its
// progress in the adventures that became subtraction is dropped.
// Version 4 had the same slots with only the six story adventures; its saves
// get the racing adventures, none started. Version 3 was one anonymous record
// with progress per adventure; it becomes save slot 1. Version 2 had one
// shared set of six levels (moved into the adventure that was picked, then
// upgraded like version 3). Version 1 levels practiced different facts, so
// their unlocks, stars and bests are dropped.
export const RECORD_VERSION = 6;

/** Story cutscene ids, in story order: the opening, one after each level, the ending. */
export const SCENE_IDS = ['opening', ...LEVELS.slice(0, -1).map((l) => `after${l.num}`), 'ending'];

/** Quest cutscene ids: each quest's opening and ending. */
export const QUEST_SCENE_IDS = QUESTS.flatMap((q) => [`quest${q.num}opening`, `quest${q.num}ending`]);

const ALL_SCENE_IDS = [...SCENE_IDS, ...QUEST_SCENE_IDS];

/** Every stop a save can pass in one adventure: 9 levels and 12 quest stops. */
export const ALL_STOPS = [...LEVELS, ...QUEST_STOPS];

/** Stops in a whole save: 21 per adventure, 252 in all. */
export const TOTAL_STOPS = THEME_IDS.length * ALL_STOPS.length;

/** The cutscene that plays after a level is passed for the first time. */
export function sceneAfter(level) {
  return level.index === LEVELS.length - 1 ? 'ending' : `after${level.num}`;
}

export function defaultAdventure() {
  return {
    unlocked: [FIRST_LEVEL_ID], // levels and quest stops
    // stop id (level or quest stop) -> story adventures: { stars, best: { correct, avgMs } | null, plays };
    // racing adventures: { trophy: 'gold' | 'silver' | 'bronze' | null, misses, plays }
    levels: {},
    seen: [], // unlocked cutscenes (story and quest)
    openingSeen: false,
    finished: false,
    at: 0, // the main path's current stop (how far the travel has gone)
    icon: FIRST_LEVEL_ID, // the stop the player icon stands on
    branches: QUESTS.map(() => ({ shown: false, at: 0 })), // each quest's branch: drawn yet, how far along
    lastSet: null, // quest 4: the level set drawn last time
  };
}

export function defaultSettings() {
  return { music: true, effects: true, muted: false };
}

export function defaultRecord() {
  return {
    version: RECORD_VERSION,
    settings: defaultSettings(), // belong to the device, shared by every save
    slots: Array.from({ length: SLOT_COUNT }, () => null),
  };
}

/** A fresh save for a preset name, starting an adventure. */
export function newSave(presetId, adventureId, now = Date.now()) {
  const preset = getPreset(presetId) ?? PRESETS[0];
  return {
    name: preset.name,
    avatar: preset.id,
    created: now,
    played: now,
    adventure: THEME_IDS.includes(adventureId) ? adventureId : DEFAULT_THEME_ID, // played last
    weights: {}, // fact key -> weight (only non-default weights are kept), shared by the save's adventures
    adventures: Object.fromEntries(THEME_IDS.map((id) => [id, defaultAdventure()])),
  };
}

/** Whether a level or quest stop has been passed in an adventure: stars, or any trophy. */
export function isPassed(adv, stop) {
  return stopScore(adv.levels[stop.id]) > 0;
}

/** How many stops an adventure has won gold on (racing adventures). */
export function goldCount(adv) {
  return ALL_STOPS.filter((s) => adv.levels[s.id]?.trophy === 'gold').length;
}

/** Index of the first level not yet passed (LEVELS.length when all are). */
export function firstUnpassed(adv) {
  const i = LEVELS.findIndex((l) => !isPassed(adv, l));
  return i === -1 ? LEVELS.length : i;
}

/** Whether a quest's branch is open: its level has been passed. */
export function questOpen(adv, quest) {
  return isPassed(adv, getLevel(quest.after));
}

/**
 * Whether a quest's branch can be drawn on the map: it is open and the
 * player has reached its stop (an upgraded record can have stars further
 * along the main path, whose branches wait their turn).
 */
export function branchReady(adv, quest) {
  return questOpen(adv, quest) && branchIndex(quest) <= adv.at;
}

/** Index (0–2) of a quest's first stop not yet passed, or its last stop. */
export function questFrontier(adv, quest) {
  const i = stopsOf(quest.num).findIndex((s) => !isPassed(adv, s));
  return i === -1 ? 2 : i;
}

/** Whether every stop of a quest has been passed. */
export function questDone(adv, quest) {
  return stopsOf(quest.num).every((s) => isPassed(adv, s));
}

/** How many stops (levels and quest stops) an adventure has passed. */
export function stopsPassed(adv) {
  return ALL_STOPS.filter((s) => isPassed(adv, s)).length;
}

/** How many quest stops an adventure has passed (of 12). */
export function bonusPassed(adv) {
  return QUEST_STOPS.filter((s) => isPassed(adv, s)).length;
}

/**
 * A save's progress percentage: stops passed across all twelve adventures,
 * of 252. 1% once any stop is passed, 100% only when every stop is.
 */
export function savePercent(save) {
  const n = THEME_IDS.reduce((sum, id) => sum + stopsPassed(save.adventures[id]), 0);
  if (n === 0) return 0;
  if (n >= TOTAL_STOPS) return 100;
  return Math.min(99, Math.max(1, Math.round((n / TOTAL_STOPS) * 100)));
}

// ---------------------------------------------------------------- sanitizing

function sanitizeLevels(raw, racing = false) {
  const levels = {};
  if (!raw || typeof raw !== 'object') return levels;
  for (const [id, rec] of Object.entries(raw)) {
    if (!getStop(id) || !rec || typeof rec !== 'object') continue;
    const plays = Number.isInteger(rec.plays) ? rec.plays : 0;
    if (racing) {
      const trophy = TROPHIES.includes(rec.trophy) ? rec.trophy : null;
      const misses = Number.isInteger(rec.misses) ? Math.min(20, Math.max(0, rec.misses)) : null;
      // A trophy's miss count is the one that earned it.
      levels[id] = { trophy, misses: trophy ? TROPHIES.indexOf(trophy) : misses, plays };
      continue;
    }
    const stars = Number.isInteger(rec.stars) ? Math.min(3, Math.max(0, rec.stars)) : 0;
    let best = null;
    if (rec.best && Number.isFinite(rec.best.correct)) {
      best = {
        correct: rec.best.correct,
        avgMs: Number.isFinite(rec.best.avgMs) ? rec.best.avgMs : null,
      };
    }
    levels[id] = { stars, best, plays };
  }
  return levels;
}

/**
 * Levels unlock as saved. Quest stops follow the rules: a quest's first stop
 * once its level is passed, each later stop once the one before is passed.
 */
function sanitizeUnlocked(raw, adv) {
  const out = [FIRST_LEVEL_ID];
  if (Array.isArray(raw)) {
    for (const id of raw) {
      if (typeof id === 'string' && getLevel(id) && !out.includes(id)) out.push(id);
    }
  }
  for (const q of QUESTS) {
    let open = questOpen(adv, q);
    for (const s of stopsOf(q.num)) {
      if (!open) break;
      out.push(s.id);
      open = isPassed(adv, s);
    }
  }
  return out;
}

function clampAt(adv, at) {
  const max = Math.min(firstUnpassed(adv), LEVELS.length - 1);
  return Number.isInteger(at) ? Math.min(Math.max(0, at), max) : 0;
}

/** Whether the player icon may stand on a stop: one the map shows as reached. */
function reachable(adv, id) {
  const stop = getStop(id);
  if (!stop) return false;
  if (stop.kind === 'level') return stop.index <= adv.at;
  const b = adv.branches[stop.quest - 1];
  return b.shown && stop.index <= b.at;
}

function sanitizeAdventure(raw, theme) {
  const adv = defaultAdventure();
  if (!raw || typeof raw !== 'object') return adv;
  adv.levels = sanitizeLevels(raw.levels, isRacing(theme));
  adv.unlocked = sanitizeUnlocked(raw.unlocked, adv);
  if (Array.isArray(raw.seen)) adv.seen = ALL_SCENE_IDS.filter((id) => raw.seen.includes(id));
  adv.openingSeen = raw.openingSeen === true || adv.seen.includes('opening');
  if (adv.openingSeen && !adv.seen.includes('opening')) adv.seen.unshift('opening');
  adv.finished = raw.finished === true;
  adv.at = clampAt(adv, raw.at);
  const branches = Array.isArray(raw.branches) ? raw.branches : [];
  adv.branches = QUESTS.map((q, i) => {
    const b = branches[i] && typeof branches[i] === 'object' ? branches[i] : {};
    const shown = b.shown === true && branchReady(adv, q);
    const max = shown ? questFrontier(adv, q) : 0;
    return { shown, at: Number.isInteger(b.at) ? Math.min(Math.max(0, b.at), max) : 0 };
  });
  adv.icon = typeof raw.icon === 'string' && reachable(adv, raw.icon) ? raw.icon : LEVELS[adv.at].id;
  adv.lastSet = levelsFor(theme.op).some((l) => l.set === raw.lastSet) ? raw.lastSet : null;
  return adv;
}

function sanitizeWeights(raw) {
  const weights = {};
  if (!raw || typeof raw !== 'object') return weights;
  const known = new Set(OPS.flatMap((op) => allFacts(op).map((f) => f.key)));
  for (const [key, w] of Object.entries(raw)) {
    if (known.has(key) && Number.isFinite(w) && w > 0) weights[key] = w;
  }
  return weights;
}

function sanitizeSave(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const preset = getPreset(raw.avatar);
  if (!preset) return null;
  const now = Date.now();
  const created = Number.isFinite(raw.created) ? raw.created : now;
  const save = newSave(preset.id, raw.adventure, created);
  save.played = Number.isFinite(raw.played) ? raw.played : created;
  save.weights = sanitizeWeights(raw.weights);
  const advs = raw.adventures && typeof raw.adventures === 'object' ? raw.adventures : {};
  // A version 4 save has no racing adventures yet: they start fresh.
  for (const t of THEMES) save.adventures[t.id] = sanitizeAdventure(advs[t.id], t);
  return save;
}

function sanitizeSettings(raw) {
  const s = defaultSettings();
  if (!raw || typeof raw !== 'object') return s;
  s.music = raw.music !== false;
  s.effects = raw.effects !== false;
  s.muted = raw.muted === true;
  return s;
}

// ---------------------------------------------------------------- older records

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

/** A version 2 record's levels become one adventure's (version 3) progress. */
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

/** A version 1, 2 or 3 record as a version 3 record. */
function asV3(raw) {
  const adventures = {};
  let picked = THEME_IDS.includes(raw.adventure) ? raw.adventure : null;
  if (raw.version === 3) {
    const advs = raw.adventures && typeof raw.adventures === 'object' ? raw.adventures : {};
    for (const id of THEME_IDS) adventures[id] = advs[id];
  } else {
    picked = THEME_IDS.includes(raw.theme) ? raw.theme : null;
    if (raw.version === 2) adventures[picked ?? DEFAULT_THEME_ID] = adventureFromV2(raw);
  }
  return { adventures, weights: raw.weights, muted: raw.muted === true, adventure: picked };
}

/**
 * A version 3 record becomes save slot 1, named with the first preset. Its
 * quest stops start locked; each quest whose level is passed has its first
 * stop unlocked and its branch drawn (no travel animation). Its mute setting
 * becomes quick mute; music and effects start on; the timer setting is dropped.
 */
function fromV3(v3) {
  const rec = defaultRecord();
  rec.settings.muted = v3.muted;
  const save = newSave(PRESETS[0].id, v3.adventure ?? DEFAULT_THEME_ID);
  save.weights = sanitizeWeights(v3.weights);
  for (const t of THEMES) {
    const adv = sanitizeAdventure(v3.adventures[t.id], t);
    adv.branches = QUESTS.map((q) => ({ shown: branchReady(adv, q), at: 0 }));
    save.adventures[t.id] = adv;
  }
  rec.slots[0] = save;
  return rec;
}

/**
 * Until version 6 every adventure practiced addition, so progress in the
 * subtraction adventures was earned on other facts: they go back to not
 * started, in every slot. All else in the save is kept.
 */
function resetSubtraction(rec) {
  for (const save of rec.slots) {
    for (const t of THEMES) if (save && t.op === 'sub') resetAdventure(save, t.id);
  }
  return rec;
}

function sanitize(raw) {
  if (!raw || typeof raw !== 'object') return defaultRecord();
  // Versions 4 and 5 have the same shape. A version 4 save gets the racing
  // adventures, none started.
  if ([4, 5, RECORD_VERSION].includes(raw.version)) {
    const rec = defaultRecord();
    rec.settings = sanitizeSettings(raw.settings);
    const slots = Array.isArray(raw.slots) ? raw.slots : [];
    rec.slots = rec.slots.map((_, i) => sanitizeSave(slots[i]));
    return raw.version < 6 ? resetSubtraction(rec) : rec;
  }
  // Versions 1–3 become version 4 (fromV3), with the racing adventures added.
  if ([1, 2, 3].includes(raw.version)) return resetSubtraction(fromV3(asV3(raw)));
  return defaultRecord();
}

// ---------------------------------------------------------------- load and save

/** @typedef {Pick<Storage, 'getItem' | 'setItem'>} RecordStorage localStorage, or a stand-in with the same two methods. */

/** @param {RecordStorage} [storage] */
export function loadRecord(storage = globalThis.localStorage) {
  try {
    const text = storage?.getItem(STORAGE_KEY);
    return sanitize(text ? JSON.parse(text) : null);
  } catch {
    return defaultRecord();
  }
}

/** @param {RecordStorage} [storage] */
export function saveRecord(record, storage = globalThis.localStorage) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Storage full or blocked (e.g. private mode): keep playing without saving.
  }
}

/**
 * Resets one adventure in a save: its levels, quest stops, stars, bests and
 * cutscenes. Other adventures, the save's weights and the device settings
 * are kept.
 */
export function resetAdventure(save, id) {
  save.adventures[id] = defaultAdventure();
  return save;
}
