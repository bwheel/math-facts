// Run with: npm test
import assert from 'node:assert/strict';
import { test } from 'vitest';

import { additionFacts, allFacts, factSpeech, factText, factsFor, makeAdditionFact as fact, subtractionFacts } from '../../src/game/facts.js';
import { CARDS_PER_ROUND, LEVELS, PASS_CORRECT, STORY_SLOW_MS, levelsFor, nextLevel, slowAfterMs, starsFor } from '../../src/game/levels.js';
import { SOUND_FLAVORS } from '../../src/audio/audio.js';
import { SHARED_PHRASES, createPhrasePicker, phrasesFor } from '../../src/story/phrases.js';
import { applyResult, buildDeck, isBetter, summarize } from '../../src/game/round.js';
import {
  ALL_STOPS,
  RECORD_VERSION,
  SCENE_IDS,
  STORAGE_KEY,
  TOTAL_STOPS,
  bonusPassed,
  defaultAdventure,
  defaultRecord,
  firstUnpassed,
  loadRecord,
  newSave,
  questDone,
  questFrontier,
  resetAdventure,
  savePercent,
  saveRecord,
  stopsPassed,
} from '../../src/game/storage.js';
import {
  QUESTS,
  QUEST_GROUPS,
  QUEST_SECONDS,
  QUEST_STOPS,
  drawRandomLevel,
  getRound,
  getStop,
  nextQuestStop,
  questOpenedBy,
  questRound,
  stopsOf,
} from '../../src/game/quests.js';
import { PRESETS, SLOT_COUNT, getPreset, takenPresets } from '../../src/game/saves.js';
import { hintStrategy, introDemo } from '../../src/game/strategies.js';
import { AVATAR_IDS } from '../../src/ui/avatars.js';
import { DEFAULT_THEME_ID, RACING_IDS, RACING_THEMES, STORY_THEMES, THEMES, THEME_IDS, getTheme, isRacing, stopFor } from '../../src/themes/index.js';
import { DEFAULT_WEIGHT, MAX_WEIGHT, pickWeighted, updateWeight } from '../../src/game/weights.js';

function seeded(seed = 1) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function memoryStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    _map: m,
  };
}

test('all addition facts are 1–10 + 1–10: 100 facts, no zeros, max 10+10', () => {
  const f = additionFacts();
  assert.equal(f.length, 100);
  assert.ok(f.every((x) => x.a >= 1 && x.a <= 10 && x.b >= 1 && x.b <= 10));
  assert.equal(Math.max(...f.map((x) => x.answer)), 20);
  assert.equal(new Set(f.map((x) => x.key)).size, 100);
  assert.equal(allFacts('add').length, 100);
});

test('order matters: 3+5 and 5+3 are distinct facts', () => {
  const keys = allFacts('add').map((x) => x.key);
  assert.ok(keys.includes('3+5') && keys.includes('5+3'));
});

const keysOf = (set, op = 'add') => factsFor(op, set).map((f) => f.key);
const ADD = levelsFor('add');
const SUB = levelsFor('sub');

test('addition fact sets match the spec', () => {
  const sizes = Object.fromEntries(ADD.map((l) => [l.set, keysOf(l.set).length]));
  assert.deepEqual(sizes, {
    plus1: 19,
    plus2: 19,
    doubles: 10,
    doublesPlus1: 18,
    sumsTo10: 45,
    plus10: 19,
    plus9: 19,
    bridge10: 55,
    all: 100,
  });

  for (const k of ['4+1', '1+7', '10+1', '1+1']) assert.ok(keysOf('plus1').includes(k), k);
  for (const k of ['5+2', '2+8', '10+2', '1+2']) assert.ok(keysOf('plus2').includes(k), k);
  assert.ok(!keysOf('plus2').includes('3+3'));
  for (const k of ['3+3', '6+6', '9+9']) assert.ok(keysOf('doubles').includes(k), k);
  assert.ok(!keysOf('doubles').includes('6+7'));
  for (const k of ['6+7', '9+8', '4+5', '10+9']) assert.ok(keysOf('doublesPlus1').includes(k), k);
  assert.ok(!keysOf('doublesPlus1').includes('6+6') && !keysOf('doublesPlus1').includes('6+8'));
  assert.ok(factsFor('add', 'sumsTo10').every((f) => f.answer <= 10));
  for (const k of ['4+5', '6+3', '7+3']) assert.ok(keysOf('sumsTo10').includes(k), k);
  for (const k of ['10+4', '3+10', '10+8']) assert.ok(keysOf('plus10').includes(k), k);
  for (const k of ['9+6', '3+9', '9+9']) assert.ok(keysOf('plus9').includes(k), k);
  assert.ok(!keysOf('plus9').includes('8+8'));
  assert.ok(factsFor('add', 'bridge10').every((f) => f.answer > 10));
  for (const k of ['7+5', '8+6', '9+4']) assert.ok(keysOf('bridge10').includes(k), k);

  // Sets overlap where strategies overlap.
  for (const set of ['plus1', 'doubles', 'sumsTo10']) assert.ok(keysOf(set).includes('1+1'), set);
  for (const set of ['doublesPlus1', 'plus10', 'plus9', 'bridge10', 'all']) assert.ok(keysOf(set).includes('9+10'), set);
  assert.throws(() => factsFor('add', 'nope'));
});

test('subtraction facts are the addition facts turned around: 100 facts, no zeros, answers 1–10', () => {
  const f = subtractionFacts();
  assert.equal(new Set(f.map((x) => x.key)).size, 100);
  assert.ok(f.every((x) => x.a - x.b === x.answer && x.answer >= 1 && x.answer <= 10 && x.b >= 1 && x.b <= 10));
  assert.equal(Math.min(...f.map((x) => x.a)), 2);
  assert.equal(Math.max(...f.map((x) => x.a)), 20);
  const sums = new Set(additionFacts().map((x) => `${x.answer}-${x.b}`));
  assert.ok(f.every((x) => sums.has(x.key)));
  const fifteen = f.find((x) => x.key === '15-8');
  assert.equal(factText(fifteen), '15 − 8', 'a true minus sign, not a hyphen');
  assert.equal(factSpeech(fifteen), '15 minus 8');
  assert.ok(f.some((x) => x.key === '8-3') && f.some((x) => x.key === '8-5'), 'order matters');
});

