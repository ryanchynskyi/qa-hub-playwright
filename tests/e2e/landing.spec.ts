// spec: specs/phase3-landing.md
// seed: tests/seed-new.spec.ts
import { expect, test } from '../../src/fixtures';
import { attrs } from '../../src/helpers/locators';

test.describe('GEN-16 Guest landing', () => {
  test.use({ visitor: 'new' });

  test(
    'first visit of / and /dash shows the short static landing',
    { tag: ['@REQ-GEN-16'] },
    async ({ page, landing, shell }) => {
      // 1. The root and /dash both show the landing inside the shell
      for (const path of ['', 'dash']) {
        await page.goto(path);
        await expect(landing.root).toBeVisible();
        await expect(shell.topbar).toBeVisible();
        await expect(shell.sidebar).toBeVisible();
        // The guest line is visually hidden.
        await expect(shell.accountGuest).toBeAttached();
        await expect(landing.demo).toBeVisible();
        await expect(landing.authorCard).toBeVisible();
        await expect(landing.login).toHaveAttribute('href', '/login?next=%2F');
      }

      // 2. Three numbered steps
      await expect
        .poll(() => attrs(landing.steps, 'data-key'))
        .toEqual(['quiz', 'setup', 'recall']);

      // 3. One yellow button, no animations
      await expect(landing.start).toHaveCount(1);
      expect(await landing.animations()).toEqual([]);
    },
  );

  test(
    'landing numbers equal the catalogue',
    { tag: ['@REQ-GEN-16'] },
    async ({ catalog, dashboard, landing }) => {
      // 1. A first visit of the dashboard
      await dashboard.goto();
      await expect(landing.stats).toBeVisible();

      // 2. Each number is the catalogue's count
      const counts = [
        ['questions', catalog.questions.length],
        ['cards', catalog.recallCards.length],
        ['articles', catalog.chapters.reduce((sum, chapter) => sum + chapter.articleCount, 0)],
        ['topics', catalog.topics.length],
      ] as const;
      for (const [key, count] of counts) {
        await expect(landing.stat(key)).toHaveAttribute('data-value', String(count));
      }
    },
  );

  test.describe('on a phone', () => {
    test.use({ device: 'phone', viewport: { width: 390, height: 844 } });

    test(
      'on a phone the hero button sits above the tab bar and targets are 44 px',
      { tag: ['@REQ-GEN-16'] },
      async ({ dashboard, landing, shell }) => {
        // 1. A first visit of the dashboard on a phone
        await dashboard.goto();
        await expect(landing.root).toBeVisible();
        await expect(shell.tabbar).toBeVisible();
        await shell.expectActive('dash');

        // 2. The hero button is fully in view above the tab bar
        await shell.expectAboveTabbar(landing.start);

        // 3. Every link and button is at least 44 px on both sides, and nothing scrolls sideways
        expect(await landing.controls.count()).toBeGreaterThan(0);
        expect(await shell.smallestSide(landing.controls)).toBeGreaterThanOrEqual(44);
        expect(await shell.sidewaysScroll()).toBe(0);

        // 4. The button stays in the hero: nothing yellow follows the scroll
        await landing.authorCard.scrollIntoViewIfNeeded();
        await expect(landing.authorCard).toBeInViewport();
        await expect(landing.start).toHaveCount(1);
        await expect(landing.start).not.toBeInViewport();
      },
    );
  });

  test(
    'a signed-in account without progress never sees the landing',
    { tag: ['@REQ-GEN-16'] },
    async ({ user, signIn, dashboard, landing, shell }) => {
      // 1. A fresh account opens the dashboard
      await signIn(user);
      await dashboard.goto();
      await expect(shell.account).toBeVisible();
      await expect(dashboard.root).toBeVisible();
      await expect(landing.root).toHaveCount(0);
    },
  );
});
