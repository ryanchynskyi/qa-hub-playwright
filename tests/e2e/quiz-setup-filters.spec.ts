// spec: specs/phase3-quiz-setup.md
// seed: tests/seed.spec.ts
import type { Page } from '@playwright/test';
import { expect, test } from '../../src/fixtures';
import type { ApiClient } from '../../src/api/client';
import { QuestionLevel, type Catalog, type Question } from '../../src/api/schemas';
import { readSavedRun } from '../../src/helpers/quiz-run';
import { groupsOf, type QuestionGroup } from '../../src/helpers/quiz-setup';

interface Section {
  sectionId: string;
  questions: Question[];
}

/** The first section of the catalog for which `pick` finds something. */
async function findSection<T>(
  api: ApiClient,
  catalog: Catalog,
  pick: (questions: Question[]) => T | undefined,
): Promise<Section & { found: T }> {
  for (const { id } of catalog.sections) {
    const questions = await api.questions(id);
    const found = pick(questions);
    if (found !== undefined) return { sectionId: id, questions, found };
  }
  throw new Error('No section fits the setup');
}

const ofLevel = (questions: Question[], level: QuestionLevel): Question[] =>
  questions.filter((q) => q.level === level);

/** A level with more than 10 and fewer than 20 questions: 10 fits it, 20 does not. */
const narrowLevel = (questions: Question[]): QuestionLevel | undefined =>
  QuestionLevel.options.find((level) => {
    const { length } = ofLevel(questions, level);
    return length > 10 && length < 20;
  });

/** Both counts of the setup screen (10, 20) fit. */
const moreThanTwenty = (questions: Question[]): Question[] | undefined =>
  questions.length > 20 ? questions : undefined;

/** The groups of a section that has more than two. */
const manyGroups = (questions: Question[]): QuestionGroup[] | undefined => {
  const groups = groupsOf(questions);
  return groups.length > 2 ? groups : undefined;
};

/** A level the section has and one of its groups lacks. */
const emptyGroupAtLevel = (
  questions: Question[],
): { level: QuestionLevel; group: QuestionGroup } | undefined =>
  QuestionLevel.options
    .filter((level) => ofLevel(questions, level).length > 0)
    .flatMap((level) =>
      groupsOf(questions)
        .filter((group) => ofLevel(group.questions, level).length === 0)
        .map((group) => ({ level, group })),
    )[0];

const sortedIds = (questions: Question[]): string[] => questions.map((q) => q.id).sort();

const runIds = async (page: Page, sectionId: string): Promise<string[]> =>
  [...((await readSavedRun(page, sectionId))?.ids ?? [])].sort();