test('subtraction fact sets match the spec', () => {
  assert.deepEqual(
    SUB.map((l) => [l.num, l.set, l.name, l.chip, keysOf(l.set, 'sub').length]),
    [
      [1, 'minus1or2', 'Minus 1 and 2', '−1 −2', 20],
      [2, 'close', 'Close Numbers', 'Close', 20],
      [3, 'halves', 'Halves', 'Halves', 10],
      [4, 'nearDoubles', 'Near Doubles', 'Near Doubles', 18],
      [5, 'from10', 'From 10 or Less', '≤ 10', 45],
      [6, 'tens', 'Tens', 'Tens', 19],
      [7, 'minus9', 'Minus 9', '−9', 10],
      [8, 'backThrough10', 'Back Through Ten', '> 10', 55],
      [9, 'all', 'All Mixed', 'All', 100],
    ],
  );
  const examples = {
    minus1or2: ['7-1', '9-2', '12-2'],
    close: ['9-8', '11-9', '6-4'],
    halves: ['6-3', '12-6', '18-9'],
    nearDoubles: ['13-6', '13-7', '9-4'],
    from10: ['8-3', '10-6', '5-4'],
    tens: ['14-10', '14-4', '20-10'],
    minus9: ['15-9', '12-9', '18-9'],
    backThrough10: ['13-5', '15-8', '12-4', '18-9'],
  };
  for (const [set, keys] of Object.entries(examples)) for (const k of keys) assert.ok(keysOf(set, 'sub').includes(k), `${set} ${k}`);
  assert.deepEqual(
    QUEST_GROUPS.sub.map((q) => [q.chip, q.set && keysOf(q.set, 'sub').length]),
    [
      ['−1 −2 & Close', 36],
      ['Halves & Near', 28],
      ['Tens & −9', 28],
      ['Random', null],
    ],
  );
  // Each joined quest set is exactly its two level sets together.
  for (const [set, a, b] of [
    ['minus1or2orClose', 'minus1or2', 'close'],
    ['halvesAll', 'halves', 'nearDoubles'],
    ['tensOr9', 'tens', 'minus9'],
  ]) {
    assert.deepEqual(keysOf(set, 'sub').sort(), [...new Set([...keysOf(a, 'sub'), ...keysOf(b, 'sub')])].sort(), set);
  }
});

test('six adventures practice each operation, three story and three racing', () => {
  const ids = (list, op) => list.filter((t) => t.op === op).map((t) => t.id);
  assert.deepEqual(ids(STORY_THEMES, 'add'), ['undersea', 'rainbow', 'construction']);
  assert.deepEqual(ids(STORY_THEMES, 'sub'), ['space', 'dinosaurs', 'jungle']);
  assert.deepEqual(ids(RACING_THEMES, 'add'), ['speedway', 'park', 'railway']);
  assert.deepEqual(ids(RACING_THEMES, 'sub'), ['river', 'slopes', 'balloon']);
});

test('nine untimed story levels, one strategy each', () => {
  assert.deepEqual(
    ADD.map((l) => l.set),
    ['plus1', 'plus2', 'doubles', 'doublesPlus1', 'sumsTo10', 'plus10', 'plus9', 'bridge10', 'all'],
  );
  assert.deepEqual(
    ADD.map((l) => l.chip),
    ['+1', '+2', 'Doubles', 'Doubles +1', '≤ 10', '+10', '+9', '> 10', 'All'],
  );
  assert.ok(
    [...ADD, ...SUB].every((l) => l.name),
    'every level has a name',
  );
  assert.ok(LEVELS.every((l) => l.kind === 'level' && l.seconds === null));
  assert.equal(CARDS_PER_ROUND, 20);
  assert.equal(PASS_CORRECT, 18);
  assert.equal(nextLevel('add9'), null);
  assert.equal(nextLevel('add1').id, 'add2');
});

test('stars: 18 → 1, 19 → 2, 20 → 3, below 18 → 0', () => {
  assert.equal(starsFor(17), 0);
  assert.equal(starsFor(18), 1);
  assert.equal(starsFor(19), 2);
  assert.equal(starsFor(20), 3);
});

test("a deck is 20 facts from the level's set; big sets never repeat", () => {
  for (const lvl of [...ADD, ...SUB]) {
    const pool = factsFor(lvl.op, lvl.set);
    const keys = new Set(pool.map((f) => f.key));
    for (let seed = 1; seed <= 30; seed++) {
      const deck = buildDeck(lvl, {}, seeded(seed * 31 + lvl.index));
      assert.equal(deck.length, 20);
      assert.ok(deck.every((f) => keys.has(f.key)));
      const counts = new Map();
      for (const f of deck) counts.set(f.key, (counts.get(f.key) ?? 0) + 1);
      if (pool.length >= 20) {
        assert.equal(counts.size, 20, `${lvl.id}: no repeats`);
      } else {
        assert.equal(counts.size, pool.length, `${lvl.id}: every fact comes up`);
        assert.ok(
          [...counts.values()].every((n) => n <= 2),
          `${lvl.id}: at most twice`,
        );
        for (let i = 1; i < deck.length; i++) assert.notEqual(deck[i].key, deck[i - 1].key, `${lvl.id}: never twice in a row`);
      }
    }
  }
  const doubles = ADD.find((l) => l.set === 'doubles');
  const deck = buildDeck(doubles, {}, seeded(5));
  for (const f of factsFor('add', 'doubles')) assert.equal(deck.filter((x) => x === f).length, 2, 'in Doubles every fact comes up twice');
});

