import { expect, test } from '@playwright/test';

const widths = [320, 360, 390] as const;
const scales = [
  { id: 'normal', title: 'Normal text size' },
  { id: 'large', title: 'Large text size' },
  { id: 'xlarge', title: 'Largest text size' },
] as const;

test('Hindi mode localizes the finder and exposes PMMVY bank-account confirmation for women', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  await page.locator('.hero__actions').getByRole('button', { name: /Check my eligibility/ }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'हिन्दी' }).click();
  await expect(dialog.getByRole('heading', { name: 'मेरे लिए योजनाएँ खोजें' })).toBeVisible();
  await expect(dialog.getByLabel('1. आपका राज्य')).toHaveValue('');
  await expect(dialog.getByRole('option', { name: 'राज्य या केंद्रशासित प्रदेश चुनें' })).toBeAttached();
  await expect(dialog.getByText('4. परिवार की सालाना आय')).toBeVisible();
  await expect(dialog.getByText('Find schemes for me')).toHaveCount(0);
  await dialog.getByLabel('1. आपका राज्य').selectOption('up');
  await dialog.getByRole('button', { name: 'महिलाएँ' }).click();
  await dialog.getByText('बेहतर मिलान (वैकल्पिक)').click();
  await expect(dialog.getByText('मेरा बैंक खाता आधार से जुड़ा है')).toBeVisible();
});

test('eligibility dialog moves, contains, and restores keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('./');
  // Scope to the hero: Explore has a second CTA with the same accessible name.
  const trigger = page.locator('.hero__actions').getByRole('button', { name: /Check my eligibility/ });
  const dialog = page.getByRole('dialog');
  const close = dialog.getByRole('button', { name: 'Close' });

  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(dialog).toBeVisible();
  await expect(close).toBeFocused();

  // The last enabled action must wrap forward to the first one, not escape behind the scrim.
  await dialog.evaluate((node) => {
    const focusables = Array.from(node.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )).filter((element) => element.getClientRects().length > 0);
    focusables.at(-1)?.focus();
  });
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();

  // The drawer launcher is hidden when the drawer closes; return to the visible menu toggle.
  await page.setViewportSize({ width: 390, height: 844 });
  const menu = page.getByRole('button', { name: 'Open navigation menu' });
  await menu.click();
  await page.getByRole('button', { name: 'Check eligibility' }).click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(menu).toBeFocused();
});

for (const theme of ['light', 'dark'] as const) {
  test(`State selector shows a visible keyboard focus ring in ${theme} mode`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.addInitScript((storedTheme) => {
      localStorage.setItem('yojanasetu.theme', storedTheme);
    }, theme);
    await page.goto('./#explore');

    const lastAudienceOption = page.locator('.audience-filter button').last();
    const select = page.locator('.state-select select');
    const wrapper = page.locator('.state-select');
    await lastAudienceOption.focus();
    await page.keyboard.press('Tab');
    await expect(select).toBeFocused();

    const focus = await wrapper.evaluate((node) => {
      const style = getComputedStyle(node);
      const probe = document.createElement('span');
      probe.style.color = getComputedStyle(document.documentElement).getPropertyValue('--focus').trim();
      document.body.append(probe);
      const expectedFocusColor = getComputedStyle(probe).color;
      probe.remove();
      return {
        borderColor: style.borderTopColor,
        outlineColor: style.outlineColor,
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth,
        expectedFocusColor,
      };
    });
    expect(focus.outlineStyle).toBe('solid');
    expect(Number.parseFloat(focus.outlineWidth)).toBeGreaterThanOrEqual(3);
    expect(focus.outlineColor).toBe(focus.expectedFocusColor);
    expect(focus.borderColor).toBe(focus.expectedFocusColor);
  });
}

for (const width of widths) {
  for (const scale of scales) {
    test(`wizard footer is readable at ${width}px / ${scale.id} text`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.addInitScript((storedScale) => {
        localStorage.setItem('yojanasetu-text-scale', storedScale);
      }, scale.id);
      await page.goto('./');

      await page.getByRole('button', { name: 'Open navigation menu' }).click();
      await page.getByRole('button', { name: 'Check eligibility' }).click();
      const dialog = page.getByRole('dialog');
      await dialog.getByRole('button', { name: /Karnataka/ }).click();
      await dialog.getByRole('button', { name: /Families/ }).click();
      await dialog.getByRole('button', { name: /^Continue/ }).click();
      await page.getByLabel(/How old are you/).fill('35');
      await page.getByLabel(/Yearly family income/).fill('300000');

      const footer = page.locator('.wizard-footer');
      const modal = page.locator('.wizard-modal');
      const primary = footer.getByRole('button', { name: /Show my schemes/ });
      await expect(primary).toBeVisible();
      const metrics = await page.evaluate(() => {
        const action = document.querySelector<HTMLButtonElement>('.wizard-footer .button-primary');
        const footerNode = document.querySelector<HTMLElement>('.wizard-footer');
        const modalNode = document.querySelector<HTMLElement>('.wizard-modal');
        if (!action || !footerNode || !modalNode) throw new Error('Wizard footer elements not found');
        const actionRect = action.getBoundingClientRect();
        const footerRect = footerNode.getBoundingClientRect();
        const modalRect = modalNode.getBoundingClientRect();
        return {
          actionWidth: actionRect.width,
          actionHeight: actionRect.height,
          actionScrollHeight: action.scrollHeight,
          actionClientHeight: action.clientHeight,
          actionScrollWidth: action.scrollWidth,
          actionClientWidth: action.clientWidth,
          actionLeft: actionRect.left,
          actionRight: actionRect.right,
          footerLeft: footerRect.left,
          footerRight: footerRect.right,
          footerTop: footerRect.top,
          footerBottom: footerRect.bottom,
          modalBottom: modalRect.bottom,
          viewportHeight: window.innerHeight,
        };
      });

      // The modal/footer gutters and button border account for a few pixels beyond the
      // 40px minimum inset; keep a small tolerance while still guarding near-full width.
      expect(metrics.actionWidth).toBeGreaterThanOrEqual(width - 48);
      expect(metrics.actionHeight).toBeLessThan(100);
      expect(metrics.actionScrollHeight).toBeLessThanOrEqual(metrics.actionClientHeight + 1);
      expect(metrics.actionScrollWidth).toBeLessThanOrEqual(metrics.actionClientWidth + 1);
      expect(metrics.actionLeft).toBeGreaterThanOrEqual(metrics.footerLeft - 1);
      expect(metrics.actionRight).toBeLessThanOrEqual(metrics.footerRight + 1);
      expect(metrics.footerTop).toBeGreaterThanOrEqual(0);
      expect(metrics.footerBottom).toBeLessThanOrEqual(metrics.modalBottom + 1);
      expect(metrics.footerBottom).toBeLessThanOrEqual(metrics.viewportHeight + 1);
    });

    test(`cold #states link clears the sticky header at ${width}px / ${scale.id} text`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.addInitScript((storedScale) => {
        localStorage.setItem('yojanasetu-text-scale', storedScale);
      }, scale.id);
      await page.goto('./#states');
      const states = page.locator('#states');
      const header = page.locator('.site-header');
      await expect(states).toBeVisible();
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
      await expect.poll(async () => {
        const [targetTop, headerBottom] = await Promise.all([
          states.evaluate((node) => node.getBoundingClientRect().top),
          header.evaluate((node) => node.getBoundingClientRect().bottom),
        ]);
        return targetTop - headerBottom;
      }).toBeGreaterThanOrEqual(-1);
    });
  }
}