test.describe('QUIZ-02: filters and start', () => {
  test(
    '1.1 the level filter changes the pool and the run',
    { tag: ['@REQ-QUIZ-02'] },
    async ({ page, quiz, api, catalog }) => {
      // 1. Guest, a section with a level L of 11 to 19 questions; open the filters, count "all"
      const { sectionId, questions, found: level } = await findSection(api, catalog, narrowLevel);
      const pool = ofLevel(questions, level);
      await quiz.goto(sectionId);
      await quiz.openFilters();
      await expect(quiz.count('all')).toBeVisible();
      await quiz.count('all').click();
      await expect(quiz.start).toHaveAttribute('data-value', String(questions.length));

      // 2. Click level L
      await expect(quiz.level(level)).toBeVisible();
      await quiz.level(level).click();
      await expect(quiz.level(level)).toHaveAttribute('aria-pressed', 'true');
      await expect(quiz.start).toHaveAttribute('data-value', String(pool.length));

      // 3. Start: the run holds exactly the questions of level L
      await expect(quiz.start).toBeEnabled();
      await quiz.start.click();
      await expect(quiz.progress).toHaveAttribute('data-total', String(pool.length));
      await expect.poll(() => runIds(page, sectionId)).toEqual(sortedIds(pool));
    },
  );

  test(
    '1.2 the chapter filter takes one group, two groups and all again',
    { tag: ['@REQ-QUIZ-02'] },
    async ({ page, quiz, api, catalog }) => {
      // 1. Guest, two groups of a section with more than two; open the filters, pick g1
      const { sectionId, questions, found: groups } = await findSection(api, catalog, manyGroups);
      const [g1, g2] = [groups[0]!, groups[1]!];
      await quiz.goto(sectionId);
      await quiz.openFilters();
      await quiz.group(g1.index).click();
      await expect(quiz.group(g1.index)).toHaveAttribute('aria-pressed', 'true');
      await expect(quiz.groupAll).toHaveAttribute('aria-pressed', 'false');
      await quiz.count('all').click();
      await expect(quiz.count('all')).toHaveAttribute('aria-pressed', 'true');
      await expect(quiz.start).toHaveAttribute('data-value', String(g1.questions.length));

      // 2. Pick g2 as well, count "all"
      await quiz.group(g2.index).click();
      await expect(quiz.group(g2.index)).toHaveAttribute('aria-pressed', 'true');
      await quiz.count('all').click();
      await expect(quiz.start).toHaveAttribute(
        'data-value',
        String(g1.questions.length + g2.questions.length),
      );

      // 3. Click "all groups"
      await quiz.groupAll.click();
      await expect(quiz.groupAll).toHaveAttribute('aria-pressed', 'true');
      await expect(quiz.start).toHaveAttribute('data-value', String(questions.length));

      // 4. Pick g1 again, count "all", start: the run holds exactly g1
      await quiz.group(g1.index).click();
      await quiz.count('all').click();
      await expect(quiz.start).toHaveAttribute('data-value', String(g1.questions.length));
      await quiz.start.click();
      await expect.poll(() => runIds(page, sectionId)).toEqual(sortedIds(g1.questions));
    },
  );

  test(
    '1.3 counts 10 and 20 limit the run size',
    { tag: ['@REQ-QUIZ-02'] },
    async ({ page, quiz, api, catalog }) => {
      // 1. Guest, a section with more than 20 questions; open the filters
      const { sectionId } = await findSection(api, catalog, moreThanTwenty);
      await quiz.goto(sectionId);
      await quiz.openFilters();
      await expect(quiz.count('10')).toHaveAttribute('aria-pressed', 'true');
      await expect(quiz.start).toHaveAttribute('data-value', '10');

      // 2. Click count 20
      await quiz.count('20').click();
      await expect(quiz.count('20')).toHaveAttribute('aria-pressed', 'true');
      await expect(quiz.start).toHaveAttribute('data-value', '20');
      await expect(quiz.countNote).toHaveCount(0);

      // 3. Start: the run has 20 questions
      await quiz.start.click();
      await expect(quiz.progress).toHaveAttribute('data-total', '20');
      await expect.poll(async () => (await runIds(page, sectionId)).length).toBe(20);
    },
  );

  test(
    '1.4 a count above the pool is disabled, the note says how many match, the choice comes back',
    { tag: ['@REQ-QUIZ-02'] },
    async ({ quiz, api, catalog }) => {
      // 1. Guest, a section with a level L of 11 to 19 questions; open the filters, count 20
      const { sectionId, questions, found: level } = await findSection(api, catalog, narrowLevel);
      const size = String(ofLevel(questions, level).length);
      await quiz.goto(sectionId);
      await quiz.openFilters();
      await quiz.count('20').click();
      await expect(quiz.count('20')).toHaveAttribute('aria-pressed', 'true');
      await expect(quiz.countNote).toHaveCount(0);

      // 2. Click level L
      await quiz.level(level).click();
      await expect(quiz.count('20')).toBeDisabled();
      await expect(quiz.count('10')).toBeEnabled();
      await expect(quiz.count('all')).toHaveAttribute('aria-pressed', 'true');
      await expect(quiz.countNote).toBeVisible();
      await expect(quiz.countNote).toHaveAttribute('data-value', size);
      await expect(quiz.start).toHaveAttribute('data-value', size);

      // 3. Back to all levels: 20 is chosen again
      await quiz.level('all').click();
      await expect(quiz.count('20')).toBeEnabled();
      await expect(quiz.count('20')).toHaveAttribute('aria-pressed', 'true');
      await expect(quiz.countNote).toHaveCount(0);
      await expect(quiz.start).toHaveAttribute('data-value', '20');
    },
  );

  test(
    '1.5 an empty pool disables the start',
    { tag: ['@REQ-QUIZ-02'] },
    async ({ quiz, api, catalog }) => {
      // 1. Guest, a group g without questions of a level L the section has; choose level L
      const { sectionId, found } = await findSection(api, catalog, emptyGroupAtLevel);
      await quiz.goto(sectionId);
      await quiz.openFilters();
      await quiz.level(found.level).click();
      await expect(quiz.start).toBeEnabled();

      // 2. Pick group g
      await quiz.group(found.group.index).click();
      await expect(quiz.start).toHaveAttribute('data-value', '0');
      await expect(quiz.start).toBeDisabled();
      await expect(quiz.count('10')).toBeDisabled();
      await expect(quiz.count('20')).toBeDisabled();
      await expect(quiz.countNote).toHaveCount(0);
    },
  );

  test(
    '1.6 on desktop the filters sit behind the toggle and the summary carries the filtered pool',
    { tag: ['@REQ-QUIZ-02'] },
    async ({ page, quiz, api, catalog }) => {
      // 1. Guest, open a section
      const { sectionId, questions, found: groups } = await findSection(api, catalog, manyGroups);
      const g = groups[0]!;
      await quiz.goto(sectionId);
      await expect(quiz.setupToggle).toHaveAttribute('data-state', 'closed');
      await expect(quiz.setupSummary).toBeVisible();
      await expect(quiz.setupSummary).toHaveAttribute('data-value', String(questions.length));
      await expect(quiz.level('all')).toHaveCount(0);

      // 2. Open the filters
      await quiz.openFilters();
      await expect(quiz.level('all')).toBeVisible();
      await expect(quiz.count('10')).toBeVisible();
      await expect(quiz.groupAll).toBeVisible();
      await expect(quiz.setupSummary).toHaveCount(0);

      // 3. Pick group g and close the filters
      await quiz.group(g.index).click();
      await quiz.closeFilters();
      await expect(quiz.setupSummary).toHaveAttribute('data-value', String(g.questions.length));
      await expect(quiz.setupSummary).toContainText(g.name);

      // 4. Open the filters again and reload: closed on every mount
      await quiz.openFilters();
      await page.reload();
      await expect(quiz.setupSummary).toBeVisible();
      await expect(quiz.setupToggle).toHaveAttribute('data-state', 'closed');
    },
  );
});

