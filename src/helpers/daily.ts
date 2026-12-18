import { expect } from '@playwright/test';
import type { ApiClient, ImportPayload } from '../api/client';
import type { Catalog } from '../api/schemas';

/**
 * Finishes today's tasks of a fresh account, whichever kinds it drew: an imported run of today counts
 * as its answers plus a finished quiz, so it stands for every task but the article.
 */
export async function finishDailyTasks(
  api: ApiClient,
  token: string,
  catalog: Catalog,
): Promise<void> {
  const attempts: ImportPayload['attempts'] = {};
  // A second ago: the API drops a run that is even 1 ms ahead of its own clock.
  const at = Date.now() - 1000;
  for (const { type, params } of (await api.progress(token)).daily!.tasks) {
    if (type === 'READ_ARTICLE') {
      const [article] = (await api.chapter(params.chapterId!)).articles;
      await api.readArticle(token, article!.id);
      continue;
    }
    const section = catalog.sections.find(
      ({ id, topicId }) =>
        params.sectionIds?.includes(id) ?? (!params.topicId || topicId === params.topicId),
    );
    attempts[section!.id] = [{ at, n: 10, y: 10 }];
  }
  await api.importProgress(token, {
    source: 'guest',
    questions: {},
    cards: {},
    articlesRead: {},
    attempts,
  });
  const { daily } = await api.progress(token);
  expect(daily!.tasks.filter((task) => task.completedAt === null)).toEqual([]);
}
