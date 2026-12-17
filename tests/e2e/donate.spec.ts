// spec: specs/phase3-account.md
// seed: tests/seed.spec.ts

import type { Page } from '@playwright/test';
import type { ApiClient } from '../../src/api/client';
import { expect, test } from '../../src/fixtures';
import { uniqueText } from '../../src/helpers/data';
import { interceptHost } from '../../src/helpers/network';
import { readStorage, writeStorage } from '../../src/helpers/storage';
import type { QuizPage } from '../../src/pages/quiz-page';

const OFFER_KEY = 'qa-hub-donate-offer';
const SESSIONS_KEY = 'qa-hub-finished-sessions';
const DAY_MS = 24 * 60 * 60 * 1000;
const JAR = 'https://send.monobank.ua/jar/539vSgwJpm';
const COFFEE = 'https://buymeacoffee.com/ryanchynskyi';

async function finishSession(quiz: QuizPage, api: ApiClient, sectionId: string): Promise<void> {
  await quiz.gotoQuick(sectionId);
  await quiz.answerCorrectly(api);
  await quiz.finishRun();
}

/** The app counts a session before it decides on the offer: wait for it before an absence check. */
async function expectSessions(page: Page, count: number): Promise<void> {
  await expect.poll(() => readStorage(page, SESSIONS_KEY)).toBe(String(count));
}

