import type { ApiClient } from '../api/client';
import type { Catalog, Interview } from '../api/schemas';
import { localDate } from './data';

/** An interview in 3 days, 15 minutes a day, over all chapters of one topic. */
export function interviewOver(
  api: ApiClient,
  token: string,
  catalog: Catalog,
  topicId: string,
): Promise<Interview> {
  return api.createInterview(token, {
    date: localDate(3),
    level: 'middle',
    chapterIds: catalog.chapters.filter((c) => c.topicId === topicId).map((c) => c.id),
    minutesPerDay: 15,
  });
}
