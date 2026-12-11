// Per-fact weights for extra practice on missed facts.

export const DEFAULT_WEIGHT = 1;
export const MAX_WEIGHT = 8;
const MISS_BUMP = 2;
const SLOW_BUMP = 0.5;

const round2 = (n) => Math.round(n * 100) / 100;

/**
 * @param {number} weight current weight
 * @param {'correct'|'incorrect'|'timeout'} outcome
 * @param {number} elapsedMs time used on the card
 * @param {number} slowMs a correct answer slower than this counts as slow (see slowAfterMs in levels.js)
 */
export function updateWeight(weight = DEFAULT_WEIGHT, outcome, elapsedMs, slowMs) {
  if (outcome !== 'correct') return Math.min(MAX_WEIGHT, weight + MISS_BUMP);
  if (elapsedMs > slowMs) return Math.min(MAX_WEIGHT, round2(weight + SLOW_BUMP));
  // Correct and fast: halve the distance back to the default.
  const next = round2(DEFAULT_WEIGHT + (weight - DEFAULT_WEIGHT) / 2);
  return next < DEFAULT_WEIGHT + 0.1 ? DEFAULT_WEIGHT : next;
}

/** Weighted random sample without replacement. */
export function pickWeighted(items, weightOf, count, rng = Math.random) {
  const pool = items.slice();
  const ws = pool.map((it) => Math.max(0.01, weightOf(it)));
  const out = [];
  const n = Math.min(count, pool.length);
  while (out.length < n) {
    const total = ws.reduce((s, w) => s + w, 0);
    let r = rng() * total;
    let i = 0;
    for (; i < pool.length - 1; i++) {
      r -= ws[i];
      if (r < 0) break;
    }
    out.push(pool[i]);
    pool.splice(i, 1);
    ws.splice(i, 1);
  }
  return out;
}
