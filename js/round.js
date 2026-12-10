// Round building, scoring and progress bookkeeping. No DOM access here.

import { factsFor } from './facts.js';
import { CARDS_PER_ROUND, PASS_CORRECT, nextLevel, starsFor } from './levels.js';
import { DEFAULT_WEIGHT, pickWeighted } from './weights.js';

export function buildDeck(level, weights = {}, rng = Math.random) {
  const facts = factsFor(level.op, level.set);
  return pickWeighted(facts, (f) => weights[f.key] ?? DEFAULT_WEIGHT, CARDS_PER_ROUND, rng);
}

/**
 * @param {{fact, outcome: 'correct'|'incorrect'|'timeout', ms: number, given?: string}[]} results
 */
export function summarize(results) {
  const correct = results.filter((r) => r.outcome === 'correct');
  const incorrect = results.filter((r) => r.outcome === 'incorrect').length;
  const timedOut = results.filter((r) => r.outcome === 'timeout').length;
  const avgMs = correct.length
    ? correct.reduce((s, r) => s + r.ms, 0) / correct.length
    : null;
  return {
    total: results.length,
    correct: correct.length,
    incorrect,
    timedOut,
    avgMs,
    stars: starsFor(correct.length),
    passed: correct.length >= PASS_CORRECT,
    missed: results.filter((r) => r.outcome !== 'correct'),
  };
}

/** Personal best ranking: most correct, then faster average speed. */
export function isBetter(candidate, best) {
  if (!best) return candidate.correct > 0;
  if (candidate.correct !== best.correct) return candidate.correct > best.correct;
  if (candidate.avgMs == null) return false;
  if (best.avgMs == null) return true;
  return candidate.avgMs < best.avgMs;
}

/** Records a finished round into the progress object (mutates it). */
export function applyResult(progress, level, summary) {
  const rec = (progress.levels[level.id] ??= { stars: 0, best: null, plays: 0 });
  rec.plays += 1;

  const prevStars = rec.stars;
  rec.stars = Math.max(rec.stars, summary.stars);

  const prevBest = rec.best;
  const candidate = { correct: summary.correct, avgMs: summary.avgMs };
  const newBest = isBetter(candidate, prevBest);
  if (newBest) rec.best = candidate;

  let unlocked = null;
  const next = nextLevel(level.id);
  if (summary.passed && next && !progress.unlocked.includes(next.id)) {
    progress.unlocked.push(next.id);
    unlocked = next;
  }

  return { prevStars, prevBest, newBest, best: rec.best, unlocked, next };
}
