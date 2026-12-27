// Run with: npm test
// v4: races. Rows and answers, place and trophies, trophy records, extra
// practice, the v4 save upgrade, the racing story format, and the race
// music and sounds each racing adventure needs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'vitest';

import { ENGINES, SOUND_FLAVORS } from '../../src/audio/audio.js';
import { DRUMS, LEADS, PADS, BASSES, STINGS, compileTrack, trackSpec } from '../../src/audio/music.js';
import { allFacts, factSpeech, makeAdditionFact, makeSubtractionFact } from '../../src/game/facts.js';
import { LEVELS, levelsFor } from '../../src/game/levels.js';
import { QUEST_SECONDS, QUEST_STOPS, getStop } from '../../src/game/quests.js';
import {
  LANES,
  LEVEL_ROW_SECONDS,
  ROWS_PER_RACE,
  betterTrophy,
  buildRows,
  correctLanes,
  placeFor,
  raceWeight,
  rowSeconds,
  rowSpeech,
  stopScore,
  summarizeRace,
  trophyFor,
  wrongAnswers,
} from '../../src/game/race.js';
import { applyResult, buildDeck } from '../../src/game/round.js';
import { STORAGE_KEY, defaultAdventure, goldCount, isPassed, loadRecord, newSave } from '../../src/game/storage.js';
import { DEFAULT_WEIGHT } from '../../src/game/weights.js';
import { STORIES } from '../../src/story/stories.gen.js';
import { RACING_IDS, RACING_THEMES, THEMES, getTheme } from '../../src/themes/index.js';
import { trophyHTML } from '../../src/ui/art.js';
import { compileStory, parseStory } from '../../scripts/build-stories.mjs';

/** A seeded random generator, so the tests are repeatable. */
function seeded(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** A race's results with this many misses (the first rows missed). */
function raceOf(misses, total = ROWS_PER_RACE) {
  const facts = allFacts('add');
  return Array.from({ length: total }, (_, i) => ({
    fact: facts[i],
    lane: 0,
    given: i < misses ? -1 : facts[i].answer,
    outcome: /** @type {'correct' | 'incorrect'} */ (i < misses ? 'incorrect' : 'correct'),
  }));
}

// ---------------------------------------------------------------- rows

test('a race is 20 rows of 3 lanes; rows come down in 12 seconds on levels and the card time on bonus stops', () => {
  assert.equal(ROWS_PER_RACE, 20);
  assert.equal(LANES, 3);
  assert.equal(LEVEL_ROW_SECONDS, 12);
  for (const l of LEVELS) assert.equal(rowSeconds(l), 12);
  assert.deepEqual(QUEST_SECONDS, [10, 6, 3]);
  for (const s of QUEST_STOPS) assert.equal(rowSeconds(s), QUEST_SECONDS[s.stop - 1]);
});

test("wrong answers are whole numbers in the operation's range, never the correct one, never the same", () => {
  const rng = seeded(7);
  for (const [op, min, max] of /** @type {[string, number, number][]} */ ([
    ['add', 2, 20],
    ['sub', 1, 10],
  ])) {
    const seen = new Set();
    for (let correct = min; correct <= max; correct++) {
      for (let i = 0; i < 200; i++) {
        const [a, b] = wrongAnswers(op, correct, rng);
        for (const n of [a, b]) {
          assert.ok(Number.isInteger(n) && n >= min && n <= max, `${op} ${n}`);
          assert.notEqual(n, correct);
          seen.add(n);
        }
        assert.notEqual(a, b);
      }
    }
    assert.equal(seen.size, max - min + 1, `${op}: the whole range comes up`);
  }
});

test('a subtraction race draws minus facts and answers from 1 to 10', () => {
  for (const level of levelsFor('sub')) {
    const rows = buildRows(buildDeck(level, {}, seeded(level.num)), seeded(level.num + 20));
    assert.equal(rows.length, ROWS_PER_RACE);
    for (const row of rows) {
      assert.equal(row.fact.op, 'sub');
      assert.equal(row.answers[row.lane], row.fact.a - row.fact.b);
      assert.ok(row.answers.every((n) => n >= 1 && n <= 10));
      assert.equal(new Set(row.answers).size, 3);
    }
  }
});

test('the correct lane is random but never the same lane 3 rows in a row', () => {
  const rng = seeded(3);
  const seen = new Set();
  for (let run = 0; run < 200; run++) {
    const lanes = correctLanes(20, rng);
    assert.equal(lanes.length, 20);
    for (let i = 0; i < lanes.length; i++) {
      seen.add(lanes[i]);
      if (i >= 2) assert.ok(!(lanes[i] === lanes[i - 1] && lanes[i] === lanes[i - 2]), `run ${run} row ${i}`);
    }
  }
  assert.deepEqual([...seen].sort(), [0, 1, 2], 'every lane gets used');
});

test('rows hold the fact, its correct answer in its lane, and two wrong answers', () => {
  const level = levelsFor('add')[8];
  const deck = buildDeck(level, {}, seeded(5));
  const rows = buildRows(deck, seeded(9));
  assert.equal(rows.length, ROWS_PER_RACE, 'facts drawn exactly like a round of 20 cards');
  for (const [i, row] of rows.entries()) {
    assert.equal(row.fact, deck[i]);
    assert.equal(row.answers.length, 3);
    assert.equal(row.answers[row.lane], row.fact.answer);
    assert.equal(row.answers.filter((n) => n === row.fact.answer).length, 1);
    assert.equal(new Set(row.answers).size, 3);
  }
});

test('screen readers hear the equation and the answers left to right', () => {
  const row = { fact: makeAdditionFact(7, 8), lane: 0, answers: [15, 12, 9] };
  assert.equal(rowSpeech(row), '7 plus 8. Left 15, middle 12, right 9.');
  const minus = { fact: makeSubtractionFact(15, 8), lane: 1, answers: [4, 7, 10] };
  assert.equal(rowSpeech(minus), '15 minus 8. Left 4, middle 7, right 10.');
  assert.equal(factSpeech(minus.fact), '15 minus 8');
});

// ---------------------------------------------------------------- place and trophies

test('place comes from misses alone: 0 → 1st gold, 1 → 2nd silver, 2 → 3rd bronze, 3+ → 4th, no trophy', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 20].map(placeFor), [1, 2, 3, 4, 4, 4]);
  assert.deepEqual([0, 1, 2, 3, 7].map(trophyFor), ['gold', 'silver', 'bronze', null, null]);
  const gold = summarizeRace(raceOf(0));
  assert.deepEqual(
    {
      place: gold.place,
      trophy: gold.trophy,
      passed: gold.passed,
      correct: gold.correct,
      incorrect: gold.incorrect,
      timedOut: gold.timedOut,
      avgMs: gold.avgMs,
    },
    { place: 1, trophy: 'gold', passed: true, correct: 20, incorrect: 0, timedOut: 0, avgMs: null },
  );
  assert.equal(summarizeRace(raceOf(2)).trophy, 'bronze');
  const fourth = summarizeRace(raceOf(3));
  assert.equal(fourth.place, 4);
  assert.equal(fourth.trophy, null);
  assert.equal(fourth.passed, false, 'without a trophy the stop is not passed');
  assert.equal(fourth.missed.length, 3);
});

