// Smoke tests: the built game loads on the title screen, a new game starts
// each adventure, a round plays and pauses, saves load, a bonus quest opens,
// every icon comes from the SVG sprite, the game plays offline after one
// visit, the desktop-only controls work when Tauri is there, and demo mode
// opens everything without touching real saves.
import { expect, test } from '@playwright/test';

/** Matches a whole class name, so 'correct' does not match 'incorrect'. */
const cls = (name) => new RegExp(`(^|\\s)${name}(\\s|$)`);

const ADVENTURES = ['undersea', 'space', 'dinosaurs', 'jungle', 'rainbow', 'construction', 'speedway', 'river', 'slopes', 'balloon', 'park', 'railway'];

/** Fails the test on any uncaught error or console error. */
function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`));
  return errors;
}

/** Press Play on the title screen's welcome step to reach the menu. */
async function play(page) {
  await page.locator('#title-start').click();
  await expect(page.locator('#title-menu')).toBeVisible();
}

/** New Game: slot, name, adventure; skip the opening and land on the map. */
async function newGame(page, id, { slot = 0, preset = 'fox' } = {}) {
  await page.goto('./');
  await expect(page.locator('#screen-title')).toBeVisible();
  await play(page);
  await page.locator('#title-new').click();
  await page.locator(`#new-slots .slot-pick[data-slot="${slot}"]`).click();
  await page.locator(`#new-names [data-preset="${preset}"]`).click();
  const picker = page.locator('#picker');
  await expect(picker).toBeVisible();
  await expect(page.locator('#picker-close')).toBeHidden();
  await picker.locator(`.adv-pick[value="${id}"]`).click();
  await expect(page.locator('#cutscene')).toBeVisible();
  await page.locator('#cs-skip').click();
  await expect(page.locator('#cutscene')).toBeHidden();
  await expect(page.locator('#screen-map')).toBeVisible();
}

/** The card on screen, once it is ready for an answer. */
async function currentFact(page) {
  const card = page.locator('#card');
  for (const c of ['blank', 'correct', 'incorrect', 'timeout']) await expect(card).not.toHaveClass(cls(c));
  const a = Number(await page.locator('#op-a').textContent());
  const b = Number(await page.locator('#op-b').textContent());
  const minus = (await page.locator('#op-sym').textContent()) === '−';
  return { a, b, answer: minus ? a - b : a + b };
}

