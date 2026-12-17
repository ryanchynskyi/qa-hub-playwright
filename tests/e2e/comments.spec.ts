// spec: specs/phase3-social.md
// seed: tests/seed.spec.ts
import { Comments } from '../../src/api/schemas';
import { expect, test } from '../../src/fixtures';
import { uniqueText } from '../../src/helpers/data';
import { numberValue } from '../../src/helpers/locators';
import { breakApi, recordUrls } from '../../src/helpers/network';

test.describe('SOC-04: markup in a comment is text', () => {
  test(
    'a comment with markup is shown as plain text in the sheet',
    { tag: ['@REQ-SOC-04'] },
    async ({ page, api, quiz, comments, catalog, user }) => {
      // 1. Guest starts a quick run; the user posts markup to the current question
      const text = `<img src=x onerror="window.__xss=1"> <b>bold</b> ${uniqueText('markup')}`;
      await quiz.gotoQuick(catalog.sections[0]!.id);
      const { id } = await api.postComment(user.token, await quiz.currentQuestionId(), text);

      // 2. Answer and open the sheet
      await quiz.answer(0);
      await comments.open();
      await expect(comments.item(id).text).toBeVisible();
      await expect(comments.item(id).text).toHaveText(text);

      // 3. No element came out of the markup and nothing ran
      await expect(comments.item(id).markup).toHaveCount(0);
      expect(await page.evaluate(() => '__xss' in window)).toBe(false);
    },
  );
});

test.describe('SOC-07: access after the verdict', () => {
  test(
    'quiz: no opener and no GET /comments before the check; the sheet closes by × and Escape with focus back',
    { tag: ['@REQ-SOC-07'] },
    async ({ page, quiz, comments, catalog }) => {
      // 1. Guest starts a quick run: no opener, no request
      const asked = recordUrls(page, '/api/comments?');
      await quiz.gotoQuick(catalog.sections[0]!.id);
      await expect(comments.opener).toHaveCount(0);
      expect(asked).toEqual([]);

      // 2. Answer
      await quiz.answer(0);
      await expect(comments.opener).toBeVisible();
      await expect.poll(() => asked.length).toBeGreaterThan(0);

      // 3. Open the sheet and close it with ×
      await comments.open();
      await comments.close.click();
      await expect(comments.root).toHaveCount(0);
      await expect(comments.opener).toBeFocused();

      // 4. Open again and press Escape
      await comments.open();
      await page.keyboard.press('Escape');
      await expect(comments.root).toHaveCount(0);
      await expect(comments.opener).toBeFocused();
    },
  );

  test(
    'recall: comments only on a revealed card, with the total; Escape leaves the rating buttons',
    { tag: ['@REQ-SOC-07'] },
    async ({ page, api, recall, comments, user }) => {
      // 1. Guest starts a recall session; the user comments on the card
      const asked = recordUrls(page, '/api/comments?');
      await recall.goto();
      await recall.startSession();
      const { id } = await api.postComment(
        user.token,
        await recall.currentCardId(),
        uniqueText('card'),
        { targetType: 'card' },
      );
      await expect(recall.question).toBeVisible();
      await expect(comments.opener).toHaveCount(0);
      expect(asked).toEqual([]);

      // 2. Reveal the card: the opener shows the total of the response
      const listed = page.waitForResponse((res) => res.url().includes('/api/comments?'));
      await recall.showAnswer();
      const { total } = Comments.parse(await (await listed).json());
      expect(total).toBeGreaterThanOrEqual(1);
      await expect(comments.opener).toBeVisible();
      await expect(comments.opener).toHaveAttribute('data-state', 'ready');
      await expect(comments.opener).toHaveAttribute('data-value', String(total));

      // 3. Open the sheet, close with ×
      await comments.open();
      await expect(comments.item(id).row).toBeVisible();
      await comments.close.click();
      await expect(comments.opener).toBeFocused();

      // 4. Open again, press Escape: the card stays revealed with its three rating buttons
      await comments.open();
      await page.keyboard.press('Escape');
      await expect(comments.root).toHaveCount(0);
      await expect(comments.opener).toBeFocused();
      await expect(recall.rates).toHaveCount(3);
      for (const rating of [1, 3, 5]) await expect(recall.rate(rating)).toBeVisible();
      await expect(recall.card).toHaveAttribute('data-state', 'back');
    },
  );
});

