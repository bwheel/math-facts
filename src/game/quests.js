// Bonus quests: four per adventure, each a side trip off the main path with
// three timed stops (10, 6 and 3 seconds per card). The same four quests and
// unlock rules in every adventure (QUESTS, QUEST_STOPS); their fact sets follow
// the adventure's operation (QUEST_GROUPS). Each adventure's story file names
// them and tells their mini stories. No DOM access here.

import { getLevel, levelsFor } from './levels.js';

/** @typedef {import('./levels.js').Stop} Stop */
/** @typedef {import('./levels.js').Round} Round */

/** Seconds per card at each stop of a quest, in order. */
export const QUEST_SECONDS = [10, 6, 3];

/**
 * The four quests. `after` is the level whose first pass opens the quest
 * (its branch leaves the main path at that level's stop). Quest 4 is random:
 * it has no set of its own, and each play draws one of the nine level sets.
 */
export const QUESTS = [
  { num: 1, after: 'add2', random: false },
  { num: 2, after: 'add4', random: false },
  { num: 3, after: 'add7', random: false },
  { num: 4, after: 'add9', random: true },
];

const RANDOM = { set: null, name: 'Random', chip: 'Random', demo: null };

/**
 * What the four quests practice, by operation. `demo` is what the intro
 * animates: each of the quest's strategies on its example facts.
 */
export const QUEST_GROUPS = {
  add: [
    {
      set: 'plus1or2',
      name: 'Plus 1 and Plus 2',
      chip: '+1 +2',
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
      set: 'doublesAll',
      name: 'Doubles and Doubles Plus One',
      chip: 'Doubles & +1',
      demo: [
        { strategy: 'doubles', examples: [[4, 4]] },
        { strategy: 'doublesPlusOne', examples: [[6, 7]] },
      ],
    },
    {
      set: 'plus9or10',
      name: 'Plus 10 and Plus 9',
      chip: '+10 +9',
      demo: [
        { strategy: 'addTen', examples: [[10, 4]] },
        { strategy: 'addNine', examples: [[9, 6]] },
      ],
    },
    RANDOM,
  ],
  sub: [
    {
      set: 'minus1or2orClose',
      name: 'Minus 1 and 2 and Close Numbers',
      chip: '−1 −2 & Close',
      demo: [
        { strategy: 'countBack', examples: [[9, 2]] },
        { strategy: 'countUp', examples: [[11, 9]] },
      ],
    },
    {
      set: 'halvesAll',
      name: 'Halves and Near Doubles',
      chip: 'Halves & Near',
      demo: [
        { strategy: 'thinkDoubles', examples: [[8, 4]] },
        { strategy: 'thinkDoublesPlusOne', examples: [[13, 6]] },
      ],
    },
    {
      set: 'tensOr9',
      name: 'Tens and Minus 9',
      chip: 'Tens & −9',
      demo: [
        { strategy: 'tensAndOnes', examples: [[14, 10]] },
        { strategy: 'takeTen', examples: [[15, 9]] },
      ],
    },
    RANDOM,
  ],
};

/**
 * Every quest stop. Ids are q<quest>s<stop>, e.g. q1s2.
 * @type {Stop[]}
 */
export const QUEST_STOPS = QUESTS.flatMap((q) =>
  QUEST_SECONDS.map((seconds, i) => ({
    id: `q${q.num}s${i + 1}`,
    kind: /** @type {const} */ ('quest'),
    quest: q.num,
    stop: i + 1,
    index: i,
    seconds,
  })),
);

export function getQuest(num) {
  return QUESTS.find((q) => q.num === num) ?? null;
}

export function getQuestStop(id) {
  return QUEST_STOPS.find((s) => s.id === id) ?? null;
}

/**
 * A level's or quest stop's place in an adventure, by id.
 * @param {string} id
 * @returns {Stop | null}
 */
export function getStop(id) {
  return getLevel(id) ?? getQuestStop(id);
}

/**
 * A stop with what it practices (fact set, name and chip) in an adventure of
 * one operation.
 * @param {string} op
 * @param {string} id
 * @returns {Round}
 */
export function getRound(op, id) {
  const stop = getStop(id);
  if (!stop) throw new Error(`Unknown stop: ${id}`);
  if (stop.kind === 'level') return levelsFor(op)[stop.index];
  if (!QUEST_GROUPS[op]) throw new Error(`Unknown operation: ${op}`);
  return { ...stop, op, ...QUEST_GROUPS[op][stop.quest - 1] };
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
 * Quest 4: one of the operation's nine level sets, never the one drawn last time.
 * @param {string} op
 * @param {string | null} lastSet
 * @param {() => number} [rng]
 */
export function drawRandomLevel(op, lastSet, rng = Math.random) {
  const pool = levelsFor(op).filter((l) => l.set !== lastSet);
  return pool[Math.floor(rng() * pool.length)];
}

/**
 * The round a quest stop plays. Quest 4 takes the drawn level's set, name,
 * chip and hint rule; the stop keeps its own id (bests are per stop).
 * @param {Round} stop
 * @param {Round | null} [drawn]
 * @returns {Round}
 */
export function questRound(stop, drawn = null) {
  if (stop.set) return stop;
  if (!drawn) throw new Error(`${stop.id} needs a drawn level set`);
  return { ...stop, set: drawn.set, name: drawn.name, chip: drawn.chip, demo: null, drawn };
}
