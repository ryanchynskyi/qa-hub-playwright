import { expect, type Locator, type Page } from '@playwright/test';
import { byTestId } from '../helpers/locators';

/** Knowledge base, `/kb/:topicId/:chapterId`. Showing an article counts as reading it (+2 XP once);
 * a chapter opens with its first article shown. */
export class KbPage {
  /** `/kb` itself is the home (`home`); chapter pages have `root` (`kb`). */
  readonly home: Locator;
  readonly root: Locator;
  readonly search: Locator;
  readonly searchResults: Locator;
  readonly searchHits: Locator;
  readonly searchEmpty: Locator;
  readonly chapter: Locator;
  readonly articles: Locator;
  /** The articles on screen: one, or all of them after `toggleAll`. */
  readonly openArticles: Locator;
  /** The article switcher; a chapter with one article has none. */
  readonly switcher: Locator;
  readonly toggleAll: Locator;

  constructor(readonly page: Page) {
    this.home = page.getByTestId('kb-home');
    this.root = page.getByTestId('kb');
    this.search = page.getByTestId('kb-search');
    this.searchResults = page.getByTestId('search-results');
    this.searchHits = page.getByTestId('search-hit');
    this.searchEmpty = page.getByTestId('search-empty');
    this.chapter = page.getByTestId('chapter');
    this.articles = this.chapter.getByTestId('kb-article');
    this.openArticles = this.chapter.locator('[data-testid="kb-article"][data-state="open"]');
    this.switcher = page.getByTestId('kb-switch');
    this.toggleAll = page.getByTestId('kb-toggle-all');
  }

  /** `/kb/<topic>` redirects to its first chapter. */
  async gotoTopic(topicId: string): Promise<void> {
    await this.page.goto(`kb/${topicId}`);
    await expect(this.chapter).toHaveAttribute('data-topic', topicId);
  }

  /** Ids (`<chapterId>:<index>`) of the open chapter's articles, in order. */
  async articleIds(): Promise<string[]> {
    return this.articles.evaluateAll((els) => els.map((el) => el.getAttribute('data-key') ?? ''));
  }

  article(articleId: string): Locator {
    return byTestId(this.chapter, 'kb-article', articleId);
  }

  /** A chapter, or its article by a 0-based index (the deep link). */
  async gotoChapter(topicId: string, chapterId: string, articleIndex?: number): Promise<void> {
    const deep = articleIndex === undefined ? '' : `/${articleIndex}`;
    await this.page.goto(`kb/${topicId}/${chapterId}${deep}`);
    await expect(this.chapter).toHaveAttribute('data-key', chapterId);
  }

  /** The article's button in the switcher; `aria-pressed` on the shown one. */
  pick(articleId: string): Locator {
    return byTestId(this.page, 'kb-article-pick', articleId);
  }

  /** «Наступна» at the end of an article; the last one has none. */
  nextIn(articleId: string): Locator {
    return this.article(articleId).getByTestId('kb-article-next');
  }

  /** «Згорнути» of an article while all are shown: leaves only this one open. */
  collapseIn(articleId: string): Locator {
    return this.article(articleId).getByTestId('kb-article-collapse');
  }

  /** Switches to the article; one is shown at a time, the others stay hidden in the DOM. */
  async showArticle(articleId: string): Promise<void> {
    await this.pick(articleId).click();
    await expect(this.article(articleId)).toHaveAttribute('data-state', 'open');
  }
}
