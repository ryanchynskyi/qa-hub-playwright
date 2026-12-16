import type { ApiClient } from '../api/client';
import {
  HARDEST_MAX_ROWS,
  HARDEST_MIN_ANSWERS,
  HARDEST_MIN_PAGE_ROWS,
  type Catalog,
} from '../api/schemas';

/** One first answer of each account to a question: the first `correct` ones right, the rest wrong. */
export async function answerAs(
  api: ApiClient,
  tokens: string[],
  questionId: string,
  correct = 0,
): Promise<void> {
  const right = await api.correctIndex(questionId);
  const wrong = right === 0 ? 1 : 0;
  await Promise.all(
    tokens.map((token, i) => api.checkAnswer(questionId, i < correct ? right : wrong, token)),
  );
}

/** Questions the list may show: «find the bug» sections are never on it. */
export function listedQuestions(catalog: Catalog): string[] {
  const review = new Set(catalog.sections.filter((s) => s.codeReview).map((s) => s.id));
  return catalog.questions.filter((q) => !review.has(q.sectionId)).map((q) => q.id);
}

/**
 * The ends of `listedQuestions` belong to tests: `fillHardest` answers the last HARDEST_MIN_PAGE_ROWS
 * before the final OWN_QUESTIONS, which tests/api/hardest.spec.ts keeps for its own shares.
 */
export const OWN_QUESTIONS = 4;

/**
 * Makes sure the public list is long enough for the page to show it. The statistics outlive the
 * accounts, so a database that other tests have filled already needs nothing.
 */
export async function fillHardest(
  api: ApiClient,
  catalog: Catalog,
  tokens: string[],
): Promise<void> {
  if ((await api.hardest()).items.length >= HARDEST_MIN_PAGE_ROWS) return;
  const ids = listedQuestions(catalog).slice(
    -(HARDEST_MIN_PAGE_ROWS + OWN_QUESTIONS),
    -OWN_QUESTIONS,
  );
  for (const [i, id] of ids.entries()) {
    // Different shares, so the order of the rows means something.
    await answerAs(api, tokens, id, HARDEST_MIN_PAGE_ROWS - i);
  }
}

/**
 * Gives one question more than the list holds enough answers to be on it. All answered right:
 * 100 % is the end of the list, so these rows push out no other test's. A question that has its
 * answers from an earlier run needs no more.
 */
export async function overfillHardest(
  api: ApiClient,
  catalog: Catalog,
  tokens: string[],
): Promise<void> {
  for (const id of listedQuestions(catalog).slice(0, HARDEST_MAX_ROWS + 1)) {
    const { stat } = await api.checkAnswer(id, null);
    if ((stat?.answered ?? 0) >= HARDEST_MIN_ANSWERS) continue;
    await answerAs(api, tokens, id, tokens.length);
  }
}
