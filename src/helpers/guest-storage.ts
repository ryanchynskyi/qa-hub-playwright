import type { Page } from '@playwright/test';
import type { CardState, CourseRecord, CourseSlug } from '../api/schemas';

/** Keys of the app's guest store ($APP_DIR apps/web/src/progress/guest-store.ts). */
const GUEST_KEY = 'qa-hub-guest-v1';
/** Where the app keeps the guest state it has just moved into an account. */
const BACKUP_KEY = 'qa-hub-guest-v1.imported';

export interface GuestTask {
  /** `<date>:<slot>` */
  id: string;
  type: string;
  params: object;
  target: number;
  progress: number;
  completedAt: number | null;
}

/**
 * Only the parts tests read; the store is app-internal JSON, never written by hand, except through
 * the `seedGuest*` helpers: a guest has no API to arrange a state with.
 */
export interface GuestState {
  questions: Record<string, unknown>;
  cards: Record<string, CardState>;
  articlesRead: Record<string, number>;
  courses: Partial<Record<CourseSlug, CourseRecord>>;
  stats?: {
    totalXp: number;
    streak: number;
    longestStreak: number;
    lastActiveDate: string | null;
  };
  xpLog: { reason: string; refId?: string; amount: number; at: number }[];
  /** Finished runs by section: answers and right ones. */
  attempts: Record<string, { at: number; n: number; y: number }[]>;
  /** Counters of the finished runs by section: all-time sums and weeks (Monday) as `[n, y]`. */
  tallies: Record<string, { n: number; y: number; weeks: Record<string, [number, number]> }>;
  /** Today's tasks; they have no UI. */
  daily: { date: string; tasks: GuestTask[] } | null;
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

/**
 * Replaces these top-level parts of the guest's store, the rest stays. The app must have saved its
 * store before and reads it on load only, so load a page after it.
 */
export async function seedGuest(page: Page, parts: Partial<GuestState>): Promise<void> {
  await page.evaluate(
    ([key, patch]) => {
      const raw = localStorage.getItem(key);
      if (raw === null) throw new Error(`no ${key} in localStorage`);
      localStorage.setItem(key, JSON.stringify({ ...JSON.parse(raw), ...patch }));
    },
    [GUEST_KEY, parts] as const,
  );
}

/** Gives the guest these course records; the rules of `seedGuest`. */
export const seedGuestCourses = (
  page: Page,
  courses: Partial<Record<CourseSlug, CourseRecord>>,
): Promise<void> => seedGuest(page, { courses });