test.describe('FB-12 Donate offer by itself', () => {
  test(
    "An account's first finished session brings a non-modal offer that returns until «Пізніше»",
    { tag: ['@REQ-FB-12'] },
    async ({ api, catalog, authedPage, quiz, dashboard, shell }) => {
      // 1. Finish a session
      await finishSession(quiz, api, catalog.sections[0]!.id);
      await expect(shell.donateSheet).toBeVisible();
      await expect(shell.donateSheet).toHaveAttribute('data-key', 'auto');
      await expect(shell.donateSheet).toHaveAttribute('aria-modal', 'false');

      // 2. Open the dashboard again without answering
      await dashboard.goto();
      await expect(shell.donateSheet).toBeVisible();
      await expect(shell.donateSheet).toHaveAttribute('data-key', 'auto');

      // 3. Click «Пізніше»
      await shell.donateLater.click();
      await expect(shell.donateSheet).toHaveCount(0);
      await expect.poll(() => readStorage(authedPage, OFFER_KEY)).toMatch(/^later:\d+$/);

      // 4. Reload the dashboard
      await authedPage.reload();
      await expect(dashboard.root).toBeVisible();
      await expect(shell.donateSheet).toHaveCount(0);
    },
  );

  test(
    'A guest gets the offer only after the second finished session',
    { tag: ['@REQ-FB-12'] },
    async ({ page, api, catalog, quiz, shell }) => {
      const sectionId = catalog.sections[0]!.id;

      // 1. Finish a session
      await finishSession(quiz, api, sectionId);
      await expectSessions(page, 1);
      await expect(quiz.results).toBeVisible();
      await expect(shell.donateSheet).toHaveCount(0);

      // 2. Finish a second session
      await finishSession(quiz, api, sectionId);
      await expectSessions(page, 2);
      await expect(shell.donateSheet).toBeVisible();
      await expect(shell.donateSheet).toHaveAttribute('data-key', 'auto');
    },
  );

  test(
    'A due offer is hidden during a run, under an open dialog and on /login',
    { tag: ['@REQ-FB-12'] },
    async ({ page, catalog, dashboard, quiz, shell, feedbackDialog, auth }) => {
      // 1. Control: a due offer shows on the dashboard
      await dashboard.goto();
      await expect(dashboard.root).toBeVisible();
      await writeStorage(page, OFFER_KEY, 'due');
      await page.reload();
      await expect(shell.donateSheet).toBeVisible();
      await expect(shell.donateSheet).toHaveAttribute('data-key', 'auto');

      // 2. Start a run
      await quiz.gotoQuick(catalog.sections[0]!.id);
      await expect(quiz.question).toBeVisible();
      await expect(shell.donateSheet).toHaveCount(0);

      // 3. Open the feedback dialog on the dashboard
      await dashboard.goto();
      await expect(shell.donateSheet).toBeVisible();
      await feedbackDialog.open();
      await expect(feedbackDialog.form).toBeVisible();
      await expect(shell.donateSheet).toHaveCount(0);

      // 4. Press Escape
      await page.keyboard.press('Escape');
      await expect(shell.donateSheet).toBeVisible();

      // 5. Open /login
      await auth.goto('login');
      await expect(auth.submit).toBeVisible();
      await expect(shell.donateSheet).toHaveCount(0);
    },
  );

  test(
    "An account's first Recall session, rated to the last card, brings the offer",
    { tag: ['@REQ-FB-12'] },
    async ({ authedPage: _signedIn, recall, shell }) => {
      await recall.goto();
      const size = await recall.startSession();
      for (let i = 0; i < size; i++) {
        await recall.showAnswer();
        await recall.rateCard(5);
      }
      await expect(recall.done).toBeVisible();
      await expect(shell.donateSheet).toHaveAttribute('data-key', 'auto');
    },
  );

  test(
    'A due offer waits while a Recall session runs and is back on its result',
    { tag: ['@REQ-FB-12'] },
    async ({ page, recall, shell }) => {
      // 1. A due offer on the setup of /recall
      await recall.goto();
      await writeStorage(page, OFFER_KEY, 'due');
      await page.reload();
      await expect(shell.donateSheet).toBeVisible();

      // 2. The session runs: no sheet over the rating buttons
      await recall.startSession();
      await recall.showAnswer();
      await expect(shell.donateSheet).toHaveCount(0);

      // 3. One rated card, then the result
      await recall.rateCard(5);
      await recall.finish.click();
      await expect(recall.done).toBeVisible();
      await expect(shell.donateSheet).toBeVisible();
    },
  );

  for (const { answered, daysAgo } of [
    { answered: 'later', daysAgo: 6 },
    { answered: 'accepted', daysAgo: 89 },
  ]) {
    test(
      `No offer when the key says ${answered} ${daysAgo} days ago`,
      { tag: ['@REQ-FB-12'] },
      async ({ api, catalog, authedPage, quiz, shell }) => {
        await writeStorage(authedPage, OFFER_KEY, `${answered}:${Date.now() - daysAgo * DAY_MS}`);
        await finishSession(quiz, api, catalog.sections[0]!.id);
        await expectSessions(authedPage, 1);
        await expect(quiz.results).toBeVisible();
        await expect(shell.donateSheet).toHaveCount(0);
      },
    );
  }

  for (const { answered, daysAgo } of [
    { answered: 'later', daysAgo: 8 },
    { answered: 'accepted', daysAgo: 91 },
  ]) {
    test(
      `The offer returns when the key says ${answered} ${daysAgo} days ago`,
      { tag: ['@REQ-FB-12'] },
      async ({ api, catalog, authedPage, quiz, shell }) => {
        await writeStorage(authedPage, OFFER_KEY, `${answered}:${Date.now() - daysAgo * DAY_MS}`);
        await finishSession(quiz, api, catalog.sections[0]!.id);
        await expect(shell.donateSheet).toBeVisible();
        await expect(shell.donateSheet).toHaveAttribute('data-key', 'auto');
      },
    );
  }

  test(
    '× puts the automatic offer off',
    { tag: ['@REQ-FB-12'] },
    async ({ api, catalog, authedPage, quiz, shell }) => {
      // 1. Finish a session and close the offer with ×
      await finishSession(quiz, api, catalog.sections[0]!.id);
      await expect(shell.donateSheet).toHaveAttribute('data-key', 'auto');
      await shell.donateClose.click();
      await expect(shell.donateSheet).toHaveCount(0);
      await expect.poll(() => readStorage(authedPage, OFFER_KEY)).toMatch(/^later:\d+$/);
    },
  );

  test(
    'A due reply to feedback is offered before the donate sheet',
    { tag: ['@REQ-FB-12'] },
    async ({ page, api, adminToken, user, signIn, dashboard, replyOffer, shell }) => {
      // 1. Arrange: the user sends feedback and the owner replies
      const { id } = await api.sendFeedback(5, user.token);
      await api.replyToFeedback(adminToken, id, uniqueText('reply'));

      // 2. Sign in with the donate offer due as well
      await signIn(user);
      await dashboard.goto();
      await expect(dashboard.root).toBeVisible();
      await writeStorage(page, OFFER_KEY, 'due');
      await page.reload();
      await expect(replyOffer.sheet).toBeVisible();
      await expect(shell.donateSheet).toHaveCount(0);

      // 3. Put the reply off
      await replyOffer.later.click();
      await expect(replyOffer.sheet).toHaveCount(0);
      await expect(shell.donateSheet).toBeVisible();
      await expect(shell.donateSheet).toHaveAttribute('data-key', 'auto');
    },
  );
});