test('in a small set, the weights pick which facts come up twice', () => {
  const plus1 = ADD[0];
  const rng = seeded(9);
  let heavy = 0;
  let light = 0;
  const twice = (deck, key) => deck.filter((f) => f.key === key).length === 2;
  for (let i = 0; i < 1000; i++) {
    const deck = buildDeck(plus1, { '7+1': MAX_WEIGHT }, rng);
    if (twice(deck, '7+1')) heavy++;
    if (twice(deck, '3+1')) light++;
  }
  assert.ok(heavy > light * 4, `a missed fact gets a second showing more often (heavy=${heavy} light=${light})`);
});

test('heavier facts are picked more often', () => {
  const items = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];
  const rng = seeded(42);
  let heavy = 0;
  let light = 0;
  for (let i = 0; i < 2000; i++) {
    const [first] = pickWeighted(items, (x) => (x === 'a' ? 8 : 1), 1, rng);
    if (first === 'a') heavy++;
    if (first === 'b') light++;
  }
  assert.ok(heavy > light * 4, `heavy=${heavy} light=${light}`);
});

test('weights: up on miss/timeout, up a little when slow, down when fast', () => {
  const slow = 4000;
  assert.equal(updateWeight(1, 'incorrect', 2000, slow), 3);
  assert.equal(updateWeight(1, 'timeout', 6000, slow), 3);
  assert.equal(updateWeight(1, 'correct', 4500, slow), 1.5);
  assert.equal(updateWeight(1, 'correct', 1000, slow), DEFAULT_WEIGHT);
  assert.ok(updateWeight(5, 'correct', 1000, slow) < 5);
  assert.equal(updateWeight(MAX_WEIGHT, 'incorrect', 1000, slow), MAX_WEIGHT);
  // Repeated fast answers return the weight to the default.
  let w = MAX_WEIGHT;
  for (let i = 0; i < 10; i++) w = updateWeight(w, 'correct', 1000, slow);
  assert.equal(w, DEFAULT_WEIGHT);
});

test('slow means over 5 seconds on story levels, the last third of the time on bonus stops', () => {
  assert.equal(STORY_SLOW_MS, 5000);
  assert.equal(slowAfterMs(null), 5000);
  assert.equal(slowAfterMs(6), 4000);
  assert.equal(slowAfterMs(3), 2000);
  assert.equal(updateWeight(1, 'correct', 4500, slowAfterMs(null)), DEFAULT_WEIGHT, '4.5 s on a story level is fine');
  assert.equal(updateWeight(1, 'correct', 2500, slowAfterMs(3)), 1.5, '2.5 s of 3 is slow');
});

test('summarize counts outcomes and averages correct answers only', () => {
  /** @type {import('../../src/game/round.js').RoundResult[]} */
  const results = [
    { fact: fact(1, 2), outcome: 'correct', ms: 2000 },
    { fact: fact(2, 2), outcome: 'correct', ms: 4000 },
    { fact: fact(3, 2), outcome: 'incorrect', ms: 1000, given: '4' },
    { fact: fact(4, 2), outcome: 'timeout', ms: 6000 },
  ];
  const s = summarize(results);
  assert.equal(s.correct, 2);
  assert.equal(s.incorrect, 1);
  assert.equal(s.timedOut, 1);
  assert.equal(s.avgMs, 3000);
  assert.equal(s.missed.length, 2);
  assert.equal(s.passed, false);
  assert.equal(summarize([{ fact: fact(1, 1), outcome: 'timeout', ms: 6000 }]).avgMs, null);
});

test('personal best: most correct, then faster average', () => {
  assert.ok(isBetter({ correct: 19, avgMs: 3000 }, { correct: 18, avgMs: 1000 }));
  assert.ok(isBetter({ correct: 18, avgMs: 2000 }, { correct: 18, avgMs: 2500 }));
  assert.ok(!isBetter({ correct: 18, avgMs: 2500 }, { correct: 18, avgMs: 2500 }));
  assert.ok(!isBetter({ correct: 17, avgMs: 500 }, { correct: 18, avgMs: 3000 }));
  assert.ok(isBetter({ correct: 5, avgMs: 2000 }, null));
  assert.ok(!isBetter({ correct: 0, avgMs: null }, null));
});

function roundOf(correct, ms = 2000) {
  const out = [];
  for (let i = 0; i < 20; i++) {
    out.push({ fact: fact(i % 10, 1), outcome: i < correct ? 'correct' : 'timeout', ms });
  }
  return summarize(out);
}

test('passing unlocks the next level; best stars are kept', () => {
  const p = defaultAdventure();
  const lvl1 = LEVELS[0];

  let info = applyResult(p, lvl1, roundOf(17));
  assert.equal(info.unlocked, null);
  assert.equal(info.firstPass, false);
  assert.deepEqual(p.unlocked, ['add1']);
  assert.equal(p.levels.add1.stars, 0);

  info = applyResult(p, lvl1, roundOf(20, 2500));
  assert.equal(info.unlocked.id, 'add2');
  assert.equal(info.firstPass, true, 'first time passed: the story continues');
  assert.deepEqual(p.unlocked, ['add1', 'add2']);
  assert.equal(p.levels.add1.stars, 3);
  assert.ok(info.newBest);

  info = applyResult(p, lvl1, roundOf(18));
  assert.equal(info.firstPass, false, 'already passed');
  assert.equal(p.levels.add1.stars, 3, 'best stars kept');
  assert.equal(info.unlocked, null, 'already unlocked');
  assert.ok(!info.newBest);
  assert.equal(p.levels.add1.best.correct, 20);

  info = applyResult(p, lvl1, roundOf(20, 1500));
  assert.ok(info.newBest, 'same score, faster');
});

