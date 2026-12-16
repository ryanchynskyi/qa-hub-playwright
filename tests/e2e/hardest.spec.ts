import { HARDEST_MIN_PAGE_ROWS } from '../../src/api/schemas';
import { expect, test } from '../../src/fixtures';
import { stripInlineCode } from '../../src/helpers/data';
import { fillHardest } from '../../src/helpers/hardest';

// One after another: the first test fills an empty database, the next ones find the list ready.
test.describe.configure({ mode: 'default' });

test.describe('/questions/hardest', { tag: ['@REQ-QUIZ-21'] }, () => {
  test.beforeEach(async ({ api, catalog, crowd }) => {
    await fillHardest(api, catalog, crowd);
  });

  test('the page shows the list of the API: order, shares, answers and topic links', async ({
    hardest,
    catalog,
    api,
  }) => {
    const { items, updatedAt } = await hardest.goto();
    await expect(hardest.root).toHaveAttribute('data-state', 'list');
    await expect(hardest.root).toHaveAttribute('data-value', String(items.length));
    await expect(hardest.updated).toHaveAttribute('data-value', updatedAt.slice(0, 10));
    expect(await hardest.items()).toEqual(items);

    const { questionId, correctPct, answered } = items[0]!;
    await expect(hardest.answers(questionId)).toContainText(String(answered));
    await expect(hardest.pct(questionId)).toHaveText(new RegExp(`^${correctPct}\\s?%`));
    const { sectionId } = catalog.questions.find((q) => q.id === questionId)!;
    const { topicId } = catalog.sections.find((section) => section.id === sectionId)!;
    await expect(hardest.topicLink(questionId)).toHaveAttribute('href', `/questions/${topicId}`);
    const { text } = (await api.questions(sectionId)).find((q) => q.id === questionId)!;
    await expect(hardest.row(questionId)).toContainText(stripInlineCode(text));
    await expect(hardest.empty).toHaveCount(0);
    await expect(hardest.quizLink).toHaveAttribute('href', '/quiz');
  });

  test('with 10 questions the page shows the list, with 9 it says the data is being collected', async ({
    hardest,
  }) => {
    await hardest.keepFirst(HARDEST_MIN_PAGE_ROWS);
    await hardest.goto();
    await expect(hardest.rows).toHaveCount(HARDEST_MIN_PAGE_ROWS);
    await expect(hardest.empty).toHaveCount(0);

    await hardest.keepFirst(HARDEST_MIN_PAGE_ROWS - 1);
    await hardest.goto();
    await expect(hardest.root).toHaveAttribute('data-state', 'collecting');
    await expect(hardest.empty).toBeVisible();
    await expect(hardest.rows).toHaveCount(0);
    await expect(hardest.quizLink).toHaveAttribute('href', '/quiz');
  });

  test('the question hub links to the page', async ({ page, hardest }) => {
    await hardest.openFromHub();
    await expect(page).toHaveURL(/\/questions\/hardest$/);
    await expect(hardest.root).toHaveAttribute('data-state', 'list');
  });
});