test('a race keeps its best trophy; any trophy passes and unlocks the next stop', () => {
  const adv = defaultAdventure();
  let info = applyResult(adv, LEVELS[0], summarizeRace(raceOf(4)));
  assert.deepEqual(adv.levels.add1, { trophy: null, misses: 4, plays: 1 });
  assert.equal(info.firstPass, false);
  assert.deepEqual(adv.unlocked, ['add1'], 'no trophy: the next stop stays locked');
  assert.ok(!isPassed(adv, LEVELS[0]));

  info = applyResult(adv, LEVELS[0], summarizeRace(raceOf(2)));
  assert.equal(info.firstPass, true);
  assert.equal(info.newBest, true);
  assert.equal(info.trophy, 'bronze');
  assert.deepEqual(adv.unlocked, ['add1', 'add2']);
  assert.ok(isPassed(adv, LEVELS[0]));

  info = applyResult(adv, LEVELS[0], summarizeRace(raceOf(0)));
  assert.equal(info.newBest, true);
  assert.equal(info.prevTrophy, 'bronze');
  info = applyResult(adv, LEVELS[0], summarizeRace(raceOf(5)));
  assert.equal(info.newBest, false);
  assert.deepEqual(adv.levels.add1, { trophy: 'gold', misses: 0, plays: 4 }, 'a worse result never replaces a better one');

  assert.equal(stopScore(adv.levels.add1), 3);
  assert.equal(stopScore({ stars: 2, best: null, plays: 1 }), 2);
  assert.ok(betterTrophy('silver', 'bronze') && betterTrophy('bronze', null) && !betterTrophy(null, 'bronze'));
  assert.equal(goldCount(adv), 1);
});

