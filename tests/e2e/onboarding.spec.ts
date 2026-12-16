import { expect, test } from '../../src/fixtures';
import { readStorage } from '../../src/helpers/storage';

// spec: specs/phase2-onboarding.md
// seed: tests/seed-new.spec.ts

test.use({ visitor: 'new' });

test.describe('first visit', () => {
  test(
    'a new visitor gets the guest home instead of the shell',
    { tag: ['@REQ-GEN-10'] },
    async ({ dashboard, shell, focus }) => {
      await dashboard.goto();
      // The home lives inside the normal shell; only the wizard after the first run replaces it.
      await expect(focus.home).toBeVisible();
      await expect(focus.homeStart).toHaveAttribute('href', /\/quiz\/manual\?first=1$/);
      await expect(focus.gate).toHaveCount(0);
      await expect(focus.step).toHaveCount(0);
      await expect(shell.sidebar).toBeVisible();
      await expect(dashboard.root).toBeHidden();
    },
  );
});

test.describe('focus wizard', () => {
  test.beforeEach(async ({ dashboard, quiz, focus }) => {
    // The wizard opens only from the first-run results (DASH-026).
    await dashboard.goto();
    await focus.openAfterFirstRun(quiz);
  });

  test(
    'topics step: next is disabled until a topic is ticked',
    { tag: ['@REQ-GEN-11'] },
    async ({ focus }) => {
      // 1. Step 1: the topics are folded, skip is offered; unfolded, nothing is ticked and next is
      // disabled
      await expect(focus.step).toHaveAttribute('data-value', '1');
      await expect(focus.topics).toHaveCount(0);
      await expect(focus.skip).toBeVisible();
      await focus.openTopics();
      await expect(focus.ownToggle).toHaveCount(0);
      await expect(focus.ticked).toHaveCount(0);
      await expect(focus.total).toHaveAttribute('data-value', '0');
      await expect(focus.next).toBeDisabled();

      // 2. Tick one topic, then another
      await focus.topics.first().click();
      await expect(focus.ticked).toHaveCount(1);
      await expect(focus.total).toHaveAttribute('data-value', '1');
      await expect(focus.next).toBeEnabled();
      await focus.topics.nth(1).click();
      await expect(focus.total).toHaveAttribute('data-value', '2');

      // 3. Untick both: next is disabled again
      await focus.ticked.first().click();
      await focus.ticked.first().click();
      await expect(focus.total).toHaveAttribute('data-value', '0');
      await expect(focus.next).toBeDisabled();
    },
  );

  test(
    'level step: middle is preselected and back keeps the ticked topics',
    { tag: ['@REQ-GEN-11'] },
    async ({ focus }) => {
      // 1. Tick sql, next
      await focus.toLevelStep('sql');
      await expect(focus.level('middle')).toHaveAttribute('aria-checked', 'true');
      await expect(focus.save).toBeEnabled();
      await expect(focus.skip).toBeVisible();

      // 2. A click on a level only selects it
      await focus.level('senior').click();
      await expect(focus.level('senior')).toHaveAttribute('aria-checked', 'true');
      await expect(focus.step).toHaveAttribute('data-value', '2');

      // 3. Click focus-back: step 1 with sql still ticked
      await focus.back.click();
      await expect(focus.step).toHaveAttribute('data-value', '1');
      await expect(focus.ticked).toHaveCount(1);
      await expect(focus.topic('sql')).toHaveAttribute('data-state', 'on');
      await expect(focus.back).toHaveCount(0);
    },
  );

  test(
    'saving closes the gate and keeps the focus',
    { tag: ['@REQ-GEN-11'] },
    async ({ page, dashboard, shell, focus, profile }) => {
      // 1. Tick two topics, next, junior, save
      await focus.openTopics();
      const picked = [
        await focus.topics.first().getAttribute('data-key'),
        await focus.topics.nth(1).getAttribute('data-key'),
      ];
      await focus.topics.first().click();
      await focus.topics.nth(1).click();
      await expect(focus.total).toHaveAttribute('data-value', '2');
      await focus.next.click();
      await expect(focus.step).toHaveAttribute('data-value', '2');
      await focus.level('junior').click();
      await focus.save.click();
      await expect(focus.gate).toBeHidden();
      await expect(shell.sidebar).toBeVisible();
      await expect(dashboard.root).toBeVisible();
      await expect(focus.skipped).toHaveCount(0);

      // 2. The browser keeps the level and the ticked topics
      // The saved focus is JSON {track, level, topics, scope} (test-ids.md, qa-hub-focus).
      const saved = JSON.parse((await readStorage(page, 'qa-hub-focus')) ?? '{}') as {
        level?: string;
        topics?: string[];
      };
      expect(saved.level).toBe('junior');
      expect([...(saved.topics ?? [])].sort()).toEqual([...picked].sort());

      // 3. Reload: the wizard does not come back, the profile counts the chosen topics
      await page.reload();
      await expect(dashboard.root).toBeVisible();
      await expect(focus.gate).toBeHidden();
      await profile.goto();
      await expect(profile.focusTopics).toHaveAttribute('data-value', '2');
    },
  );
});

test.describe('focus skip', () => {
  test.beforeEach(async ({ dashboard, quiz, focus }) => {
    await dashboard.goto();
    await focus.openAfterFirstRun(quiz);
  });

  test(
    'skip closes the gate, shows the dashboard with the shell and the skipped line',
    { tag: ['@REQ-GEN-12'] },
    async ({ page, dashboard, shell, focus }) => {
      // 1. Tick a topic and go to step 2
      await focus.toLevelStep();
      await expect(focus.gate).toBeVisible();
      await expect(focus.skip).toBeVisible();

      // 2. Click focus-skip
      await focus.skip.click();
      await expect(focus.gate).toBeHidden();
      await expect(shell.sidebar).toBeVisible();
      await expect(dashboard.root).toBeVisible();
      await expect(focus.skipped).toContainText('Показуємо всі теми.');
      await expect(focus.setupOpen).toBeVisible();

      // 3. Read localStorage qa-hub-focus: the ticked topic is not saved
      await expect.poll(() => readStorage(page, 'qa-hub-focus')).toBe('skipped');
    },
  );

  test(
    'the skip survives a reload and /',
    { tag: ['@REQ-GEN-12'] },
    async ({ page, shell, focus }) => {
      // 1. Click focus-skip on step 1, reload /dash
      await focus.skip.click();
      await expect(focus.gate).toBeHidden();
      await page.reload();
      await expect(shell.sidebar).toBeVisible();
      await expect(focus.skipped).toBeVisible();
      await expect(focus.gate).toBeHidden();

      // 2. Open the root page '/'
      await page.goto('');
      await expect(shell.sidebar).toBeVisible();
      await expect(focus.skipped).toBeVisible();
      await expect(focus.gate).toBeHidden();
    },
  );
});
