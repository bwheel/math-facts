// Run with: npm test
import assert from 'node:assert/strict';
import { test } from 'vitest';

import { additionFacts, allFacts, factsFor } from '../../src/game/facts.js';
import { CARDS_PER_ROUND, LEVELS, PASS_CORRECT, TIMER_SECONDS, nextLevel, starsFor } from '../../src/game/levels.js';
import { SOUND_FLAVORS } from '../../src/audio/audio.js';
import { SHARED_PHRASES, createPhrasePicker, phrasesFor } from '../../src/story/phrases.js';
import { applyResult, buildDeck, isBetter, summarize } from '../../src/game/round.js';
import {
  PROGRESS_VERSION,
  SCENE_IDS,
  STORAGE_KEY,
  defaultAdventure,
  defaultProgress,
  firstUnpassed,
  loadProgress,
  resetAdventure,
  saveProgress,
} from '../../src/game/storage.js';
import { DEFAULT_THEME_ID, THEMES, THEME_IDS, getTheme, stopFor } from '../../src/themes/index.js';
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

const keysOf = (set) => factsFor('add', set).map((f) => f.key);

test('fact sets match the spec', () => {
  const sizes = Object.fromEntries(LEVELS.map((l) => [l.set, keysOf(l.set).length]));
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

test('nine levels, one strategy each, with the same time on every level', () => {
  assert.deepEqual(
    LEVELS.map((l) => l.set),
    ['plus1', 'plus2', 'doubles', 'doublesPlus1', 'sumsTo10', 'plus10', 'plus9', 'bridge10', 'all'],
  );
  assert.deepEqual(
    LEVELS.map((l) => l.chip),
    ['+1', '+2', 'Doubles', 'Doubles +1', '≤ 10', '+10', '+9', '> 10', 'All'],
  );
  assert.ok(
    LEVELS.every((l) => l.name),
    'every level has a name',
  );
  assert.equal(TIMER_SECONDS, 10);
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
  for (const lvl of LEVELS) {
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
  const doubles = LEVELS.find((l) => l.set === 'doubles');
  const deck = buildDeck(doubles, {}, seeded(5));
  for (const f of factsFor('add', 'doubles')) assert.equal(deck.filter((x) => x === f).length, 2, 'in Doubles every fact comes up twice');
});

test('in a small set, the weights pick which facts come up twice', () => {
  const plus1 = LEVELS[0];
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

test('progress is kept per adventure; weights and settings are shared', () => {
  const p = defaultProgress();
  assert.equal(p.version, 3);
  assert.deepEqual(Object.keys(p.adventures), THEME_IDS);
  applyResult(p.adventures.space, LEVELS[0], roundOf(20));
  assert.deepEqual(p.adventures.space.unlocked, ['add1', 'add2']);
  assert.deepEqual(p.adventures.undersea.unlocked, ['add1'], 'other adventures are untouched');
  assert.ok('weights' in p && 'muted' in p && 'timer' in p && 'adventure' in p);
  assert.equal(p.adventure, null, 'no adventure chosen until the picker is seen');
});

test('storage round-trips under the prefixed key and survives bad data', () => {
  const store = memoryStorage();
  const p = defaultProgress();
  const u = p.adventures.undersea;
  u.unlocked.push('add2');
  u.levels.add1 = { stars: 2, best: { correct: 19, avgMs: 2100 }, plays: 3 };
  u.seen = ['opening', 'after1'];
  u.openingSeen = true;
  u.at = 1;
  p.weights['7+8'] = 3;
  p.weights['10+10'] = 2;
  p.muted = true;
  p.timer = false;
  p.adventure = 'space';
  saveProgress(p, store);
  assert.ok(store._map.has(STORAGE_KEY));
  assert.equal(STORAGE_KEY, 'mathFacts.v1');
  assert.deepEqual(loadProgress(store), p);

  store.setItem(STORAGE_KEY, '{not json');
  assert.deepEqual(loadProgress(store), defaultProgress());

  store.setItem(
    STORAGE_KEY,
    JSON.stringify({
      version: 3,
      adventures: {
        undersea: { unlocked: ['bogus', 'add3'], levels: { zzz: {} }, seen: ['ending', 'nope', 'opening'], at: 99 },
        candyland: { unlocked: ['add2'] },
      },
      weights: { '0+5': 3, '12+5': 4, '3+4': 2 },
      muted: 'yes',
      timer: 'no',
      adventure: 'candyland',
    }),
  );
  const q = loadProgress(store);
  assert.deepEqual(q.weights, { '3+4': 2 }, 'weights for facts no longer in the game are dropped');
  assert.deepEqual(q.adventures.undersea.unlocked, ['add1', 'add3']);
  assert.deepEqual(q.adventures.undersea.levels, {});
  assert.deepEqual(q.adventures.undersea.seen, ['opening', 'ending'], 'unknown cutscenes dropped, story order kept');
  assert.equal(q.adventures.undersea.openingSeen, true);
  assert.equal(q.adventures.undersea.at, 0, 'the player icon cannot be past the first unpassed level');
  assert.ok(!('candyland' in q.adventures));
  assert.equal(q.muted, false);
  assert.equal(q.timer, true, 'timer is on unless saved as off');
  assert.equal(q.adventure, null, 'unknown adventures are dropped');
});

test('reset clears only the current adventure', () => {
  const p = defaultProgress();
  for (const id of ['undersea', 'space']) {
    applyResult(p.adventures[id], LEVELS[0], roundOf(20));
    p.adventures[id].seen = ['opening', 'after1'];
    p.adventures[id].openingSeen = true;
    p.adventures[id].at = 1;
  }
  p.weights['7+8'] = 3;
  p.muted = true;
  p.timer = false;
  p.adventure = 'space';
  resetAdventure(p, 'space');
  assert.deepEqual(p.adventures.space, defaultAdventure());
  assert.equal(p.adventures.undersea.levels.add1.stars, 3, 'other adventures kept');
  assert.deepEqual(p.weights, { '7+8': 3 });
  assert.equal(p.muted, true);
  assert.equal(p.timer, false);
  assert.equal(p.adventure, 'space', 'the chosen adventure is kept');
});

test('timer defaults to on and is saved', () => {
  const store = memoryStorage();
  assert.equal(defaultProgress().timer, true);
  const p = defaultProgress();
  p.timer = false;
  saveProgress(p, store);
  assert.equal(loadProgress(store).timer, false);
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
    theme: 'dinosaurs',
    ...extra,
  };
}

test('version 2 records move into the adventure that was picked, split into the nine levels', () => {
  const store = memoryStorage();
  store.setItem(STORAGE_KEY, JSON.stringify(v2Record()));
  const q = loadProgress(store);
  assert.equal(q.version, PROGRESS_VERSION);
  const d = q.adventures.dinosaurs;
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
  assert.deepEqual(d.unlocked, ['add1', 'add2', 'add3', 'add4', 'add5', 'add6'], 'unlocked in order up to the first level not passed');
  assert.equal(d.at, 5, 'the player icon is on the first level not passed');
  assert.deepEqual(d.seen, ['opening', 'after1', 'after2', 'after3', 'after4', 'after5'], 'opening and passed levels are rewatchable');
  assert.equal(d.openingSeen, true, "so the opening doesn't auto-play");
  assert.equal(d.finished, false);
  assert.deepEqual(q.adventures.undersea, defaultAdventure(), 'other adventures start fresh');
  assert.deepEqual(q.weights, { '7+8': 3 });
  assert.equal(q.muted, true);
  assert.equal(q.timer, false);
  assert.equal(q.adventure, 'dinosaurs');
});

test('a version 2 record can have stars past the player icon; they show once the player gets there', () => {
  const store = memoryStorage();
  const levels = {
    add1: { stars: 2, best: { correct: 19, avgMs: 2000 }, plays: 2 },
    add2: { stars: 3, best: { correct: 20, avgMs: 2000 }, plays: 2 },
    add3: { stars: 0, best: { correct: 15, avgMs: 2000 }, plays: 1 },
  };
  store.setItem(STORAGE_KEY, JSON.stringify(v2Record({ levels, unlocked: ['add1', 'add2', 'add3'] })));
  const d = loadProgress(store).adventures.dinosaurs;
  assert.equal(d.at, 2, 'Plus 1 and Plus 2 passed, Doubles is next');
  assert.deepEqual(d.unlocked, ['add1', 'add2', 'add3']);
  assert.equal(d.levels.add5.stars, 3, 'Sums to 10 keeps its stars');
  assert.deepEqual(d.seen, ['opening', 'after1', 'after2'], 'later chapters wait their turn');

  // Passing 3 and 4 unlocks 5 and, since 5 is already passed, 6 too.
  applyResult(d, LEVELS[2], roundOf(20));
  const info = applyResult(d, LEVELS[3], roundOf(18));
  assert.equal(info.unlocked.id, 'add5');
  assert.deepEqual(d.unlocked, ['add1', 'add2', 'add3', 'add4', 'add5', 'add6']);
  assert.equal(firstUnpassed(d), 5);
});

test('a version 2 record with no picked theme goes to Undersea; all passed is finished', () => {
  const store = memoryStorage();
  const levels = {};
  for (const id of ['add1', 'add2', 'add3', 'add4', 'add5', 'add6']) levels[id] = { stars: 1, best: { correct: 18, avgMs: 3000 }, plays: 1 };
  store.setItem(STORAGE_KEY, JSON.stringify(v2Record({ theme: null, levels, unlocked: Object.keys(levels) })));
  const q = loadProgress(store);
  const u = q.adventures.undersea;
  assert.equal(u.finished, true);
  assert.deepEqual(u.seen, SCENE_IDS, 'every cutscene, the ending too, is unlocked');
  assert.equal(u.seen.length, 10);
  assert.deepEqual(
    u.unlocked,
    LEVELS.map((l) => l.id),
  );
  assert.equal(u.at, LEVELS.length - 1);
  assert.equal(firstUnpassed(u), LEVELS.length);
  assert.equal(q.adventure, null, 'the picker still opens');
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
  for (const id of THEME_IDS) assert.deepEqual(q.adventures[id], defaultAdventure());
  assert.deepEqual(q.weights, { '7+8': 3 });
  assert.equal(q.muted, true);
  assert.equal(q.adventure, 'space');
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
    assert.equal(t.stops.length, LEVELS.length, `${where}: one stop per level`);
    assert.equal(new Set(t.stops.map((s) => s.name)).size, LEVELS.length, `${where}: stop names are unique`);
    assert.ok(
      t.stops.every((s) => s.name && s.icon),
      `${where}: stops have names and icons`,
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
