import { expect, test } from '../../src/fixtures';

// The server keeps the keys of the SQL practice and stores nothing, so the tests are prod-safe.
// No endpoint lists the tasks: one task id is the anchor, its numbers come from the reveal.
const TASK = 'no-city';

test.describe('POST /sql/check', { tag: ['@REQ-SQL-07', '@prod-safe'] }, () => {
  test('the right number opens the solution, in every way to write it', async ({ api }) => {
    const revealed = await api.sqlReveal(TASK);
    const { answer } = revealed;
    for (const typed of [`${answer}`, ` ${answer} `, `${answer}.00`]) {
      expect(await api.sqlCheck(TASK, typed), typed).toEqual({ ...revealed, result: 'correct' });
    }
  });

  test('a known mistake gets its own note, another wrong number only a hint', async ({ api }) => {
    const { answer, mistakes } = await api.sqlReveal(TASK);
    const known = await api.sqlCheck(TASK, `${mistakes[0]!.answer}`);
    expect(known).toMatchObject({ result: 'wrong', note: expect.any(String) });

    const other = Math.max(answer, ...mistakes.map((m) => m.answer)) + 1;
    expect(await api.sqlCheck(TASK, `${other}`)).toMatchObject({ result: 'wrong', note: null });
    expect(await api.sqlCheck(TASK, `-${answer}`)).toMatchObject({ result: 'wrong' });
  });

  test('a wrong answer never carries the right number or the solution', async ({ api }) => {
    const { answer } = await api.sqlReveal(TASK);
    // `raw`: the parsed object could not show a leaked field.
    const res = await api.raw.post('sql/check', {
      data: { taskId: TASK, answer: `${answer + 1}` },
    });
    expect(Object.keys((await res.json()) as object).sort()).toEqual([
      'hint',
      'note',
      'result',
      'show',
    ]);
  });

  test('the texts follow the language, the number does not', async ({ api }) => {
    const [uk, en] = [await api.sqlReveal(TASK), await api.sqlReveal(TASK, 'en')];
    expect(en.answer).toBe(uk.answer);
    expect(en.solution).toBe(uk.solution);
    expect(uk.explanation).toMatch(/[а-яіїє]/i);
    expect(en.explanation).not.toMatch(/[а-яіїє]/i);
  });

  for (const answer of ['abc', '12 items', '1,2,3', '-']) {
    test(`"${answer}" is not a number`, async ({ api }) => {
      const res = await api.raw.post('sql/check', { data: { taskId: TASK, answer } });
      expect(res.status()).toBe(400);
      expect(await res.json()).toMatchObject({ error: 'invalid_answer' });
    });
  }

  for (const [name, body] of [
    ['no task', { answer: '1' }],
    ['neither an answer nor a reveal', { taskId: TASK }],
    ['an answer and a reveal together', { taskId: TASK, answer: '1', reveal: true }],
    ['reveal false', { taskId: TASK, reveal: false }],
    ['a number instead of a string', { taskId: TASK, answer: 1 }],
    ['an empty answer', { taskId: TASK, answer: '' }],
    ['an answer of 33 characters', { taskId: TASK, answer: '1'.repeat(33) }],
    ['an unknown language', { taskId: TASK, answer: '1', lang: 'de' }],
  ] as const) {
    test(`rejects ${name}`, async ({ api }) => {
      const res = await api.raw.post('sql/check', { data: body });
      expect(res.status()).toBe(400);
      expect(await res.json()).toMatchObject({ error: 'bad_request' });
    });
  }

  for (const taskId of ['no-such-task', '__proto__', 'constructor']) {
    test(`unknown task ${taskId}`, async ({ api }) => {
      const res = await api.raw.post('sql/check', { data: { taskId, reveal: true } });
      expect(res.status()).toBe(404);
      expect(await res.json()).toMatchObject({ error: 'not_found' });
    });
  }
});
