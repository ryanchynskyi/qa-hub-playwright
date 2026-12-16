// spec: specs/phase2-sql.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { recordUrls, removeSqlEngine } from '../../src/helpers/network';

test.describe('SQL practice: engine start failures', () => {
  test(
    'a failed engine start offers a retry and keeps the query',
    { tag: ['@REQ-SQL-03'] },
    async ({ page, sql }) => {
      // 1. Remove the worker, open the first task, write a query
      const [first] = await sql.readTasks();
      const restore = await removeSqlEngine(page, 'worker');
      await sql.gotoTask(first!.n);
      const reloads = recordUrls(page, `/sql/${first!.n}`);
      await sql.editor.fill('SELECT 1');
      await sql.expectFailed();
      await expect(sql.retry).toBeVisible();
      await expect(sql.kb).toBeVisible();
      await expect(sql.editor).toHaveValue('SELECT 1');
      await expect(sql.run).toHaveCount(0);
      await expect(sql.clear).toHaveCount(0);

      // 2. Restore the worker and retry: after a deploy only a new page knows the new files
      await restore();
      expect(reloads).toEqual([]);
      await sql.retry.click();
      await expect.poll(() => reloads.length).toBe(1);
      await sql.expectReady();
      await expect(sql.fail).toHaveCount(0);
      await expect(sql.editor).toHaveValue('SELECT 1');

      // 3. Run the kept query
      await sql.run.click();
      await expect(sql.result).toHaveAttribute('data-value', '1');
    },
  );

  test(
    'a missing engine chunk shows the same failure screen and retry recovers',
    { tag: ['@REQ-SQL-03'] },
    async ({ page, sql }) => {
      // 1. Remove the chunk, open the first task
      const [first] = await sql.readTasks();
      const chunks = recordUrls(page, '/assets/engine-');
      const restore = await removeSqlEngine(page, 'engine');
      await sql.gotoTask(first!.n);
      await expect.poll(() => chunks.length).toBeGreaterThanOrEqual(2);
      await sql.expectFailed();
      await expect(sql.retry).toBeVisible();

      // 2. Restore the chunk, retry, run a query
      await restore();
      await sql.retry.click();
      await sql.runQuery('SELECT 1');
      await expect(sql.fail).toHaveCount(0);
      await expect(sql.result).toHaveAttribute('data-value', '1');
    },
  );
});