test('a bonus race stop unlocks the next stop in its quest', () => {
  const adv = defaultAdventure();
  const s1 = getStop('q1s1');
  applyResult(adv, s1, summarizeRace(raceOf(1)));
  assert.ok(adv.unlocked.includes('q1s2'));
  assert.equal(adv.levels.q1s1.trophy, 'silver');
});

test('races update the extra-practice weights with no slow rule', () => {
  const up = raceWeight(undefined, 'incorrect');
  assert.ok(up > DEFAULT_WEIGHT, 'a miss raises the weight');
  assert.ok(raceWeight(up, 'correct') < up, 'a correct answer lowers it');
  assert.equal(raceWeight(undefined, 'correct'), DEFAULT_WEIGHT, 'never below the default');
});

// ---------------------------------------------------------------- saves

test('a version 4 record upgrades to version 6 with the racing adventures, none started', () => {
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) };
  const v4 = newSave('owl', 'undersea');
  for (const id of RACING_IDS) delete v4.adventures[id];
  v4.adventures.undersea.levels.add1 = { stars: 2, best: { correct: 19, avgMs: 2100 }, plays: 3 };
  v4.adventures.undersea.unlocked = ['add1', 'add2'];
  storage.setItem(STORAGE_KEY, JSON.stringify({ version: 4, settings: { music: true, effects: true, muted: false }, slots: [v4, null, null, null] }));

  const rec = loadRecord(storage);
  assert.equal(rec.version, 6);
  const save = rec.slots[0];
  assert.deepEqual(
    Object.keys(save.adventures),
    THEMES.map((t) => t.id),
  );
  assert.deepEqual(save.adventures.undersea.levels.add1, { stars: 2, best: { correct: 19, avgMs: 2100 }, plays: 3 }, 'story progress is kept');
  for (const id of RACING_IDS) assert.deepEqual(save.adventures[id], defaultAdventure(), `${id}: not started`);
});

test('race records are cleaned up when loaded', () => {
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) };
  const save = newSave('fox', 'river');
  save.adventures.river.levels = {
    add1: { trophy: 'gold', misses: 0, plays: 2 },
    add2: { trophy: 'platinum', misses: -4, plays: 1 },
    add3: { stars: 3, plays: 1 },
  };
  storage.setItem(STORAGE_KEY, JSON.stringify({ version: 6, settings: {}, slots: [save, null, null, null] }));
  const levels = loadRecord(storage).slots[0].adventures.river.levels;
  assert.deepEqual(levels.add1, { trophy: 'gold', misses: 0, plays: 2 });
  assert.deepEqual(levels.add2, { trophy: null, misses: 0, plays: 1 }, 'unknown trophies are dropped');
  assert.deepEqual(levels.add3, { trophy: null, misses: null, plays: 1 }, 'stars mean nothing in a race');
});

// ---------------------------------------------------------------- adventures

