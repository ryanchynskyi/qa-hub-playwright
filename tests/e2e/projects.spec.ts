// spec: specs/phase3-social.md
// seed: tests/seed.spec.ts
import { Shell } from '../../src/components/shell';
import { expect, test } from '../../src/fixtures';
import { attrs } from '../../src/helpers/locators';
import { ProjectsPage } from '../../src/pages/projects-page';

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
      // A count, not the texts: a failure must not print them.
      const leaked = owned
        .flatMap((p) => [p.summary, ...p.questions.flatMap((q) => [q.question, q.answer])])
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
          await expect(shown).toContainText(q.question);
          await expect(shown).toContainText(q.answer);
        }
      }

      // 3. The English page
      const project = en[0]!;
      const q = project.questions[0]!;
      const first = projects.card(project.id).question(q.id);
      await projects.goto('en/');
      await shell.expectLanguage('en');
      await expect(first).toContainText(q.question);
      await expect(first).toContainText(q.answer);

      // 4. Reload
      await adminPage.reload();
      await expect(adminPage).toHaveURL(/\/en\/projects$/);
      await expect(first).toBeVisible();
      await expect(first).toContainText(q.question);
    },
  );
});
