// spec: specs/phase3-social.md
// seed: tests/seed.spec.ts
import { CommentsSheet } from '../../src/components/comments-sheet';
import { expect, test } from '../../src/fixtures';
import { uniqueText } from '../../src/helpers/data';
import { numberValue } from '../../src/helpers/locators';
import { recordApiRequests, recordUrls } from '../../src/helpers/network';
import { RecallPage } from '../../src/pages/recall-page';

test.describe('SOC-06: delete and ban from the sheet', () => {
  test(
    "an account deletes its own comment in two clicks and has no delete or ban on somebody else's",
    { tag: ['@REQ-SOC-06'] },
    async ({ authedPage, api, quiz, comments, catalog, user, otherUser }) => {
      // 1. One comment each; answer and open the sheet
      await quiz.gotoQuick(catalog.sections[0]!.id);
      const questionId = await quiz.currentQuestionId();
      const other = await api.postComment(otherUser.token, questionId, uniqueText('other'));
      const own = await api.postComment(user.token, questionId, uniqueText('own'));
      await quiz.answer(0);
      await comments.open();
      const sent = recordUrls(authedPage, `/api/comments/${own.id}`);
      const remove = comments.item(own.id).delete;
      await expect(comments.item(own.id).row).toBeVisible();
      await expect(comments.item(other.id).row).toBeVisible();
      await expect(comments.item(other.id).delete).toHaveCount(0);
      await expect(comments.item(other.id).ban).toHaveCount(0);
      await expect(remove).toBeVisible();
      await expect(remove).toHaveAttribute('data-state', 'idle');
      const total = await numberValue(comments.opener);

      // 2. Click delete once
      await remove.click();
      await expect(remove).toHaveAttribute('data-state', 'confirm');
      await expect(comments.item(own.id).row).toBeVisible();

      // 3. Focus leaves the button: it disarms, nothing was sent
      await comments.input.click();
      await expect(remove).toHaveAttribute('data-state', 'idle');
      expect(sent).toEqual([]);

      // 4. Click delete twice
      await remove.click();
      await expect(remove).toHaveAttribute('data-state', 'confirm');
      await remove.click();
      await expect(comments.item(own.id).row).toHaveCount(0);
      await expect(comments.item(other.id).row).toBeVisible();
      await expect(comments.opener).toHaveAttribute('data-value', String(total - 1));
      await expect.poll(() => sent.length).toBe(1);
      await expect
        .poll(async () => (await api.comments(questionId)).map((item) => item.id))
        .not.toContain(own.id);
    },
  );

  test(
    "the owner bans a comment's author in two clicks; the author cannot post and is in the bans tab",
    { tag: ['@REQ-SOC-06'] },
    async ({
      authedPage: _author,
      api,
      adminPage,
      adminToken,
      admin,
      quiz,
      comments,
      catalog,
      user,
    }) => {
      const ownerRecall = new RecallPage(adminPage);
      const ownerSheet = new CommentsSheet(adminPage);
      const { id: userId } = await api.me(user.token);
      try {
        // 1. The owner starts a recall session; the user posts to the card; reveal and open
        await ownerRecall.goto();
        await ownerRecall.startSession();
        const { id } = await api.postComment(
          user.token,
          await ownerRecall.currentCardId(),
          uniqueText('ban'),
          { targetType: 'card' },
        );
        await ownerRecall.showAnswer();
        await ownerSheet.open();
        const sent = recordApiRequests(adminPage, 'admin/chat/ban');
        const ban = ownerSheet.item(id).ban;
        await expect(ban).toBeVisible();
        await expect(ban).toHaveAttribute('data-state', 'idle');

        // 2. Click ban once
        await ban.click();
        await expect(ban).toHaveAttribute('data-state', 'confirm');
        expect(sent).toEqual([]);

        // 3. Click ban again
        await ban.click();
        await expect(ban).toHaveAttribute('data-state', 'done');
        await expect(ban).toBeDisabled();
        await expect.poll(() => sent.map((request) => request.method)).toEqual(['POST']);
        await expect
          .poll(async () => (await api.chatBans(adminToken)).map((entry) => entry.email))
          .toContain(user.email);

        // 4. The author tries to post
        const text = uniqueText('banned');
        await quiz.gotoQuick(catalog.sections[0]!.id);
        await quiz.answer(0);
        await comments.open();
        await comments.input.fill(text);
        await comments.send.click();
        await expect(comments.sendError).toContainText('заборонено');
        await expect(comments.input).toHaveValue(text);
        await expect(comments.rows.filter({ hasText: text })).toHaveCount(0);

        // 5. The owner sees the author in the bans tab
        await admin.open('?tab=bans');
        await expect(admin.ban(userId).root).toBeVisible();
        await expect(admin.ban(userId).root).toContainText(user.email);
        await expect(admin.ban(userId).root).toContainText(user.displayName);
      } finally {
        await api.unban(adminToken, userId);
      }
    },
  );

  test(
    "comment-ban is absent on the owner's own comment and on a staff comment",
    { tag: ['@REQ-SOC-06'] },
    async ({ api, adminPage, user, otherUser }) => {
      const recall = new RecallPage(adminPage);
      const sheet = new CommentsSheet(adminPage);

      // 1. Three comments on the owner's card; two of them are passed through as staff and own
      await recall.goto();
      await recall.startSession();
      const cardId = await recall.currentCardId();
      const card = { targetType: 'card' } as const;
      const plain = (await api.postComment(user.token, cardId, uniqueText('plain'), card)).id;
      const staff = (await api.postComment(otherUser.token, cardId, uniqueText('staff'), card)).id;
      const mine = (await api.postComment(otherUser.token, cardId, uniqueText('mine'), card)).id;
      await sheet.scopeTo([plain, staff, mine], {
        [staff]: { staff: true },
        [mine]: { mine: true },
      });

      // 2. Reveal the card and open the sheet
      await recall.showAnswer();
      await sheet.open();
      for (const id of [plain, staff, mine]) {
        await expect(sheet.item(id).row).toBeVisible();
        await expect(sheet.item(id).delete).toBeVisible();
      }
      await expect(sheet.item(plain).ban).toBeVisible();
      await expect(sheet.item(mine).ban).toHaveCount(0);
      await expect(sheet.item(staff).ban).toHaveCount(0);
    },
  );
});
