// spec: specs/phase2-sql.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { readSqlRow } from '../../src/helpers/sql-progress';

const MIN_KEY = 44;

test.describe('SQL practice: phone', () => {
  test.use({ device: 'phone', viewport: { width: 390, height: 844 } });

  test(
    'three tabs: the task opens first and «write» leads to the query',
    { tag: ['@REQ-SQL-06'] },
    async ({ sql, shell }) => {
      // 1. Open the list and the first task, read the tabs and the sideways scroll
      const [first] = await sql.readTasks();
      expect(await shell.sidewaysScroll()).toBe(0);
      await sql.gotoTask(first!.n);
      await expect(sql.tab('task')).toHaveAttribute('data-state', 'on');
      await expect(sql.tab('query')).toHaveAttribute('data-state', 'off');
      await expect(sql.tab('result')).toHaveAttribute('data-state', 'off');
      await expect(sql.schema).toBeVisible();
      expect(await shell.sidewaysScroll()).toBe(0);

      // 2. Click sql-write
      await sql.write.click();
      await expect(sql.tab('query')).toHaveAttribute('data-state', 'on');
      await expect(sql.tab('task')).toHaveAttribute('data-state', 'off');
      await expect(sql.editor).toBeVisible();
    },
  );

  test(
    'the SQL keyboard writes into the editor, keeps the focus and hides with «ABC»',
    { tag: ['@REQ-SQL-06'] },
    async ({ sql }) => {
      const [first] = await sql.readTasks();
      await sql.gotoTask(first!.n);
      const table = (await sql.schemaTables.first().getAttribute('data-key'))!;

      // 1. Open the query tab: the phone starts with the SQL keyboard
      await sql.write.click();
      await expect(sql.keysToggle).toHaveAttribute('data-state', 'own');
      await expect(sql.keyboard).toBeVisible();

      await expect(sql.editor).toHaveAttribute('inputmode', 'none');

      // 2. Open each tab: every key is big enough for a finger
      for (const tab of ['signs', table, 'sql']) {
        await sql.kbTab(tab).click();
        await expect(sql.kbTab(tab)).toHaveAttribute('data-state', 'on');
        expect(await sql.smallestKeySide(), tab).toBeGreaterThanOrEqual(MIN_KEY);
      }

      // 3. Press a keyword, then the first column of the table (the key after the table's name)
      await sql.key('SELECT').click();
      await expect(sql.editor).toHaveValue('SELECT ');
      await expect(sql.editor).toBeFocused();
      await sql.kbTab(table).click();
      const column = sql.keys.nth(1);
      await expect(column).toHaveAttribute('data-key', new RegExp(`^${table}\\.`));
      const name = (await column.textContent())!;
      await column.click();
      await expect(sql.editor).toHaveValue(`SELECT ${name}`);
      await expect(sql.editor).toBeFocused();

      // 4. Click «ABC», then once more
      await sql.keysToggle.click();
      await expect(sql.keysToggle).toHaveAttribute('data-state', 'system');
      await expect(sql.keyboard).toHaveCount(0);
      await expect(sql.editor).not.toHaveAttribute('inputmode', 'none');
      await expect(sql.editor).toBeFocused();
      await sql.keysToggle.click();
      await expect(sql.keysToggle).toHaveAttribute('data-state', 'own');
      await expect(sql.keyboard).toBeVisible();
      await expect(sql.editor).toBeFocused();
    },
  );

  test(
    '«Run» opens the result tab and the rows stay after a trip to the query',
    { tag: ['@REQ-SQL-06'] },
    async ({ sql }) => {
      const [first] = await sql.readTasks();
      await sql.gotoTask(first!.n);

      // 1. Write a query and click sql-run (no openTab('result'): the run itself opens it)
      await sql.runQuery('SELECT 1');
      await expect(sql.tab('result')).toHaveAttribute('data-state', 'on');
      await expect(sql.result).toBeVisible();
      await expect(sql.result).toHaveAttribute('data-value', '1');

      // 2. Go to the query tab and back to the result
      await sql.tab('query').click();
      await expect(sql.tab('query')).toHaveAttribute('data-state', 'on');
      await sql.tab('result').click();
      await expect(sql.tab('result')).toHaveAttribute('data-state', 'on');
      await expect(sql.result).toHaveAttribute('data-value', '1');
    },
  );

  test(
    'a task with gaps opens in the gaps view and one pick fills one gap',
    { tag: ['@REQ-SQL-06'] },
    async ({ sql }) => {
      // 1. Open the first Senior task
      await sql.readTasks();
      const n = Number(await sql.tier('Senior').first().getAttribute('data-value'));
      await sql.gotoTask(n);
      await expect(sql.gapsView).toBeVisible();
      await expect(sql.tabs).toHaveCount(0);
      await expect(sql.gaps.first()).toHaveAttribute('data-state', 'open');
      await expect(sql.run).toHaveAttribute('data-state', 'off');

      // 2. Pick the first option of each gap, the last one after the loop
      const count = await sql.gaps.count();
      for (let i = 0; i < count - 1; i++) {
        // The button names how many gaps are left: it waits for them, not for the engine
        await expect(sql.run).toContainText(String(count - i));
        await sql.gapOptions.first().click();
        await expect(sql.gaps.nth(i)).toHaveAttribute('data-state', 'filled');
        await expect(sql.gaps.nth(i + 1)).toHaveAttribute('data-state', 'open');
      }
      await sql.gapOptions.first().click();
      await expect(sql.gaps.nth(count - 1)).toHaveAttribute('data-state', 'filled');
      await sql.expectReady();
    },
  );

  test(
    'an own query starts empty, the picks stay, the mode is saved and survives a reload',
    { tag: ['@REQ-SQL-06'] },
    async ({ page, sql }) => {
      await sql.readTasks();
      const n = Number(await sql.tier('Senior').first().getAttribute('data-value'));
      await sql.gotoTask(n);
      const id = (await sql.task.getAttribute('data-key'))!;
      const count = await sql.gaps.count();
      for (let i = 0; i < count; i++) await sql.gapOptions.first().click();
      await expect(sql.gaps.nth(count - 1)).toHaveAttribute('data-state', 'filled');

      // 1. Click sql-own: the editor is empty, the picks are not copied
      await sql.own.click();
      await expect(sql.editor).toBeVisible();
      await expect(sql.editor).toHaveValue('');

      // 2. Type a query and go back to the gaps
      await sql.editor.fill('SELECT 1 AS typed_marker');
      await sql.toGaps.click();
      await expect(sql.gapsView).toBeVisible();
      await expect(sql.gaps).toHaveCount(count);
      for (let i = 0; i < count; i++) {
        await expect(sql.gaps.nth(i)).toHaveAttribute('data-state', 'filled');
      }
      await expect
        .poll(async () => {
          const row = await readSqlRow(page, id);
          return { mode: row?.mode, unfilled: row?.gaps?.includes(-1) };
        })
        .toEqual({ mode: 'gaps', unfilled: false });

      // 3. Click sql-own again: the typed query is there
      await sql.own.click();
      await expect(sql.editor).toHaveValue('SELECT 1 AS typed_marker');

      // 4. Reload: the own-query mode is kept
      await expect.poll(async () => (await readSqlRow(page, id))?.mode).toBe('written');
      await page.reload();
      await expect(sql.task).toBeVisible();
      await expect(sql.gapsView).toHaveCount(0);
      await expect(sql.tabs).toHaveCount(3);
      await sql.openTab('query');
      await expect(sql.editor).toHaveValue('SELECT 1 AS typed_marker');
    },
  );
});

test.describe('SQL practice: desktop', () => {
  test(
    'desktop shows the editor and the schema at once, with no gaps, tabs or keyboard toggle',
    { tag: ['@REQ-SQL-06'] },
    async ({ sql }) => {
      // 1. Open the first Senior task
      await sql.readTasks();
      const n = Number(await sql.tier('Senior').first().getAttribute('data-value'));
      await sql.gotoTask(n);
      await expect(sql.editor).toBeVisible();
      await expect(sql.schema).toBeVisible();
      await expect(sql.gapsView).toHaveCount(0);
      await expect(sql.tabs).toHaveCount(0);
      await expect(sql.keysToggle).toHaveCount(0);
      await expect(sql.own).toHaveCount(0);
    },
  );
});
