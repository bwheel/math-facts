// Round building, scoring and progress bookkeeping. No DOM access here.

import { factsFor } from './facts.js';
import { CARDS_PER_ROUND, PASS_CORRECT, nextLevel, starsFor } from './levels.js';
import { nextQuestStop, questOpenedBy, stopsOf } from './quests.js';
import { betterTrophy, stopScore } from './race.js';
import { DEFAULT_WEIGHT, pickWeighted } from './weights.js';

/**
 * A round's 20 cards. A set of 20 or more facts never repeats a fact. A
 * smaller set shows every fact, then the extra-practice weights pick which
 * facts get another showing to fill the round, and no fact comes up twice in
 * a row.
 */
export function buildDeck(level, weights = {}, rng = Math.random) {
  const facts = factsFor(level.op, level.set);
  const weightOf = (f) => weights[f.key] ?? DEFAULT_WEIGHT;
  if (facts.length >= CARDS_PER_ROUND) return pickWeighted(facts, weightOf, CARDS_PER_ROUND, rng);

  const counts = new Map(facts.map((f) => [f, 0]));
  let left = CARDS_PER_ROUND;
  while (left >= facts.length) {
    for (const f of facts) counts.set(f, counts.get(f) + 1);
    left -= facts.length;
  }
  for (const f of pickWeighted(facts, weightOf, left, rng)) counts.set(f, counts.get(f) + 1);
  return spreadOut(counts, rng);
}

/**
 * Deals cards (fact -> how many) in a random order with no fact twice in a
 * row. A fact that would otherwise be left with too many cards to spread out
 * goes first.
 */
function spreadOut(counts, rng) {
  const deck = [];
  let remaining = [...counts.values()].reduce((s, n) => s + n, 0);
  let prev = null;
  while (remaining > 0) {
    const open = [...counts].filter(([f, n]) => n > 0 && f !== prev);
    const forced = open.find(([, n]) => n * 2 > remaining);
    let fact;
    if (forced) fact = forced[0];
    else {
      const total = open.reduce((s, [, n]) => s + n, 0);
      let r = rng() * total;
      fact = open[open.length - 1][0];
      for (const [f, n] of open) {
        r -= n;
        if (r < 0) {
          fact = f;
          break;
        }
      }
    }
    deck.push(fact);
    counts.set(fact, counts.get(fact) - 1);
    remaining--;
    prev = fact;
  }
  return deck;
}

/**
 * One answered card.
 * @typedef {{ fact: any, outcome: 'correct' | 'incorrect' | 'timeout', ms: number, given?: string }} RoundResult
 */

/** @param {RoundResult[]} results */
export function summarize(results) {
  const correct = results.filter((r) => r.outcome === 'correct');
  const incorrect = results.filter((r) => r.outcome === 'incorrect').length;
  const timedOut = results.filter((r) => r.outcome === 'timeout').length;
  const avgMs = correct.length ? correct.reduce((s, r) => s + r.ms, 0) / correct.length : null;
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

/**
 * Records a finished round or race (a level or a quest stop) into one
 * adventure's progress (mutates it). A story adventure keeps the best stars
 * and personal best; a racing adventure keeps the best trophy and its miss
 * count (summary.race, see summarizeRace in race.js).
 */
export function applyResult(progress, level, summary) {
  const race = summary.race === true;
  progress.levels[level.id] ??= race ? { trophy: null, misses: null, plays: 0 } : { stars: 0, best: null, plays: 0 };
  const rec = progress.levels[level.id];
  rec.plays += 1;

  const wasPassed = stopScore(rec) > 0;
  const prevStars = rec.stars ?? 0;
  const prevBest = rec.best ?? null;
  const prevTrophy = rec.trophy ?? null;
  let newBest;
  if (race) {
    // A race's best is its best trophy: place comes from misses alone.
    newBest = betterTrophy(summary.trophy, rec.trophy);
    if (newBest || (summary.trophy === rec.trophy && (rec.misses == null || summary.misses < rec.misses))) {
      rec.trophy = summary.trophy;
      rec.misses = summary.misses;
    }
  } else {
    rec.stars = Math.max(rec.stars, summary.stars);
    newBest = isBetter({ correct: summary.correct, avgMs: summary.avgMs }, prevBest);
    if (newBest) rec.best = { correct: summary.correct, avgMs: summary.avgMs };
  }

  const unlock = (stop) => {
    if (progress.unlocked.includes(stop.id)) return false;
    progress.unlocked.push(stop.id);
    return true;
  };

  let unlocked = null;
  let quest = null; // the bonus quest this pass opened
  const next = level.kind === 'quest' ? nextQuestStop(level.id) : nextLevel(level.id);
  if (summary.passed && level.kind === 'quest') {
    if (next && unlock(next)) unlocked = next;
  } else if (summary.passed) {
    // Unlock the next level, and any passed levels after it up to the first
    // one not passed yet (an upgraded record can have stars further along).
    for (let n = next; n; n = nextLevel(n.id)) {
      if (unlock(n)) unlocked ??= n;
      if (!(stopScore(progress.levels[n.id]) > 0)) break;
    }
    const q = questOpenedBy(level.id);
    if (q && unlock(stopsOf(q.num)[0])) quest = q;
  }

  const firstPass = summary.passed && !wasPassed;
  return { prevStars, prevBest, prevTrophy, newBest, best: rec.best ?? null, trophy: rec.trophy ?? null, unlocked, quest, next, firstPass };
}
