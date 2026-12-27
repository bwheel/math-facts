// Strategies: which one a level teaches, which one fits a fact, and the
// numbers a hint for that fact needs, for each operation. No DOM access here.
// The words the guide says live in stories/strategies.md (compiled into
// stories.gen.js).

import { operation } from './facts.js';

/** Each operation's tricks, in the order a hint picks them on the review level. */
export const BEST_ORDER = {
  add: ['countOn', 'doubles', 'doublesPlusOne', 'addTen', 'addNine', 'tenFrame', 'makeTen'],
  sub: ['countBack', 'countUp', 'thinkDoubles', 'thinkDoublesPlusOne', 'tensAndOnes', 'takeTen', 'frameTakeAway', 'stopAtTen'],
};

/** Each operation's tricks, in level order. */
export const TRICKS = {
  add: ['countOn', 'doubles', 'doublesPlusOne', 'tenFrame', 'addTen', 'addNine', 'makeTen'],
  sub: ['countBack', 'countUp', 'thinkDoubles', 'thinkDoublesPlusOne', 'frameTakeAway', 'tensAndOnes', 'takeTen', 'stopAtTen'],
};

/** What each operation's review level teaches: all of its tricks, mixed. */
export const PICK_TRICK = { add: 'pickTrick', sub: 'pickTrickSub' };
export const isPickTrick = (strategy) => Object.values(PICK_TRICK).includes(strategy);

export const STRATEGY_IDS = Object.keys(TRICKS).flatMap((op) => [...TRICKS[op], PICK_TRICK[op]]);

/** Each trick's icon: assets/icons/strategies/<name>.svg. */
export const TRICK_ICONS = {
  countOn: 'count-on',
  doubles: 'doubles',
  doublesPlusOne: 'doubles-plus-one',
  tenFrame: 'ten-frame',
  addTen: 'add-ten',
  addNine: 'add-nine',
  makeTen: 'make-ten',
  countBack: 'count-back',
  countUp: 'count-up',
  thinkDoubles: 'think-doubles',
  thinkDoublesPlusOne: 'think-doubles-plus-one',
  frameTakeAway: 'frame-take-away',
  tensAndOnes: 'tens-and-ones',
  takeTen: 'take-ten',
  stopAtTen: 'stop-at-ten',
};

/** The strategy each fact set teaches. A set not listed here is a review level. */
export const SET_STRATEGY = {
  add: {
    plus1: 'countOn',
    plus2: 'countOn',
    doubles: 'doubles',
    doublesPlus1: 'doublesPlusOne',
    sumsTo10: 'tenFrame',
    plus10: 'addTen',
    plus9: 'addNine',
    bridge10: 'makeTen',
  },
  sub: {
    minus1or2: 'countBack',
    close: 'countUp',
    halves: 'thinkDoubles',
    nearDoubles: 'thinkDoublesPlusOne',
    from10: 'frameTakeAway',
    tens: 'tensAndOnes',
    minus9: 'takeTen',
    backThrough10: 'stopAtTen',
  },
};

const big = (f) => Math.max(f.a, f.b);
const small = (f) => Math.min(f.a, f.b);

/** Whether a strategy works well for a fact of its operation. */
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
    case 'countBack':
      return f.b <= 2;
    case 'countUp':
      return f.answer <= 2;
    case 'thinkDoubles':
      return f.b === f.answer;
    case 'thinkDoublesPlusOne':
      return Math.abs(f.b - f.answer) === 1;
    case 'frameTakeAway':
      return f.a <= 10;
    case 'tensAndOnes':
      return f.b === 10 || f.answer === 10;
    case 'takeTen':
      return f.b === 9;
    case 'stopAtTen':
      // Taking away 10, or stopping right at 10, is tens and ones.
      return f.a > 10 && f.b !== 10 && f.answer !== 10;
    default:
      return false;
  }
}

/** The strategy a level teaches. */
export function levelStrategy(level) {
  return SET_STRATEGY[level.op][level.set] ?? PICK_TRICK[level.op];
}

/**
 * The strategy a miss hint uses for a fact in a round: the round's own
 * strategy (or, on a bonus quest, whichever of its strategies fits) when it
 * fits the fact, else the best one in BEST_ORDER.
 */
export function hintStrategy(fact, level) {
  const own = level.demo ? level.demo.map((d) => d.strategy) : [levelStrategy(level)];
  return own.find((s) => fits(s, fact)) ?? BEST_ORDER[fact.op].find((s) => fits(s, fact));
}