test.describe('SOC-08: posting, voting, sorting', () => {
  test(
    'an account posts by name and anonymously',
    { tag: ['@REQ-SOC-08'] },
    async ({ authedPage: _signedIn, api, quiz, comments, catalog, user }) => {
      // 1. Answer, open the sheet, post a named comment through the composer
      await quiz.gotoQuick(catalog.sections[0]!.id);
      const questionId = await quiz.currentQuestionId();
      await quiz.answer(0);
      await comments.open();
      const total = await numberValue(comments.opener);
      const named = await comments.post(uniqueText('named'));
      await expect(comments.item(named).row).toHaveAttribute('data-state', 'mine');
      await expect(comments.item(named).author).toHaveAttribute('data-state', 'named');
      await expect(comments.item(named).author).toContainText(user.displayName);
      await expect(comments.input).toHaveValue('');
      await expect(comments.opener).toHaveAttribute('data-value', String(total + 1));

      // 2. Tick anonymous and post a second comment
      const hidden = await comments.post(uniqueText('anon'), { anonymous: true });
      await expect(comments.item(hidden).author).toHaveAttribute('data-state', 'anonymous');
      await expect(comments.item(hidden).author).toContainText('Анонім');
      await expect(comments.item(hidden).author).not.toContainText(user.displayName);

      // 3. The API without a token knows the name of the first only
      const items = await api.comments(questionId);
      expect(items.find((item) => item.id === named)?.author).toBe(user.displayName);
      expect(items.find((item) => item.id === hidden)?.author).toBeNull();
    },
  );

  test(
    "a vote toggles on and off, switches from up to down; one's own comment has no arrows",
    { tag: ['@REQ-SOC-08'] },
    async ({ authedPage, api, quiz, comments, catalog, user, otherUser }) => {
      // 1. Two comments on the question: somebody else's and one's own
      await quiz.gotoQuick(catalog.sections[0]!.id);
      const questionId = await quiz.currentQuestionId();
      const other = await api.postComment(otherUser.token, questionId, uniqueText('other'));
      const own = await api.postComment(user.token, questionId, uniqueText('own'));
      await quiz.answer(0);
      await comments.open();
      const votes = recordUrls(authedPage, '/vote');
      const { up, down, score } = comments.item(other.id);
      await expect(up).toBeVisible();
      await expect(down).toBeVisible();
      await expect(up).toHaveAttribute('data-state', 'off');
      await expect(down).toHaveAttribute('data-state', 'off');
      await expect(score).toHaveText('0');
      await expect(comments.item(own.id).row).toBeVisible();
      await expect(comments.item(own.id).up).toHaveCount(0);
      await expect(comments.item(own.id).down).toHaveCount(0);

      // 2. Click up
      await up.click();
      await expect(up).toHaveAttribute('data-state', 'on');
      await expect(score).toHaveText('1');
      await expect.poll(() => votes.length).toBe(1);
      await expect(up).toBeEnabled();
      await expect(up).toHaveAttribute('data-state', 'on');

      // 3. Click up again
      await up.click();
      await expect(up).toHaveAttribute('data-state', 'off');
      await expect(score).toHaveText('0');
      await expect.poll(() => votes.length).toBe(2);
      await expect(up).toBeEnabled();
      await expect(up).toHaveAttribute('data-state', 'off');

      // 4. Up, then down
      await up.click();
      await expect.poll(() => votes.length).toBe(3);
      await expect(up).toBeEnabled();
      await down.click();
      await expect(down).toHaveAttribute('data-state', 'on');
      await expect.poll(() => votes.length).toBe(4);
      await expect(down).toBeEnabled();
      await expect(down).toHaveAttribute('data-state', 'on');
      await expect(up).toHaveAttribute('data-state', 'off');
      await expect(score).toHaveText('-1');
    },
  );

  test(
    'a failed vote is rolled back with a notice',
    { tag: ['@REQ-SOC-08'] },
    async ({ authedPage, api, quiz, comments, catalog, otherUser }) => {
      // 1. Somebody else's comment; its vote endpoint fails
      await quiz.gotoQuick(catalog.sections[0]!.id);
      const questionId = await quiz.currentQuestionId();
      const { id } = await api.postComment(otherUser.token, questionId, uniqueText('vote'));
      await quiz.answer(0);
      await comments.open();
      const restore = await breakApi(authedPage, `comments/${id}/vote`, 500);
      const votes = recordUrls(authedPage, '/vote');
      const { up, score } = comments.item(id);
      await expect(up).toBeVisible();
      await expect(up).toHaveAttribute('data-state', 'off');
      await expect(score).toHaveText('0');
      await expect(comments.notice).toHaveCount(0);

      // 2. Click up: the vote comes back with a notice
      await up.click();
      await expect.poll(() => votes.length).toBe(1);
      await expect(comments.notice).toBeVisible();
      await expect(up).toHaveAttribute('data-state', 'off');
      await expect(score).toHaveText('0');

      // 3. Restore and click again
      await restore();
      await up.click();
      await expect.poll(() => votes.length).toBe(2);
      await expect(up).toBeEnabled();
      await expect(up).toHaveAttribute('data-state', 'on');
      await expect(score).toHaveText('1');
      await expect(comments.notice).toHaveCount(0);
    },
  );

  test(
    'sorting by score and by time, and the best mark only on a top comment with a score',
    { tag: ['@REQ-SOC-08'] },
    async ({ authedPage: _signedIn, api, quiz, comments, catalog, otherUser }) => {
      // 1. Somebody posts A then B; the list is narrowed to these two
      await quiz.gotoQuick(catalog.sections[0]!.id);
      const questionId = await quiz.currentQuestionId();
      const a = (await api.postComment(otherUser.token, questionId, uniqueText('a'))).id;
      const b = (await api.postComment(otherUser.token, questionId, uniqueText('b'))).id;
      await comments.scopeTo([a, b]);
      await quiz.answer(0);
      await comments.open();
      await expect(comments.item(a).row).toBeVisible();
      await expect(comments.item(b).row).toBeVisible();
      await expect(comments.sort('top')).toHaveAttribute('data-state', 'on');
      await expect(comments.best).toHaveCount(0);

      // 2. Vote A up, then sort by new
      await comments.item(a).up.click();
      await expect(comments.item(a).score).toHaveText('1');
      await expect(comments.item(a).up).toBeEnabled();
      await comments.sort('new').click();
      await expect(comments.sort('new')).toHaveAttribute('data-state', 'on');
      await expect(comments.sort('top')).toHaveAttribute('data-state', 'off');
      await expect.poll(() => comments.keys()).toEqual([b, a]);
      await expect(comments.best).toHaveCount(0);

      // 3. Back to the sort by score
      await comments.sort('top').click();
      await expect.poll(() => comments.keys()).toEqual([a, b]);
      await expect(comments.item(a).best).toBeVisible();
      await expect(comments.best).toHaveCount(1);

      // 4. New again, then vote B up: a scored first row has no mark outside the top sort
      await comments.sort('new').click();
      await expect.poll(() => comments.keys()).toEqual([b, a]);
      await comments.item(b).up.click();
      await expect(comments.item(b).score).toHaveText('1');
      await expect(comments.item(b).up).toBeEnabled();
      await expect(comments.item(b).score).toHaveText('1');
      await expect(comments.best).toHaveCount(0);
    },
  );
});

