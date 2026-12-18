import { expectStatus } from '../../src/api/client';
import { expect, test } from '../../src/fixtures';

test.describe('content API', { tag: ['@prod-safe'] }, () => {
  test('health reports a live database and content', { tag: '@smoke' }, async ({ api }) => {
    const health = await api.health(); // the zod schema asserts status=ok, db=up, counts > 0
    expect(health.content.questions).toBeGreaterThan(0);
  });

  test('ping answers ok', { tag: ['@smoke', '@REQ-NFR-09'] }, async ({ api }) => {
    const res = await api.raw.get('ping');
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual({ status: 'ok' });
  });

  test('catalog is consistent with health counts and itself', async ({ api, catalog }) => {
    const health = await api.health();
    // Volumes change with content edits: compare two sources, never hard-code a number.
    expect(catalog.questions).toHaveLength(health.content.questions);
    expect(catalog.recallCards).toHaveLength(health.content.recallCards);

    const sectionIds = new Set(catalog.sections.map((s) => s.id));
    const chapterIds = new Set(catalog.chapters.map((c) => c.id));
    for (const q of catalog.questions) {
      expect.soft(sectionIds, `section of question ${q.id}`).toContain(q.sectionId);
      expect.soft(chapterIds, `chapter of question ${q.id}`).toContain(q.chapterId);
    }
    for (const section of catalog.sections) {
      const count = catalog.questions.filter((q) => q.sectionId === section.id).length;
      expect.soft(section.questionCount, `questionCount of ${section.id}`).toBe(count);
    }
  });

  // Security invariant: the quiz client must not be able to read answers before checking.
  // Raw JSON on purpose: the zod schema would silently drop a leaked field.
  test(
    'questions of every section carry no answers',
    { tag: ['@REQ-QUIZ-07', '@REQ-NFR-03'] },
    async ({ api, catalog }) => {
      for (const section of catalog.sections) {
        await test.step(section.id, async () => {
          const res = await api.raw.get(`sections/${section.id}/questions`);
          expect(res.status()).toBe(200);
          const questions = (await res.json()) as Record<string, unknown>[];
          expect(questions).toHaveLength(section.questionCount);
          for (const q of questions) {
            expect.soft(q, `question ${String(q.id)}`).not.toHaveProperty('correctIndex');
            expect.soft(q, `question ${String(q.id)}`).not.toHaveProperty('explanation');
          }
        });
      }
    },
  );

  // Raw JSON: the Catalog schema would already refuse a bad value before the assertion.
  // shortcut: every question of this build is classified, so "absent when unclassified" is unproven.
  test(
    'classified questions carry an interview priority of 1, 2 or 3',
    { tag: ['@REQ-PLAN-13'] },
    async ({ api }) => {
      const res = await api.raw.get('content/catalog');
      await expectStatus(res, 200);
      const { questions } = (await res.json()) as { questions: Record<string, unknown>[] };
      const priorities = questions.filter((q) => 'priority' in q).map((q) => q.priority);
      expect(new Set(priorities)).toEqual(new Set([1, 2, 3]));
    },
  );

  test(
    'English content is served with lang=en',
    { tag: ['@REQ-GEN-04'] },
    async ({ api, catalog }) => {
      const sectionId = catalog.sections[0]!.id;
      const [uk, en] = await Promise.all([
        api.questions(sectionId, 'uk'),
        api.questions(sectionId, 'en'),
      ]);
      expect(en.map((q) => q.id)).toEqual(uk.map((q) => q.id));
      expect(en[0]!.text).not.toBe(uk[0]!.text);
    },
  );
});

test.describe('knowledge base search', { tag: ['@prod-safe'] }, () => {
  test('finds articles for a 2+ character query', { tag: ['@REQ-KB-05'] }, async ({ api }) => {
    const hits = await api.search('join', 5);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.length).toBeLessThanOrEqual(5);
  });

  test(
    'every word of the query must be in the article',
    { tag: ['@REQ-KB-05'] },
    async ({ api }) => {
      expect(await api.search('join')).not.toEqual([]);
      expect(await api.search('join zzqqxx')).toEqual([]);
      // Words, not a phrase: no article has them in this order.
      expect(await api.search('join left')).not.toEqual([]);
    },
  );

  test(
    'articles with the word in the title come first',
    { tag: ['@REQ-KB-05'] },
    async ({ api }) => {
      const hits = await api.search('join', 50);
      const inTitle = hits.map((hit) => hit.title.toLowerCase().includes('join'));
      expect(inTitle).toContain(true);
      expect(inTitle).toContain(false);
      expect(inTitle.lastIndexOf(true)).toBeLessThan(inTitle.indexOf(false));
    },
  );

  test('Cyrillic letters match in any case', { tag: ['@REQ-KB-05'] }, async ({ api }) => {
    const ids = async (q: string) => (await api.search(q)).map((hit) => hit.articleId);
    const lower = await ids('первинний ключ');
    expect(lower).not.toEqual([]);
    expect(await ids('ПЕРВИННИЙ КЛЮЧ')).toEqual(lower);
    // The texts have this one with a capital only, so the index must fold the case too.
    expect(await ids('тестова піраміда')).not.toEqual([]);
  });

  test('40 articles at most without a limit', { tag: ['@REQ-KB-05'] }, async ({ api }) => {
    expect((await api.search('the', 50)).length).toBeGreaterThan(40);
    expect(await api.search('the')).toHaveLength(40);
  });

  test('English searches the English texts', { tag: ['@REQ-KB-06'] }, async ({ api }) => {
    const [first] = await api.search('primary key', undefined, 'en');
    expect(first?.title).toMatch(/primary key/i);
    // The same word is in the Ukrainian texts, and only there.
    expect(await api.search('первинний ключ')).not.toEqual([]);
    expect(await api.search('первинний ключ', undefined, 'en')).toEqual([]);
  });

  const invalid = [
    { name: 'query shorter than 2 characters', query: 'q=j' },
    { name: 'limit above 50', query: 'q=join&limit=51' },
  ];
  for (const { name, query } of invalid) {
    test(`rejects a ${name} with 400`, { tag: ['@REQ-KB-05', '@REQ-NFR-05'] }, async ({ api }) => {
      const res = await api.raw.get(`kb/search?${query}`);
      expect(res.status()).toBe(400);
      expect(await res.json()).toMatchObject({ error: 'bad_request' });
    });
  }
});
