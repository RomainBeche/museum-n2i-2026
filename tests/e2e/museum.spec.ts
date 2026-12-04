import { expect, test, type Page } from '@playwright/test';
import { YEARS } from '../../src/content/collection';

/** Fails the test on any console error or uncaught exception. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

async function openCorridor(page: Page) {
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/corridor-ready/);
}

/** Waits until the walk has come to rest: the scroll has not moved for a full second. */
async function settle(page: Page) {
  let last = -1;
  let still = 0;
  await expect
    .poll(
      async () => {
        const y = await page.evaluate(() => window.scrollY);
        still = y === last ? still + 1 : 0;
        last = y;
        return still;
      },
      { timeout: 15_000, intervals: [250] },
    )
    .toBeGreaterThanOrEqual(4);
}

/** Jumps to an artwork through the year rail and waits until it can be entered. */
async function goToYear(page: Page, index: number) {
  await page.locator('.rail__button').nth(index).click();
  await expect(page.locator('.hint')).toBeVisible();
  await expect(page.locator('.hint')).toHaveAttribute('aria-label', new RegExp(`${YEARS[index]}`));
  await settle(page);
}

test.describe('corridor (desktop)', () => {
  test('starts without console errors and lists 20 years', async ({ page }) => {
    const errors = watchErrors(page);
    await openCorridor(page);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Musée des Réussites de l’Humanité',
    );
    await expect(page.getByRole('navigation', { name: /Œuvres du couloir/ })).toBeVisible();
    await expect(page.locator('.rail__button')).toHaveCount(20);
    await expect(page.locator('.rail__button').first()).toHaveAttribute(
      'aria-label',
      '2046 — Le Pacte de la Planète Réparée',
    );
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
  });

  test('opening and closing an exhibit keeps the visitor in place', async ({ page }) => {
    const errors = watchErrors(page);
    await openCorridor(page);
    await page.getByRole('button', { name: 'Commencer la visite' }).click();
    await expect(page.locator('.hint')).toBeVisible();
    await settle(page);
    const before = await page.evaluate(() => window.scrollY);

    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Le Pacte de la Planète Réparée' });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('.exhibit__media .pacte')).toBeVisible();
    await expect(page.locator('html')).toHaveClass(/corridor-hidden/);

    await page.keyboard.press('i');
    await expect(dialog.locator('#exhibit-info')).toBeHidden();
    await page.keyboard.press('i');
    await expect(dialog.locator('#exhibit-info')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(page.locator('html')).not.toHaveClass(/corridor-hidden/);
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
    expect(errors).toEqual([]);
  });

  test('can be visited with the keyboard only', async ({ page }) => {
    await openCorridor(page);
    await page.keyboard.press('Tab'); // skip link
    await page.keyboard.press('Tab'); // start button
    await expect(page.getByRole('button', { name: 'Commencer la visite' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('.rail__button').first()).toHaveAttribute('aria-current', 'true');

    await page.locator('body').click({ position: { x: 5, y: 5 } }); // leave the button
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('.rail__button').nth(1)).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('.hint')).toBeVisible();
    await expect(page.locator('[role="status"][aria-live]')).toHaveText(/Œuvre en vue : 2045/);

    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
  });

  test('the first two memories open and respond', async ({ page }) => {
    const errors = watchErrors(page);
    await openCorridor(page);
    const dialog = page.getByRole('dialog');
    const status = dialog.locator('.simple__status');

    await goToYear(page, 0);
    await page.locator('.hint').click();
    const curve = dialog.locator('.pacte'); // loaded lazily
    await curve.click({ position: { x: 5, y: 5 } }); // focus
    for (let i = 0; i < 10; i++) await curve.press('ArrowRight');
    await expect(status).toContainText('Kyoto');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    await goToYear(page, 1);
    await page.locator('.hint').click();
    await dialog.locator('.parl__open').nth(1).click();
    await expect(status).toContainText('Calcul des IA');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    expect(errors).toEqual([]);
  });

  test('clicking the painting in view opens it', async ({ page }) => {
    await openCorridor(page);
    await goToYear(page, 0);
    await page.waitForTimeout(800); // let the camera settle on the painting
    await page.mouse.click(640, 400);
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('a hard flick of the wheel cannot race past the paintings', async ({ page }) => {
    await openCorridor(page);
    await page.mouse.move(640, 400);
    await page.mouse.wheel(0, 20_000);
    await page.waitForTimeout(600);
    // The entrance sits one screen below the top of the page.
    const units = await page.evaluate(() => window.scrollY / window.innerHeight - 1);
    expect(units).toBeLessThan(1);
    await expect(page.locator('.rail__button').first()).toHaveAttribute('aria-current', 'true');
  });

  test('the door at the end opens onto the memories recovered', async ({ page }) => {
    const errors = watchErrors(page);
    await openCorridor(page);
    await goToYear(page, YEARS.length - 1);
    await page.locator('.hint').click();
    await page.getByRole('button', { name: 'Retour', exact: true }).click();
    await expect(page.locator('.exhibit')).toBeHidden();

    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.press('ArrowRight');
    const hint = page.locator('.hint');
    await expect(hint).toHaveAccessibleName('Ouvrir la porte au bout du couloir');
    await hint.click();
    const room = page.getByRole('dialog', { name: 'Félicitations !' });
    await expect(room).toBeVisible();
    await expect(room).toContainText('Vous avez retrouvé 1 souvenir sur 20…');

    // Back to the corridor, then through the door again and back to the start.
    await room.getByRole('button', { name: 'Retourner dans le couloir' }).click();
    await expect(room).toBeHidden();
    await expect(hint).toHaveAccessibleName('Ouvrir la porte au bout du couloir');
    await page.keyboard.press('Enter');
    await expect(room).toBeVisible();
    await room.getByRole('button', { name: 'Revenir au début' }).click();
    await expect(room).toBeHidden();
    // The entrance sits one screen below the top: above it hides the mirror.
    await expect.poll(() => page.evaluate(() => window.scrollY - window.innerHeight)).toBe(0);
    await expect(page.getByRole('button', { name: 'Commencer la visite' })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('hides a mirror behind the visitor, above the entrance', async ({ page }) => {
    const errors = watchErrors(page);
    await openCorridor(page);
    const html = page.locator('html');
    // The visit starts below the top of the page, facing the corridor.
    expect(await page.evaluate(() => window.scrollY - window.innerHeight)).toBe(0);
    await expect(html).not.toHaveAttribute('data-mirror');
    await page.mouse.move(640, 400);
    // Scrolling up turns the visitor around; nothing on screen gives it away.
    await expect(async () => {
      await page.mouse.wheel(0, -300);
      await expect(html).toHaveAttribute('data-mirror', '', { timeout: 300 });
    }).toPass();
    await expect(page.locator('.controls')).toBeHidden();
    // Scrolling down turns back to the corridor.
    await expect(async () => {
      await page.mouse.wheel(0, 300);
      await expect(html).not.toHaveAttribute('data-mirror', { timeout: 300 });
    }).toPass();
    expect(errors).toEqual([]);
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the visit still works', async ({ page }) => {
    const errors = watchErrors(page);
    await openCorridor(page);
    await goToYear(page, 0);
    const before = await page.evaluate(() => window.scrollY);
    await page.locator('.hint').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: 'Retour', exact: true }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
    expect(errors).toEqual([]);
  });
});

test.describe('mobile', () => {
  test.use({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });

  test('walks the same corridor, and keeps the visitor in place', async ({ page }) => {
    const errors = watchErrors(page);
    await openCorridor(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
    await page.getByRole('button', { name: 'Commencer la visite' }).tap();
    const hint = page.locator('.hint');
    await expect(hint).toHaveAccessibleName(/2046/);
    await settle(page);
    const before = await page.evaluate(() => window.scrollY);
    await hint.tap();
    const dialog = page.getByRole('dialog', { name: 'Le Pacte de la Planète Réparée' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Retour', exact: true }).tap();
    await expect(dialog).toBeHidden();
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
    expect(errors).toEqual([]);
  });
});