test('each save keeps its adventures apart; weights are per save', () => {
  const save = newSave('bear', 'space', 1000);
  assert.equal(save.name, 'Brave Bear');
  assert.equal(save.avatar, 'bear');
  assert.equal(save.created, 1000);
  assert.equal(save.adventure, 'space');
  assert.deepEqual(Object.keys(save.adventures), THEME_IDS);
  applyResult(save.adventures.space, LEVELS[0], roundOf(20));
  assert.deepEqual(save.adventures.space.unlocked, ['add1', 'add2']);
  assert.deepEqual(save.adventures.undersea.unlocked, ['add1'], 'other adventures are untouched');
  assert.deepEqual(save.weights, {});
  assert.equal(newSave('nope', 'candyland').name, 'Captain Comet', 'unknown presets and adventures fall back');
  assert.equal(newSave('nope', 'candyland').adventure, DEFAULT_THEME_ID);
});

test('a new record has device settings and four empty slots', () => {
  const rec = defaultRecord();
  assert.equal(rec.version, RECORD_VERSION);
  assert.equal(RECORD_VERSION, 6);
  assert.deepEqual(rec.settings, { music: true, effects: true, muted: false });
  assert.equal(rec.slots.length, SLOT_COUNT);
  assert.ok(rec.slots.every((s) => s === null));
});

test('twelve preset names, each with an avatar; taken names are the other saves', () => {
  assert.equal(PRESETS.length, 12);
  assert.deepEqual(
    PRESETS.map((p) => p.name),
    [
      'Captain Comet',
      'Brave Bear',
      'Rocket Fox',
      'Sunny Owl',
      'Bubble Cat',
      'Thunder Pup',
      'Pebble Penguin',
      'Ziggy Zebra',
      'Maple Moose',
      'Coral Crab',
      'Super Sprout',
      'Speedy Snail',
    ],
  );
  assert.equal(new Set(PRESETS.map((p) => p.id)).size, 12);
  for (const p of PRESETS) assert.ok(AVATAR_IDS.includes(p.id), `${p.id} has an avatar`);
  const slots = [newSave('fox', 'undersea'), null, newSave('owl', 'space'), null];
  assert.deepEqual([...takenPresets(slots)].sort(), ['fox', 'owl']);
  assert.deepEqual([...takenPresets(slots, 0)], ['owl'], 'the slot being replaced frees its name');
  assert.equal(getPreset('cat').name, 'Bubble Cat');
});

test('progress percentage: stops passed of 252, 1% once any, 100% only when all', () => {
  assert.equal(TOTAL_STOPS, 252);
  const save = newSave('comet', 'undersea');
  assert.equal(savePercent(save), 0);
  applyResult(save.adventures.undersea, LEVELS[0], roundOf(20));
  assert.equal(savePercent(save), 1, '1 of 252 rounds to 1');
  for (const id of THEME_IDS) {
    for (const s of ALL_STOPS)
      save.adventures[id].levels[s.id] = RACING_IDS.includes(id) ? { trophy: 'bronze', misses: 2, plays: 1 } : { stars: 1, best: null, plays: 1 };
  }
  assert.equal(savePercent(save), 100);
  save.adventures.jungle.levels.q4s3.stars = 0;
  assert.equal(savePercent(save), 99, '251 of 252 is not 100%');
  save.adventures.jungle.levels.q4s3.stars = 1;
  save.adventures.railway.levels.add9.trophy = null;
  assert.equal(savePercent(save), 99, 'a race without a trophy is not passed');
  for (const id of THEME_IDS) save.adventures[id] = defaultAdventure();
  for (let i = 0; i < 126; i++) save.adventures[THEME_IDS[Math.floor(i / 21)]].levels[ALL_STOPS[i % 21].id] = { stars: 2, best: null, plays: 1 };
  assert.equal(savePercent(save), 50);
});

test('the record round-trips under the prefixed key and survives bad data', () => {
  const store = memoryStorage();
  const rec = defaultRecord();
  const save = newSave('pup', 'space', 5000);
  const u = save.adventures.undersea;
  u.unlocked.push('add2', 'add3', 'q1s1');
  u.levels.add1 = { stars: 2, best: { correct: 19, avgMs: 2100 }, plays: 3 };
  u.levels.add2 = { stars: 1, best: { correct: 18, avgMs: 2600 }, plays: 1 };
  u.seen = ['opening', 'after1', 'after2'];
  u.openingSeen = true;
  u.at = 2;
  u.icon = 'q1s1';
  u.branches[0] = { shown: true, at: 0 };
  u.lastSet = 'plus9';
  save.weights['7+8'] = 3;
  save.weights['10+10'] = 2;
  rec.slots[2] = save;
  rec.settings = { music: false, effects: true, muted: true };
  saveRecord(rec, store);
  assert.ok(store._map.has(STORAGE_KEY));
  assert.equal(STORAGE_KEY, 'mathFacts.v1');
  assert.deepEqual(loadRecord(store), rec);

  store.setItem(STORAGE_KEY, '{not json');
  assert.deepEqual(loadRecord(store), defaultRecord());

  store.setItem(
    STORAGE_KEY,
    JSON.stringify({
      version: 6,
      settings: { music: 'no', effects: false, muted: 'yes' },
      slots: [
        { avatar: 'dragon', adventures: {} },
        {
          avatar: 'snail',
          adventure: 'candyland',
          weights: { '0+5': 3, '12+5': 4, '3+4': 2 },
          adventures: {
            undersea: {
              unlocked: ['bogus', 'add3', 'q2s1', 'q1s3'],
              levels: { zzz: {}, add1: { stars: 1, plays: 1 }, q1s1: { stars: 3, plays: 1 } },
              seen: ['ending', 'nope', 'opening', 'quest1opening'],
              at: 99,
              icon: 'q3s1',
              branches: [
                { shown: true, at: 2 },
                { shown: true, at: 0 },
              ],
              lastSet: 'nope',
            },
            candyland: { unlocked: ['add2'] },
          },
        },
      ],
    }),
  );
  const q = loadRecord(store);
  assert.deepEqual(q.settings, { music: true, effects: false, muted: false }, 'switches are on unless saved off');
  assert.equal(q.slots[0], null, 'a save with an unknown avatar is dropped');
  const s = q.slots[1];
  assert.equal(s.name, 'Speedy Snail');
  assert.equal(s.adventure, DEFAULT_THEME_ID, 'unknown adventures are dropped');
  assert.deepEqual(s.weights, { '3+4': 2 }, 'weights for facts no longer in the game are dropped');
  const a = s.adventures.undersea;
  assert.deepEqual(a.unlocked, ['add1', 'add3'], 'quest stops follow the rules, not the record');
  assert.deepEqual(Object.keys(a.levels), ['add1', 'q1s1']);
  assert.deepEqual(a.seen, ['opening', 'ending', 'quest1opening'], 'unknown cutscenes dropped, story order kept');
  assert.equal(a.at, 1, 'the player icon cannot be past the first unpassed level');
  assert.deepEqual(a.branches[0], { shown: false, at: 0 }, "quest 1's level (2) is not passed: no branch");
  assert.deepEqual(a.branches[1], { shown: false, at: 0 });
  assert.equal(a.icon, 'add2', 'the icon falls back to the current main stop');
  assert.equal(a.lastSet, null);
  assert.ok(!('candyland' in s.adventures));
  assert.deepEqual(q.slots.slice(2), [null, null]);
});

