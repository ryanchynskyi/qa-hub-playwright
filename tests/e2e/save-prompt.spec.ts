// spec: specs/phase3-account.md
// seed: tests/seed.spec.ts

import { expect, test } from '../../src/fixtures';
import { finishDailyTasks } from '../../src/helpers/daily';
import { seedGuestDailyDone } from '../../src/helpers/guest-storage';
import { withoutGoogle } from '../../src/helpers/network';
import { earnXp } from '../../src/helpers/xp';
import type { RecallPage } from '../../src/pages/recall-page';

/** A Recall session of one rated card, ended early; from the setup of /recall. */
async function shortRecall(recall: RecallPage): Promise<void> {
  await recall.startSession();
  await recall.showAnswer();
  await recall.rateCard(5);
  await recall.finish.click();
  await expect(recall.done).toBeVisible();
}

test.describe('FB-10 Save offer on a guest’s quiz result', () => {
  test(
    "A guest's result offers to save the answers on record with Google, without a close button",
    { tag: ['@REQ-FB-10'] },
    async ({ api, catalog, quiz, savePrompt }) => {
      // 1. Answer one right and one wrong, then finish
      await quiz.gotoQuick(catalog.sections[0]!.id);
      await quiz.answerSeries(api, [true, false]);
      await quiz.finishRun();
      await expect(savePrompt.quiz).toBeVisible();
      await expect(savePrompt.quiz).toHaveAttribute('data-value', '2');

      // 2. Look at its controls
      await expect(savePrompt.quizGoogle).toBeVisible();
      await expect(savePrompt.quizGoogle).toHaveAttribute('href', /next=%2Fdash/);
      await expect(savePrompt.quizRegister).toHaveCount(0);
      await expect(savePrompt.quizControls).toHaveCount(1);
    },
  );

  test(
    'Without a Google provider the offer is a register link',
    { tag: ['@REQ-FB-10'] },
    async ({ page, api, catalog, quiz, savePrompt, auth }) => {
      // 1. Turn the provider off and finish a session as a guest
      await withoutGoogle(page);
      const providers = page.waitForResponse((res) => res.url().endsWith('/auth/providers'));
      await quiz.gotoQuick(catalog.sections[0]!.id);
      await quiz.answerCorrectly(api);
      await quiz.finishRun();
      await providers;
      await expect(savePrompt.quizRegister).toBeVisible();
      await expect(savePrompt.quizRegister).toHaveAttribute('href', '/register?next=%2Fdash');
      await expect(savePrompt.quizGoogle).toHaveCount(0);

      // 2. Click the register link
      await savePrompt.quizRegister.click();
      await expect(page).toHaveURL(/\/register\?next=%2Fdash$/);
      await expect(auth.name).toBeVisible();
    },
  );

  test(
    'No offer when nothing was answered',
    { tag: ['@REQ-FB-10'] },
    async ({ catalog, quiz, savePrompt }) => {
      // 1. Skip the only question and finish
      await quiz.gotoQuick(catalog.sections[0]!.id);
      await quiz.skipQuestion();
      await quiz.finishRun();
      await expect(quiz.results).toBeVisible();
      await expect(savePrompt.quiz).toHaveCount(0);
    },
  );

  test(
    'No offer for an account',
    { tag: ['@REQ-FB-10'] },
    async ({ api, catalog, user, authedPage: _signedIn, quiz, savePrompt, shell }) => {
      // 2. Finish a session with a correct answer as an account
      await quiz.gotoQuick(catalog.sections[0]!.id);
      await quiz.answerCorrectly(api);
      await quiz.finishRun();
      await expect(quiz.results).toBeVisible();
      await expect(shell.account).toContainText(user.email);
      await expect(savePrompt.quiz).toHaveCount(0);
    },
  );
});

test.describe('FB-10 Save offer after a first run', () => {
  test.use({ visitor: 'new' });

  test(
    "A first run's results link to the sign-up",
    { tag: ['@REQ-FB-10'] },
    async ({ dashboard, focus, quiz, savePrompt }) => {
      await dashboard.goto();
      await focus.finishFirstRun(quiz);
      await expect(savePrompt.firstRunRegister).toBeVisible();
      await expect(savePrompt.firstRunRegister).toHaveAttribute('href', '/register?next=%2Fdash');
      await expect(savePrompt.quiz).toHaveCount(0);
    },
  );
});

