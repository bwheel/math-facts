// Smoke tests: the built game loads, each adventure starts, and a round plays.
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

/** First launch: pick an adventure, skip the opening, land on the map. */
async function startAdventure(page, id) {
  await page.goto('./');
  const picker = page.locator('#picker');
  await expect(picker).toBeVisible();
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

for (const id of ADVENTURES) {
  test(`${id}: first launch shows the opening and the map`, async ({ page }) => {
    const errors = watchErrors(page);
    await startAdventure(page, id);
    await expect(page.locator('#map-title')).not.toHaveText('Math Facts Adventures');
    await expect(page.locator('.wm-stop-btn:not([disabled])').first()).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('level 1 plays: right answer, wrong answer with a hint, progress saved', async ({ page }) => {
  test.setTimeout(60_000);
  const errors = watchErrors(page);
  await startAdventure(page, 'undersea');

  // Level 1 intro; on a first play Start waits for the strategy demo.
  await page.locator('.wm-stop-btn:not([disabled])').first().click();
  await expect(page.locator('#screen-intro')).toBeVisible();
  await page.locator('#intro-start').click();
  await expect(page.locator('#screen-game')).toBeVisible({ timeout: 20_000 });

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

  // Reloading keeps the chosen adventure: no picker, no opening again.
  await page.reload();
  await expect(page.locator('#screen-map')).toBeVisible();
  await expect(page.locator('#picker')).toBeHidden();
  await expect(page.locator('#cutscene')).toBeHidden();
  expect(errors).toEqual([]);
});
