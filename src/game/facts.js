// Fact generation. Each operation registers all of its facts plus named fact
// sets (one per level), so subtraction, multiplication and division can be
// added later as new entries.

export function makeAdditionFact(a, b) {
  return { key: `${a}+${b}`, op: 'add', a, b, symbol: '+', answer: a + b };
}

const ADDITION_MAX = 10;

/** Every addition fact: 1–10 + 1–10, 100 facts, no zeros. */
export function additionFacts() {
  const facts = [];
  for (let a = 1; a <= ADDITION_MAX; a++) {
    for (let b = 1; b <= ADDITION_MAX; b++) facts.push(makeAdditionFact(a, b));
  }
  return facts;
}

// One set per level, each for one addition strategy, in the usual order for
// learning them, plus the bonus quests' sets that join two of them. Sets
// overlap where strategies overlap (1+1 is in plus1, doubles and sumsTo10).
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

const OPERATIONS = {
  add: { all: additionFacts, sets: ADDITION_SETS },
};

const cache = new Map();

function operation(op) {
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
