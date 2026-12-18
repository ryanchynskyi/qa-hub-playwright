import type { Page } from '@playwright/test';
import type { CardState, CourseRecord, CourseSlug } from '../api/schemas';

/** Keys of the app's guest store ($APP_DIR apps/web/src/progress/guest-store.ts). */
const GUEST_KEY = 'qa-hub-guest-v1';
/** Where the app keeps the guest state it has just moved into an account. */
const BACKUP_KEY = 'qa-hub-guest-v1.imported';

/**
 * Only the parts tests read; the store is app-internal JSON, never written by hand, except the
 * courses (`seedGuestCourses`), the XP (`seedGuestXp`) and today's finished tasks
 * (`seedGuestDailyDone`): a guest has no API to arrange them with.
 */
export interface GuestState {
  questions: Record<string, unknown>;
  cards: Record<string, CardState>;
  articlesRead: Record<string, number>;
  courses: Partial<Record<CourseSlug, CourseRecord>>;
  stats?: { totalXp: number };
  xpLog: { reason: string; refId?: string; amount: number }[];
}

const read = (page: Page, key: string): Promise<GuestState | null> =>
  page.evaluate((k) => {
    const raw = localStorage.getItem(k);
    return raw === null ? null : (JSON.parse(raw) as GuestState);
  }, key);

export const readGuest = (page: Page) => read(page, GUEST_KEY);
export const readGuestBackup = (page: Page) => read(page, BACKUP_KEY);

/** Puts the moved guest state back, as if it came from another device; the caller reloads. */
export async function restoreGuestFromBackup(page: Page): Promise<void> {
  await page.evaluate(
    ([guest, backup]) => {
      const saved = localStorage.getItem(backup);
      if (saved === null) throw new Error(`no ${backup} in localStorage`);
      localStorage.setItem(guest, saved);
    },
    [GUEST_KEY, BACKUP_KEY] as const,
  );
}

/** Sets the guest's XP, to stand just below a level. The app must have saved its store before. */
export async function seedGuestXp(page: Page, totalXp: number): Promise<void> {
  await page.evaluate(
    ([key, xp]) => {
      const raw = localStorage.getItem(key);
      if (raw === null) throw new Error(`no ${key} in localStorage`);
      const state = JSON.parse(raw) as { stats: object };
      state.stats = { ...state.stats, totalXp: xp };
      localStorage.setItem(key, JSON.stringify(state));
    },
    [GUEST_KEY, totalXp] as const,
  );
}

/** Marks today's daily tasks done. The app must have saved its store before; reload after it. */
export async function seedGuestDailyDone(page: Page): Promise<void> {
  await page.evaluate((key) => {
    const state = JSON.parse(localStorage.getItem(key) ?? '{}') as {
      daily?: { tasks: { completedAt: number | null }[] };
    };
    if (!state.daily?.tasks.length) throw new Error(`no daily tasks in ${key}`);
    for (const task of state.daily.tasks) task.completedAt = Date.now();
    localStorage.setItem(key, JSON.stringify(state));
  }, GUEST_KEY);
}

/** Gives the guest these course records; the app must have saved its store before. Reload after it. */
export async function seedGuestCourses(
  page: Page,
  courses: Partial<Record<CourseSlug, CourseRecord>>,
): Promise<void> {
  await page.evaluate(
    ([key, records]) => {
      const raw = localStorage.getItem(key);
      if (raw === null) throw new Error(`no ${key} in localStorage`);
      localStorage.setItem(key, JSON.stringify({ ...JSON.parse(raw), courses: records }));
    },
    [GUEST_KEY, courses] as const,
  );
}
