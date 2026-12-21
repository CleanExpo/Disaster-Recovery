import { expect } from '@playwright/test';

import { ready, test } from './helpers';

const PAGES = [
  '/',
  '/contact',
  '/claim',
  '/schedule',
  '/login',
  '/signup',
  '/forgot-password',
  '/contractor/apply',
  '/contractor/login',
  '/search',
];

// On a phone, one button's background once lay over the whole contact page. Every tap then hit that button.
for (const path of PAGES) {
  test(`layout ${path}: a tap on any control reaches that control`, async ({ page }) => {
    await page.goto(path);
    const controls = page
      .locator('main')
      .locator('input, select, textarea, button')
      .filter({ visible: true });
    if (path !== '/') await ready(controls.first());
    // Entrance animations move the controls for a moment.
    await expect
      .poll(
        () =>
          controls.evaluateAll((all) =>
            all.flatMap((control) => {
              control.scrollIntoView({ block: 'center', behavior: 'instant' });
              const box = control.getBoundingClientRect();
              if (!box.width || !box.height) return [];
              const hit = document.elementFromPoint(
                box.left + box.width / 2,
                box.top + box.height / 2,
              );
              const label = control.closest('label');
              if (hit && (control.contains(hit) || label?.contains(hit) || hit.contains(control)))
                return [];
              const name =
                control.getAttribute('name') ||
                control.textContent?.trim() ||
                control.outerHTML.slice(0, 80);
              return [`${name} is under ${hit?.outerHTML.slice(0, 120) ?? 'nothing'}`];
            }),
          ),
        { timeout: 15_000 },
      )
      .toEqual([]);
  });
}
