// spec: specs/phase2-import.md
import type { ImportPayload } from '../../src/api/client';
import { expect, test } from '../../src/fixtures';
import { answerInCourse, chapterOf } from '../../src/helpers/course';

// The server half of the guest import; the banner and the backup are e2e/import.
test.describe('POST /me/import', () => {
  let payload: ImportPayload;
  let right: string;
  let wrong: string;

  test.beforeEach(({ catalog }) => {
    [right, wrong] = catalog.questions.map((q) => q.id) as [string, string];
    payload = {
      source: 'guest',
      questions: {
        [right]: { lastResult: 1 },
        [wrong]: { lastResult: 0, attempts: 2 },
        'not-a-question': { lastResult: 1 },
      },
      cards: {},
      articlesRead: {},
      attempts: {},
    };
  });

  test(
    'moves the answers and recomputes the XP on the server',
    { tag: ['@REQ-PROG-13'] },
    async ({ api, user }) => {
      const result = await api.importProgress(user.token, payload);
      expect(result.imported.questions).toBe(2);
      expect(result.skipped.questions, 'the unknown id').toBe(1);
      expect(result.xpGained).toBeGreaterThan(0);

      const progress = await api.progress(user.token);
      expect(progress.stats.totalXp).toBe(result.xpGained);
      expect(progress.questions[right]).toMatchObject({ lastResult: 1 });
      expect(progress.questions[wrong]).toMatchObject({ lastResult: 0, attempts: 2 });
      // The app logs the import as grants per item kind (refId `guest:questions`), not per answer.
      expect(new Set(progress.xpLog.map((g) => g.reason))).toEqual(new Set(['import']));
    },
  );

  test(
    'a wrong answer and an unknown id add no XP',
    { tag: ['@REQ-PROG-13'] },
    async ({ api, user }) => {
      const { [right]: correct, ...rest } = payload.questions;
      await api.importProgress(user.token, { ...payload, questions: { [right]: correct! } });

      const result = await api.importProgress(user.token, { ...payload, questions: rest });
      expect(result.imported.questions, 'the wrong answer').toBe(1);
      expect(result.skipped.questions, 'the unknown id').toBe(1);
      expect(result.xpGained).toBe(0);
    },
  );

  test('the same payload again adds nothing', { tag: ['@REQ-PROG-14'] }, async ({ api, user }) => {
    await api.importProgress(user.token, payload);
    const xpAfterFirst = (await api.progress(user.token)).stats.totalXp;

    const again = await api.importProgress(user.token, payload);
    expect(again.xpGained).toBe(0);
    expect(again.imported).toEqual({ questions: 0, cards: 0, articles: 0, attempts: 0 });
    expect((await api.progress(user.token)).stats.totalXp).toBe(xpAfterFirst);
  });

  test(
    'course records move in without XP: known content only, the items of the account win',
    { tag: ['@REQ-CRS-09'] },
    async ({ api, user, course }) => {
      const { articles, plain, cards } = chapterOf(course, 'full');
      const [held, answered, skipped] = plain as [string, string, string];
      expect(await answerInCourse(api, user.token, held)).toBe('correct');
      const before = await api.progress(user.token);

      const at = Date.now() - 86_400_000;
      const guest: ImportPayload = {
        source: 'guest',
        questions: {},
        cards: {},
        articlesRead: {},
        attempts: {},
        courses: {
          playwright: {
            questions: {
              [held]: { lastResult: 0, skipped: false },
              [answered]: { lastResult: 0, skipped: false },
              [skipped]: { lastResult: 0, skipped: true },
              'not-a-question': { lastResult: 1, skipped: false },
            },
            cards: { [cards[0]!]: at, 'not-a-card': at },
            // a guest's clock that runs ahead: the server puts its own time instead
            articlesRead: { [articles[0]!]: at, [articles[1]!]: at * 2, 'not-an-article': at },
          },
        },
      };
      const result = await api.importProgress(user.token, guest);
      expect(result.xpGained).toBe(0);

      const after = await api.progress(user.token);
      const record = after.courses.playwright!;
      expect(record.questions).toEqual({
        [held]: { lastResult: 1, skipped: false },
        [answered]: { lastResult: 0, skipped: false },
        [skipped]: { lastResult: 0, skipped: true },
      });
      expect(record.cards).toEqual({ [cards[0]!]: at });
      expect(Object.keys(record.articlesRead).sort()).toEqual(articles.slice(0, 2).sort());
      expect(record.articlesRead[articles[0]!]).toBe(at);
      expect(record.articlesRead[articles[1]!]).toBeLessThan(at * 2);

      // only the record of this course changed: no XP, no progress outside the course
      expect(after.stats.totalXp).toBe(before.stats.totalXp);
      expect(after.xpLog).toEqual(before.xpLog);
      expect(after.questions).toEqual(before.questions);
      expect(after.articlesRead).toEqual({});
      expect(after.cards).toEqual({});
      expect(Object.keys(after.courses)).toEqual(['playwright']);

      // the same guest again: the record stays as it is
      expect((await api.importProgress(user.token, guest)).xpGained).toBe(0);
      expect((await api.progress(user.token)).courses).toEqual(after.courses);
    },
  );
});