test('reset clears only the current adventure of the current save', () => {
  const rec = defaultRecord();
  const save = newSave('moose', 'space');
  const other = newSave('crab', 'space');
  for (const s of [save, other]) {
    for (const id of ['undersea', 'space']) {
      applyResult(s.adventures[id], LEVELS[0], roundOf(20));
      s.adventures[id].seen = ['opening', 'after1'];
      s.adventures[id].openingSeen = true;
      s.adventures[id].at = 1;
    }
    s.weights['7+8'] = 3;
  }
  rec.slots[0] = save;
  rec.slots[1] = other;
  rec.settings.music = false;
  resetAdventure(save, 'space');
  assert.deepEqual(save.adventures.space, defaultAdventure());
  assert.equal(save.adventures.undersea.levels.add1.stars, 3, 'other adventures kept');
  assert.equal(other.adventures.space.levels.add1.stars, 3, 'other saves kept');
  assert.deepEqual(save.weights, { '7+8': 3 });
  assert.equal(rec.settings.music, false);
  assert.equal(save.adventure, 'space');
});

function v3Record(extra = {}) {
  const adv = defaultAdventure();
  for (const l of LEVELS.slice(0, 5)) adv.levels[l.id] = { stars: 2, best: { correct: 19, avgMs: 2000 }, plays: 1 };
  adv.unlocked = LEVELS.slice(0, 6).map((l) => l.id);
  adv.seen = ['opening', 'after1', 'after2', 'after3', 'after4', 'after5'];
  adv.openingSeen = true;
  adv.at = 5;
  const { branches, icon, lastSet, ...v3adv } = adv;
  return {
    version: 3,
    adventures: { undersea: v3adv, jungle: v3adv },
    weights: { '7+8': 3 },
    muted: true,
    timer: false,
    adventure: 'undersea',
    ...extra,
  };
}

test('a version 3 record becomes save slot 1, Captain Comet', () => {
  const store = memoryStorage();
  store.setItem(STORAGE_KEY, JSON.stringify(v3Record()));
  const q = loadRecord(store);
  assert.equal(q.version, RECORD_VERSION);
  assert.deepEqual(q.settings, { music: true, effects: true, muted: true }, 'mute becomes quick mute; switches on');
  assert.ok(!('timer' in q.settings), 'the timer setting is dropped');
  const s = q.slots[0];
  assert.equal(s.name, 'Captain Comet');
  assert.equal(s.avatar, 'comet');
  assert.equal(s.adventure, 'undersea');
  assert.deepEqual(s.weights, { '7+8': 3 });
  assert.deepEqual(q.slots.slice(1), [null, null, null], 'other slots are empty');
  const j = s.adventures.undersea;
  assert.equal(j.levels.add5.stars, 2);
  assert.equal(j.at, 5);
  assert.equal(j.icon, 'add6');
  // Quests 1 (after 2) and 2 (after 4) open with their first stop; 3 and 4 wait.
  assert.deepEqual(
    j.unlocked.filter((id) => id.startsWith('q')),
    ['q1s1', 'q2s1'],
  );
  assert.deepEqual(
    j.branches.map((b) => b.shown),
    [true, true, false, false],
    'branches appear without the travel animation',
  );
  assert.deepEqual(s.adventures.jungle, defaultAdventure(), 'a subtraction adventure starts over');
});

test('a version 3 record whose picker was never used goes to Undersea', () => {
  const store = memoryStorage();
  store.setItem(STORAGE_KEY, JSON.stringify(v3Record({ adventure: null })));
  assert.equal(loadRecord(store).slots[0].adventure, DEFAULT_THEME_ID);
});

