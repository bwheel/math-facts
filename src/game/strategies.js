// Addition strategies: which one a level teaches, which one fits a fact, and
// the numbers a hint for that fact needs. No DOM access here. The words the
// guide says live in stories/strategies.md (compiled into stories.gen.js).

/** The seven tricks, in the order a hint picks them on the review level. */
export const BEST_ORDER = ['countOn', 'doubles', 'doublesPlusOne', 'addTen', 'addNine', 'tenFrame', 'makeTen'];

/** The seven tricks plus the review level that mixes them, in level order. */
export const TRICKS = ['countOn', 'doubles', 'doublesPlusOne', 'tenFrame', 'addTen', 'addNine', 'makeTen'];
export const STRATEGY_IDS = [...TRICKS, 'pickTrick'];

/** Each trick's icon: assets/icons/strategies/<name>.svg. */
export const TRICK_ICONS = {
  countOn: 'count-on',
  doubles: 'doubles',
  doublesPlusOne: 'doubles-plus-one',
  tenFrame: 'ten-frame',
  addTen: 'add-ten',
  addNine: 'add-nine',
  makeTen: 'make-ten',
};

/** The strategy each fact set teaches. */
export const SET_STRATEGY = {
  plus1: 'countOn',
  plus2: 'countOn',
  doubles: 'doubles',
  doublesPlus1: 'doublesPlusOne',
  sumsTo10: 'tenFrame',
  plus10: 'addTen',
  plus9: 'addNine',
  bridge10: 'makeTen',
  all: 'pickTrick',
};

const big = (f) => Math.max(f.a, f.b);
const small = (f) => Math.min(f.a, f.b);

/** Whether a strategy works well for a fact. */
export function fits(strategy, f) {
  switch (strategy) {
    case 'countOn':
      return small(f) <= 2;
    case 'doubles':
      return f.a === f.b;
    case 'doublesPlusOne':
      return Math.abs(f.a - f.b) === 1;
    case 'tenFrame':
      return f.answer <= 10;
    case 'addTen':
      return big(f) === 10;
    case 'addNine':
      return f.a === 9 || f.b === 9;
    case 'makeTen':
      // With a 10 there is nothing to move: that's add ten.
      return f.answer > 10 && big(f) < 10;
    default:
      return false;
  }
}

/** The strategy a level teaches. */
export function levelStrategy(level) {
  return SET_STRATEGY[level.set] ?? 'pickTrick';
}

/**
 * The strategy a miss hint uses for a fact in a round: the round's own
 * strategy (or, on a bonus quest, whichever of its strategies fits) when it
 * fits the fact, else the best one in BEST_ORDER.
 */
export function hintStrategy(fact, level) {
  const own = level?.strategies ?? (level ? [levelStrategy(level)] : []);
  const fit = own.find((s) => s !== 'pickTrick' && fits(s, fact));
  return fit ?? BEST_ORDER.find((s) => fits(s, fact));
}

/**
 * Everything a hint (text and picture) needs for one fact.
 * `variant` picks the hint template in strategies.md.
 */
export function hintPlan(fact, strategy) {
  const { a, b, answer: sum } = fact;
  const plan = { strategy, a, b, sum, big: big(fact), small: small(fact), variant: 'hint' };
  switch (strategy) {
    case 'countOn': {
      const steps = [];
      for (let n = plan.big + 1; n <= sum; n++) steps.push(n);
      return { ...plan, variant: plan.small === 1 ? 'hint1' : 'hint2', hops: plan.small, steps: steps.join(', ') };
    }
    case 'doublesPlusOne':
      return { ...plan, double: plan.small * 2 };
    case 'addTen':
      // 10 + 10: the "other" number is the second 10.
      return { ...plan, other: a === 10 ? b : a };
    case 'addNine': {
      const other = a === 9 ? b : a;
      return { ...plan, other, ten: 10 + other };
    }
    case 'makeTen': {
      const move = 10 - plan.big;
      return { ...plan, move, rest: plan.small - move };
    }
    default:
      return plan;
  }
}

/** Fill a template like "Start at {big}." with a plan's numbers. */
export function fillTemplate(template, plan) {
  return template.replace(/\{(\w+)\}/g, (m, key) => (plan[key] != null ? String(plan[key]) : m));
}

/** The placeholders each hint variant may use (the story build checks these). */
export const TEMPLATE_KEYS = {
  countOn: { hint1: ['big', 'small', 'sum', 'steps'], hint2: ['big', 'small', 'sum', 'steps'] },
  doubles: { hint: ['a', 'b', 'sum'] },
  doublesPlusOne: { hint: ['small', 'big', 'double', 'sum'] },
  tenFrame: { hint: ['a', 'b', 'sum'] },
  addTen: { hint: ['other', 'sum'] },
  addNine: { hint: ['other', 'ten', 'sum'] },
  makeTen: { hint: ['big', 'small', 'move', 'rest', 'sum'] },
  pickTrick: {},
};

/**
 * The example facts each level's intro animates, by fact set. Levels 1 and 2
 * both count on: one hop on level 1, two on level 2.
 */
export const INTRO_EXAMPLES = {
  plus1: [[6, 1]],
  plus2: [[6, 2]],
  doubles: [
    [3, 3],
    [6, 6],
  ],
  doublesPlus1: [[6, 7]],
  sumsTo10: [[6, 3]],
  plus10: [[10, 4]],
  plus9: [[9, 6]],
  bridge10: [[8, 5]],
  all: [],
};

/**
 * The strategies.md line a level intro uses for its trick. Count on has one
 * for each level that uses it, since each hops a different amount.
 */
export const INTRO_KEYS = { plus1: 'intro1', plus2: 'intro2' };

export function introKey(level) {
  return INTRO_KEYS[level.set] ?? 'intro';
}

/**
 * What a round's intro animates: a list of { strategy, examples }. A level
 * (or quest 4's drawn set) shows its own strategy; quests 1–3 show each of
 * theirs.
 */
export function introDemo(round) {
  if (round.demo) return round.demo;
  return [{ strategy: levelStrategy(round), examples: INTRO_EXAMPLES[round.set] ?? [] }];
}

/**
 * The trick a round's intro names, from the strategy text (strategies.md):
 * { name, line }. Quests 1–3 join their strategies' names and card lines.
 */
export function introTrick(round, text) {
  if (round.strategies && round.demo) {
    return {
      name: round.strategies.map((s) => text[s].name).join(' & '),
      line: round.strategies.map((s) => text[s].card).join(' '),
    };
  }
  const s = levelStrategy(round);
  return { name: text[s].name, line: text[s][introKey(round)] };
}
