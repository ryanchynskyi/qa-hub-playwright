// spec: specs/phase3-landing.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { holdRequests, recordUrls } from '../../src/helpers/network';

test.describe('NFR-13 Headings, live region, zoom and field size', () => {
  test(
    'quiz setup, run and results each have exactly one h1',
    { tag: ['@REQ-NFR-13'] },
    async ({ quiz, shell, catalog }) => {
      // 1. The setup screen
      await quiz.goto(catalog.sections[0]!.id);
      await expect(quiz.setup).toBeVisible();
      await expect(shell.headings).toHaveCount(1);

      // 2. A run
      await quiz.startRun();
      await expect(quiz.question).toBeVisible();
      await expect(shell.headings).toHaveCount(1);

      // 3. The results
      await quiz.skipQuestion();
      await quiz.finishRun();
      await expect(quiz.results).toBeVisible();
      await expect(shell.headings).toHaveCount(1);
    },
  );

  test(
    'knowledge base home, chapter, article and search have one h1',
    { tag: ['@REQ-NFR-13'] },
    async ({ page, kb, shell, catalog }) => {
      // 1. The knowledge base home
      await page.goto('kb');
      await expect(kb.home).toBeVisible();
      await expect(shell.headings).toHaveCount(1);

      // 2. A chapter, then its second article: the only h1 is the chapter title
      const chapter = catalog.chapters.find((c) => c.articleCount >= 2)!;
      for (const article of [undefined, 1]) {
        await kb.gotoChapter(chapter.topicId, chapter.id, article);
        await expect(shell.headings).toHaveCount(1);
        await expect(shell.headings).toHaveAttribute('data-testid', 'kb-chapter-title');
      }

      // 3. Search results
      await kb.search.fill(chapter.title.split(' ')[0]!);
      await expect(kb.searchResults).toBeVisible();
      await expect(shell.headings).toHaveCount(1);
    },
  );

  test(
    'Recall setup, session and result have one h1',
    { tag: ['@REQ-NFR-13'] },
    async ({ recall, shell }) => {
      // 1. The setup
      await recall.goto();
      await expect(shell.headings).toHaveCount(1);

      // 2. A session
      await recall.startSession();
      await expect(recall.card).toBeVisible();
      await expect(shell.headings).toHaveCount(1);

      // 3. The result
      await recall.showAnswer();
      await recall.rateCard(5);
      await recall.finish.click();
      await expect(recall.done).toBeVisible();
      await expect(shell.headings).toHaveCount(1);
    },
  );

  test(
    'the live region is empty before the answer and gets the verdict only after quiz/check responds',
    { tag: ['@REQ-NFR-13'] },
    async ({ page, quiz, catalog, api }) => {
      // 1. A quick run: the region is there and empty
      const section = catalog.sections[0]!.id;
      await quiz.gotoQuick(section);
      await expect(quiz.liveRegion).toHaveCount(1);
      await expect(quiz.liveRegion).toHaveText('');
      const id = await quiz.currentQuestionId();
      const right = await api.correctIndex(id);
      const { options } = (await api.questions(section)).find((q) => q.id === id)!;

      // 2. While the check of a wrong answer is pending nothing is announced
      const release = await holdRequests(page, /\/quiz\/check$/);
      const sent = recordUrls(page, 'quiz/check');
      await quiz.option(right === 0 ? 1 : 0).click();
      await expect.poll(() => sent.length).toBe(1);
      await expect(quiz.liveRegion).toHaveText('');
      await expect(quiz.verdict).toHaveCount(0);

      // 3. The response brings the verdict and the right option (its text without backticks)
      await release();
      await expect(quiz.verdict).toHaveAttribute('data-state', 'wrong');
      await expect(quiz.liveRegion).toHaveCount(1);
      await expect(quiz.liveRegion).toContainText(options[right]!.replaceAll('`', ''));
    },
  );

  test.describe('on a phone', () => {
    test.use({ device: 'phone', viewport: { width: 390, height: 844 } });

    test(
      'pinch zoom is allowed and fields are 16 px on a phone',
      { tag: ['@REQ-NFR-13'] },
      async ({ page, user, signIn, kb, quiz, profile, bugDialog, shell, catalog }) => {
        // 1. The knowledge base: zoom is not blocked, the search field is 16 px
        await signIn(user);
        await page.goto('kb');
        await expect(shell.viewport).toHaveAttribute('content', /width=device-width/);
        await expect(shell.viewport).not.toHaveAttribute('content', /maximum-scale|user-scalable/);
        await expect(kb.search).toBeVisible();
        expect(await shell.fieldSizes()).toEqual(['16px']);

        // 2. The topic sheet of the quiz
        await quiz.goto(catalog.sections[0]!.id);
        await quiz.topicPicker.click();
        await expect(quiz.sheetSearch).toBeVisible();
        expect(await shell.fieldSizes()).toEqual(['16px']);

        // 3. The name dialog of the profile
        await profile.goto();
        await profile.nameOpen.click();
        await expect(profile.zone).toBeVisible();
        expect(await shell.fieldSizes()).toEqual(['16px']);

        // 4. The bug report dialog
        await page.keyboard.press('Escape');
        await expect(profile.zone).toHaveCount(0);
        await bugDialog.open();
        await expect(bugDialog.text).toBeVisible();
        expect(await shell.fieldSizes()).toEqual(['16px']);
      },
    );
  });
});
