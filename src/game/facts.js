// The facts. Each operation registers its facts, its named fact sets (one per
// level, plus the bonus quests'), and how it is written and spoken.
// Multiplication and division can be added later as new entries.

/**
 * One fact. `a` and `b` are the numbers in the order they are shown.
 * @typedef {{ key: string, op: string, a: number, b: number, symbol: string, answer: number }} Fact
 */

const MAX = 10;

/** @returns {Fact} */
export function makeAdditionFact(a, b) {
  return { key: `${a}+${b}`, op: 'add', a, b, symbol: '+', answer: a + b };
}

/** @returns {Fact} */
export function makeSubtractionFact(a, b) {
  // Shown with a true minus sign; the key (saved with the weights) has a plain hyphen.
  return { key: `${a}-${b}`, op: 'sub', a, b, symbol: '−', answer: a - b };
}

/** Every addition fact: 1–10 + 1–10, 100 facts, no zeros. */
export function additionFacts() {
  const facts = [];
  for (let a = 1; a <= MAX; a++) {
    for (let b = 1; b <= MAX; b++) facts.push(makeAdditionFact(a, b));
  }
  return facts;
}

/**
 * Every subtraction fact: the addition facts turned around, 100 facts. The
 * number taken away and the answer are 1–10, the starting number 2–20.
 */
export function subtractionFacts() {
  return additionFacts().map((f) => makeSubtractionFact(f.answer, f.b));
}

// One set per level, each for one strategy, in the usual order for learning
// them, plus the bonus quests' sets that join two of them. Sets overlap where
// strategies overlap (1+1 is in plus1, doubles and sumsTo10).
const has = (f, n) => f.a === n || f.b === n;
export const ADDITION_SETS = {
  plus1: (f) => has(f, 1), // count on 1: 19 facts
  plus2: (f) => has(f, 2), // count on 2: 19 facts
  doubles: (f) => f.a === f.b, // 10 facts
  doublesPlus1: (f) => Math.abs(f.a - f.b) === 1, // 18 facts
  sumsTo10: (f) => f.answer <= 10, // 45 facts
  plus10: (f) => has(f, 10), // 19 facts
  plus9: (f) => has(f, 9), // 19 facts
  bridge10: (f) => f.answer > 10, // crossing ten: 55 facts
  all: () => true, // 100 facts
  // Bonus quest sets: two level sets together.
  plus1or2: (f) => has(f, 1) || has(f, 2), // 36 facts
  doublesAll: (f) => Math.abs(f.a - f.b) <= 1, // doubles and doubles plus one: 28 facts
  plus9or10: (f) => has(f, 9) || has(f, 10), // 36 facts
};

export const SUBTRACTION_SETS = {
  minus1or2: (f) => f.b <= 2, // count back: 20 facts
  close: (f) => f.answer <= 2, // count up: 20 facts
  halves: (f) => f.b === f.answer, // 10 facts
  nearDoubles: (f) => Math.abs(f.b - f.answer) === 1, // 18 facts
  from10: (f) => f.a <= 10, // starts at 10 or less: 45 facts
  tens: (f) => f.b === 10 || f.answer === 10, // 19 facts
  minus9: (f) => f.b === 9, // 10 facts
  backThrough10: (f) => f.a > 10, // starts above 10: 55 facts
  all: () => true, // 100 facts
  // Bonus quest sets: two level sets together.
  minus1or2orClose: (f) => f.b <= 2 || f.answer <= 2, // 36 facts
  halvesAll: (f) => Math.abs(f.b - f.answer) <= 1, // halves and near doubles: 28 facts
  tensOr9: (f) => f.b >= 9 || f.answer === 10, // tens and minus 9: 28 facts
};

/** `word` is how the symbol is spoken; `answers` is the range of the operation's answers. */
const OPERATIONS = {
  add: { name: 'Addition', word: 'plus', answers: [2, 20], make: makeAdditionFact, all: additionFacts, sets: ADDITION_SETS },
  sub: { name: 'Subtraction', word: 'minus', answers: [1, 10], make: makeSubtractionFact, all: subtractionFacts, sets: SUBTRACTION_SETS },
};

/** The operation ids, as an adventure's `op` names them. */
export const OPS = Object.keys(OPERATIONS);

const cache = new Map();

/** An operation's name, spoken word, answer range and facts. */
export function operation(op) {
  const o = OPERATIONS[op];
  if (!o) throw new Error(`Unknown operation: ${op}`);
  return o;
}

/** Every fact for an operation. */
export function allFacts(op) {
  const id = `${op}:*`;
  if (!cache.has(id)) cache.set(id, operation(op).all());
  return cache.get(id);
}

/** The facts in one named set of an operation. */
export function factsFor(op, set) {
  const id = `${op}:${set}`;
  if (!cache.has(id)) {
    const test = operation(op).sets[set];
    if (!test) throw new Error(`Unknown ${op} fact set: ${set}`);
    cache.set(id, allFacts(op).filter(test));
  }
  return cache.get(id);
}

/** "15 − 8": a fact's problem as it is shown. */
export const factText = (f) => `${f.a} ${f.symbol} ${f.b}`;

/** "15 minus 8": a fact's problem as a screen reader hears it. */
export const factSpeech = (f) => `${f.a} ${operation(f.op).word} ${f.b}`;
