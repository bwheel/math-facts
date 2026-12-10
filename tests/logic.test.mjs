// Run with: node --test
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { additionFacts, allFacts, factsFor } from '../js/facts.js';
import { CARDS_PER_ROUND, LEVELS, PASS_CORRECT, TIMER_SECONDS, nextLevel, starsFor } from '../js/levels.js';
import { SOUND_FLAVORS } from '../js/audio.js';
import { SHARED_PHRASES, createPhrasePicker, phrasesFor } from '../js/phrases.js';
import { applyResult, buildDeck, isBetter, summarize } from '../js/round.js';
import { PROGRESS_VERSION, STORAGE_KEY, clearProgress, defaultProgress, loadProgress, saveProgress } from '../js/storage.js';
import { DEFAULT_THEME_ID, THEMES, THEME_IDS, getTheme, stopFor } from '../js/themes/index.js';
import { DEFAULT_WEIGHT, MAX_WEIGHT, pickWeighted, updateWeight } from '../js/weights.js';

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

const keysOf = (set) => factsFor('add', set).map((f) => f.key);

test('fact sets match the spec', () => {
  const plus12 = keysOf('plus12');
  assert.equal(plus12.length, 36);
  for (const k of ['3+1', '2+7', '10+2', '1+1']) assert.ok(plus12.includes(k), k);
  assert.ok(!plus12.includes('3+3'));

  const sums10 = keysOf('sumsTo10');
  assert.equal(sums10.length, 45);
  assert.ok(factsFor('add', 'sumsTo10').every((f) => f.answer <= 10));
  for (const k of ['7+3', '5+5', '1+9']) assert.ok(sums10.includes(k), k);

  const doubles = keysOf('doubles');
  assert.equal(doubles.length, 28);
  for (const k of ['6+6', '6+7', '9+8', '10+10', '10+9']) assert.ok(doubles.includes(k), k);
  assert.ok(!doubles.includes('6+8'));

  const plus910 = keysOf('plus910');
  assert.equal(plus910.length, 36);
  for (const k of ['10+4', '9+6', '3+9']) assert.ok(plus910.includes(k), k);
  assert.ok(!plus910.includes('8+8'));

  const bridge = keysOf('bridge10');
  assert.equal(bridge.length, 55);
  assert.ok(factsFor('add', 'bridge10').every((f) => f.answer > 10));
  for (const k of ['7+5', '8+6', '9+4']) assert.ok(bridge.includes(k), k);

  assert.equal(keysOf('all').length, 100);
  assert.throws(() => factsFor('add', 'nope'));
});

test('levels get harder by fact set, with the same time on every level', () => {
  assert.deepEqual(
    LEVELS.map((l) => l.set),
    ['plus12', 'sumsTo10', 'doubles', 'plus910', 'bridge10', 'all'],
  );
  assert.ok(LEVELS.every((l) => l.name && l.chip), 'every level has a name and a map chip');
  assert.ok(LEVELS.every((l) => factsFor(l.op, l.set).length >= CARDS_PER_ROUND), 'no repeats in a round');
  assert.equal(TIMER_SECONDS, 10);
  assert.equal(CARDS_PER_ROUND, 20);
  assert.equal(PASS_CORRECT, 18);
  assert.equal(nextLevel('add6'), null);
  assert.equal(nextLevel('add1').id, 'add2');
});

test('stars: 18 → 1, 19 → 2, 20 → 3, below 18 → 0', () => {
  assert.equal(starsFor(17), 0);
  assert.equal(starsFor(18), 1);
  assert.equal(starsFor(19), 2);
  assert.equal(starsFor(20), 3);
});

test("a deck is 20 unique facts from the level's fact set", () => {
  for (const lvl of LEVELS) {
    const deck = buildDeck(lvl, {}, seeded(lvl.index + 7));
    assert.equal(deck.length, 20);
    assert.equal(new Set(deck.map((f) => f.key)).size, 20);
    const pool = new Set(factsFor(lvl.op, lvl.set).map((f) => f.key));
    assert.ok(deck.every((f) => pool.has(f.key)));
  }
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
  const limit = 6000;
  assert.equal(updateWeight(1, 'incorrect', 2000, limit), 3);
  assert.equal(updateWeight(1, 'timeout', 6000, limit), 3);
  assert.equal(updateWeight(1, 'correct', 3500, limit), 1.5);
  assert.equal(updateWeight(1, 'correct', 1000, limit), DEFAULT_WEIGHT);
  assert.ok(updateWeight(5, 'correct', 1000, limit) < 5);
  assert.equal(updateWeight(MAX_WEIGHT, 'incorrect', 1000, limit), MAX_WEIGHT);
  // Repeated fast answers return the weight to the default.
  let w = MAX_WEIGHT;
  for (let i = 0; i < 10; i++) w = updateWeight(w, 'correct', 1000, limit);
  assert.equal(w, DEFAULT_WEIGHT);
});

