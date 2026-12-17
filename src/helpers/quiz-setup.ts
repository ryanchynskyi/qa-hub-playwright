import type { ApiClient } from '../api/client';
import type { Catalog, Question } from '../api/schemas';

/** A chapter filter of the quiz setup: `index` is the key of its chip (`quiz.group(index)`). */
export interface QuestionGroup {
  index: number;
  name: string;
  questions: Question[];
}

/** The section's groups in the order of its questions, as the setup screen lists them. */
export function groupsOf(questions: Question[]): QuestionGroup[] {
  const names = [...new Set(questions.map((q) => q.group))];
  return names.map((name, index) => ({
    index,
    name,
    questions: questions.filter((q) => q.group === name),
  }));
}

/** The first section of the catalog for which `pick` finds something in its questions. */
export async function findSection<T>(
  api: ApiClient,
  catalog: Catalog,
  pick: (questions: Question[]) => T | undefined,
): Promise<{ sectionId: string; questions: Question[]; found: T }> {
  for (const { id } of catalog.sections) {
    const questions = await api.questions(id);
    const found = pick(questions);
    if (found !== undefined) return { sectionId: id, questions, found };
  }
  throw new Error('No section of the catalog fits the test');
}

/** The ids as a set to compare with `savedRunIds`. */
export const sortedIds = (questions: Question[]): string[] => questions.map((q) => q.id).sort();

/** Records one answer of the account with the given outcome. */
export async function recordAnswer(
  api: ApiClient,
  token: string,
  questionId: string,
  outcome: 'correct' | 'wrong' | 'skipped',
): Promise<void> {
  const correct = await api.correctIndex(questionId);
  const choice = { correct, wrong: correct === 0 ? 1 : 0, skipped: null }[outcome];
  await api.checkAnswer(questionId, choice, token);
}
