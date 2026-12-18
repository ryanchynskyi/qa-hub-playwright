import { bearer, expectError } from '../../src/api/client';
import {
  COMMENT_RATE_MAX,
  COMMENT_TEXT_MAX,
  CommentView,
  type Catalog,
} from '../../src/api/schemas';
import { expect, test } from '../../src/fixtures';
import { ownerComment } from '../../src/helpers/comments';
import { ADMIN_EMAIL, uniqueText } from '../../src/helpers/data';
import { googleLogin } from '../../src/helpers/google';

/** A question no other test comments on, one per parallel worker: totals are the test's own. */
const ownQuestion = (catalog: Catalog) => catalog.questions.at(-1 - test.info().parallelIndex)!.id;

/** The order in which these comments are listed; the others on the question are left out. */
const orderOf = (items: CommentView[], ids: number[]) =>
  items.map((item) => item.id).filter((id) => ids.includes(id));

test.describe('POST /comments', () => {
  test(
    'a comment is trimmed, the author sees it as their own, everybody else does not',
    { tag: ['@REQ-SOC-08'] },
    async ({ api, catalog, user, otherUser }) => {
      const questionId = ownQuestion(catalog);
      const text = uniqueText('comment');
      const posted = await api.postComment(user.token, questionId, `  ${text}\n`);
      expect(posted).toMatchObject({
        author: user.displayName,
        mine: true,
        staff: false,
        text,
        score: 0,
        myVote: 0,
      });

      const seenBy = async (token?: string) =>
        (await api.commentList(questionId, { token })).items.find((item) => item.id === posted.id);
      expect(await seenBy(user.token)).toEqual(posted);
      expect(await seenBy(otherUser.token)).toEqual({ ...posted, mine: false });
      expect(await seenBy()).toEqual({ ...posted, mine: false });
    },
  );

  test(
    'an anonymous comment hides its author, and stays theirs',
    { tag: ['@REQ-SOC-08'] },
    async ({ api, catalog, user }) => {
      const questionId = ownQuestion(catalog);
      const posted = await api.postComment(user.token, questionId, uniqueText('anon'), {
        anonymous: true,
      });
      expect(posted).toMatchObject({ author: null, staff: false, mine: true });
      expect(await api.comments(questionId)).toContainEqual({ ...posted, mine: false });
    },
  );

  test(
    'a comment carries no id or email of its author, not even to the author',
    { tag: ['@REQ-SOC-08'] },
    async ({ api, catalog, user }) => {
      const questionId = ownQuestion(catalog);
      const { id: userId } = await api.me(user.token);
      const { id } = await api.postComment(user.token, questionId, uniqueText('private'));
      for (const token of [undefined, user.token]) {
        // The raw body: a schema would drop the very field this looks for.
        const params = { targetType: 'question', targetId: questionId };
        const res = await api.raw.get('comments', { params, headers: bearer(token) });
        const body = await res.text();
        const { items } = JSON.parse(body) as { items: { id: number }[] };
        const item = items.find((comment) => comment.id === id)!;
        expect(Object.keys(item).sort()).toEqual(Object.keys(CommentView.shape).sort());
        expect(body).not.toContain(user.email);
        expect(body).not.toContain(userId);
      }
    },
  );

  test(
    "the owner's comment has the staff badge, their anonymous one does not",
    { tag: ['@REQ-SOC-08'] },
    async ({ api, catalog, adminToken }) => {
      const named = await ownerComment(api, adminToken, catalog);
      const anonymous = await ownerComment(api, adminToken, catalog, { anonymous: true });
      const items = await api.comments(named.questionId);
      const asGuest = (id: number) => items.find((item) => item.id === id);
      expect(asGuest(named.comment.id)).toMatchObject({ staff: true, author: expect.any(String) });
      expect(asGuest(anonymous.comment.id)).toMatchObject({ staff: false, author: null });
    },
  );

  test(
    '500 characters pass; 501, an empty text and an unknown target are refused',
    { tag: ['@REQ-SOC-08'] },
    async ({ api, catalog, user }) => {
      const questionId = ownQuestion(catalog);
      const longest = 'я'.repeat(COMMENT_TEXT_MAX);
      const longestSent = await api.postComment(user.token, questionId, longest);
      expect(longestSent.text).toBe(longest);

      const post = (data: object) =>
        api.raw.post('comments', {
          data: { targetType: 'question', targetId: questionId, text: 'ok', ...data },
          headers: bearer(user.token),
        });
      await expectError(await post({ text: `${longest}я` }), 400, 'bad_request');
      await expectError(await post({ text: ' \n ' }), 400, 'bad_request');
      await expectError(await post({ targetId: 'no-such-question' }), 404, 'not_found');
      // A question's id is not a card's.
      await expectError(await post({ targetType: 'card' }), 404, 'not_found');
    },
  );

  test('a recall card has comments of its own', { tag: ['@REQ-SOC-08'] }, async ({ api, user }) => {
    const cardId = (await api.recallCards()).at(-1 - test.info().parallelIndex)!.id;
    const text = uniqueText('card');
    await api.postComment(user.token, cardId, text, { targetType: 'card' });
    const onCard = await api.commentList(cardId, { targetType: 'card' });
    expect(onCard.items.map((item) => item.text)).toContain(text);
    expect(await api.comments(cardId)).toEqual([]);
  });

  test(
    'the sixth comment within a minute is 429 rate_limited',
    { tag: ['@REQ-SOC-08'] },
    async ({ api, catalog, user }) => {
      const targetId = ownQuestion(catalog);
      for (let i = 0; i < COMMENT_RATE_MAX; i++) {
        await api.postComment(user.token, targetId, uniqueText('rate'));
      }
      const sixth = await api.raw.post('comments', {
        data: { targetType: 'question', targetId, text: 'one too many' },
        headers: bearer(user.token),
      });
      await expectError(sixth, 429, 'rate_limited');
    },
  );
});

