import type { Locator, Page } from '@playwright/test';
import { byTestId } from '../helpers/locators';

/** `/projects`: the owner's projects as interview questions and answers; nobody else gets the text. */
export class ProjectsPage {
  readonly root: Locator;
  /** Guest prompt and its link; `forbidden` is the alert for a signed-in non-admin. */
  readonly signIn: Locator;
  readonly signInLink: Locator;
  readonly forbidden: Locator;
  /** One `details` per project, `data-key` = its id; the first one is open. */
  readonly cards: Locator;
  readonly questions: Locator;

  constructor(readonly page: Page) {
    this.root = page.getByTestId('projects-page');
    this.signIn = page.getByTestId('projects-signin');
    this.signInLink = page.getByTestId('projects-signin-link');
    this.forbidden = page.getByTestId('projects-forbidden');
    this.cards = page.getByTestId('project-card');
    this.questions = page.getByTestId('project-question');
  }

  async goto(prefix: '' | 'en/' = ''): Promise<void> {
    await this.page.goto(`${prefix}projects`);
  }

  /** Question ids repeat between projects, so a question is looked up inside its card. */
  card(projectId: string) {
    const root = byTestId(this.page, 'project-card', projectId);
    return {
      root,
      /** The native disclosure control of `details`; it has no test id. */
      toggle: root.locator('summary'),
      question: (id: string) => byTestId(root, 'project-question', id),
    };
  }
}
