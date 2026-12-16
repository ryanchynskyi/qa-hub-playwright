// spec: specs/phase2-sql.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { breakApi, collectBuiltFiles, recordApiRequests } from '../../src/helpers/network';
import { readSqlRow } from '../../src/helpers/sql-progress';

/** A text as the page draws it: `code` without its backticks, one space for a line break. */
const asShown = (text: string) => text.replaceAll('`', '').replace(/\s+/g, ' ');

test.describe('SQL practice: showing the solution', () => {
  test(
    'Show solution marks the task revealed and the list row shown',
    { tag: ['@REQ-SQL-04'] },
    async ({ page, sql, api }) => {
      // 1. Open the task and submit a wrong number that is no known mistake
      const [first, second] = await sql.readTasks();
      const t = await api.sqlReveal(first!.id);
      await sql.gotoTask(first!.n);
      const sent = recordApiRequests(page, 'sql/check');
      const wrong = Math.max(t.answer, ...t.mistakes.map((m) => m.answer)) + 1000003;
      await sql.submitAnswer(wrong);
      await expect(sql.verdict).toHaveAttribute('data-state', 'wrong');
      await expect(sql.reveal).toBeVisible();
      await expect(sql.solution).toHaveCount(0);
      await expect(sql.rightAnswer).toHaveCount(0);

      // 2. Click sql-reveal
      await sql.reveal.click();
      await expect(sql.task).toHaveAttribute('data-state', 'revealed');
      await expect(sql.verdict).toHaveAttribute('data-state', 'revealed');
      await expect(sql.verdict).toHaveAttribute('data-value', String(t.answer));
      await expect(sql.rightAnswer).toHaveText(String(t.answer));
      await expect(sql.solution).toContainText(t.solution);
      await expect(sql.mistakes).toHaveCount(t.mistakes.length);
      expect(sent.map((request) => request.body)).toContainEqual({
        taskId: first!.id,
        lang: 'uk',
        reveal: true,
      });

      // 3. Click sql-leave
      await sql.leave.click();
      await expect(page).toHaveURL(/\/sql$/);
      await expect(sql.item(first!.id)).toHaveAttribute('data-state', 'shown');
      await expect(sql.progress).toHaveAttribute('data-value', '1');
      await expect(sql.continueCard).toHaveAttribute('data-key', second!.id);
    },
  );

  // Not walked: breakApi cannot be called from the browser tools; steps come from the plan and
  // SqlTask.tsx (`reveal`).
  test(
    'a failed reveal keeps its button and works on the next click',
    { tag: ['@REQ-SQL-04'] },
    async ({ page, sql, api }) => {
      // 1. Submit a wrong number, break the check, click sql-reveal
      const [first] = await sql.readTasks();
      const t = await api.sqlReveal(first!.id);
      await sql.gotoTask(first!.n);
      const wrong = Math.max(t.answer, ...t.mistakes.map((m) => m.answer)) + 1000003;
      await sql.submitAnswer(wrong);
      await expect(sql.verdict).toHaveAttribute('data-state', 'wrong');
      const restore = await breakApi(page, 'sql/check', 'abort');
      await sql.reveal.click();
      await expect(sql.answerError).toBeVisible();
      await expect(sql.reveal).toBeVisible();
      await expect(sql.task).toHaveAttribute('data-state', 'wrong');
      await expect(sql.rightAnswer).toHaveCount(0);
      expect((await readSqlRow(page, first!.id))?.shownAt).toBeUndefined();

      // 2. Restore the check, click sql-reveal again
      await restore();
      await sql.reveal.click();
      await expect(sql.verdict).toHaveAttribute('data-state', 'revealed');
      await expect(sql.answerError).toHaveCount(0);
      expect((await readSqlRow(page, first!.id))?.shownAt).toEqual(expect.any(String));
    },
  );

  test(
    'the right number and the solutions are not in the DOM or the built files',
    { tag: ['@REQ-SQL-04'] },
    async ({ page, sql, api }) => {
      // 1. Open the list and the first task, run a query
      const files = collectBuiltFiles(page);
      const tasks = await sql.readTasks();
      const revealed = await Promise.all(tasks.map((task) => api.sqlReveal(task.id)));
      await sql.gotoTask(tasks[0]!.n);
      await sql.runQuery('SELECT 1');
      await expect(sql.result).toBeVisible();
      await expect(sql.answerBlock).toBeVisible();
      await expect(sql.verdict).toHaveCount(0);
      await expect(sql.rightAnswer).toHaveCount(0);
      await expect(sql.solution).toHaveCount(0);
      await expect(sql.mistakes).toHaveCount(0);

      // 2. Search the page and every collected file for every task's solution and explanation
      // Anchor: the files with the tasks, the page and the engine arrived and were read
      const unread = () =>
        ['tasks', 'Sql', 'engine'].filter(
          (name) => !files.some(({ url, body }) => url.includes(`/assets/${name}-`) && body),
        );
      await expect.poll(unread).toEqual([]);
      expect(files.some(({ body }) => body.includes(tasks[0]!.id))).toBe(true);
      const shown = asShown((await sql.task.textContent())!);
      for (const { solution, explanation } of revealed) {
        for (const text of [solution, explanation]) expect(shown).not.toContain(asShown(text));
        const needles = [solution, JSON.stringify(solution).slice(1, -1), explanation];
        for (const needle of needles) {
          expect(files.filter(({ body }) => body.includes(needle)).map((f) => f.url)).toEqual([]);
        }
      }
    },
  );
});