test('the title screen comes first; Load waits for a saved game', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('./');
  await expect(page.locator('#title-heading')).toHaveText(/Math Facts\s+Adventures/);
  await expect(page.locator('.title-guide')).toHaveCount(12);
  // The welcome step: only Play, with focus; Enter opens the menu.
  await expect(page.locator('#title-menu')).toBeHidden();
  await expect(page.locator('#title-start')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#title-start')).toBeHidden();
  await expect(page.locator('#title-menu')).toBeVisible();
  await expect(page.locator('#title-load')).toBeDisabled();
  await expect(page.locator('#title-load')).toContainText('No saved games yet');
  // Arrow keys move between the buttons.
  await expect(page.locator('#title-new')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#title-settings')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#settings')).toBeVisible();
  await expect(page.locator('#settings-reset')).toBeHidden();
  await page.locator('#switch-music').click();
  await expect(page.locator('#switch-music')).toHaveAttribute('aria-checked', 'false');
  await page.locator('#settings-back').click();
  await page.reload();
  // A tap anywhere on the welcome step opens the menu too.
  await page.locator('#title-heading').click();
  await expect(page.locator('#title-menu')).toBeVisible();
  await page.locator('#title-settings').click();
  await expect(page.locator('#switch-music')).toHaveAttribute('aria-checked', 'false');
  expect(errors).toEqual([]);
});

for (const id of ADVENTURES) {
  test(`${id}: a new game shows the opening and the map`, async ({ page }) => {
    const errors = watchErrors(page);
    await newGame(page, id);
    await expect(page.locator('#map-title')).not.toHaveText('Math Facts Adventures');
    await expect(page.locator('.wm-stop-btn:not([disabled])').first()).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('level 1 plays untimed: right answer, wrong answer with a hint, pause, progress saved', async ({ page }) => {
  test.setTimeout(60_000);
  const errors = watchErrors(page);
  await newGame(page, 'undersea');

  // Level 1 intro; on a first play Start waits for the strategy demo.
  await page.locator('.wm-stop-btn:not([disabled])').first().click();
  await expect(page.locator('#screen-intro')).toBeVisible();
  await page.locator('#intro-start').click();
  await expect(page.locator('#screen-game')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('#timer')).toBeHidden();

  // Right answer, typed on the keyboard.
  let fact = await currentFact(page);
  await page.keyboard.type(String(fact.answer));
  await page.keyboard.press('Enter');
  await expect(page.locator('#card')).toHaveClass(cls('correct'));
  await expect(page.locator('#pips .pip').first()).toHaveClass(cls('correct'));

  // Wrong answer, tapped on the number pad: the card shows the answer, then a hint.
  fact = await currentFact(page);
  const wrong = String((fact.answer + 1) % 10);
  await page.locator(`#pad [data-key="${wrong}"]`).click();
  await page.locator('#pad [data-key="ok"]').click();
  await expect(page.locator('#card')).toHaveClass(cls('incorrect'));
  await expect(page.locator('#pips .pip').nth(1)).toHaveClass(cls('incorrect'));
  await expect(page.locator('#answer')).toHaveText(String(fact.answer));
  await expect(page.locator('#hint')).toBeVisible();
  await page.locator('#hint-ok').click();
  await expect(page.locator('#hint')).toBeHidden();

  // Escape pauses: the card hides until Resume.
  await currentFact(page);
  await page.keyboard.press('Escape');
  await expect(page.locator('#pause')).toBeVisible();
  await expect(page.locator('#card')).toBeHidden();
  await page.locator('#pause-resume').click();
  await expect(page.locator('#card')).toBeVisible();

  // Back to map from the pause menu drops the round.
  await page.locator('#game-pause').click();
  await page.locator('#pause-map').click();
  await expect(page.locator('#screen-map')).toBeVisible();

  // Reloading goes to the title; Load opens the save on its map, no opening again.
  await page.reload();
  await expect(page.locator('#screen-title')).toBeVisible();
  await play(page);
  await page.locator('#title-load').click();
  const tile = page.locator('#load-slots .slot-tile.used');
  await expect(tile).toHaveCount(1);
  await expect(tile).toContainText('Rocket Fox');
  await expect(tile).toContainText('0%');
  await tile.locator('.slot-pick').click();
  await expect(page.locator('#screen-map')).toBeVisible();
  await expect(page.locator('#cutscene')).toBeHidden();
  expect(errors).toEqual([]);
});

/** The race's current row once it is on the road: the equation's answer and the three lane answers. */
async function currentRow(page) {
  await expect(page.locator('.race-row .rm')).toHaveCount(3);
  await expect(page.locator('.race-row')).not.toHaveClass(cls('passed'));
  const eq = (await page.locator('.rv-eq').textContent()) ?? '';
  const minus = eq.includes('−');
  const [a, b] = eq.split(minus ? '−' : '+').map((n) => Number(n.trim()));
  const answer = minus ? a - b : a + b;
  const answers = (await page.locator('.race-row .rm b').allTextContents()).map(Number);
  return { answer, answers, lane: answers.indexOf(answer) };
}

/** Steers from lane `from` to lane `to` with the keyboard (arrows or A/D). */
async function steerTo(page, from, to) {
  for (let l = from; l < to; l++) await page.keyboard.press(l % 2 ? 'd' : 'ArrowRight');
  for (let l = from; l > to; l--) await page.keyboard.press(l % 2 ? 'a' : 'ArrowLeft');
}

test('a race: steer into the right answer, turbo, miss one and drop a place, pause hides the row', async ({ page }) => {
  test.setTimeout(90_000);
  const errors = watchErrors(page);
  await newGame(page, 'speedway');
  await expect(page.locator('#picker')).toBeHidden();

  // The picker groups the twelve adventures.
  await page.locator('#adventure-btn').click();
  await expect(page.locator('#picker .picker-group')).toHaveText(['Story adventures', 'Racing adventures']);
  await expect(page.locator('#picker .adv-racing')).toHaveCount(6);
  await expect(page.locator('#picker .adv-racing .tile-gold').first()).toContainText('Gold: 0 of 21');
  await page.keyboard.press('Escape');

  // Level 1: the same intro as flash cards, then the race screen.
  await page.locator('.wm-stop-btn:not([disabled])').first().click();
  await expect(page.locator('#screen-intro')).toBeVisible();
  await page.locator('#intro-start').click();
  await expect(page.locator('#screen-race')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('.race-place')).toHaveText('1st');
  await expect(page.locator('.race-rival')).toHaveCount(3);
  await expect(page.locator('#mute-btn')).toBeVisible();

  // Row 1: steer into the correct answer, then hold turbo (Up arrow): the row
  // rushes down while it is held, and eases back when it is let go.
  let at = 1; // the vehicle starts in the middle lane
  let row = await currentRow(page);
  expect(row.answers).toHaveLength(3);
  expect(row.lane).toBeGreaterThanOrEqual(0);
  await steerTo(page, at, row.lane);
  at = row.lane;
  await page.keyboard.down('ArrowUp');
  await expect(page.locator('#race-turbo')).toHaveClass(cls('on'));
  await page.keyboard.up('ArrowUp');
  await expect(page.locator('#race-turbo')).not.toHaveClass(cls('on')); // only while held
  await page.keyboard.down('ArrowUp');
  await expect(page.locator('#race-turbo')).toHaveClass(cls('on'));
  await expect(page.locator(`.race-row .rm[data-lane="${row.lane}"]`)).toHaveClass(cls('hit'), { timeout: 8_000 });
  await page.keyboard.up('ArrowUp');
  await expect(page.locator('.race-place')).toHaveText('1st');
  await expect(page.locator('.race-count')).toContainText('Row 1 of 20');

  // Row 2: steer into a wrong answer. The fact flashes on the vehicle and a rival passes.
  row = await currentRow(page);
  await expect(page.locator('.race-count')).toContainText('Row 2 of 20');
  const lane = [0, 1, 2].find((l) => l !== row.lane) ?? 0;
  await steerTo(page, at, lane);
  await expect(page.locator('#race-turbo')).not.toHaveClass(cls('on'), { timeout: 5_000 }); // each row starts at its own speed
  await page.locator('#race-turbo').hover();
  await page.mouse.down(); // hold the turbo button
  await expect(page.locator('#race-turbo')).toHaveClass(cls('on'));
  await expect(page.locator(`.race-row .rm[data-lane="${lane}"]`)).toHaveClass(cls('bumped'), { timeout: 8_000 });
  await expect(page.locator('#race-turbo')).not.toHaveClass(cls('on')); // a miss ends turbo, even while held
  await page.mouse.up();
  await expect(page.locator('.rv-eq')).toContainText(`= ${row.answer}`);
  await expect(page.locator('.race-place')).toHaveText('2nd');
  await expect(page.locator('.race-rival.ahead')).toHaveCount(1);

  // Escape pauses: the answers and the equation hide until play resumes.
  await currentRow(page);
  await page.keyboard.press('Escape');
  await expect(page.locator('#pause')).toBeVisible();
  await expect(page.locator('.race-row .rm b').first()).toBeHidden();
  await expect(page.locator('.rv-eq')).toBeHidden();
  await page.locator('#pause-resume').click();
  await expect(page.locator('#countdown')).toBeVisible();
  await expect(page.locator('.rv-eq')).toBeVisible({ timeout: 5_000 });

  // Back to map drops the race: not scored, no trophy.
  await page.locator('#race-pause').click();
  await page.locator('#pause-map').click();
  await expect(page.locator('#screen-map')).toBeVisible();
  await expect(page.locator('.wm-stop .stop-trophy').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('undersea: the correct-answer bubbles fly out, not a frozen row', async ({ page }) => {
  test.setTimeout(60_000);
  const errors = watchErrors(page);
  await newGame(page, 'undersea');
  await page.locator('.wm-stop-btn:not([disabled])').first().click();
  await page.locator('#intro-start').click();
  await expect(page.locator('#screen-game')).toBeVisible({ timeout: 20_000 });
  const fact = await currentFact(page);
  await page.keyboard.type(String(fact.answer));
  await page.keyboard.press('Enter');
  const bubbles = page.locator('#fx .particle.p-bubble');
  await expect(bubbles.first()).toBeAttached();
  // The speech-bubble .bubble style once made them position: relative, inline and unmoving.
  const positions = await bubbles.evaluateAll((ps) => ps.map((p) => getComputedStyle(p).position));
  expect(positions.length).toBeGreaterThan(0);
  expect(new Set(positions)).toEqual(new Set(['absolute']));
  expect(errors).toEqual([]);
});

test('a skipped cutscene stays stopped: no hidden panels dim the scene later', async ({ page }) => {
  const errors = watchErrors(page);
  await page.clock.install();
  await page.goto('./');
  await play(page);
  await page.locator('#title-new').click();
  await page.locator('#new-slots .slot-pick[data-slot="0"]').click();
  await page.locator('#new-names [data-preset="fox"]').click();
  await page.locator('#picker .adv-pick[value="undersea"]').click();
  // Skip while panel 1 is still typing (the opening's later panels dim the reef).
  await expect(page.locator('#cutscene')).toBeVisible();
  await page.locator('#cs-skip').click();
  await expect(page.locator('#cutscene')).toBeHidden();
  await expect(page.locator('#screen-map')).toBeVisible();
  // Long enough for every panel of the opening to have played.
  await page.clock.runFor(90_000);
  const state = await page.evaluate(() => ({
    filter: document.getElementById('scene')?.style.filter,
    panels: document.querySelectorAll('#cs-dots li.on').length,
  }));
  expect(state).toEqual({ filter: '', panels: 1 });
  await expect(page.locator('#cutscene')).toBeHidden();
  expect(errors).toEqual([]);
});

test('subtraction: map chip, minus cards, a right answer, and a count-back hint', async ({ page }) => {
  test.setTimeout(60_000);
  const errors = watchErrors(page);
  await newGame(page, 'space');
  const first = page.locator('.wm-stop-btn:not([disabled])').first();
  await expect(first).toHaveAccessibleName(/^Level 1, Launch Pad\. Minus 1 and 2\. 0 stars/);
  await expect(first.locator('.chip')).toHaveText('−1 −2');

  // The picker shows and says which operation each adventure practices.
  await page.locator('#adventure-btn').click();
  await expect(page.locator('#picker .tile-op')).toHaveCount(12);
  await expect(page.locator('.adv-pick[value="space"]')).toHaveAccessibleName(/Subtraction/);
  await expect(page.locator('.adv-pick[value="undersea"]')).toHaveAccessibleName(/Addition/);
  await expect(page.locator('.adv-pick .tile-op use[href="#icon-ui-minus"]')).toHaveCount(6);
  await page.keyboard.press('Escape');

  await first.click();
  await expect(page.locator('#intro-trick-name')).toHaveText('Count back');
  await page.locator('#intro-start').click();
  await expect(page.locator('#screen-game')).toBeVisible({ timeout: 20_000 });
  let fact = await currentFact(page);
  await expect(page.locator('#op-sym')).toHaveText('−');
  await expect(page.locator('#live')).toHaveText(`${fact.a} minus ${fact.b}`);
  expect([1, 2]).toContain(fact.b);
  await page.keyboard.type(String(fact.answer));
  await page.keyboard.press('Enter');
  await expect(page.locator('#card')).toHaveClass(cls('correct'));

  fact = await currentFact(page);
  await page.keyboard.type(String(fact.answer + 1));
  await page.keyboard.press('Enter');
  await expect(page.locator('#hint')).toBeVisible();
  await expect(page.locator('#hint-visual')).toHaveAttribute('data-strategy', 'countBack');
  await expect(page.locator('#live')).toContainText(`${fact.a} minus ${fact.b} is ${fact.answer}. Start at ${fact.a}. Hop back`);
  expect(errors).toEqual([]);
});

/** The equation on the vehicle, measured with the longest fact: it stays inside one lane. */
for (const id of ['speedway', 'river', 'slopes', 'balloon', 'park', 'railway']) {
  test(`${id}: the longest equation fits on the vehicle's plate`, async ({ page }) => {
    test.setTimeout(60_000);
    const errors = watchErrors(page);
    await page.setViewportSize({ width: 768, height: 1024 }); // a tablet in portrait: the narrowest lanes
    await newGame(page, id);
    await page.locator('.wm-stop-btn:not([disabled])').first().click();
    await page.locator('#intro-start').click();
    await expect(page.locator('#screen-race')).toBeVisible({ timeout: 20_000 });
    const row = await currentRow(page);
    expect(row.lane).toBeGreaterThanOrEqual(0);
    const minus = ['river', 'slopes', 'balloon'].includes(id);
    expect(await page.locator('.rv-eq').textContent()).toContain(minus ? '−' : '+');
    if (minus) expect(Math.max(...row.answers)).toBeLessThanOrEqual(10);
    const fit = await page.evaluate(
      (text) => {
        const box = (sel) => /** @type {Element} */ (document.querySelector(sel)).getBoundingClientRect();
        /** @type {Element} */ (document.querySelector('.rv-eq')).textContent = text;
        const [plate, eq] = [box('.rv-plate'), box('.rv-eq')];
        return {
          plate: plate.width,
          lane: box('.race-track').width / 3,
          inside: eq.left >= plate.left && eq.right <= plate.right,
        };
      },
      minus ? '20 − 10' : '10 + 10',
    );
    expect(fit.inside).toBe(true);
    expect(fit.plate).toBeLessThanOrEqual(fit.lane);
    expect(errors).toEqual([]);
  });
}

/** A version 5 record whose last-played adventure (dinosaurs) became subtraction. */
function v5Record() {
  const rec = questRecord();
  const save = /** @type {any} */ (rec.slots[0]);
  save.adventures.dinosaurs = structuredClone(save.adventures.undersea);
  save.adventure = 'dinosaurs';
  return { ...rec, version: 5 };
}

test('a version 5 save: the reset adventure played last starts with its opening, and addition is kept', async ({ page }) => {
  const errors = watchErrors(page);
  await page.addInitScript((rec) => {
    if (!localStorage.getItem('mathFacts.v1')) localStorage.setItem('mathFacts.v1', JSON.stringify(rec));
  }, v5Record());
  await page.goto('./');
  await play(page);
  await page.locator('#title-load').click();
  await expect(page.locator('#load-slots .slot-tile.used')).toContainText('Sunny Owl');
  await page.locator('#load-slots .slot-pick[data-slot="0"]').click();
  await expect(page.locator('#cutscene')).toBeVisible();
  await page.locator('#cs-skip').click();
  await expect(page.locator('#cutscene')).toBeHidden();
  await expect(page.locator('.wm-stop-btn:not([disabled])')).toHaveCount(1);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('mathFacts.v1') ?? '{}'));
  expect(saved.version).toBe(6);
  expect(saved.slots[0].adventures.undersea.levels.add2.stars).toBe(2);
  expect(saved.slots[0].adventures.dinosaurs.levels).toEqual({});

  // The upgrade ran once: the opening doesn't play again.
  await page.reload();
  await play(page);
  await page.locator('#title-load').click();
  await page.locator('#load-slots .slot-pick[data-slot="0"]').click();
  await expect(page.locator('#screen-map')).toBeVisible();
  await expect(page.locator('#cutscene')).toBeHidden();
  expect(errors).toEqual([]);
});

/** A version 4 record: undersea with levels 1–2 passed and quest 1's branch shown. */
function questRecord() {
  const stop = { stars: 2, best: { correct: 19, avgMs: 2000 }, plays: 1 };
  return {
    version: 4,
    settings: { music: false, effects: false, muted: true },
    slots: [
      {
        name: 'Sunny Owl',
        avatar: 'owl',
        created: 1,
        played: 1,
        adventure: 'undersea',
        weights: {},
        adventures: {
          undersea: {
            unlocked: ['add1', 'add2', 'add3'],
            levels: { add1: stop, add2: stop },
            seen: ['opening', 'after1', 'after2'],
            openingSeen: true,
            at: 2,
            icon: 'add3',
            branches: [{ shown: true, at: 0 }],
          },
        },
      },
      null,
      null,
      null,
    ],
  };
}

test('a bonus quest: opening cutscene, timed intro, and its own tag', async ({ page }) => {
  test.setTimeout(60_000);
  const errors = watchErrors(page);
  await page.addInitScript((rec) => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem('mathFacts.v1', JSON.stringify(rec));
      sessionStorage.setItem('seeded', '1');
    }
  }, questRecord());
  await page.goto('./');
  await play(page);
  await page.locator('#title-load').click();
  await page.locator('#load-slots .slot-pick[data-slot="0"]').click();
  await expect(page.locator('#screen-map')).toBeVisible();

  const bonus = page.locator('.wm-bonus .wm-stop-btn:not([disabled])');
  await expect(bonus).toHaveCount(1);
  await expect(bonus).toHaveAccessibleName(/Bonus quest, Seahorse Race, stop 1\. 10 seconds per card\. Plus 1 and Plus 2/);
  // The stop is off screen (the camera frames the player icon), so click it directly.
  await bonus.dispatchEvent('click');
  await expect(page.locator('#cutscene')).toBeVisible({ timeout: 5_000 });
  await page.locator('#cs-skip').click();
  await expect(page.locator('#screen-intro')).toBeVisible();
  await expect(page.locator('#intro-level')).toContainText('Seahorse Race');
  await expect(page.locator('#intro-level')).toContainText('10s');
  await page.locator('#intro-start').click();
  await expect(page.locator('#screen-game')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('#timer')).toBeVisible();
  expect(errors).toEqual([]);
});

/** Pictures that must never show as text: emoji and symbol characters. */
const PICTURES = /\p{Extended_Pictographic}|\u{FE0F}|[\u{2605}\u{2606}\u{2713}-\u{2718}\u{25B6}\u{25C0}\u{23F8}-\u{23FA}\u{2669}-\u{266C}]/u;

for (const id of ['undersea', 'construction']) {
  test(`${id}: every icon is drawn from the SVG sprite, with no emoji`, async ({ page }) => {
    const errors = watchErrors(page);
    await newGame(page, id);
    const report = await page.evaluate(() => {
      const uses = [...document.querySelectorAll('use')].map((u) => u.getAttribute('href'));
      const missing = uses.filter((h) => !h?.startsWith('#icon-') || !document.getElementById(h.slice(1)));
      const stop = document.querySelector('.wm-stop .stop-icon svg');
      const box = stop?.getBoundingClientRect();
      return { uses: uses.length, missing, stopSize: box ? [box.width, box.height] : null, text: document.body.innerText };
    });
    expect(report.uses).toBeGreaterThan(20);
    expect(report.missing).toEqual([]);
    expect(report.stopSize?.[0]).toBeGreaterThan(40);
    expect(report.text).not.toMatch(PICTURES);
    await expect(page.locator(`#icon-sprite symbol#icon-${id}-${id === 'undersea' ? 'kelp-forest' : 'crane-top'}`)).toHaveCount(1);
    // The browser has no Quit button or Fullscreen switch.
    await page.locator('#home-btn').click();
    await expect(page.locator('#screen-title')).toBeVisible();
    // The welcome step shows once per launch.
    await expect(page.locator('#title-start')).toBeHidden();
    await expect(page.locator('#title-quit')).toBeHidden();
    await page.locator('#title-settings').click();
    await expect(page.locator('#switch-fullscreen')).toBeHidden();
    expect(errors).toEqual([]);
  });
}

test('after one visit online, the game loads and plays offline', async ({ page, context, browserName }) => {
  test.setTimeout(60_000);
  const errors = watchErrors(page);
  await page.goto('./');
  await expect(page.locator('#screen-title')).toBeVisible();
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', './manifest.webmanifest');
  const manifest = await (await page.request.get('./manifest.webmanifest')).json();
  expect(manifest).toMatchObject({ name: 'Math Facts Adventures', short_name: 'Math Facts', display: 'standalone' });
  const ready = await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return false;
    await navigator.serviceWorker.ready;
    return true;
  });
  test.skip(!ready, `no service workers in this ${browserName} build`);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('#screen-title')).toBeVisible();
  await play(page);
  await page.locator('#title-new').click();
  await page.locator('#new-slots .slot-pick[data-slot="0"]').click();
  await page.locator('#new-names [data-preset="fox"]').click();
  await page.locator('#picker .adv-pick[value="space"]').click();
  await page.locator('#cs-skip').click();
  await expect(page.locator('#screen-map')).toBeVisible();
  await context.setOffline(false);
  expect(errors).toEqual([]);
});