test.describe('SOC-09: guests', () => {
  test(
    'a guest reads, gets the sign-in link instead of the composer, and an arrow click sends no vote',
    { tag: ['@REQ-SOC-09'] },
    async ({ page, api, quiz, comments, catalog, user }) => {
      // 1. Guest answers in a quick run with a comment on the question and opens the sheet
      const votes = recordUrls(page, '/vote');
      const sectionId = catalog.sections[0]!.id;
      const next = `/login?next=%2Fquiz%2F${sectionId}`;
      const text = uniqueText('guest');
      await quiz.gotoQuick(sectionId);
      const { id } = await api.postComment(user.token, await quiz.currentQuestionId(), text);
      await quiz.answer(0);
      await comments.open();
      await expect(comments.item(id).row).toBeVisible();
      await expect(comments.item(id).text).toHaveText(text);
      await expect(comments.input).toHaveCount(0);
      await expect(comments.send).toHaveCount(0);
      await expect(comments.login).toBeVisible();
      await expect(comments.login).toHaveAttribute('href', next);

      // 2. Click up: a hint, no vote
      await comments.item(id).up.click();
      await expect(comments.voteHint).toBeVisible();
      await expect(comments.item(id).up).toHaveAttribute('data-state', 'off');
      await expect(comments.item(id).score).toHaveText('0');

      // 3. Follow the sign-in link
      await comments.login.click();
      await expect(page).toHaveURL((url) => `${url.pathname}${url.search}`.endsWith(next));
      expect(votes).toEqual([]);
    },
  );
});
