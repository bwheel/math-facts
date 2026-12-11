// Smoke tests: the built game loads on the title screen, a new game starts
// each adventure, a round plays and pauses, saves load, and a bonus quest opens.
import { expect, test } from '@playwright/test';

/** Matches a whole class name, so 'correct' does not match 'incorrect'. */
const cls = (name) => new RegExp(`(^|\\s)${name}(\\s|$)`);

const ADVENTURES = ['undersea', 'space', 'dinosaurs', 'jungle', 'rainbow', 'construction'];

/** Fails the test on any uncaught error or console error. */
function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`));
  return errors;
}

/** New Game: slot, name, adventure; skip the opening and land on the map. */
async function newGame(page, id, { slot = 0, preset = 'fox' } = {}) {
  await page.goto('./');
  await expect(page.locator('#screen-title')).toBeVisible();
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
  return { a, b, answer: a + b };
}

test('the title screen comes first; Load waits for a saved game', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('./');
  await expect(page.locator('#title-heading')).toHaveText(/Math Facts\s+Adventures/);
  await expect(page.locator('.title-guide')).toHaveCount(6);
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
