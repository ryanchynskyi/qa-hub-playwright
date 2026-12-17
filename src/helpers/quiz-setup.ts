import type { ApiClient } from '../api/client';
import { QuestionLevel, type Catalog, type Question } from '../api/schemas';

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

export const ofLevel = (questions: Question[], level: QuestionLevel): Question[] =>
  questions.filter((q) => q.level === level);

/** A level with more than 10 and fewer than 20 questions: 10 fits it, 20 does not. */
export const narrowLevel = (questions: Question[]): QuestionLevel | undefined =>
  QuestionLevel.options.find((level) => {
    const { length } = ofLevel(questions, level);
    return length > 10 && length < 20;
  });

/** Both counts of the setup screen (10, 20) fit. */
export const moreThanTwenty = (questions: Question[]): Question[] | undefined =>
  questions.length > 20 ? questions : undefined;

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