test.describe('FB-11 Save box in the other places', () => {
  test(
    'After a Recall session the box links with next, and × closes it for that place only and for good',
    { tag: ['@REQ-FB-11'] },
    async ({ page, recall, savePrompt, leaderboard }) => {
      // 1. Rate one card and finish the session
      await recall.goto();
      await shortRecall(recall);
      await expect(savePrompt.box('recall')).toBeVisible();
      await expect(savePrompt.login).toHaveAttribute('href', '/login?next=%2Frecall');
      await expect(savePrompt.register).toHaveAttribute('href', '/register?next=%2Frecall');
      await expect(savePrompt.google).toBeVisible();
      await expect(savePrompt.google).toHaveAttribute('href', /next=%2Frecall/);

      // 2. Close the box
      await savePrompt.close('recall').click();
      await expect(savePrompt.box('recall')).toHaveCount(0);

      // 3. Reload: nothing is due, so the setup opens by hand; the same short session again
      await page.goto('recall');
      await recall.caughtSetup.click();
      await shortRecall(recall);
      await expect(savePrompt.box('recall')).toHaveCount(0);

      // 4. The leaderboard still offers, and its box has its own ×
      await page.goto('leaderboard');
      await expect(leaderboard.guestCta).toBeVisible();
      await savePrompt.close('leaderboard').click();
      await expect(leaderboard.guestCta).toHaveCount(0);
    },
  );

  test(
    'A 2-day streak replaces the quiet row on the dashboard with the streak box',
    { tag: ['@REQ-FB-11'] },
    async ({ page, api, catalog, quiz, dashboard, savePrompt }) => {
      const now = Date.now();
      const sectionId = catalog.sections[0]!.id;

      // 1. Day 1: answer one question, then open the dashboard
      await page.clock.setFixedTime(now - 24 * 60 * 60 * 1000);
      await quiz.gotoQuick(sectionId);
      await quiz.answerCorrectly(api);
      await dashboard.goto();
      await expect(savePrompt.guestRow).toBeVisible();
      await expect(savePrompt.guestRowRegister).toHaveAttribute('href', '/register?next=%2Fdash');
      await expect(savePrompt.box('streak')).toHaveCount(0);

      // 2. Day 2: answer one question again
      await page.clock.setFixedTime(now);
      await quiz.gotoQuick(sectionId);
      await quiz.answerCorrectly(api);
      await dashboard.goto();
      await expect(dashboard.root).toBeVisible();
      await expect(savePrompt.box('streak')).toBeVisible();
      await expect(savePrompt.login).toHaveAttribute('href', '/login?next=%2Fdash');
      await expect(savePrompt.register).toHaveAttribute('href', '/register?next=%2Fdash');
      await expect(savePrompt.guestRow).toHaveCount(0);

      // 3. Close the box, then reload
      await savePrompt.close('streak').click();
      await expect(savePrompt.box('streak')).toHaveCount(0);
      await page.reload();
      await expect(dashboard.root).toBeVisible();
      await expect(savePrompt.box('streak')).toHaveCount(0);
    },
  );

  test(
    'An account never sees the save box or the quiet row',
    { tag: ['@REQ-FB-11'] },
    async ({
      api,
      catalog,
      user,
      authedPage: page,
      leaderboard,
      dashboard,
      recall,
      savePrompt,
    }) => {
      await earnXp(api, user.token, catalog);

      // 1. Open the leaderboard
      await leaderboard.goto();
      await expect(leaderboard.table).toBeVisible();
      await expect(leaderboard.guestCta).toHaveCount(0);

      // 2. Open the dashboard: tasks still open, the state that brings a guest the quiet row
      await dashboard.goto();
      await expect(dashboard.root).toBeVisible();
      await expect(savePrompt.guestRow).toHaveCount(0);

      // All of today's tasks done: the state that brings a guest the streak box instead of the row.
      await finishDailyTasks(api, user.token, catalog);
      await page.reload();
      await expect(dashboard.root).toBeVisible();
      await expect(savePrompt.box('streak')).toHaveCount(0);

      // 3. Finish a short Recall session
      await recall.goto();
      await shortRecall(recall);
      await expect(savePrompt.box('recall')).toHaveCount(0);
    },
  );

  test(
    "All of today's tasks done bring the streak box without a streak",
    { tag: ['@REQ-FB-11'] },
    async ({ page, dashboard, savePrompt }) => {
      await dashboard.goto();
      await expect(savePrompt.guestRow).toBeVisible();

      await seedGuestDailyDone(page);
      await page.reload();
      await expect(savePrompt.box('streak')).toBeVisible();
      await expect(savePrompt.guestRow).toHaveCount(0);
    },
  );
});
