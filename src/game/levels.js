// Level definitions. Levels are grouped by operation; v2 only has addition.
// Each level practices one strategy on its own fact set (src/game/facts.js).
// Levels get harder by the kind of problem (their fact set), not by time:
// story levels are never timed. Only bonus quest stops are (src/game/quests.js).
// Future operations get their own group and continue the unlock chain.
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

export const LEVEL_GROUPS = [
  {
    op: 'add',
    name: 'Addition',
    symbol: '+',
    levels: [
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
  },
];

export const LEVELS = LEVEL_GROUPS.flatMap((group) =>
  group.levels.map((lvl, i) => ({
    ...lvl,
    op: group.op,
    symbol: group.symbol,
    num: i + 1,
    id: `${group.op}${i + 1}`,
    kind: 'level',
    seconds: null, // story levels are untimed
  })),
).map((lvl, index) => ({ ...lvl, index }));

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
