// spec: specs/phase2-sql.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { recordApiRequests } from '../../src/helpers/network';
import { SOLVED, writeSqlRows } from '../../src/helpers/sql-progress';

test.describe('SQL practice: solving a task', () => {
  test(
    'a query shows rows, a known mistake gives a hint, the right number opens the explanation',
    { tag: ['@REQ-SQL-02', '@responsive'] },
    async ({ sql, api }) => {
      // 1. Reveal the task through the API, open it, run the right query
      const [first] = await sql.readTasks();
      const t = await api.sqlReveal(first!.id);
      await sql.gotoTask(first!.n);
      await sql.runQuery(t.solution);
      await expect(sql.result).toHaveAttribute('data-state', 'fresh');
      // The task asks for one number: the database in the browser agrees with the server's key
      await expect(sql.resultRows).toHaveText([String(t.answer)]);
      await expect(sql.result).toHaveAttribute('data-value', '1');
      await expect(sql.error).toHaveCount(0);

      // 2. Submit a known mistake
      const mistake = t.mistakes[0]!.answer;
      await sql.submitAnswer(mistake);
      await expect(sql.task).toHaveAttribute('data-state', 'wrong');
      await expect(sql.verdict).toHaveAttribute('data-state', 'wrong');
      await expect(sql.verdict).toContainText(String(mistake));
      await expect(sql.hint).toBeVisible();
      await expect(sql.reveal).toBeVisible();
      await expect(sql.rightAnswer).toHaveCount(0);

      // 3. Open and close the example rows
      await sql.show.click();
      await expect(sql.show).toHaveAttribute('data-state', 'open');
      await expect(sql.showRows).not.toHaveCount(0);
      await sql.show.click();
      await expect(sql.show).toHaveAttribute('data-state', 'closed');
      await expect(sql.showResult).toBeHidden();

      // 4. Submit the right number
      await sql.submitAnswer(t.answer);
      await expect(sql.task).toHaveAttribute('data-state', 'right');
      await expect(sql.verdict).toHaveAttribute('data-state', 'right');
      await expect(sql.verdict).toHaveAttribute('data-value', String(t.answer));
      await expect(sql.rightAnswer).toHaveText(String(t.answer));
      await expect(sql.solution).toContainText(t.solution);
      // `code` in backticks is drawn without them
      await expect(sql.verdict).toContainText(t.explanation.replaceAll('`', ''));
      await expect(sql.mistakes).toHaveCount(t.mistakes.length);
      await expect(sql.mistakes.first()).toHaveAttribute('data-value', String(mistake));
      await expect(sql.hint).toHaveCount(0);
      await expect(sql.kb).toBeVisible();
      await expect(sql.next).toBeVisible();
    },
  );

  test(
    'on a wide screen the query is one click back and the panel one click forward',
    { tag: ['@REQ-SQL-02'] },
    async ({ sql, api }) => {
      // 5. Get the right verdict, click sql-back, then sql-panel-open
      const [first] = await sql.readTasks();
      const t = await api.sqlReveal(first!.id);
      await sql.gotoTask(first!.n);
      await sql.editor.fill(t.solution);
      await sql.submitAnswer(t.answer);
      await expect(sql.verdict).toHaveAttribute('data-state', 'right');

      await sql.back.click();
      await expect(sql.editor).toBeFocused();
      await expect(sql.editor).toHaveValue(t.solution);
      await expect(sql.verdict).toHaveCount(0);

      await sql.panelOpen.click();
      await expect(sql.verdict).toHaveAttribute('data-state', 'right');
      await expect(sql.panelOpen).toHaveCount(0);
    },
  );

  test(
    'Next skips a solved task and leads to the next unsolved one',
    { tag: ['@REQ-SQL-02'] },
    async ({ page, sql, api }) => {
      // 1. Seed row 1 as solved, answer task 0 without running a query
      const tasks = await sql.readTasks();
      await writeSqlRows(page, { [tasks[1]!.id]: SOLVED });
      const { answer } = await api.sqlReveal(tasks[0]!.id);
      await sql.gotoTask(tasks[0]!.n);
      await sql.submitAnswer(answer);
      await expect(sql.verdict).toHaveAttribute('data-state', 'right');
      await expect(sql.next).toBeVisible();

      // 2. Click sql-next
      await sql.next.click();
      await expect(page).toHaveURL(new RegExp(`/sql/${tasks[2]!.n}$`));
      await expect(sql.task).toHaveAttribute('data-key', tasks[2]!.id);
    },
  );

  test(
    'Next after the last unsolved task leads to the list while an earlier task is unsolved',
    { tag: ['@REQ-SQL-02'] },
    async ({ page, sql, api }) => {
      // 1. Seed every task but the first and the last as solved, answer the last one
      const tasks = await sql.readTasks();
      const last = tasks.at(-1)!;
      await writeSqlRows(page, Object.fromEntries(tasks.slice(1, -1).map((t) => [t.id, SOLVED])));
      const { answer } = await api.sqlReveal(last.id);
      await sql.gotoTask(last.n);
      await sql.submitAnswer(answer);
      await expect(sql.verdict).toHaveAttribute('data-state', 'right');

      // 2. Click sql-next
      await sql.next.click();
      await expect(sql.list).toBeVisible();
      await expect(page).toHaveURL(/\/sql$/);
      await expect(sql.item(tasks[0]!.id)).toHaveAttribute('data-state', 'new');
      await expect(sql.item(last.id)).toHaveAttribute('data-state', 'done');
      await expect(sql.continueCard).toHaveAttribute('data-key', tasks[0]!.id);
    },
  );

  test(
    'text that is not a number is refused without a request and a number is checked by the server',
    { tag: ['@REQ-SQL-02'] },
    async ({ page, sql, api }) => {
      const [first] = await sql.readTasks();
      const t = await api.sqlReveal(first!.id);
      await sql.gotoTask(first!.n);
      const sent = recordApiRequests(page, 'sql/check');

      // 1. Submit text that is not a number
      await sql.submitAnswer('abc');
      await expect(sql.answerError).toBeVisible();
      await expect(sql.verdict).toHaveCount(0);
      expect(sent).toEqual([]);

      // 2. Submit a number that is no answer and no known mistake
      const wrong = Math.max(t.answer, ...t.mistakes.map((m) => m.answer)) + 1000003;
      await sql.submitAnswer(wrong);
      await expect(sql.verdict).toHaveAttribute('data-state', 'wrong');
      await expect(sql.verdict).toContainText(String(wrong));
      await expect(sql.answerError).toHaveCount(0);
      expect(sent).toHaveLength(1);
      expect(sent[0]!.body).toMatchObject({ taskId: first!.id, answer: String(wrong) });

      // 3. Type another number without checking
      await sql.answer.fill(String(wrong + 1));
      await expect(sql.verdict).toHaveCount(0);
      await expect(sql.hint).toBeVisible();
    },
  );
});
