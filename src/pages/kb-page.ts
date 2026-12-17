import { expect, type Locator, type Page } from '@playwright/test';
import type { Lang } from '../api/schemas';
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

  /** Wider than 900 px: topics (the first six and the current one) with their chapters. */
  readonly sidebar: Locator;
  readonly topics: Locator;
  /** Unfolds the other topics: their number in `data-value`. */
  readonly topicsMore: Locator;

  /** 900 px and narrower: the strip over a chapter (back, «Розділ N з M», search). */
  readonly back: Locator;
  readonly chapterSelect: Locator;
  readonly searchOpen: Locator;
  /** The strip while a search is on. */
  readonly searchBack: Locator;

  /** The sheet of `chapterSelect`: an accordion of topics; `data-view` topics or search. */
  readonly picker: Locator;
  readonly pickerClose: Locator;
  readonly pickerSearch: Locator;
  readonly pickerEmpty: Locator;
  readonly pickerTopics: Locator;
  /** The chapters of the open topic, or the ones the filter found. */
  readonly pickerChapters: Locator;

  readonly searchClear: Locator;
  readonly searchCount: Locator;
  /** Topics and chapters found by name, above the articles. */
  readonly sectionHits: Locator;
  /** «Усі розділи» of an empty search. */
  readonly searchAll: Locator;

  readonly chapterTitle: Locator;
  readonly articleCount: Locator;
  /** Questions of the chapter: last answered right in `data-value`, all in `data-total`. */
  readonly testsStat: Locator;
  readonly quizMetaLink: Locator;
  readonly endCard: Locator;
  readonly quizLink: Locator;
  readonly recallLink: Locator;
  readonly prevChapter: Locator;
  readonly nextChapter: Locator;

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

    this.sidebar = page.getByTestId('kb-sidebar');
    this.topics = this.sidebar.getByTestId('kb-topic');
    this.topicsMore = page.getByTestId('kb-topics-more');

    this.back = page.getByTestId('kb-back');
    this.chapterSelect = page.getByTestId('kb-chapter-select');
    this.searchOpen = page.getByTestId('kb-search-open');
    this.searchBack = page.getByTestId('kb-search-back');

    this.picker = page.getByTestId('kb-picker-sheet');
    this.pickerClose = page.getByTestId('kb-picker-close');
    this.pickerSearch = page.getByTestId('kb-picker-search');
    this.pickerEmpty = page.getByTestId('kb-picker-empty');
    this.pickerTopics = page.getByTestId('kb-picker-topic');
    this.pickerChapters = page.getByTestId('kb-picker-chapter');

    this.searchClear = page.getByTestId('kb-search-clear');
    this.searchCount = page.getByTestId('search-count');
    this.sectionHits = page.getByTestId('search-section-hit');
    this.searchAll = page.getByTestId('kb-search-all');

    this.chapterTitle = page.getByTestId('kb-chapter-title');
    this.articleCount = page.getByTestId('kb-article-count');
    this.testsStat = page.getByTestId('kb-chapter-tests-stat');
    this.quizMetaLink = page.getByTestId('kb-chapter-quiz-link');
    this.endCard = page.getByTestId('kb-end-card');
    this.quizLink = page.getByTestId('kb-chapter-quiz');
    this.recallLink = page.getByTestId('kb-chapter-recall');
    this.prevChapter = page.getByTestId('kb-prev');
    this.nextChapter = page.getByTestId('kb-next');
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
  async gotoChapter(
    topicId: string,
    chapterId: string,
    articleIndex?: number,
    lang: Lang = 'uk',
  ): Promise<void> {
    const deep = articleIndex === undefined ? '' : `/${articleIndex}`;
    const prefix = lang === 'en' ? 'en/' : '';
    await this.page.goto(`${prefix}kb/${topicId}/${chapterId}${deep}`);
    await expect(this.chapter).toHaveAttribute('data-key', chapterId);
  }

  /** Links of the sidebar to the chapters of a topic; a folded topic keeps them hidden. */
  chapterLinks(topicId: string): Locator {
    return byTestId(this.sidebar, 'kb-topic', topicId).getByTestId('kb-chapter-link');
  }

  /** `aria-current=page` on the open chapter. */
  chapterLink(chapterId: string): Locator {
    return byTestId(this.sidebar, 'kb-chapter-link', chapterId);
  }

  pickerTopic(topicId: string): Locator {
    return byTestId(this.picker, 'kb-picker-topic', topicId);
  }

  pickerChapter(chapterId: string): Locator {
    return byTestId(this.picker, 'kb-picker-chapter', chapterId);
  }

  searchHit(articleId: string): Locator {
    return byTestId(this.page, 'search-hit', articleId);
  }

  sectionHit(id: string): Locator {
    return byTestId(this.page, 'search-section-hit', id);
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