test('desktop app: Quit, Ctrl+Q, the Fullscreen switch and F11', async ({ page }) => {
  const errors = watchErrors(page);
  // A stand-in for Tauri's global API (withGlobalTauri), as the desktop app has it.
  await page.addInitScript(() => {
    const calls = [];
    let full = false;
    const win = {
      close: async () => calls.push('close'),
      isFullscreen: async () => full,
      setFullscreen: async (on) => {
        full = on;
        calls.push(`fullscreen:${on}`);
      },
    };
    Object.assign(window, { __TAURI__: { window: { getCurrentWindow: () => win } }, tauriCalls: calls });
  });
  const calls = () => page.evaluate(() => /** @type {any} */ (window).tauriCalls);
  await page.goto('./');
  await play(page);
  const quitBtn = page.locator('#title-quit');
  await expect(quitBtn).toBeVisible();
  const box = await quitBtn.boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(64);
  // Arrow keys reach it.
  await page.keyboard.press('ArrowUp');
  await expect(quitBtn).toBeFocused();

  // F11 works from any screen, and Escape does not leave fullscreen.
  await page.keyboard.press('F11');
  await expect.poll(calls).toEqual(['fullscreen:true']);
  await page.locator('#title-settings').click();
  const sw = page.locator('#switch-fullscreen');
  await expect(sw).toBeVisible();
  await expect(sw).toHaveAttribute('aria-checked', 'true');
  await expect(sw).toContainText('On');
  await sw.click();
  await expect(sw).toHaveAttribute('aria-checked', 'false');
  await page.keyboard.press('F11');
  await expect(sw).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('Escape');
  await expect(page.locator('#settings')).toBeHidden();
  await expect.poll(calls).toEqual(['fullscreen:true', 'fullscreen:false', 'fullscreen:true']);

  // Ctrl+Q and the Quit button close the app straight away.
  await page.keyboard.press('Control+q');
  await expect.poll(calls).toContain('close');
  await quitBtn.click();
  await expect.poll(async () => (await calls()).filter((c) => c === 'close').length).toBe(2);
  expect(errors).toEqual([]);
});

