// Demo mode: its record, its switches, and the results it makes up.
import assert from 'node:assert/strict';
import { test } from 'vitest';

import { DEMO_MISSES, applyDemoQuery, demoAdventure, demoOn, demoRecord, demoResults, startDemo, stopDemo } from '../../src/game/demo.js';
import { LEVELS } from '../../src/game/levels.js';
import { getRound } from '../../src/game/quests.js';
import { summarizeRace } from '../../src/game/race.js';
import { applyResult, buildDeck, summarize } from '../../src/game/round.js';
import { STORAGE_KEY, bonusPassed, defaultAdventure, firstUnpassed, loadRecord, savePercent, saveRecord } from '../../src/game/storage.js';
import { THEME_IDS } from '../../src/themes/index.js';

function fakeStorage() {
  const data = new Map();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

test('the demo record has one save with everything passed, and loads back unchanged', () => {
  const rec = demoRecord();
  assert.equal(savePercent(rec.slots[0]), 100);
  assert.deepEqual(rec.slots.slice(1), [null, null, null]);
  const storage = fakeStorage();
  saveRecord(rec, storage);
  assert.deepEqual(loadRecord(storage), rec);
});

test('every point an adventure can jump to is a state the game accepts as it is', () => {
  for (const id of THEME_IDS) {
    for (const point of /** @type {const} */ (['new', 1, 2, 3, 4, 5, 6, 7, 8, 9, 'complete'])) {
      const rec = demoRecord();
      rec.slots[0].adventures[id] = demoAdventure(id, point);
      const storage = fakeStorage();
      saveRecord(rec, storage);
      assert.deepEqual(loadRecord(storage).slots[0].adventures[id], demoAdventure(id, point), `${id} ${point}`);
    }
  }
  assert.deepEqual(demoAdventure('undersea', 'new'), defaultAdventure());
  const at5 = demoAdventure('undersea', 5);
  assert.equal(firstUnpassed(at5), 4);
  assert.equal(bonusPassed(at5), 0);
  assert.deepEqual(at5.seen, ['opening', 'after1', 'after2', 'after3', 'after4']);
  assert.deepEqual(
    at5.branches.map((b) => b.shown),
    [true, true, false, false],
  );
});

test('demo mode turns on and off, keeps its progress while on, and survives blocked storage', () => {
  const storage = fakeStorage();
  assert.equal(demoOn(storage), false);
  assert.equal(startDemo(storage), true);
  const rec = loadRecord(storage);
  rec.slots[0] = null;
  saveRecord(rec, storage);
  startDemo(storage);
  assert.equal(loadRecord(storage).slots[0], null);
  stopDemo(storage);
  assert.equal(storage.getItem(STORAGE_KEY), null);

  const blocked = () => {
    throw new Error('blocked');
  };
  const bad = { getItem: blocked, setItem: blocked, removeItem: blocked };
  assert.equal(startDemo(bad), false);
  stopDemo(bad);
  assert.equal(startDemo(null), false);
});

test('?demo in the address turns it on, ?demo=off turns it off, and the rest of the query stays', () => {
  const storage = fakeStorage();
  assert.equal(applyDemoQuery('', storage), null);
  assert.equal(applyDemoQuery('?a=1', storage), null);
  assert.equal(demoOn(storage), false);
  assert.equal(applyDemoQuery('?demo', storage), '');
  assert.equal(demoOn(storage), true);
  assert.equal(applyDemoQuery('?a=1&demo=off', storage), '?a=1');
  assert.equal(demoOn(storage), false);
});

test('a round finished early scores the chosen stars or trophy, and a pass unlocks the next level', () => {
  const deck = buildDeck(getRound('sub', 'add1'));
  assert.deepEqual(
    DEMO_MISSES.story.map((m) => summarize(demoResults(deck, m)).stars),
    [3, 2, 1, 0],
  );
  assert.deepEqual(
    DEMO_MISSES.racing.map((m) => summarizeRace(/** @type {any} */ (demoResults(deck, m))).trophy),
    ['gold', 'silver', 'bronze', null],
  );
  const adv = demoAdventure('undersea', 1);
  const info = applyResult(adv, getRound('add', 'add1'), summarize(demoResults(deck, 2)));
  assert.equal(info.firstPass, true);
  assert.equal(info.unlocked, LEVELS[1]);
});