test('a version 5 record starts the six subtraction adventures over, once, in every slot', () => {
  const store = memoryStorage();
  const played = (racing) => ({
    ...defaultAdventure(),
    unlocked: ['add1', 'add2', 'add3', 'q1s1'],
    levels: Object.fromEntries(['add1', 'add2'].map((id) => [id, racing ? { trophy: 'gold', misses: 0, plays: 2 } : { stars: 3, best: null, plays: 2 }])),
    seen: ['opening', 'after1', 'after2'],
    openingSeen: true,
    at: 2,
    icon: 'add3',
    branches: [{ shown: true, at: 0 }, ...defaultAdventure().branches.slice(1)],
  });
  const slot = (preset, last) => {
    const save = newSave(preset, last, 1000);
    for (const id of THEME_IDS) save.adventures[id] = played(RACING_IDS.includes(id));
    save.weights = { '7+8': 3 };
    save.played = 2000;
    return save;
  };
  const settings = { music: false, effects: true, muted: true };
  const before = { version: 5, settings, slots: [slot('fox', 'dinosaurs'), null, slot('owl', 'speedway'), null] };
  store.setItem(STORAGE_KEY, JSON.stringify(before));

  const rec = loadRecord(store);
  assert.equal(rec.version, 6);
  assert.deepEqual(rec.settings, settings);
  assert.deepEqual([rec.slots[1], rec.slots[3]], [null, null]);
  for (const i of [0, 2]) {
    const { adventures, ...rest } = rec.slots[i];
    const { adventures: old, ...oldRest } = before.slots[i];
    assert.deepEqual(rest, oldRest, 'name, avatar, dates, weights and the adventure played last are kept');
    for (const t of THEMES) assert.deepEqual(adventures[t.id], t.op === 'sub' ? defaultAdventure() : old[t.id], t.id);
    assert.equal(savePercent(rec.slots[i]), 5, '12 of 252 stops, down from 24');
  }
  assert.equal(rec.slots[0].adventures[rec.slots[0].adventure].openingSeen, false, 'so its opening plays first');

  // Only once: progress made after the upgrade stays.
  rec.slots[0].adventures.dinosaurs = played(false);
  rec.slots[0].weights['15-8'] = 3;
  saveRecord(rec, store);
  assert.deepEqual(loadRecord(store), rec);
});

function v2Record(extra = {}) {
  return {
    version: 2,
    unlocked: ['add1', 'add2', 'add3', 'add4'],
    levels: {
      add1: { stars: 3, best: { correct: 20, avgMs: 2000 }, plays: 4 },
      add2: { stars: 1, best: { correct: 18, avgMs: 3000 }, plays: 2 },
      add3: { stars: 2, best: { correct: 19, avgMs: 2500 }, plays: 1 },
      add4: { stars: 0, best: { correct: 12, avgMs: 4000 }, plays: 1 },
    },
    weights: { '7+8': 3 },
    muted: true,
    timer: false,
    theme: 'rainbow',
    ...extra,
  };
}

test('version 2 records move into the adventure that was picked, split into the nine levels', () => {
  const store = memoryStorage();
  store.setItem(STORAGE_KEY, JSON.stringify(v2Record()));
  const q = loadRecord(store);
  assert.equal(q.version, RECORD_VERSION);
  const s = q.slots[0];
  const d = s.adventures.rainbow;
  // Old 1 (Plus 1 and Plus 2) → 1, 2. Old 2 (Sums to 10) → 5.
  // Old 3 (Doubles and Near Doubles) → 3, 4. Old 4 (Plus 9 and Plus 10, not passed) → 6, 7.
  assert.equal(d.levels.add1.stars, 3);
  assert.equal(d.levels.add2.stars, 3);
  assert.equal(d.levels.add2.best.correct, 20);
  assert.equal(d.levels.add3.stars, 2);
  assert.equal(d.levels.add4.stars, 2);
  assert.equal(d.levels.add5.stars, 1);
  assert.equal(d.levels.add6.stars, 0);
  assert.equal(d.levels.add7.best.correct, 12);
  assert.equal(d.levels.add8, undefined);
  assert.deepEqual(
    d.unlocked.filter((id) => id.startsWith('add')),
    ['add1', 'add2', 'add3', 'add4', 'add5', 'add6'],
    'unlocked in order up to the first level not passed',
  );
  assert.equal(d.at, 5, 'the player icon is on the first level not passed');
  assert.deepEqual(d.seen, ['opening', 'after1', 'after2', 'after3', 'after4', 'after5'], 'opening and passed levels are rewatchable');
  assert.equal(d.openingSeen, true, "so the opening doesn't auto-play");
  assert.equal(d.finished, false);
  assert.deepEqual(s.adventures.undersea, defaultAdventure(), 'other adventures start fresh');
  assert.deepEqual(s.weights, { '7+8': 3 });
  assert.equal(q.settings.muted, true);
  assert.equal(s.adventure, 'rainbow');
});

test('a version 2 record that lands in a subtraction adventure is cleared by the last step', () => {
  const store = memoryStorage();
  store.setItem(STORAGE_KEY, JSON.stringify(v2Record({ theme: 'dinosaurs' })));
  const s = loadRecord(store).slots[0];
  for (const id of THEME_IDS) assert.deepEqual(s.adventures[id], defaultAdventure(), id);
  assert.equal(s.adventure, 'dinosaurs');
  assert.deepEqual(s.weights, { '7+8': 3 });
});

test('a version 2 record can have stars past the player icon; they show once the player gets there', () => {
  const store = memoryStorage();
  const levels = {
    add1: { stars: 2, best: { correct: 19, avgMs: 2000 }, plays: 2 },
    add2: { stars: 3, best: { correct: 20, avgMs: 2000 }, plays: 2 },
    add3: { stars: 0, best: { correct: 15, avgMs: 2000 }, plays: 1 },
  };
  store.setItem(STORAGE_KEY, JSON.stringify(v2Record({ levels, unlocked: ['add1', 'add2', 'add3'] })));
  const d = loadRecord(store).slots[0].adventures.rainbow;
  assert.equal(d.at, 2, 'Plus 1 and Plus 2 passed, Doubles is next');
  assert.deepEqual(d.unlocked, ['add1', 'add2', 'add3', 'q1s1']);
  assert.equal(d.levels.add5.stars, 3, 'Sums to 10 keeps its stars');
  assert.deepEqual(d.seen, ['opening', 'after1', 'after2'], 'later chapters wait their turn');
  assert.deepEqual(
    d.branches.map((b) => b.shown),
    [true, false, false, false],
    "quest 2's level (4) isn't passed",
  );

  // Passing 3 and 4 unlocks 5 and, since 5 is already passed, 6 too.
  applyResult(d, LEVELS[2], roundOf(20));
  const info = applyResult(d, LEVELS[3], roundOf(18));
  assert.equal(info.unlocked.id, 'add5');
  assert.equal(info.quest.num, 2, 'level 4 opens quest 2');
  assert.ok(d.unlocked.includes('add6') && d.unlocked.includes('q2s1'));
  assert.equal(firstUnpassed(d), 5);
});