test('every racing adventure has its vehicle, rivals, road, markers, engine and story', () => {
  for (const t of RACING_THEMES) {
    const where = `racing ${t.id}`;
    assert.equal(t.kind, 'racing');
    const r = t.race;
    assert.ok(r.vehicle.length > 100, `${where}: vehicle`);
    assert.equal(Object.keys(r.vehicles).length, 3, `${where}: three rival vehicles`);
    assert.ok(r.marker.length > 50, `${where}: answer marker`);
    for (const key of ['surface', 'edge', 'line', 'side']) assert.ok(/^(#[0-9a-f]{6}|rgba?\(.+\))$/i.test(r.road[key]), `${where}: road ${key}`);
    assert.ok(['dash', 'dots', 'wave', 'rails', undefined].includes(r.road.lineStyle), `${where}: line style`);
    assert.ok(r.road.scenery.length >= 2, `${where}: roadside scenery`);
    assert.ok(r.finish.startsWith('<svg'), `${where}: finish line`);
    assert.equal(r.podium.length, 3, `${where}: podium colors`);
    assert.ok(r.engine in ENGINES, `${where}: engine sound`);
    assert.ok(SOUND_FLAVORS.includes(t.sound));

    const s = STORIES[t.id];
    assert.equal(s.kind, 'racing');
    assert.equal(s.rivals.length, 3, `${where}: three rivals`);
    assert.deepEqual(new Set(s.rivals.map((x) => x.vehicle)), new Set(Object.keys(r.vehicles)), `${where}: one rival per vehicle`);
    for (const rival of s.rivals) {
      assert.ok(rival.pass.length >= 3 && rival.cheer.length >= 1, `${where}: ${rival.name}'s lines`);
    }
    assert.ok(t.goWord.length > 0);
  }
  assert.equal(new Set(RACING_THEMES.map((t) => t.race.engine)).size, 6, 'each vehicle has its own engine sound');
  assert.equal(new Set(RACING_THEMES.map((t) => t.sound)).size, 6, 'and its own sound flavor');
});

test('race loops: driving but light, about half the map volume, tempo building through the levels', () => {
  for (const t of RACING_THEMES) {
    const map = trackSpec(t.music, 'map');
    const races = LEVELS.map((l) => trackSpec(t.music, `race${l.num}`));
    for (const spec of races) {
      assert.ok(compileTrack(spec).length >= 8);
      assert.equal(spec.volume / map.volume, 0.5, `${t.id}: 50% of the map volume`);
      assert.ok(spec.drumLevel > 0, `${t.id}: a steady beat`);
      assert.equal(spec.bassPattern, 'bounce', `${t.id}: a bouncy bass`);
    }
    assert.equal(new Set(races.map((r) => r.melody)).size, 9, `${t.id}: each race has its own melody`);
    for (let i = 1; i < races.length; i++) assert.ok(races[i].bpm > races[i - 1].bpm, `${t.id}: tempo builds`);
    assert.ok(
      LEADS.includes(t.music.lead) && PADS.includes(t.music.pad) && BASSES.includes(t.music.bass) && DRUMS.includes(t.music.drums),
      `${t.id}: instruments`,
    );
  }
  assert.deepEqual(STINGS, ['pass', 'retry', 'gold', 'silver', 'bronze', 'fourth']);
});

test('trophy badges name their kind, so they are not told apart by color alone', () => {
  assert.match(trophyHTML('gold'), /t-gold.*#icon-ui-trophy-race/);
  assert.match(trophyHTML(null), /t-none.*#icon-ui-no-trophy/);
});

// ---------------------------------------------------------------- story files

const speedway = getTheme('speedway');
const raceStory = readFileSync(new URL('../../stories/speedway.md', import.meta.url), 'utf8');
const raceErrors = (text) => compileStory(parseStory(text, 'x.md'), speedway, 'x.md').errors;

test('a racing story builds, with its rivals', () => {
  assert.deepEqual(raceErrors(raceStory), []);
  const { story } = compileStory(parseStory(raceStory, 'x.md'), speedway, 'x.md');
  assert.deepEqual(
    story.rivals.map((r) => `${r.name} ${r.vehicle}`),
    ['Tilly dune-buggy', 'Gus go-kart', 'Hoot rally-car'],
  );
  assert.deepEqual(Object.keys(story.scenes.level1), ['intro', 'gold', 'silver', 'bronze', 'retry']);
});

test('the story build checks the racing format', () => {
  /** @type {[string, RegExp][]} */
  const cases = [
    [raceStory.replace('kind: racing\n', ''), /needs "kind: racing"/],
    [raceStory.replace(/silver: Second place! The car is purring now\. What a ride!\n/, ''), /"level1" needs a "silver:" line/],
    [
      raceStory.replace('gold: First place! The car runs like new, adventurer!', 'pass: First place! The car runs like new, adventurer!'),
      /"pass:" is for story adventures/,
    ],
    [raceStory.replace(/# Rivals[\s\S]*$/, ''), /missing scene "Rivals"/],
    [raceStory.replace(/## Hoot[\s\S]*$/, ''), /names 2 rivals \(needs exactly 3\)/],
    [raceStory.replace('vehicle: go-kart', 'vehicle: spaceship'), /unknown vehicle "spaceship" for Gus/],
    [raceStory.replace('vehicle: go-kart', 'vehicle: dune-buggy'), /a vehicle of their own/],
    [raceStory.replace('pass: Wave hello as I pass!\n', ''), /Gus has 2 "pass:" lines \(needs at least 3\)/],
    [raceStory.replace('cheer: You drove so well, friend!\n', ''), /Gus needs a "cheer:" line/],
    [raceStory.replace('pass: Zoom! Catch you later!', 'honk: Zoom! Catch you later!'), /expected "vehicle:", "pass:", "cheer:"/],
  ];
  for (const [text, pattern] of cases) {
    const errs = raceErrors(text);
    assert.ok(
      errs.some((e) => pattern.test(e)),
      `${pattern}: ${errs.join(' | ') || 'no errors'}`,
    );
  }
  const undersea = getTheme('undersea');
  const storyText = readFileSync(new URL('../../stories/undersea.md', import.meta.url), 'utf8');
  const errs = compileStory(parseStory(storyText.replace('adventure: undersea\n', 'adventure: undersea\nkind: racing\n'), 'x.md'), undersea, 'x.md').errors;
  assert.ok(errs.some((e) => /only for racing adventures/.test(e)));
});
