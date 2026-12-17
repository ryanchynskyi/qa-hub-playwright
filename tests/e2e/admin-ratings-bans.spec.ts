// spec: specs/phase3-social.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { uniqueText } from '../../src/helpers/data';
import { attrs } from '../../src/helpers/locators';
import { recordUrls } from '../../src/helpers/network';

test.describe('ADM-05: ratings and the feedback counters', () => {
  test(
    'ratings: the row of a question and the sort chips',
    { tag: ['@REQ-ADM-05'] },
    async ({ api, admin, catalog, user, otherUser }, testInfo) => {
      // 1. Vote on three questions nobody else votes on: down B, C, A; up A, C, B; recent C, B, A
      const [a, b, c] = catalog.questions.slice(500 + 3 * testInfo.parallelIndex);
      await api.rateQuestion(a!.id, 'up', { token: user.token });
      await api.rateQuestion(a!.id, 'up', { token: otherUser.token });
      await api.rateQuestion(b!.id, 'down', { token: user.token });
      await api.rateQuestion(b!.id, 'down', { token: otherUser.token });
      await api.rateQuestion(c!.id, 'up', { token: user.token });
      const text = (await api.questions(b!.sectionId)).find((q) => q.id === b!.id)!.text;
      await admin.scopeRatingsTo([a!.id, b!.id, c!.id]);
      const asked = recordUrls(admin.page, 'admin/question-ratings');
      const order = () => attrs(admin.ratingRows, 'data-key');

      await admin.open('?tab=content');
      await expect(admin.ratingsTable).toBeVisible();
      await expect(admin.ratingsTable).toHaveAttribute('data-state', 'down');
      await expect.poll(order).toEqual([b!.id, c!.id, a!.id]);
      const row = admin.ratingRow(b!.id);
      await expect(row.root).toHaveAttribute('data-value', '0');
      await expect(row.root).toHaveAttribute('data-total', '2');
      await expect(row.root).toContainText(b!.sectionId);
      await expect(row.text).toHaveAttribute('title', text);

      // 2. Sort by up
      await admin.ratingsSort('up').click();
      await expect.poll(() => asked.at(-1)).toContain('sort=up');
      await expect(admin.ratingsSort('up')).toHaveAttribute('aria-pressed', 'true');
      await expect(admin.ratingsTable).toHaveAttribute('data-state', 'up');
      await expect.poll(order).toEqual([a!.id, c!.id, b!.id]);

      // 3. Sort by the latest vote
      await admin.ratingsSort('recent').click();
      await expect.poll(() => asked.at(-1)).toContain('sort=recent');
      await expect(admin.ratingsTable).toHaveAttribute('data-state', 'recent');
      await expect.poll(order).toEqual([c!.id, b!.id, a!.id]);
    },
  );

  test(
    'ratings: totals, and the empty note with no votes',
    { tag: ['@REQ-ADM-05'] },
    async ({ admin }) => {
      // 1. Given totals and no rows
      await admin.overrideRatings({ up: 41, down: 7, questions: 13 });
      await admin.open('?tab=content');
      await expect(admin.ratings).toBeVisible();
      await expect(admin.ratingsTotal('up')).toHaveAttribute('data-value', '41');
      await expect(admin.ratingsTotal('down')).toHaveAttribute('data-value', '7');
      await expect(admin.ratingsTotal('questions')).toHaveAttribute('data-value', '13');

      // 2. The list area has the empty note only
      await expect(admin.ratingsEmpty).toBeVisible();
      await expect(admin.ratingsTable).toHaveCount(0);
      await expect(admin.ratingRows).toHaveCount(0);
    },
  );

  test(
    "the Inbox's feedback card shows total, open and the average rating",
    { tag: ['@REQ-ADM-05'] },
    async ({ admin }) => {
      // 1. Given counters with an average
      await admin.overrideFeedback({ total: 4321, open: 17, averageRating: 3.25 });
      await admin.open('?tab=inbox');
      await expect(admin.feedbackTile('submitted')).toHaveAttribute('data-value', '4321');
      await expect(admin.feedbackTile('open')).toHaveAttribute('data-value', '17');
      await expect(admin.feedbackTile('avg')).toHaveAttribute('data-value', '3.25');
      await expect(admin.feedbackTile('avg')).toContainText('3,25');

      // 2. No average, after a reload
      await admin.overrideFeedback({ total: 4321, open: 17, averageRating: null });
      await admin.page.reload();
      await expect(admin.feedbackTile('avg')).toBeVisible();
      await expect(admin.feedbackTile('avg')).toHaveAttribute('data-value', '');
      await expect(admin.feedbackTile('avg')).toContainText('—');
    },
  );
});

test.describe('ADM-06: bans tab', () => {
  test(
    'unban removes the row and the author can post again',
    { tag: ['@REQ-ADM-06'] },
    async ({ authedPage: _author, api, admin, adminToken, quiz, comments, catalog, user }) => {
      const { id: userId } = await api.me(user.token);
      const bannedEmails = async () => (await api.chatBans(adminToken)).map((ban) => ban.email);
      try {
        // 1. The user posts, the owner bans through the API; open the bans tab
        const posted = await api.postComment(
          user.token,
          catalog.questions[0]!.id,
          uniqueText('ban'),
        );
        await api.banAuthor(adminToken, posted.id);
        await admin.open('?tab=bans');
        const { root, unban } = admin.ban(userId);
        await expect(root).toBeVisible();
        await expect(root).toContainText(user.email);
        await expect(unban).toBeVisible();

        // 2. Unban
        await unban.click();
        await expect(root).toHaveCount(0);
        await expect(admin.bans).toBeVisible();
        await expect.poll(bannedEmails).not.toContain(user.email);

        // 3. The author posts again through the composer
        const text = uniqueText('again');
        await quiz.gotoQuick(catalog.sections[0]!.id);
        await quiz.answer(0);
        await comments.open();
        const id = await comments.post(text);
        await expect(comments.item(id).row).toBeVisible();
        await expect(comments.item(id).text).toHaveText(text);
        await expect(comments.sendError).toHaveCount(0);
      } finally {
        await api.unban(adminToken, userId);
      }
    },
  );

  test('the empty note of the bans tab', { tag: ['@REQ-ADM-06'] }, async ({ admin }) => {
    // 1. Nobody is banned
    await admin.overrideBans();
    await admin.open('?tab=bans');
    await expect(admin.bansEmpty).toBeVisible();
    await expect(admin.bans).toHaveAttribute('data-value', '0');
    await expect(admin.banRows).toHaveCount(0);
  });
});
