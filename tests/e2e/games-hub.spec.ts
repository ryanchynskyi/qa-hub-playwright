// spec: specs/phase2-games.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { CYRILLIC } from '../../src/helpers/data';

const KEYS = ['bughunt', 'codereview', 'sql'];

test.describe('Games hub', () => {
  test(
    'each hub card leads to its game',
    { tag: ['@REQ-GAME-01'] },
    async ({ page, games, bugHunt, codeReview, sql }) => {
      // 1. Fresh guest. Open /games
      await games.goto();
      await expect.poll(async () => (await games.cardBoxes()).map((c) => c.key)).toEqual(KEYS);

      // 2. Click games-open[data-key=bughunt]
      await games.openLink('bughunt').click();
      await expect(page).toHaveURL(/\/bug$/);
      await expect(bugHunt.list).toBeVisible();

      // 3. Open /games again and click games-open[data-key=codereview]
      await games.goto();
      await games.openLink('codereview').click();
      await expect(page).toHaveURL(/\/pr$/);
      await expect(codeReview.list).toBeVisible();

      // 4. Open /games again and click games-open[data-key=sql]
      await games.goto();
      await games.openLink('sql').click();
      await expect(page).toHaveURL(/\/sql$/);
      await expect(sql.list).toBeVisible();
    },
  );

  test(
    'the rail entry opens the hub and drops its «нове» tag for good',
    { tag: ['@REQ-GAME-01'] },
    async ({ page, games, shell }) => {
      const entry = shell.link('games');

      // 1. Fresh guest. Open /dash on desktop
      await page.goto('dash');
      await expect(entry).toContainText('нове');

      // 2. shell.open('games')
      await shell.open('games');
      await expect(page).toHaveURL(/\/games$/);
      await expect(games.root).toBeVisible();
      await expect(entry).not.toContainText('нове');

      // 3. Open /dash with a full page load
      await page.goto('dash');
      await expect(entry).toBeVisible();
      await expect(entry).not.toContainText('нове');
    },
  );

  test.describe('on a phone', () => {
    test.use({ device: 'phone', viewport: { width: 390, height: 800 } });

    test(
      'the hub is reached from the «Ще» sheet',
      { tag: ['@REQ-GAME-01'] },
      async ({ page, games, shell }) => {
        // 1. Fresh guest, open /dash
        await page.goto('dash');
        await expect(shell.tabbar).toBeVisible();
        await expect(shell.link('games')).toBeHidden();

        // 2. Open the «Ще» sheet and click nav-games in it
        await shell.openMoreSheet();
        await expect(shell.link('games')).toBeVisible();
        await shell.link('games').click();
        await expect(page).toHaveURL(/\/games$/);
        await expect(games.root).toBeVisible();
      },
    );
  });

  test(
    'three columns from 1100 px, one under another at 1099 px',
    { tag: ['@REQ-GAME-01'] },
    async ({ page, games }) => {
      const layout = async () => {
        const boxes = await games.cardBoxes();
        const distinct = (values: number[]) => new Set(values).size;
        const increasing = (values: number[]) =>
          values.every((v, i) => i === 0 || v > values[i - 1]!);
        const xs = boxes.map((b) => b.x);
        const ys = boxes.map((b) => b.y);
        return {
          keys: boxes.map((b) => b.key),
          columns: distinct(xs),
          rows: distinct(ys),
          xIncreasing: increasing(xs),
          yIncreasing: increasing(ys),
        };
      };

      // 1. Set the viewport to 1100x800, open /games, read games.cardBoxes()
      await page.setViewportSize({ width: 1100, height: 800 });
      await games.goto();
      await expect
        .poll(layout)
        .toEqual({ keys: KEYS, columns: 3, rows: 1, xIncreasing: true, yIncreasing: false });

      // 2. Set the viewport to 1099x800 and poll games.cardBoxes()
      await page.setViewportSize({ width: 1099, height: 800 });
      await expect
        .poll(layout)
        .toEqual({ keys: KEYS, columns: 1, rows: 3, xIncreasing: false, yIncreasing: true });
    },
  );

  test.describe('English site', () => {
    test.use({ lang: 'en' });

    test(
      'the rail entry opens the English hub, and each card its game in English',
      { tag: ['@REQ-GAME-01'] },
      async ({ page, games, shell, bugHunt, codeReview, sql }) => {
        // 1. Open /en/dash on desktop and click nav-games
        await page.goto('en/dash');
        await expect(shell.link('games')).toBeVisible();
        await shell.open('games');
        await expect(page).toHaveURL(/\/en\/games$/);
        await expect.poll(async () => (await games.cardBoxes()).map((c) => c.key)).toEqual(KEYS);
        await expect(games.root).not.toHaveText(CYRILLIC);

        // 2. Click games-open[data-key=bughunt]
        await games.openLink('bughunt').click();
        await expect(page).toHaveURL(/\/en\/bug$/);
        await expect(bugHunt.list).toBeVisible();
        await expect(bugHunt.list).not.toHaveText(CYRILLIC);

        // 3. Open /en/games again and click games-open[data-key=codereview]
        await page.goto('en/games');
        await games.openLink('codereview').click();
        await expect(page).toHaveURL(/\/en\/pr$/);
        await expect(codeReview.list).toBeVisible();
        await expect(codeReview.list).not.toHaveText(CYRILLIC);

        // 4. Open /en/games again and click games-open[data-key=sql]
        await page.goto('en/games');
        await games.openLink('sql').click();
        await expect(page).toHaveURL(/\/en\/sql$/);
        await expect(sql.list).toBeVisible();
      },
    );

    test(
      'a level opens by its English URL on an English brief',
      { tag: ['@REQ-GAME-01'] },
      async ({ page, bugHunt, codeReview }) => {
        // 1. Open /en/bug/signup-form
        await page.goto('en/bug/signup-form');
        await expect(bugHunt.brief).toBeVisible();
        await expect(bugHunt.brief).not.toHaveText(CYRILLIC);
        await expect(page).toHaveURL(/\/en\/bug\/signup-form$/);

        // 2. Open /en/pr/1
        await page.goto('en/pr/1');
        await expect(codeReview.brief).toBeVisible();
        await expect(codeReview.brief).not.toHaveText(CYRILLIC);
        await expect(page).toHaveURL(/\/en\/pr\/1$/);
      },
    );

    test.describe('on a phone', () => {
      test.use({ device: 'phone', viewport: { width: 390, height: 800 } });

      test(
        'the English hub is reached from the «More» sheet',
        { tag: ['@REQ-GAME-01'] },
        async ({ page, games, shell }) => {
          // 1. Open /en/dash, then the «More» sheet, and click nav-games in it
          await page.goto('en/dash');
          await shell.openMoreSheet();
          await expect(shell.link('games')).toBeVisible();
          await shell.link('games').click();
          await expect(page).toHaveURL(/\/en\/games$/);
          await expect(games.root).toBeVisible();
        },
      );
    });
  });
});
