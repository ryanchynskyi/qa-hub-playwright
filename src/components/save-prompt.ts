import type { Locator, Page } from '@playwright/test';
import { byTestId } from '../helpers/locators';

/** «Save your progress»: what guests see where they would lose it. Accounts never do. */
export class SavePrompt {
  /** Under the score of a quiz: `data-value` = answers on record; it cannot be closed. */
  readonly quiz: Locator;
  readonly quizGoogle: Locator;
  /** Takes the place of `quizGoogle` when the API has no Google provider. */
  readonly quizRegister: Locator;
  /** The app has an id for it but never renders it. */
  readonly quizClose: Locator;
  /** The register link in the note under a first run's results, which have no `quiz` block. */
  readonly firstRunRegister: Locator;
  /** The home's quiet row; the streak box replaces it. */
  readonly guestRow: Locator;
  readonly guestRowRegister: Locator;
  readonly login: Locator;
  readonly register: Locator;
  readonly google: Locator;

  constructor(readonly page: Page) {
    this.quiz = page.getByTestId('quiz-save-prompt');
    this.quizGoogle = page.getByTestId('quiz-save-google');
    this.quizRegister = page.getByTestId('quiz-save-register');
    this.quizClose = page.getByTestId('quiz-save-close');
    this.firstRunRegister = page.getByTestId('quiz-result-register');
    this.guestRow = page.getByTestId('guest-save-row');
    this.guestRowRegister = page.getByTestId('guest-save-register');
    this.login = page.getByTestId('save-prompt-login');
    this.register = page.getByTestId('save-prompt-register');
    this.google = page.getByTestId('save-prompt-google');
  }

  /** The box on the dashboard (`streak`) or after a Recall session; the board's is `guestCta`. */
  box(place: 'streak' | 'recall'): Locator {
    return byTestId(this.page, 'save-prompt', place);
  }

  /** × of the box in that place; it stays closed there for good. */
  close(place: 'streak' | 'recall' | 'leaderboard'): Locator {
    return byTestId(this.page, 'save-prompt-close', place);
  }
}