/** Opens the demo save on its map (demo mode is on). */
async function demoMap(page) {
  await play(page);
  await page.locator('#title-load').click();
  await expect(page.locator('#load-slots .slot-tile.used')).toContainText('100%');
  await page.locator('#load-slots .slot-pick[data-slot="0"]').click();
  await expect(page.locator('#screen-map')).toBeVisible();
  await expect(page.locator('#cutscene')).toBeHidden();
}

/** Picks a choice in the demo panel. */
async function demoPick(page, value) {
  await page.locator('#demo-badge').click();
  await page.locator(`#demo button[value="${value}"]`).click();
}

test('demo mode: seven taps turn it on, Exit turns it off, and real saves are untouched', async ({ page }) => {
  const errors = watchErrors(page);
  await page.addInitScript((rec) => {
    if (!localStorage.getItem('mathFacts.v1')) localStorage.setItem('mathFacts.v1', JSON.stringify(rec));
  }, questRecord());
  await page.goto('./');
  const real = () => page.evaluate(() => localStorage.getItem('mathFacts.v1'));
  const before = await real();
  await expect(page.locator('#demo-badge')).toBeHidden();
  // The first tap also opens the menu; six are not enough.
  for (let i = 0; i < 6; i++) await page.locator('#title-heading').click();
  await expect(page.locator('#confirm')).toBeHidden();
  await page.locator('#title-heading').click();
  await expect(page.locator('#confirm')).toBeVisible();
  await page.locator('#confirm-ok').click();
  await expect(page.locator('#demo-badge')).toBeVisible();

  // It survives a reload, and everything saved in it stays in the tab.
  await page.reload();
  await expect(page.locator('#demo-badge')).toBeVisible();
  await demoMap(page);
  await expect(page.locator('.wm-stop-btn[disabled]')).toHaveCount(0);
  await demoPick(page, 'jump:3');
  await expect(page.locator('.wm-stop-btn:not([disabled])')).toHaveCount(4); // levels 1-3 and quest 1's first stop
  await page.locator('#mute-btn').click();

  await demoPick(page, 'exit');
  await expect(page.locator('#screen-title')).toBeVisible();
  await expect(page.locator('#demo-badge')).toBeHidden();
  expect(await real()).toBe(before);
  await play(page);
  await page.locator('#title-load').click();
  await expect(page.locator('#load-slots .slot-tile.used')).toContainText('Sunny Owl');

  // The address turns it on and off too, and is tidied.
  await page.goto('./?demo');
  await expect(page.locator('#demo-badge')).toBeVisible();
  expect(new URL(page.url()).search).toBe('');
  await page.goto('./?demo=off');
  await expect(page.locator('#demo-badge')).toBeHidden();
  expect(await real()).toBe(before);
  expect(errors).toEqual([]);
});

