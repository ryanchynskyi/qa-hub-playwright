import type { ApiClient } from '../../src/api/client';
import {
  Hardest,
  HARDEST_MAX_ROWS,
  HARDEST_MIN_ANSWERS,
  HARDEST_MIN_PAGE_ROWS,
  QUESTION_STAT_MIN,
} from '../../src/api/schemas';
import { expect, test } from '../../src/fixtures';
import {
  answerAs,
  listedQuestions,
  overfillHardest,
  OWN_QUESTIONS,
} from '../../src/helpers/hardest';

// The statistics are global and outlive the accounts, so a test looks only at its own questions.
// Nobody's right answers keep them at 0 %, the top of the list, which holds at most 100 rows.
test.describe('GET /stats/hardest', { tag: ['@REQ-QUIZ-21'] }, () => {
  /** Rows of these questions, in the order of the list. */
  const rowsOf = async (api: ApiClient, ids: string[]) =>
    (await api.hardest()).items.filter((item) => ids.includes(item.questionId));

  /** A random one of these, answered by QUESTION_STAT_MIN voters (two right) and by nobody else. */
  const untouchedQuestion = async (api: ApiClient, ids: string[], voters: string[]) => {
    for (let attempt = 0; attempt < 10; attempt++) {
      const id = ids[Math.floor(Math.random() * ids.length)]!;
      await answerAs(api, voters, id, 2);
      if ((await api.checkAnswer(id, null)).stat?.answered === QUESTION_STAT_MIN) return id;
    }
    throw new Error('No untouched question in 10 tries: npm run stack:reset');
  };

  test('a question gets on the list with its 30th first answer', async ({
    api,
    catalog,
    crowd,
  }) => {
    // Not from the ends of the catalog: the other tests here answer those questions.
    // shortcut: each run leaves one more at 7 % (the list holds 100); stack:reset if it fails
    // after many runs
    const ids = listedQuestions(catalog).slice(
      HARDEST_MAX_ROWS + 1,
      -(HARDEST_MIN_PAGE_ROWS + OWN_QUESTIONS),
    );
    const id = await untouchedQuestion(api, ids, crowd.slice(0, QUESTION_STAT_MIN));
    await answerAs(api, crowd.slice(QUESTION_STAT_MIN, HARDEST_MIN_ANSWERS - 1), id);
    expect(await rowsOf(api, [id])).toEqual([]);
    await answerAs(api, [crowd[HARDEST_MIN_ANSWERS - 1]!], id);
    // 2 of 30 = 6.67 %, rounded
    expect(await rowsOf(api, [id])).toEqual([
      { questionId: id, answered: HARDEST_MIN_ANSWERS, correctPct: 7 },
    ]);
  });

  test('the lowest share comes first, then the question with more answers', async ({
    api,
    catalog,
    crowd,
  }) => {
    // Always the same three, so runs do not fill the list. Sorted by id: with equal shares and
    // answers the list goes by id, so here only the number of answers can put `more` first.
    const [fewer, more, easier] = listedQuestions(catalog).slice(-3).sort() as [
      string,
      string,
      string,
    ];
    await answerAs(api, crowd, easier, 10);
    await answerAs(api, crowd, more);
    await answerAs(api, crowd.slice(0, HARDEST_MIN_ANSWERS), fewer);
    const rows = await rowsOf(api, [fewer, more, easier]);
    expect(rows.map((row) => row.questionId)).toEqual([more, fewer, easier]);
    // A parallel copy of this test may be half-way through its answers to `easier`.
    expect(rows.slice(0, 2).map((row) => row.correctPct)).toEqual([0, 0]);
    expect(rows[2]!.correctPct).toBeGreaterThan(0);
  });

  test('a «find the bug» question is never listed', async ({ api, catalog, crowd }) => {
    const review = catalog.sections.find((section) => section.codeReview)!.id;
    const bug = catalog.questions.find((q) => q.sectionId === review)!.id;
    const listed = listedQuestions(catalog).at(-OWN_QUESTIONS)!;
    await answerAs(api, crowd, bug);
    await answerAs(api, crowd, listed);
    expect((await rowsOf(api, [bug, listed])).map((row) => row.questionId)).toEqual([listed]);
  });

  test('the list holds at most 100 questions', async ({ api, catalog, crowd }) => {
    // About 3000 answers on an empty database.
    test.slow();
    await overfillHardest(api, catalog, crowd);
    expect((await api.hardest()).items).toHaveLength(HARDEST_MAX_ROWS);
  });

  test('anyone may read it, and it is cached for an hour', async ({ api, catalog, crowd }) => {
    await answerAs(api, crowd, listedQuestions(catalog).at(-OWN_QUESTIONS)!);
    const before = Date.now();
    const res = await api.raw.get('stats/hardest');
    expect(res.status()).toBe(200);
    const body = (await res.json()) as Hardest;
    // An id and two numbers: no text, nothing about who answered.
    expect(Object.keys(body.items[0]!).sort()).toEqual(['answered', 'correctPct', 'questionId']);
    const { updatedAt } = Hardest.parse(body);
    expect(Date.parse(updatedAt)).toBeGreaterThanOrEqual(before);
    expect(res.headers()['cache-control']).toBe('public, max-age=3600');
  });
});
