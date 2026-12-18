import { randomUUID } from 'node:crypto';
import { bearer, expectError } from '../../src/api/client';
import { ADMIN_RATINGS_MAX } from '../../src/api/schemas';
import { expect, test } from '../../src/fixtures';
import { ownerComment } from '../../src/helpers/comments';
import { uniqueText } from '../../src/helpers/data';

// The owner's project texts are private and CI reports are public: a failure keeps no trace or screenshot.
test.use({ trace: 'off', screenshot: 'off' });

test.describe('GET /admin/chat/bans', () => {
  test(
    'a ban puts the account on the list, an unban takes it off',
    { tag: ['@REQ-ADM-06'] },
    async ({ api, catalog, user, otherUser, adminToken }) => {
      const questionId = catalog.questions[0]!.id;
      const first = await api.postComment(user.token, questionId, uniqueText('ban'));
      const second = await api.postComment(otherUser.token, questionId, uniqueText('ban'));
      const emails = [user.email, otherUser.email];
      const ours = async () =>
        (await api.chatBans(adminToken)).filter((ban) => emails.includes(ban.email));
      expect(await ours()).toEqual([]);

      // The latest ban comes first; a second ban of the same author changes nothing.
      await api.banAuthor(adminToken, first.id);
      await api.banAuthor(adminToken, second.id);
      const banned = await ours();
      expect(banned.map((ban) => ban.email)).toEqual([otherUser.email, user.email]);
      const { id: userId } = await api.me(user.token);
      expect(banned[1]).toMatchObject({ userId, displayName: user.displayName });
      expect(Math.abs(Date.now() - banned[1]!.bannedAt)).toBeLessThan(60_000);
      await api.banAuthor(adminToken, first.id);
      expect(await ours()).toEqual(banned);

      await api.unban(adminToken, userId);
      expect((await ours()).map((ban) => ban.email)).toEqual([otherUser.email]);
    },
  );

  test(
    'an unknown comment is 404, the owner cannot be banned',
    { tag: ['@REQ-ADM-06'] },
    async ({ api, catalog, adminToken }) => {
      const ban = (commentId: number) =>
        api.raw.post('admin/chat/ban', { data: { commentId }, headers: bearer(adminToken) });
      await expectError(await ban(2_147_483_647), 404, 'not_found');

      const { id: ownerId } = await api.me(adminToken);
      const { comment } = await ownerComment(api, adminToken, catalog);
      try {
        await expectError(await ban(comment.id), 400, 'cannot_ban_admin');
        const bans = await api.chatBans(adminToken);
        expect(bans.map((item) => item.userId)).not.toContain(ownerId);
      } finally {
        // The owner is every test's: a ban that went through must not outlive this one.
        await api.unban(adminToken, ownerId);
      }
    },
  );
});

test.describe('GET /admin/question-ratings', () => {
  test(
    '`down`, `up` and `recent` order the questions, the totals are the sums of the rows',
    { tag: ['@REQ-ADM-05'] },
    async ({ api, catalog, user, otherUser, adminToken }) => {
      // Questions nobody else votes on: not the first section (the UI tests) and not the end of the
      // bank (quiz-ratings.spec.ts).
      const start = 420 + 2 * test.info().parallelIndex;
      const [disliked, liked] = catalog.questions.slice(start, start + 2).map((q) => q.id);
      for (const account of [user, otherUser]) {
        await api.rateQuestion(liked!, 'up', account);
        await api.rateQuestion(disliked!, 'down', account);
      }
      const ours = async (sort: 'down' | 'up' | 'recent') => {
        const { items } = await api.adminQuestionRatings(adminToken, sort);
        return items.map((item) => item.questionId).filter((id) => id === liked || id === disliked);
      };
      expect(await ours('down')).toEqual([disliked, liked]);
      expect(await ours('up')).toEqual([liked, disliked]);
      expect(await ours('recent')).toEqual([disliked, liked]);
      await api.rateQuestion(liked!, 'up', user);
      expect(await ours('recent')).toEqual([liked, disliked]);

      for (const [sort, other] of [
        ['down', 'up'],
        ['up', 'down'],
      ] as const) {
        const { items } = await api.adminQuestionRatings(adminToken, sort);
        const sorted = [...items].sort((a, b) => b[sort] - a[sort] || a[other] - b[other]);
        const votes = (rows: typeof items) => rows.map(({ up, down }) => ({ up, down }));
        expect(votes(items), sort).toEqual(votes(sorted));
      }

      // Two queries on a live database: a vote of a parallel test may fall between them.
      await expect
        .poll(async () => {
          const { totals, items } = await api.adminQuestionRatings(adminToken);
          expect(items.length, 'the list is cut, its sums mean nothing').toBeLessThan(
            ADMIN_RATINGS_MAX,
          );
          const sum = (key: 'up' | 'down') => items.reduce((n, item) => n + item[key], 0);
          return [
            totals.up - sum('up'),
            totals.down - sum('down'),
            totals.questions - items.length,
          ];
        })
        .toEqual([0, 0, 0]);
    },
  );
});

