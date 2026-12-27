// Races: the levels and quest stops of the racing adventures. A race is 20
// answer rows, drawn like a flash-card round's 20 cards. Each row has three
// answers, one per lane, and the player steers into the right one. Place and
// trophy come from the number of misses alone. No DOM access here.

import { factSpeech, operation } from './facts.js';
import { CARDS_PER_ROUND } from './levels.js';
import { updateWeight } from './weights.js';

export const ROWS_PER_RACE = CARDS_PER_ROUND;
export const LANES = 3;
export const LANE_NAMES = ['Left', 'Middle', 'Right'];

/** Seconds a row takes to come down the road on a level (slow and steady). */
export const LEVEL_ROW_SECONDS = 12;

/** The trophies, best first. 1st, 2nd and 3rd place each earn one; 4th none. */
/** @type {('gold' | 'silver' | 'bronze')[]} */
export const TROPHIES = ['gold', 'silver', 'bronze'];
export const TROPHY_NAMES = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze' };
export const PLACE_NAMES = ['1st', '2nd', '3rd', '4th'];
export const PLACE_WORDS = ['first', 'second', 'third', 'fourth'];

/**
 * How long a row takes to reach the vehicle: 12 seconds on a level, and the
 * quest stop's card time (10, 6 or 3 seconds) on a bonus stop.
 * @param {{ seconds: number | null }} stop
 */
export function rowSeconds(stop) {
  return stop.seconds ?? LEVEL_ROW_SECONDS;
}

/** The place (1–4) for a number of misses: each miss lets one rival past. */
export function placeFor(misses) {
  return Math.min(4, Math.max(0, misses) + 1);
}

/**
 * The trophy for a number of misses: gold, silver, bronze, or null (4th place).
 * @param {number} misses
 * @returns {'gold' | 'silver' | 'bronze' | null}
 */
export function trophyFor(misses) {
  return TROPHIES[Math.max(0, misses)] ?? null;
}

/** 3 for gold, 2 for silver, 1 for bronze, 0 for none: ranks like stars. */
export function trophyRank(trophy) {
  const i = TROPHIES.indexOf(trophy);
  return i === -1 ? 0 : TROPHIES.length - i;
}

/**
 * A stop record's score, 0–3: its stars in a story adventure, or its best
 * trophy's rank in a racing adventure. Above 0 means the stop is passed.
 * @param {{ stars?: number, best?: any, trophy?: string | null, misses?: number | null, plays?: number } | null | undefined} rec
 */
export function stopScore(rec) {
  if (!rec) return 0;
  return rec.trophy !== undefined ? trophyRank(rec.trophy) : (rec.stars ?? 0);
}

/** Whether trophy a is better than trophy b. */
export function betterTrophy(a, b) {
  return trophyRank(a) > trophyRank(b);
}

/**
 * Two wrong answers: whole numbers from the range of the operation's answers
 * (2–20 in addition, 1–10 in subtraction), never the correct answer and never
 * the same as each other.
 * @param {string} op
 * @param {number} correct
 * @param {() => number} [rng]
 */
export function wrongAnswers(op, correct, rng = Math.random) {
  const [min, max] = operation(op).answers;
  const pool = [];
  for (let n = min; n <= max; n++) if (n !== correct) pool.push(n);
  const i = Math.floor(rng() * pool.length);
  const first = pool.splice(i, 1)[0];
  const second = pool[Math.floor(rng() * pool.length)];
  return [first, second];
}

/**
 * The lane (0–2) of each row's correct answer: random, but never the same
 * lane three rows in a row, so staying still can't win.
 * @param {number} count
 * @param {() => number} [rng]
 */
export function correctLanes(count, rng = Math.random) {
  const lanes = [];
  for (let i = 0; i < count; i++) {
    const blocked = i >= 2 && lanes[i - 1] === lanes[i - 2] ? lanes[i - 1] : -1;
    const open = [0, 1, 2].filter((l) => l !== blocked);
    lanes.push(open[Math.floor(rng() * open.length)]);
  }
  return lanes;
}

/**
 * One answer row.
 * @typedef {{ fact: import('./facts.js').Fact, lane: number, answers: number[] }} RaceRow
 */

/**
 * A race's rows from a deck of facts (built like a round's cards, see
 * buildDeck in round.js): the correct answer in its lane, two wrong ones in
 * the others.
 * @returns {RaceRow[]}
 */
export function buildRows(deck, rng = Math.random) {
  const lanes = correctLanes(deck.length, rng);
  return deck.map((fact, i) => {
    const wrong = wrongAnswers(fact.op, fact.answer, rng);
    const answers = [];
    for (let l = 0; l < LANES; l++) answers.push(l === lanes[i] ? fact.answer : wrong.shift());
    return { fact, lane: lanes[i], answers };
  });
}

/**
 * One answered row: the lane the vehicle was in when the row reached it.
 * @typedef {{ fact: any, lane: number, given: number, outcome: 'correct' | 'incorrect' }} RaceResult
 */

/** @param {RaceResult[]} results */
export function summarizeRace(results) {
  const missed = results.filter((r) => r.outcome !== 'correct');
  const misses = missed.length;
  const trophy = trophyFor(misses);
  return {
    race: true,
    total: results.length,
    correct: results.length - misses,
    incorrect: misses,
    timedOut: 0,
    avgMs: null, // answer time is not measured in races
    misses,
    place: placeFor(misses),
    trophy,
    stars: 0,
    passed: trophy !== null,
    missed,
  };
}

/**
 * A fact's extra-practice weight after a row. Races don't measure answer
 * time: a miss raises the weight and a correct answer lowers it.
 */
export function raceWeight(weight, outcome) {
  return updateWeight(weight, outcome, 0, Number.POSITIVE_INFINITY);
}

/** "7 plus 8. Left 15, middle 12, right 9.": what a screen reader hears when a row appears. */
export function rowSpeech(row) {
  const lanes = row.answers.map((n, l) => `${LANE_NAMES[l].toLowerCase()} ${n}`);
  return `${factSpeech(row.fact)}. ${lanes.join(', ').replace(/^./, (c) => c.toUpperCase())}.`;
}
