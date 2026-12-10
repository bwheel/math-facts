// Level definitions. Levels are grouped by operation; v2 only has addition.
// Each level practices one strategy on its own fact set (src/game/facts.js).
// Levels get harder by the kind of problem (their fact set), not by time:
// every level gets the same time per card when the timer is on.
// Future operations get their own group and continue the unlock chain.
// Stop names and icons come from the current theme (src/themes/).

export const TIMER_SECONDS = 10;
export const CARDS_PER_ROUND = 20;
export const PASS_CORRECT = 18; // 90% of 20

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

/** ★ at 18/20 (pass), ★★ at 19/20, ★★★ at 20/20. */
export function starsFor(correct) {
  if (correct >= CARDS_PER_ROUND) return 3;
  if (correct >= CARDS_PER_ROUND - 1) return 2;
  if (correct >= PASS_CORRECT) return 1;
  return 0;
}