test('demo mode: finish a level and a race early, with the real results and story', async ({ page }) => {
  test.setTimeout(60_000);
  const errors = watchErrors(page);
  await page.goto('./?demo');
  await demoMap(page);
  await demoPick(page, 'jump:2');
  await page.locator('.wm-stop-btn[aria-label^="Level 2,"]').click();
  await page.locator('#intro-start').click();
  await expect(page.locator('#screen-game')).toBeVisible({ timeout: 20_000 });
  // Closing the panel without a choice goes back to the round.
  await page.locator('#demo-badge').click();
  await expect(page.locator('#card')).toBeHidden();
  await page.locator('#demo-close').click();
  await currentFact(page);
  await demoPick(page, 'finish:1');
  await expect(page.locator('#screen-results')).toBeVisible();
  await expect(page.locator('#res-stars')).toHaveAttribute('aria-label', '2 of 3 stars');
  await expect(page.locator('#res-missed li')).toHaveCount(1);
  await expect(page.locator('#res-status')).toContainText('unlocked!');
  // A first pass: its story plays. The panel opens over a cutscene, and its keys stay in the panel.
  await page.locator('#btn-story').click();
  await expect(page.locator('#cutscene')).toBeVisible();
  await page.locator('#demo-badge').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#demo')).toBeHidden();
  await expect(page.locator('#cutscene')).toBeVisible();
  await page.locator('#cs-skip').click();
  await expect(page.locator('.wm-stop-btn:not([disabled])')).toHaveCount(4, { timeout: 15_000 });

  // A race, finished third.
  await expect(async () => {
    await page.locator('#adventure-btn').click({ timeout: 1000 });
    await expect(page.locator('#picker')).toBeVisible({ timeout: 500 });
  }).toPass();
  await page.locator('#picker .adv-pick[value="speedway"]').click();
  await expect(page.locator('#map-title')).not.toHaveText('');
  await page.locator('.wm-stop-btn[aria-label^="Level 9,"]').click();
  await page.locator('#intro-start').click();
  await expect(page.locator('#screen-race')).toBeVisible({ timeout: 20_000 });
  await currentRow(page);
  const [badge, steer] = [await page.locator('#demo-badge').boundingBox(), await page.locator('#steer-left').boundingBox()];
  expect((badge?.y ?? 0) + (badge?.height ?? 0)).toBeLessThanOrEqual(steer?.y ?? 0); // steering stays clear
  await demoPick(page, 'finish:2');
  await expect(page.locator('#screen-results')).toBeVisible();
  await expect(page.locator('#res-stars')).toHaveAttribute('aria-label', /^3rd place\. Bronze trophy/);
  await expect(page.locator('#res-missed li')).toHaveCount(2);
  expect(errors).toEqual([]);
});
