// spec: specs/phase2-sql.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { recordUrls } from '../../src/helpers/network';
import { SHOWN, SOLVED, writeSqlRows, type SqlRow } from '../../src/helpers/sql-progress';

const rowsOf = (ids: string[], row: SqlRow): Record<string, SqlRow> =>
  Object.fromEntries(ids.map((id) => [id, row]));

test.describe('SQL practice: the list', () => {
  test(
    'the list shows every task by level and the card opens the first one',
    { tag: ['@REQ-SQL-01'] },
    async ({ page, sql }) => {
      // 1. Open /sql as a fresh guest, recording .bin requests before the first goto
      const bins = recordUrls(page, '.bin');
      const engine = recordUrls(page, '/assets/engine-');
      const tasks = await sql.readTasks();
      expect(tasks.length, 'tasks in the list').toBeGreaterThan(0);
      await expect(sql.continueCard).toContainText(`1 З ${tasks.length}`);
      for (const tier of ['Junior', 'Middle', 'Senior'] as const) {
        await expect(sql.tier(tier).first()).toBeVisible();
      }
      for (const { id } of tasks) {
        await expect(sql.item(id)).toHaveAttribute('data-state', 'new');
      }
      await expect(sql.progress).toHaveAttribute('data-value', '0');
      await expect(sql.continueCard).toHaveAttribute('data-key', tasks[0]!.id);
      // The rows are on screen: an empty list is "nothing downloaded", not "nothing loaded yet"
      expect([...engine, ...bins]).toEqual([]);

      // 2. Click sql-open
      await sql.open.click();
      await expect(page).toHaveURL(new RegExp(`/sql/${tasks[0]!.n}$`));
      await expect(sql.task).toHaveAttribute('data-key', tasks[0]!.id);
      await expect(sql.task).toHaveAttribute('data-state', 'open');
      // Same recorder fills once the task is open: the engine download starts
      await expect.poll(() => engine.length).toBeGreaterThan(0);
      await expect.poll(() => bins.length).toBeGreaterThan(0);
    },
  );

  test(
    'the continue card follows the progress',
    { tag: ['@REQ-SQL-01'] },
    async ({ page, sql }) => {
      // 1. Seed row 0 solved and row 2 shown, row 1 untouched, open /sql
      const tasks = await sql.readTasks();
      await writeSqlRows(page, { [tasks[0]!.id]: SOLVED, [tasks[2]!.id]: SHOWN });
      await page.reload();
      await expect(sql.item(tasks[0]!.id)).toHaveAttribute('data-state', 'done');
      await expect(sql.item(tasks[1]!.id)).toHaveAttribute('data-state', 'new');
      await expect(sql.item(tasks[2]!.id)).toHaveAttribute('data-state', 'shown');
      await expect(sql.progress).toHaveAttribute('data-value', '2');
      await expect(sql.continueCard).toHaveAttribute('data-key', tasks[1]!.id);
      await expect(sql.continueCard).toContainText(`2 З ${tasks.length}`);
      await expect(sql.open).toHaveAttribute('href', `/sql/${tasks[1]!.n}`);
    },
  );

  test(
    'with every task passed the continue card goes back to the first task',
    { tag: ['@REQ-SQL-01'] },
    async ({ page, sql }) => {
      // 2. Seed every task as solved, open /sql
      const tasks = await sql.readTasks();
      await writeSqlRows(
        page,
        rowsOf(
          tasks.map((t) => t.id),
          SOLVED,
        ),
      );
      await page.reload();
      await expect(sql.progress).toHaveAttribute('data-value', String(tasks.length));
      for (const { id } of tasks) {
        await expect(sql.item(id)).toHaveAttribute('data-state', 'done');
      }
      await expect(sql.continueCard).toHaveAttribute('data-key', tasks[0]!.id);
      await expect(sql.open).toHaveAttribute('href', `/sql/${tasks[0]!.n}`);
    },
  );

  test(
    'a task number past the last one leads to the list',
    { tag: ['@REQ-SQL-01'] },
    async ({ page, sql }) => {
      // 3. Open /sql/<count+1>
      const tasks = await sql.readTasks();
      await page.goto(`sql/${Math.max(...tasks.map((t) => t.n)) + 1}`);
      await expect(sql.list).toBeVisible();
      await expect(page).toHaveURL(/\/sql$/);
      await expect(sql.task).toHaveCount(0);
    },
  );
});
