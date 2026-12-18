import type { ApiClient } from '../api/client';
import type { Catalog, Progress } from '../api/schemas';

/**
 * Total XP without the rewards of daily tasks: any answer, read or rating can complete one, and the
 * day's tasks are random per user.
 */
export const xpWithoutTasks = ({ stats, xpLog }: Progress): number =>
  stats.totalXp -
  xpLog
    .filter((g) => g.reason === 'daily_task' || g.reason === 'daily_all_done')
    .reduce((sum, g) => sum + g.amount, 0);

/** XP from `level` to the next one, written from the requirement (PROG-01), not from the app. */
const xpToNext = (level: number): number => Math.round(100 * level ** 1.4);

/** Total XP at which `level` starts; level 1 starts at 0. */
export const xpAtLevel = (level: number): number =>
  Array.from({ length: level - 1 }, (_, i) => xpToNext(i + 1)).reduce((sum, xp) => sum + xp, 0);

/**
 * Gives an account a place on the board (it lists users with XP only). Only the first correct
 * answer of a question earns XP, so more XP takes more distinct questions.
 */
export async function earnXp(
  api: ApiClient,
  token: string,
  catalog: Catalog,
  questions = 1,
): Promise<void> {
  for (const { id } of catalog.questions.slice(0, questions)) {
    await api.checkAnswer(id, await api.correctIndex(id), token);
  }
}
