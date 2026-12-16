// spec: specs/phase2-sql.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';

const SLOW = 'SELECT count(DISTINCT c.id) FROM customers c, orders o, order_items i, order_items j';

test.describe('SQL practice: query errors', () => {
  test(
    "a writing statement is refused in our sentence and PostgreSQL's message",
    { tag: ['@REQ-SQL-03'] },
    async ({ sql }) => {
      // 1. Open the first task, run an INSERT
      const [first] = await sql.readTasks();
      await sql.gotoTask(first!.n);
      await sql.runQuery("INSERT INTO customers (name) VALUES ('x')");
      await expect(sql.error).toBeVisible();
      await expect(sql.errorText).toHaveAttribute('data-key', '25006');
      await expect(sql.errorText).toContainText('лише для читання');
      await expect(sql.errorText).toContainText('cannot execute INSERT in a read-only transaction');
      await expect(sql.result).toHaveCount(0);

      // 2. The base still works
      await sql.runQuery('SELECT 1');
      await expect(sql.result).toHaveAttribute('data-state', 'fresh');
      await expect(sql.result).toHaveAttribute('data-value', '1');
      await expect(sql.error).toHaveCount(0);
    },
  );

  test(
    'several statements are refused with their own sentence',
    { tag: ['@REQ-SQL-03'] },
    async ({ sql }) => {
      // 1. Run two statements
      const [first] = await sql.readTasks();
      await sql.gotoTask(first!.n);
      await sql.runQuery('SELECT 1; SELECT 2');
      await expect(sql.errorText).toHaveAttribute('data-key', '42601');
      await expect(sql.errorText).toContainText('лише один запит');
      await expect(sql.errorText).toContainText(
        'cannot insert multiple commands into a prepared statement',
      );
      await expect(sql.result).toHaveCount(0);

      // 2. One statement with a trailing semicolon is accepted
      await sql.runQuery('SELECT 1;');
      await expect(sql.result).toHaveAttribute('data-value', '1');
      await expect(sql.error).toHaveCount(0);
    },
  );

  test(
    "a typo shows the sentence, the line and PostgreSQL's message with the wrong word underlined",
    { tag: ['@REQ-SQL-03'] },
    async ({ sql }) => {
      // 1. Run a misspelled keyword
      const [first] = await sql.readTasks();
      await sql.gotoTask(first!.n);
      await sql.runQuery('SELEC 1');
      await expect(sql.errorText).toHaveAttribute('data-key', '42601');
      await expect(sql.errorText).toContainText('помилка в записі запиту');
      await expect(sql.errorText).toContainText('syntax error at or near "SELEC"');
      await expect(sql.errorText).toContainText('SELEC 1');
      await expect(sql.badWord).toHaveText('SELEC');

      // 2. Run a query on an unknown table
      await sql.runQuery('SELECT * FROM no_such_table');
      await expect(sql.errorText).toHaveAttribute('data-key', '42P01');
      await expect(sql.errorText).toContainText('якої немає в базі');
      await expect(sql.errorText).toContainText('relation "no_such_table" does not exist');
      await expect(sql.errorText).not.toContainText('помилка в записі запиту');
      await expect(sql.badWord).toHaveText('no_such_table');

      // 3. Run a query on an unknown column
      await sql.runQuery('SELECT sity FROM customers');
      await expect(sql.errorText).toHaveAttribute('data-key', '42703');
      await expect(sql.errorText).toContainText('якої немає в таблиці');
      await expect(sql.errorText).toContainText('column "sity" does not exist');
      await expect(sql.badWord).toHaveText('sity');
    },
  );

  test('a query of 3 seconds is not stopped', { tag: ['@REQ-SQL-03'] }, async ({ sql }) => {
    const [first] = await sql.readTasks();
    await sql.gotoTask(first!.n);
    await sql.runQuery('SELECT pg_sleep(3)');
    await expect(sql.result).toHaveAttribute('data-value', '1', { timeout: 10_000 });
    await expect(sql.error).toHaveCount(0);
  });

  test(
    'a query past 5 seconds is stopped, the query is kept and the base works again',
    { tag: ['@REQ-SQL-03'] },
    async ({ sql }) => {
      // 1. Run the slow cross join
      const [first] = await sql.readTasks();
      await sql.gotoTask(first!.n);
      await sql.runQuery(SLOW);
      await expect(sql.error).toContainText('через 5 секунд', { timeout: 10_000 });
      await expect(sql.errorText).toHaveCount(0);
      await expect(sql.result).toHaveCount(0);

      // 2. The query is kept and the base is ready
      await expect(sql.editor).toHaveValue(SLOW);
      await sql.expectReady();
      await expect(sql.error).toContainText('вже працює знову');

      // 3. The base works again
      await sql.runQuery('SELECT 1');
      await expect(sql.result).toHaveAttribute('data-value', '1');
      await expect(sql.error).toHaveCount(0);
    },
  );
});
