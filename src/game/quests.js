// Bonus quests: four per adventure, each a side trip off the main path with
// three timed stops (10, 6 and 3 seconds per card). The same four quests,
// fact sets and unlock rules in every adventure; each adventure's story file
// names them and tells their mini stories. No DOM access here.

import { LEVELS, getLevel } from './levels.js';

/** Seconds per card at each stop of a quest, in order. */
export const QUEST_SECONDS = [10, 6, 3];

/**
 * The four quests. `after` is the level whose first pass opens the quest
 * (its branch leaves the main path at that level's stop). Quest 4 has no set
 * of its own: each play draws one of the nine level sets.
 * `demo` is what the intro animates: each strategy on its example facts.
 */
export const QUESTS = [
  {
    num: 1,
    after: 'add2',
    set: 'plus1or2',
    name: 'Plus 1 and Plus 2',
    chip: '+1 +2',
    strategies: ['countOn'],
    demo: [
      {
        strategy: 'countOn',
        examples: [
          [6, 1],
          [6, 2],
        ],
      },
    ],
  },
  {
    num: 2,
    after: 'add4',
    set: 'doublesAll',
    name: 'Doubles and Doubles Plus One',
    chip: 'Doubles & +1',
    strategies: ['doubles', 'doublesPlusOne'],
    demo: [
      { strategy: 'doubles', examples: [[4, 4]] },
      { strategy: 'doublesPlusOne', examples: [[6, 7]] },
    ],
  },
  {
    num: 3,
    after: 'add7',
    set: 'plus9or10',
    name: 'Plus 10 and Plus 9',
    chip: '+10 +9',
    strategies: ['addTen', 'addNine'],
    demo: [
      { strategy: 'addTen', examples: [[10, 4]] },
      { strategy: 'addNine', examples: [[9, 6]] },
    ],
  },
  { num: 4, after: 'add9', set: null, name: 'Random', chip: 'Random', strategies: null, demo: null },
];

/**
 * Every quest stop, as a round definition like a level's (src/game/levels.js).
 * Ids are q<quest>s<stop>, e.g. q1s2.
 */
export const QUEST_STOPS = QUESTS.flatMap((q) =>
  QUEST_SECONDS.map((seconds, i) => ({
    id: `q${q.num}s${i + 1}`,
    kind: 'quest',
    quest: q.num,
    stop: i + 1,
    index: i,
    seconds,
    op: 'add',
    symbol: '+',
    set: q.set,
    name: q.name,
    chip: q.chip,
    strategies: q.strategies,
    demo: q.demo,
  })),
);

export function getQuest(num) {
  return QUESTS.find((q) => q.num === num) ?? null;
}

export function getQuestStop(id) {
  return QUEST_STOPS.find((s) => s.id === id) ?? null;
}

/**
 * A level or a quest stop. Levels have num; quest stops have quest and stop.
 * @typedef {{ id: string, kind: string, index: number, seconds: number | null, op: string, symbol: string,
 *   set: string, name: string, chip: string, num?: number, quest?: number, stop?: number,
 *   strategies?: string[] | null, demo?: { strategy: string, examples: number[][] }[] | null }} Stop
 */

/**
 * A level or a quest stop, by id.
 * @param {string} id
 * @returns {Stop | null}
 */
export function getStop(id) {
  return getLevel(id) ?? getQuestStop(id);
}

/** The three stops of a quest. */
export function stopsOf(num) {
  return QUEST_STOPS.filter((s) => s.quest === num);
}

/** The next stop in the same quest, or null after the last. */
export function nextQuestStop(id) {
  const s = getQuestStop(id);
  return s ? (getQuestStop(`q${s.quest}s${s.stop + 1}`) ?? null) : null;
}

/** The quest a level's first pass opens, or null. */
export function questOpenedBy(levelId) {
  return QUESTS.find((q) => q.after === levelId) ?? null;
}

/** The main-path stop index (0–8) a quest's branch leaves from. */
export function branchIndex(quest) {
  return getLevel(quest.after).index;
}

/**
 * Quest 4: one of the nine level sets, never the one drawn last time.
 * @param {string | null} lastSet
 * @param {() => number} [rng]
 */
export function drawRandomLevel(lastSet, rng = Math.random) {
  const pool = LEVELS.filter((l) => l.set !== lastSet);
  return pool[Math.floor(rng() * pool.length)];
}

/**
 * The round a quest stop plays. Quest 4 takes the drawn level's set, name,
 * chip and hint rule; the stop keeps its own id (bests are per stop).
 */
export function questRound(stop, drawn = null) {
  if (stop.set) return stop;
  if (!drawn) throw new Error(`${stop.id} needs a drawn level set`);
  return { ...stop, set: drawn.set, name: drawn.name, chip: drawn.chip, strategies: null, demo: null, drawn };
}