test(
  '`top` sorts by score, then the newest; `new` is the newest first',
  { tag: ['@REQ-SOC-08'] },
  async ({ api, catalog, user, otherUser }) => {
    const questionId = ownQuestion(catalog);
    const ids: number[] = [];
    for (let i = 0; i < 4; i++) {
      ids.push((await api.postComment(user.token, questionId, uniqueText('sort'))).id);
    }
    const [first, second, third, fourth] = ids as [number, number, number, number];
    await api.voteComment(otherUser.token, second, 1);
    await api.voteComment(otherUser.token, fourth, -1);

    const top = await api.commentList(questionId, { sort: 'top' });
    expect(orderOf(top.items, ids)).toEqual([second, third, first, fourth]);
    const newest = await api.commentList(questionId, { sort: 'new' });
    expect(orderOf(newest.items, ids)).toEqual([fourth, third, second, first]);
  },
);

test.describe('POST /comments/:id/vote', () => {
  test(
    'up, down and 0 move the score; only the voter sees their vote',
    { tag: ['@REQ-SOC-08'] },
    async ({ api, catalog, user, otherUser }) => {
      const questionId = ownQuestion(catalog);
      const { id } = await api.postComment(user.token, questionId, uniqueText('vote'));
      const seenBy = async (token?: string) => {
        const { items } = await api.commentList(questionId, { token });
        return items.find((item) => item.id === id);
      };

      for (const [value, score] of [
        [1, 1],
        [-1, -1],
        [0, 0],
        [1, 1],
        [1, 1],
      ] as const) {
        const voted = await api.voteComment(otherUser.token, id, value);
        expect(voted).toEqual({ score, myVote: value });
        expect(await seenBy(otherUser.token)).toMatchObject({ score, myVote: value });
        expect(await seenBy(user.token)).toMatchObject({ score, myVote: 0 });
      }
      expect(await seenBy()).toMatchObject({ score: 1, myVote: 0 });
    },
  );

  test(
    "one's own comment is 403 own_comment and keeps its score",
    { tag: ['@REQ-SOC-08'] },
    async ({ api, catalog, user }) => {
      const questionId = ownQuestion(catalog);
      const { id } = await api.postComment(user.token, questionId, uniqueText('own'));
      for (const value of [1, -1]) {
        const res = await api.raw.post(`comments/${id}/vote`, {
          data: { value },
          headers: bearer(user.token),
        });
        await expectError(res, 403, 'own_comment');
      }
      const items = await api.comments(questionId);
      expect(items.find((item) => item.id === id)).toMatchObject({ score: 0 });
    },
  );

  test(
    'a deleted comment is 404, a vote of 2 is 400',
    { tag: ['@REQ-SOC-08'] },
    async ({ api, catalog, user, otherUser }) => {
      const { id } = await api.postComment(user.token, ownQuestion(catalog), uniqueText('gone'));
      const vote = (value: number) =>
        api.raw.post(`comments/${id}/vote`, {
          data: { value },
          headers: bearer(otherUser.token),
        });
      await expectError(await vote(2), 400, 'bad_request');
      await api.deleteComment(user.token, id);
      await expectError(await vote(1), 404, 'not_found');
    },
  );

  test(
    'votes sent at the same time all count',
    { tag: ['@REQ-SOC-08'] },
    async ({ api, catalog, user, voters }) => {
      const questionId = ownQuestion(catalog);
      const { id } = await api.postComment(user.token, questionId, uniqueText('race'));
      await Promise.all(voters.map((token) => api.voteComment(token, id, 1)));
      // Everybody changes their mind at once: the first one withdraws, the rest go down.
      await Promise.all(voters.map((token, i) => api.voteComment(token, id, i === 0 ? 0 : -1)));
      const items = await api.comments(questionId);
      expect(items.find((item) => item.id === id)!.score).toBe(1 - voters.length);
    },
  );
});

