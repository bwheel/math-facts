// Encouraging phrases drawn from shuffled bags, so they don't repeat until
// the bag runs out and never repeat back to back across refills.

/** Phrases that work in every theme. Each theme adds a few of its own. */
export const SHARED_PHRASES = {
  correct: ['Awesome!', "You're on a roll!", 'Great job!', 'Super!', 'Wow!', 'Way to go!'],
  miss: ['Nice try!', "You've got this!", 'Almost!', 'Good effort!', 'Next one!'],
};

/** The shared phrases plus the theme's own. */
/** @typedef {Record<string, string[]>} PhraseLists Phrase lists by kind (correct, miss, ...). */

/** @returns {PhraseLists} */
export function phrasesFor(theme) {
  /** @type {PhraseLists} */
  const lists = {};
  for (const kind of Object.keys(SHARED_PHRASES)) {
    lists[kind] = [...new Set([...SHARED_PHRASES[kind], ...(theme?.phrases?.[kind] ?? [])])];
  }
  return lists;
}

function shuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * @param {PhraseLists} [lists]
 * @param {() => number} [rng]
 */
export function createPhrasePicker(lists = SHARED_PHRASES, rng = Math.random) {
  const bags = {};
  const last = {};
  return function next(kind) {
    const list = lists[kind];
    if (!bags[kind] || bags[kind].length === 0) {
      const bag = shuffle(list, rng);
      if (bag.length > 1 && bag[bag.length - 1] === last[kind]) {
        [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
      }
      bags[kind] = bag;
    }
    const phrase = bags[kind].pop();
    last[kind] = phrase;
    return phrase;
  };
}

export const STREAK_MILESTONES = {
  3: '3 in a row!',
  5: '5 in a row!',
  10: '10 in a row!',
};
