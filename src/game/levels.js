// Level definitions. Every adventure has the same nine levels on its main path
// (LEVELS): their ids, order and unlocking don't depend on the math. What each
// one practices does (levelsFor): every operation has its own group of nine,
// each with one strategy and its own fact set (src/game/facts.js).
// Levels get harder by the kind of problem (their fact set), not by time:
// story levels are never timed. Only bonus quest stops are (src/game/quests.js).
// Stop names and icons come from the current theme (src/themes/).

export const CARDS_PER_ROUND = 20;
export const PASS_CORRECT = 18; // 90% of 20

/** On an untimed story level, a correct answer slower than this counts as slow. */
export const STORY_SLOW_MS = 5000;

/**
 * When a correct answer counts as slow (for the extra-practice weights):
 * after 5 seconds on a story level, or in the last third of a timed card.
 * @param {number | null | undefined} seconds the card's time limit, if timed
 */
export function slowAfterMs(seconds) {
  return seconds ? (seconds * 1000 * 2) / 3 : STORY_SLOW_MS;
}

/** What the nine levels practice, by operation (an adventure's `op`). */
export const LEVEL_GROUPS = {
  add: [
    { set: 'plus1', name: 'Plus 1', chip: '+1' },
    { set: 'plus2', name: 'Plus 2', chip: '+2' },
    { set: 'doubles', name: 'Doubles', chip: 'Doubles' },
    { set: 'doublesPlus1', name: 'Doubles Plus One', chip: 'Doubles +1' },
    { set: 'sumsTo10', name: 'Sums to 10', chip: '≤ 10' },
    { set: 'plus10', name: 'Plus 10', chip: '+10' },
    { set: 'plus9', name: 'Plus 9', chip: '+9' },
    { set: 'bridge10', name: 'Bridge Ten', chip: '> 10' },
    { set: 'all', name: 'All Mixed', chip: 'All' },
  ],
  sub: [
    { set: 'minus1or2', name: 'Minus 1 and 2', chip: '−1 −2' },
    { set: 'close', name: 'Close Numbers', chip: 'Close' },
    { set: 'halves', name: 'Halves', chip: 'Halves' },
    { set: 'nearDoubles', name: 'Near Doubles', chip: 'Near Doubles' },
    { set: 'from10', name: 'From 10 or Less', chip: '≤ 10' },
    { set: 'tens', name: 'Tens', chip: 'Tens' },
    { set: 'minus9', name: 'Minus 9', chip: '−9' },
    { set: 'backThrough10', name: 'Back Through Ten', chip: '> 10' },
    { set: 'all', name: 'All Mixed', chip: 'All' },
  ],
};

/**
 * A stop's place in an adventure, whatever it practices: a level has num, a
 * quest stop (src/game/quests.js) has quest and stop.
 * @typedef {{ id: string, kind: 'level' | 'quest', index: number, seconds: number | null,
 *   num?: number, quest?: number, stop?: number }} Stop
 *
 * A stop with what it practices in an adventure of one operation.
 * @typedef {Stop & { op: string, set: string | null, name: string, chip: string,
 *   demo?: { strategy: string, examples: number[][] }[] | null, drawn?: Round }} Round
 */

/**
 * The nine levels of the main path. The ids start with "add" in every
 * adventure: they name the place, not the math, and saves are full of them.
 * @type {Stop[]}
 */
export const LEVELS = LEVEL_GROUPS.add.map((_, index) => ({
  id: `add${index + 1}`,
  kind: 'level',
  num: index + 1,
  index,
  seconds: null, // story levels are untimed
}));

const byOp = Object.fromEntries(
  Object.entries(LEVEL_GROUPS).map(([op, group]) => [op, group.map((lvl, i) => /** @type {Round} */ ({ ...LEVELS[i], ...lvl, op }))]),
);

/**
 * The nine levels with what they practice, for an operation.
 * @param {string} op
 */
export function levelsFor(op) {
  if (!byOp[op]) throw new Error(`Unknown operation: ${op}`);
  return byOp[op];
}

export const FIRST_LEVEL_ID = LEVELS[0].id;

export function getLevel(id) {
  return LEVELS.find((l) => l.id === id) ?? null;
}

export function nextLevel(id) {
  const lvl = getLevel(id);
  return lvl ? (LEVELS[lvl.index + 1] ?? null) : null;
}

/** 1 star at 18/20 (pass), 2 stars at 19/20, 3 stars at 20/20. */
export function starsFor(correct) {
  if (correct >= CARDS_PER_ROUND) return 3;
  if (correct >= CARDS_PER_ROUND - 1) return 2;
  if (correct >= PASS_CORRECT) return 1;
  return 0;
}