test(
  'a guest is online once per browser, an account once for all of its tabs',
  { tag: ['@REQ-ADM-09'] },
  async ({ api, user, adminToken }) => {
    // Other tests open and close tabs, and their pings age out after 5 minutes: the batch is bigger
    // than that noise, and a batch that met another one is sent again.
    const batch = 100;
    const online = async () => {
      const counts = await api.adminOnline(adminToken);
      expect(counts.total).toBe(counts.guests + counts.signedIn);
      expect(counts.windowSeconds).toBe(300);
      return counts;
    };
    const gain = async (key: 'guests' | 'signedIn', token?: string) => {
      const before = await online();
      await Promise.all(Array.from({ length: batch }, () => api.ping(randomUUID(), token)));
      return (await online())[key] - before[key];
    };

    await expect.poll(() => gain('guests')).toBeGreaterThan(batch / 2);
    await expect.poll(() => gain('signedIn', user.token)).toBeLessThan(batch / 2);
    expect((await online()).signedIn).toBeGreaterThan(0);
  },
);

test.describe('the owner’s projects', () => {
  test(
    'the owner gets every project with questions and answers in both languages',
    { tag: ['@REQ-ADM-10'] },
    async ({ api, adminToken }) => {
      const uk = await api.adminProjects(adminToken, 'uk');
      const en = await api.adminProjects(adminToken, 'en');
      expect(uk.length).toBeGreaterThan(0);
      const ids = (projects: typeof uk) =>
        projects.map(({ id, questions }) => ({ id, questions: questions.map((q) => q.id) }));
      expect(ids(en)).toEqual(ids(uk));
      for (const [i, project] of uk.entries()) {
        expect(project.questions.length, project.id).toBeGreaterThan(0);
        for (const [j, { id, question, answer }] of project.questions.entries()) {
          const translated = en[i]!.questions[j]!;
          expect.soft(question.trim() && answer.trim(), `${project.id}/${id}`).toBeTruthy();
          // Booleans: a failure must not print the owner's private text.
          expect.soft(translated.question !== question, `${project.id}/${id}`).toBe(true);
          expect.soft(translated.answer !== answer, `${project.id}/${id}`).toBe(true);
        }
      }
    },
  );

  test(
    'no text of them is in the prerendered HTML or in any file of the bundle',
    { tag: ['@REQ-ADM-10'] },
    async ({ request, api, adminToken }) => {
      const pages = ['', 'en/', 'projects/', 'en/projects/'];
      const files = new Map<string, string>();
      for (const path of pages) files.set(path, await (await request.get(path)).text());
      for (const path of ['projects/', 'en/projects/']) {
        expect(files.get(path)).toContain('<meta name="robots" content="noindex"');
      }
      // Every chunk named in the pages or in another chunk, lazy ones too.
      const chunkNames = (text: string) =>
        [...text.matchAll(/[\w.-]+-[\w-]{8}\.js\b/g)].map((m) => `assets/${m[0]}`);
      let unread = [...files.values()].flatMap(chunkNames);
      while (unread.length > 0) {
        for (const path of new Set(unread)) {
          const res = await request.get(path);
          // The host answers an unknown path with the app's page and 200.
          expect(res.headers()['content-type'], path).toContain('javascript');
          files.set(path, await res.text());
        }
        unread = unread.flatMap((path) => chunkNames(files.get(path)!));
        unread = unread.filter((path) => !files.has(path));
      }
      // Anchor: the code that draws the projects was read.
      const drawing = [...files].filter(([, body]) => body.includes('project-question'));
      expect(drawing.length).toBeGreaterThan(0);

      const projects = [
        ...(await api.adminProjects(adminToken, 'uk')),
        ...(await api.adminProjects(adminToken, 'en')),
      ];
      // A project named like the app itself (the home page's title) is public by design.
      const title = /<title>([^<]*)</.exec(files.get('')!)![1]!;
      const texts = projects.flatMap(({ id, name, role, summary, questions }) => [
        // Not `period`: dates such as "2020" are in any bundle.
        ...(title.includes(name) ? [] : [[id, name] as const]),
        [id, role] as const,
        [id, summary] as const,
        ...questions.flatMap((q) => [
          [`${id}/${q.id}`, q.question] as const,
          [`${id}/${q.id}`, q.answer] as const,
        ]),
      ]);
      // The longest run without characters that HTML or JavaScript would escape.
      const needle = (text: string) =>
        text.split(/[&<>"'`\\\n]/).reduce((a, b) => (b.length > a.length ? b : a));
      for (const [path, body] of files) {
        const leaked = texts.filter(([, text]) => body.includes(needle(text))).map(([id]) => id);
        expect.soft(leaked, path).toEqual([]);
      }
    },
  );
});