const fact = (a, b) => ({ key: `${a}+${b}`, a, b, answer: a + b, symbol: '+' });

test('summarize counts outcomes and averages correct answers only', () => {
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
  const p = defaultProgress();
  const lvl1 = LEVELS[0];

  let info = applyResult(p, lvl1, roundOf(17));
  assert.equal(info.unlocked, null);
  assert.deepEqual(p.unlocked, ['add1']);
  assert.equal(p.levels.add1.stars, 0);

  info = applyResult(p, lvl1, roundOf(20, 2500));
  assert.equal(info.unlocked.id, 'add2');
  assert.deepEqual(p.unlocked, ['add1', 'add2']);
  assert.equal(p.levels.add1.stars, 3);
  assert.ok(info.newBest);

  info = applyResult(p, lvl1, roundOf(18));
  assert.equal(p.levels.add1.stars, 3, 'best stars kept');
  assert.equal(info.unlocked, null, 'already unlocked');
  assert.ok(!info.newBest);
  assert.equal(p.levels.add1.best.correct, 20);

  info = applyResult(p, lvl1, roundOf(20, 1500));
  assert.ok(info.newBest, 'same score, faster');
});

test('storage round-trips under the prefixed key and survives bad data', () => {
  const store = memoryStorage();
  const p = defaultProgress();
  p.unlocked.push('add2');
  p.levels.add1 = { stars: 2, best: { correct: 19, avgMs: 2100 }, plays: 3 };
  p.weights['7+8'] = 3;
  p.weights['10+10'] = 2;
  p.muted = true;
  p.timer = false;
  p.theme = 'space';
  saveProgress(p, store);
  assert.ok(store._map.has(STORAGE_KEY));
  assert.equal(STORAGE_KEY.startsWith('mathFacts.'), true);
  assert.deepEqual(loadProgress(store), p);

  store.setItem(STORAGE_KEY, '{not json');
  assert.deepEqual(loadProgress(store), defaultProgress());

  store.setItem(
    STORAGE_KEY,
    JSON.stringify({ version: PROGRESS_VERSION, unlocked: ['bogus', 'add3'], levels: { zzz: {} }, weights: { '0+5': 3, '12+5': 4, '3+4': 2 }, muted: 'yes', timer: 'no', theme: 'candyland' }),
  );
  const q = loadProgress(store);
  assert.deepEqual(q.weights, { '3+4': 2 }, 'weights for facts no longer in the game are dropped');
  assert.deepEqual(q.unlocked, ['add1', 'add3']);
  assert.deepEqual(q.levels, {});
  assert.equal(q.muted, false);
  assert.equal(q.timer, true, 'timer is on unless saved as off');
  assert.equal(q.theme, null, 'unknown themes are dropped');

  clearProgress(store);
  assert.ok(!store._map.has(STORAGE_KEY));
});

test('timer defaults to on and is saved', () => {
  const store = memoryStorage();
  assert.equal(defaultProgress().timer, true);
  const p = defaultProgress();
  p.timer = false;
  saveProgress(p, store);
  assert.equal(loadProgress(store).timer, false);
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
  const q = loadProgress(store);
  assert.equal(q.version, PROGRESS_VERSION);
  assert.deepEqual(q.unlocked, ['add1']);
  assert.deepEqual(q.levels, {});
  assert.deepEqual(q.weights, { '7+8': 3 });
  assert.equal(q.muted, true);
  assert.equal(q.theme, 'space');
  assert.equal(q.timer, true);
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

test('six themes ship, undersea is the default', () => {
  assert.deepEqual(THEME_IDS, ['undersea', 'space', 'dinosaurs', 'jungle', 'rainbow', 'construction']);
  assert.equal(DEFAULT_THEME_ID, 'undersea');
  assert.equal(getTheme('nope').id, 'undersea');
  assert.equal(getTheme(null).id, 'undersea');
  assert.equal(defaultProgress().theme, null, 'no theme chosen until the picker is seen');
});

const PARTICLES = new Set(['bubble', 'star', 'leaf', 'heart', 'foot', 'butterfly', 'brick', 'dust', 'sparkle']);
const MASCOT_PARTS = ['m-body', 'm-eyes-open', 'm-pupils', 'm-eyes-happy', 'm-mouth-smile', 'm-mouth-big', 'm-mouth-o'];

test('every theme defines everything the game needs', () => {
  for (const t of THEMES) {
    const where = `theme ${t.id}`;
    for (const key of ['id', 'name', 'tagline', 'emoji', 'themeColor', 'goWord', 'keepGoing']) {
      assert.equal(typeof t[key], 'string', `${where}: ${key}`);
      assert.ok(t[key].length > 0, `${where}: ${key}`);
    }
    assert.equal(t.stops.length, 6, `${where}: one stop per level`);
    assert.equal(new Set(t.stops.map((s) => s.name)).size, 6, `${where}: stop names are unique`);
    assert.ok(t.stops.every((s) => s.name && s.icon), `${where}: stops have names and icons`);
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