test.describe('FB-13 Donate sheet by hand and links', () => {
  test(
    "The rail row and the footer link go to the target of the page's language, and × snoozes",
    { tag: ['@REQ-FB-13'] },
    async ({ page, dashboard, shell }) => {
      // 1. Open the sheet from the rail; no link is clicked
      await dashboard.goto();
      await expect(shell.donateRail).toBeVisible();
      await shell.donateRail.click();
      await expect(shell.donateSheet).toHaveAttribute('data-key', 'manual');
      await expect(shell.donateGo).toHaveAttribute('href', JAR);
      await expect(shell.donateGo).toHaveAttribute('target', '_blank');
      await expect(shell.donateGo).toHaveAttribute('rel', 'noopener noreferrer');
      await expect(shell.footerDonate).toHaveAttribute('href', JAR);

      // 2. Close with ×
      await shell.donateClose.click();
      await expect(shell.donateSheet).toHaveCount(0);
      await expect.poll(() => readStorage(page, OFFER_KEY)).toMatch(/^later:\d+$/);

      // 3. The English page
      await page.goto('en/dash');
      await shell.donateRail.click();
      await expect(shell.donateGo).toHaveAttribute('href', COFFEE);
      await expect(shell.footerDonate).toHaveAttribute('href', COFFEE);
    },
  );

  test(
    '«Підтримати» stores the acceptance and nothing revives the offer',
    { tag: ['@REQ-FB-13'] },
    async ({ api, catalog, authedPage, quiz, shell }) => {
      // 1. Open the sheet and follow «Підтримати»; the outside host is answered locally
      const asked = await interceptHost(authedPage, 'monobank.ua');
      await shell.donateRail.click();
      await expect(shell.donateGo).toBeVisible();
      const popup = authedPage.waitForEvent('popup');
      await shell.donateGo.click();
      const tab = await popup;
      await expect.poll(() => asked).toContain(JAR);
      await tab.close();
      await expect(shell.donateSheet).toHaveCount(0);
      await expect.poll(() => readStorage(authedPage, OFFER_KEY)).toMatch(/^accepted:\d+$/);
      const accepted = await readStorage(authedPage, OFFER_KEY);

      // 2. Open it again and close with ×
      await shell.donateRail.click();
      await shell.donateClose.click();
      await expect(shell.donateSheet).toHaveCount(0);
      expect(await readStorage(authedPage, OFFER_KEY)).toBe(accepted);

      // 3. Finish a session
      await finishSession(quiz, api, catalog.sections[0]!.id);
      await expectSessions(authedPage, 1);
      await expect(quiz.results).toBeVisible();
      await expect(shell.donateSheet).toHaveCount(0);
      expect(await readStorage(authedPage, OFFER_KEY)).toBe(accepted);
    },
  );

  test.describe('phone', () => {
    test.use({ viewport: { width: 390, height: 844 }, device: 'phone' });

    test(
      'On a phone the «Ще» row opens the sheet and closing returns focus to «Ще»',
      { tag: ['@REQ-FB-13'] },
      async ({ dashboard, shell }) => {
        // 1. Open the dashboard
        await dashboard.goto();
        await expect(shell.moreButton).toBeVisible();
        await expect(shell.donateRail).toHaveCount(0);

        // 2. Open the «Ще» sheet and pick the donate row
        await shell.openMoreSheet();
        await expect(shell.moreDonate).toBeVisible();
        await shell.moreDonate.click();
        await expect(shell.moreSheet).toHaveCount(0);
        await expect(shell.donateSheet).toBeVisible();
        await expect(shell.donateSheet).toHaveAttribute('data-key', 'manual');

        // A click on the backdrop keeps the sheet
        await shell.donateScrim.click({ position: { x: 10, y: 10 } });
        await expect(shell.donateSheet).toBeVisible();

        // 3. Close with ×
        await shell.donateClose.click();
        await expect(shell.donateSheet).toHaveCount(0);
        await expect(shell.moreButton).toBeFocused();
      },
    );
  });
});
