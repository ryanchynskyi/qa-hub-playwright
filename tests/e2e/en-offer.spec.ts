// spec: specs/phase3-shell.md
// seed: tests/seed.spec.ts
import type { Catalog } from '../../src/api/schemas';
import { EnOffer } from '../../src/components/en-offer';
import { expect, test } from '../../src/fixtures';
import { readStorage } from '../../src/helpers/storage';

const firstSqlChapter = (catalog: Catalog): string =>
  catalog.chapters.filter((c) => c.topicId === 'sql').sort((a, b) => a.order - b.order)[0]!.id;

test.describe('GEN-18 Available in English offer: a new English-browser visitor', () => {
  test.use({ locale: 'en-US', visitor: 'fresh' });

  test(
    'a new English-browser guest sees the strip, it stays unanswered, nothing switches',
    { tag: ['@REQ-GEN-18'] },
    async ({ page, catalog, kb, shell, enOffer }) => {
      const chapterId = firstSqlChapter(catalog);
      const url = new RegExp(`(?<!/en)/kb/sql/${chapterId}$`);

      // 1. Open kb/sql/<first chapter>: the strip shows, nothing switches, the offer is stored as open
      await kb.gotoChapter('sql', chapterId);
      await expect(enOffer.strip).toBeVisible();
      await shell.expectLanguage('uk');
      await expect(page).toHaveURL(url);
      await expect.poll(() => readStorage(page, EnOffer.KEY)).toBe('open');

      // 2. Reload: the strip is there again, language and URL unchanged
      await page.reload();
      await expect(enOffer.strip).toBeVisible();
      await shell.expectLanguage('uk');
      await expect(page).toHaveURL(url);
    },
  );

  test(
    'Switch opens the same page under /en/ and answers the offer',
    { tag: ['@REQ-GEN-18'] },
    async ({ page, catalog, kb, shell, enOffer }) => {
      const chapterId = firstSqlChapter(catalog);

      // 1. Open kb/sql/<chapter>: Switch points to the same page under /en/
      await kb.gotoChapter('sql', chapterId);
      await expect(enOffer.switch).toHaveAttribute('href', `/en/kb/sql/${chapterId}`);

      // 2. Click Switch
      await enOffer.switch.click();
      await expect(page).toHaveURL(new RegExp(`/en/kb/sql/${chapterId}$`));
      await shell.expectLanguage('en');
      await expect(enOffer.strip).toHaveCount(0);
      await expect.poll(() => readStorage(page, EnOffer.KEY)).toBe('closed');

      // 3. Switch back to Ukrainian in the top bar: the offer does not come back
      await shell.switchLanguage('uk');
      await expect(enOffer.strip).toHaveCount(0);
    },
  );

  test(
    'the cross closes the strip for good',
    { tag: ['@REQ-GEN-18'] },
    async ({ page, shell, enOffer }) => {
      // 1. Open dash
      await page.goto('dash');
      await expect(enOffer.close).toBeVisible();

      // 2. Click the cross
      await enOffer.close.click();
      await expect(enOffer.strip).toHaveCount(0);
      await shell.expectLanguage('uk');
      await expect.poll(() => readStorage(page, EnOffer.KEY)).toBe('closed');

      // 3. Reload and wait for the shell
      await page.reload();
      await expect(shell.sidebar).toBeVisible();
      await expect(enOffer.strip).toHaveCount(0);
    },
  );

  test(
    'a browser that lists uk anywhere never sees the strip',
    { tag: ['@REQ-GEN-18'] },
    async ({ page, shell, enOffer }) => {
      // 1. navigator.languages is ['en-US', 'uk-UA']; open dash
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'languages', { get: () => ['en-US', 'uk-UA'] });
      });
      await page.goto('dash');
      expect(await page.evaluate(() => navigator.languages)).toEqual(['en-US', 'uk-UA']);
      await expect(shell.sidebar).toBeVisible();
      await expect(enOffer.strip).toHaveCount(0);
    },
  );

  test(
    'an /en/ page never offers English',
    { tag: ['@REQ-GEN-18'] },
    async ({ page, shell, enOffer }) => {
      // 1. Open en/dash: English, no strip, nothing stored
      await page.goto('en/dash');
      await expect(shell.sidebar).toBeVisible();
      await shell.expectLanguage('en');
      await expect(enOffer.strip).toHaveCount(0);
      expect(await readStorage(page, EnOffer.KEY)).toBeNull();
    },
  );
});

test.describe('GEN-18 Available in English offer: a returning visitor', () => {
  test.use({ locale: 'en-US' });

  test(
    'a returning visitor never sees the strip',
    { tag: ['@REQ-GEN-18'] },
    async ({ page, shell, enOffer }) => {
      // 1. Open dash with the default returning visitor
      await page.goto('dash');
      await expect(shell.sidebar).toBeVisible();
      await shell.expectLanguage('uk');
      await expect(enOffer.strip).toHaveCount(0);
    },
  );
});