test.describe('DELETE /comments/:id', () => {
  test(
    'the author deletes their comment: it leaves the list and the total; again is 204 too',
    { tag: ['@REQ-SOC-06'] },
    async ({ api, catalog, user }) => {
      const questionId = ownQuestion(catalog);
      const { total: before } = await api.commentList(questionId);
      const kept = await api.postComment(user.token, questionId, uniqueText('kept'));
      const gone = await api.postComment(user.token, questionId, uniqueText('gone'));
      expect((await api.commentList(questionId)).total).toBe(before + 2);

      await api.deleteComment(user.token, gone.id);
      const list = await api.commentList(questionId);
      expect(list.total).toBe(before + 1);
      expect(orderOf(list.items, [kept.id, gone.id])).toEqual([kept.id]);
      await api.deleteComment(user.token, gone.id);
    },
  );

  test(
    "somebody else's comment: 403 for an account, 401 for a signed-out owner, 204 for the owner",
    { tag: ['@REQ-SOC-06'] },
    async ({ api, catalog, user, otherUser, adminToken }) => {
      const questionId = ownQuestion(catalog);
      const { id } = await api.postComment(user.token, questionId, uniqueText('moderated'));
      const ids = async () => (await api.comments(questionId)).map((item) => item.id);
      const remove = (token: string) =>
        api.raw.delete(`comments/${id}`, { headers: bearer(token) });

      await expectError(await remove(otherUser.token), 403, 'forbidden');
      // A session of its own: the one of `adminToken` goes on.
      const signedOut = await googleLogin(api.raw, ADMIN_EMAIL);
      await api.logout(signedOut.refreshToken!);
      await expectError(await remove(signedOut.accessToken), 401, 'unauthorized');
      expect(await ids()).toContain(id);

      await api.deleteComment(adminToken, id);
      expect(await ids()).not.toContain(id);
    },
  );
});

test(
  'a guest reads comments and cannot post, vote or delete',
  { tag: ['@REQ-SOC-09'] },
  async ({ api, catalog, user }) => {
    const questionId = ownQuestion(catalog);
    const posted = await api.postComment(user.token, questionId, uniqueText('guest'));
    const list = () => api.commentList(questionId);
    const before = await list();
    expect(before.items).toContainEqual({ ...posted, mine: false });

    const data = { targetType: 'question', targetId: questionId, text: 'guest' };
    await expectError(await api.raw.post('comments', { data }), 401, 'unauthorized');
    const vote = await api.raw.post(`comments/${posted.id}/vote`, { data: { value: 1 } });
    await expectError(vote, 401, 'unauthorized');
    await expectError(await api.raw.delete(`comments/${posted.id}`), 401, 'unauthorized');
    expect(await list()).toEqual(before);
  },
);

test.describe('a ban from commenting', () => {
  test(
    'the banned author gets 403 chat_banned until the ban is lifted',
    { tag: ['@REQ-SOC-06'] },
    async ({ api, catalog, user, otherUser, adminToken }) => {
      const targetId = ownQuestion(catalog);
      // Nobody sees who wrote an anonymous comment; the ban by its id still finds the author.
      const { id } = await api.postComment(user.token, targetId, uniqueText('ban'), {
        anonymous: true,
      });
      await api.banAuthor(adminToken, id);
      const refused = await api.raw.post('comments', {
        data: { targetType: 'question', targetId, text: uniqueText('banned') },
        headers: bearer(user.token),
      });
      await expectError(refused, 403, 'chat_banned');
      // The ban is the author's, not everybody's.
      await api.postComment(otherUser.token, targetId, uniqueText('free'));

      const { id: userId } = await api.me(user.token);
      await api.unban(adminToken, userId);
      const text = uniqueText('back');
      expect((await api.postComment(user.token, targetId, text)).text).toBe(text);
    },
  );
});