test('a version 2 record with no picked theme goes to Undersea; all passed is finished', () => {
  const store = memoryStorage();
  const levels = {};
  for (const id of ['add1', 'add2', 'add3', 'add4', 'add5', 'add6']) levels[id] = { stars: 1, best: { correct: 18, avgMs: 3000 }, plays: 1 };
  store.setItem(STORAGE_KEY, JSON.stringify(v2Record({ theme: null, levels, unlocked: Object.keys(levels) })));
  const s = loadRecord(store).slots[0];
  const u = s.adventures.undersea;
  assert.equal(u.finished, true);
  assert.deepEqual(u.seen, SCENE_IDS, 'every cutscene, the ending too, is unlocked');
  assert.equal(u.seen.length, 10);
  assert.deepEqual(
    u.unlocked.filter((id) => id.startsWith('add')),
    LEVELS.map((l) => l.id),
  );
  assert.deepEqual(
    u.unlocked.filter((id) => id.startsWith('q')),
    ['q1s1', 'q2s1', 'q3s1', 'q4s1'],
    'each quest opens at its first stop',
  );
  assert.equal(u.at, LEVELS.length - 1);
  assert.equal(firstUnpassed(u), LEVELS.length);
  assert.equal(s.adventure, DEFAULT_THEME_ID);
});

test('version 1 records keep preferences and weights but drop old level progress', () => {
  const store = memoryStorage();
  store.setItem(
    STORAGE_KEY,
    JSON.stringify({
      version: 1,
      unlocked: ['add1', 'add2', 'add3'],
      levels: { add1: { stars: 3, best: { correct: 20, avgMs: 2000 }, plays: 4 } },
      weights: { '7+8': 3 },
      muted: true,
      theme: 'space',
    }),
  );
  const q = loadRecord(store);
  assert.equal(q.version, RECORD_VERSION);
  const s = q.slots[0];
  for (const id of THEME_IDS) assert.deepEqual(s.adventures[id], defaultAdventure());
  assert.deepEqual(s.weights, { '7+8': 3 });
  assert.equal(q.settings.muted, true);
  assert.equal(s.adventure, 'space');
});

test('quests: four per adventure, three timed stops each, opened by levels 2, 4, 7 and 9', () => {
  assert.deepEqual(QUEST_SECONDS, [10, 6, 3]);
  assert.deepEqual(
    QUESTS.map((q) => q.after),
    ['add2', 'add4', 'add7', 'add9'],
  );
  assert.deepEqual(
    QUEST_GROUPS.add.map((q) => q.set && factsFor('add', q.set).length),
    [36, 28, 36, null],
  );
  assert.equal(QUEST_STOPS.length, 12);
  assert.deepEqual(
    stopsOf(1).map((s) => [s.id, s.seconds, s.kind]),
    [
      ['q1s1', 10, 'quest'],
      ['q1s2', 6, 'quest'],
      ['q1s3', 3, 'quest'],
    ],
  );
  assert.equal(getRound('add', 'q3s2').name, 'Plus 10 and Plus 9');
  assert.equal(getRound('add', 'q4s1').chip, 'Random');
  assert.equal(getStop('add4').kind, 'level');
  assert.equal(getStop('add4').seconds, null, 'story levels are untimed');
  assert.equal(nextQuestStop('q2s2').id, 'q2s3');
  assert.equal(nextQuestStop('q2s3'), null);
  assert.equal(questOpenedBy('add7').num, 3);
  assert.equal(questOpenedBy('add3'), null);
});

test('quest 4 draws one of the nine level sets, never the same twice in a row', () => {
  const rng = seeded(4);
  let last = null;
  const seen = new Set();
  for (let i = 0; i < 200; i++) {
    const lvl = drawRandomLevel('add', last, rng);
    assert.notEqual(lvl.set, last);
    seen.add(lvl.set);
    last = lvl.set;
  }
  assert.equal(seen.size, 9);
  const doubles = ADD[2];
  const round = questRound(getRound('add', 'q4s2'), doubles);
  assert.equal(round.id, 'q4s2', 'bests stay per stop');
  assert.equal(round.set, 'doubles');
  assert.equal(round.name, 'Doubles');
  assert.equal(round.seconds, 6);
  assert.throws(() => questRound(getRound('add', 'q4s1')));
  const q1 = getRound('add', 'q1s1');
  assert.equal(questRound(q1), q1);
  for (let i = 0; i < 50; i++) assert.equal(drawRandomLevel('sub', null, rng).op, 'sub');
});

test('quest stops unlock one after another; levels open their quests', () => {
  const a = defaultAdventure();
  applyResult(a, LEVELS[0], roundOf(20));
  let info = applyResult(a, LEVELS[1], roundOf(20));
  assert.equal(info.quest.num, 1);
  assert.ok(a.unlocked.includes('q1s1'));
  assert.ok(!a.unlocked.includes('q1s2'));
  info = applyResult(a, getStop('q1s1'), roundOf(17));
  assert.equal(info.unlocked, null, 'not passed');
  info = applyResult(a, getStop('q1s1'), roundOf(18));
  assert.equal(info.unlocked.id, 'q1s2');
  assert.equal(info.firstPass, true);
  assert.equal(info.next.id, 'q1s2');
  assert.equal(firstUnpassed(a), 2, 'quest stops are not on the main path');
  assert.equal(questFrontier(a, QUESTS[0]), 1);
  applyResult(a, getStop('q1s2'), roundOf(19));
  info = applyResult(a, getStop('q1s3'), roundOf(20));
  assert.equal(info.unlocked, null);
  assert.equal(info.next, null, 'the last stop has no next stop');
  assert.ok(questDone(a, QUESTS[0]));
  assert.equal(bonusPassed(a), 3);
  assert.equal(stopsPassed(a), 5);
});