test.describe('QUIZ-02: filters and start on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test(
    '1.7 on a phone the toggle hides tiles and presets and chapters come from a sheet',
    { tag: ['@REQ-QUIZ-02'] },
    async ({ page, quiz, api, catalog }) => {
      // 1. Guest, open a section
      const { sectionId, found: groups } = await findSection(api, catalog, manyGroups);
      const g = groups[0]!;
      await quiz.goto(sectionId);
      await expect(quiz.setupToggle).toHaveAttribute('data-state', 'closed');
      await expect(quiz.stats).toBeVisible();
      await expect(quiz.preset('all')).toBeVisible();
      await expect(quiz.setupSummary).toBeVisible();

      // 2. Open the filters
      await quiz.openFilters();
      await expect(quiz.chapterPicker).toBeVisible();
      await expect(quiz.level('all')).toBeVisible();
      await expect(quiz.count('10')).toBeVisible();
      await expect(quiz.stats).toHaveCount(0);
      await expect(quiz.preset('all')).toHaveCount(0);
      await expect(quiz.start).toBeVisible();

      // 3. Pick group g in the chapter sheet, close it with Escape, close the filters
      await quiz.chapterPicker.click();
      await quiz.group(g.index).click();
      await expect(quiz.group(g.index)).toHaveAttribute('aria-pressed', 'true');
      await page.keyboard.press('Escape');
      await expect(quiz.chapterPicker).toHaveAttribute('data-state', 'closed');
      await quiz.closeFilters();
      await expect(quiz.setupSummary).toHaveAttribute('data-value', String(g.questions.length));
      await expect(quiz.setupSummary).toContainText(g.name);
      await expect(quiz.start).toHaveAttribute(
        'data-value',
        String(Math.min(10, g.questions.length)),
      );
      await expect(quiz.stats).toBeVisible();
      await expect(quiz.preset('all')).toBeVisible();
    },
  );
});