/** The whole numbers from `from` to `to`, up or down, as "8, 7". */
function countList(from, to) {
  const out = [];
  const step = from <= to ? 1 : -1;
  for (let n = from; n !== to + step; n += step) out.push(n);
  return out.join(', ');
}

/**
 * Everything a hint (text and picture) needs for one fact.
 * `variant` picks the hint template in strategies.md.
 */
export function hintPlan(fact, strategy) {
  const { op, a, b, answer } = fact;
  const plan = { strategy, op, a, b, answer, variant: 'hint' };
  return op === 'sub' ? subtractionPlan(plan) : additionPlan({ ...plan, sum: answer, big: big(fact), small: small(fact) });
}

function additionPlan(plan) {
  const { a, b, sum } = plan;
  switch (plan.strategy) {
    case 'countOn':
      return { ...plan, variant: plan.small === 1 ? 'hint1' : 'hint2', hops: plan.small, steps: countList(plan.big + 1, sum) };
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

function subtractionPlan(plan) {
  const { a, b, answer } = plan;
  switch (plan.strategy) {
    case 'countBack':
      return { ...plan, variant: b === 1 ? 'hint1' : 'hint2', hops: b, steps: countList(a - 1, answer) };
    case 'countUp':
      return { ...plan, hops: answer, steps: countList(b + 1, a) };
    case 'thinkDoublesPlusOne': {
      const half = Math.min(b, answer);
      return { ...plan, small: half, double: half * 2 };
    }
    case 'tensAndOnes':
      // 20 − 10 is both: the ten is taken away.
      return { ...plan, variant: b === 10 ? 'hintTen' : 'hintOnes', ones: a - 10 };
    case 'takeTen':
      return { ...plan, less: a - 10 };
    case 'stopAtTen':
      return { ...plan, ones: a - 10, rest: b - (a - 10) };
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
  countBack: { hint1: ['a', 'b', 'answer', 'steps'], hint2: ['a', 'b', 'answer', 'steps'] },
  countUp: { hint: ['a', 'b', 'answer', 'steps'] },
  thinkDoubles: { hint: ['a', 'b', 'answer'] },
  thinkDoublesPlusOne: { hint: ['a', 'b', 'answer', 'small', 'double'] },
  frameTakeAway: { hint: ['a', 'b', 'answer'] },
  tensAndOnes: { hintTen: ['a', 'b', 'answer', 'ones'], hintOnes: ['a', 'b', 'answer', 'ones'] },
  takeTen: { hint: ['a', 'b', 'answer', 'less'] },
  stopAtTen: { hint: ['a', 'b', 'answer', 'ones', 'rest'] },
  pickTrickSub: {},
};

/**
 * The example facts each level's intro animates, by fact set. Addition levels
 * 1 and 2 both count on: one hop on level 1, two on level 2.
 */
export const INTRO_EXAMPLES = {
  add: {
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
  },
  sub: {
    minus1or2: [
      [7, 1],
      [9, 2],
    ],
    close: [[11, 9]],
    halves: [
      [6, 3],
      [12, 6],
    ],
    nearDoubles: [[13, 6]],
    from10: [[8, 3]],
    tens: [
      [14, 10],
      [14, 4],
    ],
    minus9: [[15, 9]],
    backThrough10: [[13, 5]],
    all: [],
  },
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
 * What a round's intro animates: a list of { strategy, facts }. A level
 * (or quest 4's drawn set) shows its own strategy; quests 1–3 show each of
 * theirs.
 */
export function introDemo(round) {
  const parts = round.demo ?? [{ strategy: levelStrategy(round), examples: INTRO_EXAMPLES[round.op][round.set] ?? [] }];
  const { make } = operation(round.op);
  return parts.map(({ strategy, examples }) => ({ strategy, facts: examples.map(([a, b]) => make(a, b)) }));
}

/**
 * The trick a round's intro names, from the strategy text (strategies.md):
 * { name, line }. Quests 1–3 join their strategies' names and card lines.
 */
export function introTrick(round, text) {
  if (round.demo) {
    return {
      name: round.demo.map((d) => text[d.strategy].name).join(' & '),
      line: round.demo.map((d) => text[d.strategy].card).join(' '),
    };
  }
  const s = levelStrategy(round);
  return { name: text[s].name, line: text[s][introKey(round)] };
}
