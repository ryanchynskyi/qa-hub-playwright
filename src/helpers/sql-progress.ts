import type { Page } from '@playwright/test';

/** Key of the SQL practice progress ($APP_DIR apps/web/src/lib/sql-progress.ts); guests too. */
const KEY = 'qa-hub-sql-v1';

/** What the browser keeps about one task. */
export interface SqlRow {
  attempts: number;
  started?: boolean;
  solvedAt?: string;
  shownAt?: string;
  draft?: string;
  gaps?: number[];
  mode?: 'gaps' | 'written';
}

export const SOLVED: SqlRow = { attempts: 1, solvedAt: '2026-01-01T10:00:00.000Z' };
export const SHOWN: SqlRow = { attempts: 1, shownAt: '2026-01-01T10:00:00.000Z' };

/** The saved row of a task, undefined when there is none. Throws when the storage is not JSON. */
export const readSqlRow = (page: Page, taskId: string): Promise<SqlRow | undefined> =>
  page.evaluate(
    ([key, id]) =>
      (JSON.parse(localStorage.getItem(key) ?? '{}') as { tasks?: Record<string, SqlRow> }).tasks?.[
        id
      ],
    [KEY, taskId] as const,
  );

/** Puts a raw value in the progress storage; the app reads it on the next load, so reload after. */
export const writeSqlStorage = (page: Page, raw: string): Promise<void> =>
  page.evaluate(([key, value]) => localStorage.setItem(key, value), [KEY, raw] as const);

/** Replaces the saved progress with `tasks` (task id → row); reload after, as above. */
export const writeSqlRows = (page: Page, tasks: Record<string, SqlRow>): Promise<void> =>
  writeSqlStorage(page, JSON.stringify({ tasks }));