test('a bonus deck is 20 cards from its quest set; small sets repeat by weight', () => {
  const rng = seeded(9);
  for (const id of ['q1s1', 'q2s3', 'q3s2']) {
    const s = getRound('add', id);
    const deck = buildDeck(s, {}, rng);
    const allowed = new Set(factsFor('add', s.set).map((f) => f.key));
    assert.equal(deck.length, CARDS_PER_ROUND);
    assert.ok(
      deck.every((f) => allowed.has(f.key)),
      id,
    );
  }
});

test('hints on bonus stops use whichever of the quest strategies fits', () => {
  const q2 = getRound('add', 'q2s1');
  assert.equal(hintStrategy(fact(4, 4), q2), 'doubles');
  assert.equal(hintStrategy(fact(6, 7), q2), 'doublesPlusOne');
  const q3 = getRound('add', 'q3s1');
  assert.equal(hintStrategy(fact(10, 4), q3), 'addTen');
  assert.equal(hintStrategy(fact(9, 6), q3), 'addNine');
  assert.equal(hintStrategy(fact(5, 2), getRound('add', 'q1s3')), 'countOn');
  // Quest 4 follows the drawn level's rule.
  const drawn = questRound(getRound('add', 'q4s1'), ADD[2]);
  assert.equal(hintStrategy(fact(6, 6), drawn), 'doubles');
});

test('intro demos: quests 1–3 show both strategies, quest 4 its drawn set', () => {
  assert.deepEqual(
    introDemo(getRound('add', 'q2s1')).map((d) => d.strategy),
    ['doubles', 'doublesPlusOne'],
  );
  assert.deepEqual(
    introDemo(getRound('add', 'q3s3')).map((d) => d.strategy),
    ['addTen', 'addNine'],
  );
  assert.deepEqual(
    introDemo(questRound(getRound('add', 'q4s1'), ADD[6])).map((d) => d.strategy),
    ['addNine'],
  );
  assert.deepEqual(
    introDemo(ADD[0]).map((d) => d.strategy),
    ['countOn'],
  );
  for (const d of introDemo(getRound('add', 'q1s2'))) assert.ok(d.facts.length > 0);
});

test('phrases never repeat back to back, in every theme', () => {
  for (const theme of THEMES) {
    const next = createPhrasePicker(phrasesFor(theme), seeded(3));
    for (const kind of ['correct', 'miss']) {
      let prev = null;
      for (let i = 0; i < 200; i++) {
        const ph = next(kind);
        assert.notEqual(ph, prev, `${theme.id} ${kind}`);
        prev = ph;
      }
    }
  }
});

test('each theme adds its own phrases to the shared set', () => {
  for (const theme of THEMES) {
    const lists = phrasesFor(theme);
    for (const kind of ['correct', 'miss']) {
      for (const ph of SHARED_PHRASES[kind]) assert.ok(lists[kind].includes(ph));
      for (const ph of theme.phrases[kind]) assert.ok(lists[kind].includes(ph), `${theme.id}: ${ph}`);
      assert.equal(new Set(lists[kind]).size, lists[kind].length, 'no duplicates');
    }
  }
});

test('twelve adventures ship, six story and six racing; undersea is the default', () => {
  assert.deepEqual(THEME_IDS, [
    'undersea',
    'space',
    'dinosaurs',
    'jungle',
    'rainbow',
    'construction',
    'speedway',
    'river',
    'slopes',
    'balloon',
    'park',
    'railway',
  ]);
  assert.deepEqual(RACING_IDS, ['speedway', 'river', 'slopes', 'balloon', 'park', 'railway']);
  assert.deepEqual(
    STORY_THEMES.map((t) => t.kind ?? 'story'),
    Array(6).fill('story'),
  );
  assert.ok(RACING_THEMES.every((t) => t.kind === 'racing' && isRacing(t)));
  assert.equal(DEFAULT_THEME_ID, 'undersea');
  assert.equal(getTheme('nope').id, 'undersea');
  assert.equal(getTheme(null).id, 'undersea');
});

const PARTICLES = new Set(['bubble', 'star', 'leaf', 'heart', 'foot', 'butterfly', 'brick', 'dust', 'sparkle']);
const MASCOT_PARTS = ['m-body', 'm-eyes-open', 'm-pupils', 'm-eyes-happy', 'm-mouth-smile', 'm-mouth-big', 'm-mouth-o'];

test('every theme defines everything the game needs', () => {
  for (const t of THEMES) {
    const where = `theme ${t.id}`;
    for (const key of ['id', 'name', 'tagline', 'themeColor', 'goWord', 'keepGoing']) {
      assert.equal(typeof t[key], 'string', `${where}: ${key}`);
      assert.ok(t[key].length > 0, `${where}: ${key}`);
    }
    assert.equal(t.stops.length, LEVELS.length, `${where}: one stop per level`);
    assert.equal(new Set(t.stops.map((s) => s.name)).size, LEVELS.length, `${where}: stop names are unique`);
    assert.ok(
      t.stops.every((s) => s.name && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.icon)),
      `${where}: stops have names and icon names (the icons are checked in assets.test.js)`,
    );
    for (const lvl of LEVELS) assert.equal(stopFor(t, lvl), t.stops[lvl.index]);
    assert.ok(t.phrases.correct.length && t.phrases.miss.length, `${where}: phrases`);
    assert.ok(t.burst.kinds.length && t.burst.kinds.every((k) => PARTICLES.has(k)), `${where}: burst kinds`);
    assert.ok(t.burst.colors.length, `${where}: burst colors`);
    assert.ok(SOUND_FLAVORS.includes(t.sound), `${where}: sound flavor`);
    const m = t.mascot();
    for (const part of MASCOT_PARTS) assert.ok(m.includes(`class="${part}"`), `${where}: mascot has ${part}`);
    assert.ok(t.parade(0).startsWith('<svg') && t.parade(7).startsWith('<svg'), `${where}: parade`);
    assert.equal(typeof t.scene, 'function', `${where}: scene`);
  }
});
