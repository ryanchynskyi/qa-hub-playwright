// spec: specs/phase3-social.md
// seed: tests/seed.spec.ts
import type { Locator } from '@playwright/test';
import { Shell } from '../../src/components/shell';
import { expect, test } from '../../src/fixtures';
import { attrs } from '../../src/helpers/locators';
import { ProjectsPage } from '../../src/pages/projects-page';

// The owner's project texts are private and CI reports are public: a failure keeps no trace or screenshot.
test.use({ trace: 'off', screenshot: 'off' });

/**
 * Whether `el` shows `text`, spaces collapsed as in `toContainText`. A boolean for `expect.poll`:
 * a failure must not print the owner's private text.
 */
const shows = (el: Locator, text: string) => async () => {
  const squash = (s: string) => s.replace(/\s+/g, ' ').trim();
  return squash((await el.textContent()) ?? '').includes(squash(text));
};

test.describe('ADM-10: /projects', () => {
  test(
    'a guest is asked to sign in and has no Projects link',
    { tag: ['@REQ-ADM-10'] },
    async ({ page, projects, shell }) => {
      // 1. Guest opens /projects
      await projects.goto();
      await expect(projects.signIn).toBeVisible();
      await expect(projects.signInLink).toBeVisible();
      await expect(projects.cards).toHaveCount(0);
      await expect(shell.link('projects')).toHaveCount(0);

      // 2. Click the sign-in link
      await projects.signInLink.click();
      await expect(page).toHaveURL(
        (url) => url.pathname === '/login' && url.searchParams.get('next') === '/projects',
      );
    },
  );

  test(
    'a regular account is refused and sees no project text',
    { tag: ['@REQ-ADM-10'] },
    async ({ authedPage, api, adminToken, projects, shell }) => {
      // 1. The owner's texts from the API; the account opens /projects
      const owned = await api.adminProjects(adminToken);
      expect(owned.length).toBeGreaterThan(0);
      await projects.goto();
      await expect(projects.forbidden).toBeVisible();

      // 2. Nothing of the projects is on the page
      await expect(projects.cards).toHaveCount(0);
      await expect(projects.questions).toHaveCount(0);
      const shown = (await authedPage.evaluate(() => document.body.textContent)) ?? '';
      // A project named like the app itself (the page title) is public by design.
      const title = await authedPage.title();
      // A count, not the texts: a failure must not print them.
      const leaked = owned
        .flatMap((p) => [
          ...(title.includes(p.name) ? [] : [p.name]),
          p.role,
          p.summary,
          ...p.questions.flatMap((q) => [q.question, q.answer]),
        ])
        .filter((text) => shown.includes(text)).length;
      expect(leaked).toBe(0);
      await expect(shell.link('projects')).toHaveCount(0);
    },
  );

  test(
    'the owner gets the link and every question with its answer, in both languages, after a reload too',
    { tag: ['@REQ-ADM-10'] },
    async ({ api, adminToken, adminPage, device }) => {
      const shell = new Shell(adminPage, device);
      const projects = new ProjectsPage(adminPage);

      // 1. Follow the Projects link: a card per project, only the first one open
      const uk = await api.adminProjects(adminToken);
      const en = await api.adminProjects(adminToken, 'en');
      await expect(shell.link('projects')).toBeVisible();
      await shell.link('projects').click();
      await expect(projects.root).toBeVisible();
      await expect.poll(() => attrs(projects.cards, 'data-key')).toEqual(uk.map((p) => p.id));
      await expect
        .poll(() => projects.cards.evaluateAll((all) => all.map((c) => c.hasAttribute('open'))))
        .toEqual(uk.map((_, i) => i === 0));

      // 2. Open the other cards and read every question
      for (const project of uk.slice(1)) await projects.card(project.id).toggle.click();
      for (const project of uk) {
        for (const q of project.questions) {
          const shown = projects.card(project.id).question(q.id);
          await expect(shown).toBeVisible();
          await expect.poll(shows(shown, q.question), `${project.id}/${q.id}`).toBe(true);
          await expect.poll(shows(shown, q.answer), `${project.id}/${q.id}`).toBe(true);
        }
      }
      // A reload keeps the page
      await adminPage.reload();
      await expect(adminPage).toHaveURL(/\/projects\/?$/);
      await expect.poll(() => attrs(projects.cards, 'data-key')).toEqual(uk.map((p) => p.id));

      // 3. The English page
      const project = en[0]!;
      const q = project.questions[0]!;
      const first = projects.card(project.id).question(q.id);
      await projects.goto('en/');
      await shell.expectLanguage('en');
      await expect.poll(shows(first, q.question), `${project.id}/${q.id}`).toBe(true);
      await expect.poll(shows(first, q.answer), `${project.id}/${q.id}`).toBe(true);

      // 4. Reload
      await adminPage.reload();
      await expect(adminPage).toHaveURL(/\/en\/projects$/);
      await expect(first).toBeVisible();
      await expect.poll(shows(first, q.question), `${project.id}/${q.id}`).toBe(true);
    },
  );
});
