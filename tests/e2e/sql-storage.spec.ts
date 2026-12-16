// spec: specs/phase2-sql.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { readSqlRow, SOLVED, writeSqlStorage } from '../../src/helpers/sql-progress';

const NOT_PROGRESS = ['{not json', '[]', '{"tasks":5}', '{"other":1}', '"text"'];

test.describe('SQL practice: what the browser keeps', () => {
  test(
    'the query draft survives a reload and leaving with the cross',
    { tag: ['@REQ-SQL-05'] },
    async ({ page, sql }) => {
      // 1. Open the task, fill the editor, wait for the saved draft
      const [first] = await sql.readTasks();
      await sql.gotoTask(first!.n);
      await sql.expectReady();
      await sql.editor.fill('SELECT 42 AS draft_marker');
      await expect
        .poll(async () => (await readSqlRow(page, first!.id))?.draft)
        .toBe('SELECT 42 AS draft_marker');

      // 2. Reload the page
      await page.reload();
      await expect(sql.editor).toHaveValue('SELECT 42 AS draft_marker');

      // 3. Fill another query and click the cross at once, then open the task again
      await sql.editor.fill('SELECT 43 AS second');
      await sql.leave.click();
      await expect(sql.list).toBeVisible();
      await expect(page).toHaveURL(/\/sql$/);
      await sql.gotoTask(first!.n);
      await expect(sql.editor).toHaveValue('SELECT 43 AS second');

      // 4. Clear and reload at once; the engine is the anchor that the draft was read
      await sql.clear.click();
      await page.reload();
      await sql.expectReady();
      await expect(sql.editor).toHaveValue('');
    },
  );

  test(
    'progress survives a reload and is stored under qa-hub-sql-v1',
    { tag: ['@REQ-SQL-05'] },
    async ({ page, sql, api }) => {
      // 1. Answer the first task right
      const tasks = await sql.readTasks();
      const { answer } = await api.sqlReveal(tasks[0]!.id);
      await sql.gotoTask(tasks[0]!.n);
      await sql.submitAnswer(answer);
      await expect(sql.verdict).toHaveAttribute('data-state', 'right');
      await expect
        .poll(() => readSqlRow(page, tasks[0]!.id))
        .toMatchObject({ attempts: 1, solvedAt: expect.any(String) });

      // 2. Open the list
      await sql.gotoList();
      await expect(sql.item(tasks[0]!.id)).toHaveAttribute('data-state', 'done');
      await expect(sql.progress).toHaveAttribute('data-value', '1');
      await expect(sql.continueCard).toHaveAttribute('data-key', tasks[1]!.id);

      // 3. Reload the list
      await page.reload();
      await expect(sql.item(tasks[0]!.id)).toHaveAttribute('data-state', 'done');
      await expect(sql.progress).toHaveAttribute('data-value', '1');
      await expect(sql.continueCard).toHaveAttribute('data-key', tasks[1]!.id);
    },
  );

  for (const raw of NOT_PROGRESS) {
    test(
      `storage ${raw} reads as empty progress`,
      { tag: ['@REQ-SQL-05'] },
      async ({ page, sql }) => {
        // 1. Put the raw value in the storage and open the list
        const tasks = await sql.readTasks();
        await writeSqlStorage(page, raw);
        await page.reload();
        await expect(sql.items.first()).toBeVisible();
        await expect(sql.status).toHaveCount(0);
        for (const task of tasks) {
          await expect(sql.item(task.id)).toHaveAttribute('data-state', 'new');
        }
        await expect(sql.progress).toHaveAttribute('data-value', '0');
        await expect(sql.continueCard).toHaveAttribute('data-key', tasks[0]!.id);
      },
    );
  }

  test(
    'a broken row is dropped and does not hide the good ones',
    { tag: ['@REQ-SQL-05'] },
    async ({ page, sql }) => {
      // 2. One good row and one solved with attempts that is no count: kept, it would show `done`
      const tasks = await sql.readTasks();
      await writeSqlStorage(
        page,
        JSON.stringify({
          tasks: { [tasks[0]!.id]: SOLVED, [tasks[1]!.id]: { ...SOLVED, attempts: 'x' } },
        }),
      );
      await page.reload();
      await expect(sql.items.first()).toBeVisible();
      await expect(sql.item(tasks[0]!.id)).toHaveAttribute('data-state', 'done');
      await expect(sql.item(tasks[1]!.id)).toHaveAttribute('data-state', 'new');
      await expect(sql.progress).toHaveAttribute('data-value', '1');
    },
  );

  test(
    'a task works over broken storage and repairs it',
    { tag: ['@REQ-SQL-05'] },
    async ({ page, sql }) => {
      // 3. With broken storage open the first task and run a query
      const [first] = await sql.readTasks();
      await writeSqlStorage(page, '{not json');
      await sql.gotoTask(first!.n);
      await sql.runQuery('SELECT 1');
      await expect(sql.result).toBeVisible();
      await expect.poll(() => readSqlRow(page, first!.id)).toMatchObject({ started: true });
    },
  );
});
