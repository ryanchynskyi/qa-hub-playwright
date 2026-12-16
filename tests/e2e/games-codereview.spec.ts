// spec: specs/phase2-games.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { cleanLine, wrongKind, wrongSeverity } from '../../src/helpers/games';
import { attrs } from '../../src/helpers/locators';

test.describe("«Рев'ю PR»", () => {
  test(
    'the brief of PR 1 lists files and the problem count but not the problems; a slug link moves to /pr/1',
    { tag: ['@REQ-GAME-03'] },
    async ({ page, codeReview, shell }) => {
      // 1. Hard-load /pr/1; take L = the level with n === 1
      const level = await codeReview.openBrief();
      await expect(codeReview.briefFiles).toHaveAttribute('data-value', String(level.files.length));
      for (const { path } of level.files) await expect(codeReview.briefFile(path)).toBeVisible();
      await expect(codeReview.briefCount).toHaveAttribute(
        'data-value',
        String(level.issues.length),
      );

      // 2. Read the brief
      for (const { title } of level.issues) await expect(codeReview.brief).not.toContainText(title);
      await expect(shell.sidebar).toHaveCount(0);
      await expect(shell.a11yFab).toHaveCount(0);

      // 3. Open /pr/<L.id> (the slug)
      await page.goto(`pr/${level.id}`);
      await expect(page).toHaveURL(/\/pr\/1$/);
      await expect(codeReview.brief).toBeVisible();
    },
  );

  test(
    'a correct report adds the review card under the line; the next one scores by combo without the severity bonus',
    { tag: ['@REQ-GAME-03'] },
    async ({ codeReview }) => {
      // 1. Start PR 1
      const level = await codeReview.startLevel();
      await expect(codeReview.score).toHaveAttribute('data-value', '0');
      await expect(codeReview.cards).toHaveCount(0);
      await expect(codeReview.foundLines).toHaveCount(0);

      // 2. Report I1 on I1.file, I1.lines[0] with I1.kind and I1.severity
      const first = level.issues[0]!;
      await codeReview.reportIssue(level, 0);
      await expect(codeReview.score).toHaveAttribute('data-value', '125');
      await expect(codeReview.found).toHaveAttribute('data-value', '1');
      await expect(codeReview.toast).toHaveAttribute('data-state', 'found');
      await expect(codeReview.combo).toBeVisible();
      await expect(codeReview.line(first.file, first.lines[0]!)).toHaveAttribute(
        'data-state',
        'found',
      );

      // 3. Read card(I1.id), with I1.file still open
      await expect(codeReview.card(first.id)).toContainText(first.title);
      await expect(codeReview.card(first.id)).toContainText(first.explain);
      await expect(codeReview.cardDiff(first.id)).toBeVisible();
      await expect(codeReview.cardKb(first.id)).toHaveAttribute('href', first.kb!.href);
      await codeReview.expectCardUnderLine(first.id, first.file, Math.max(...first.lines));

      // 4. Report I2 on its file and first line with I2.kind and wrongSeverity(I2)
      const second = level.issues[1]!;
      await codeReview.report(second.file, second.lines[0]!, second.kind, wrongSeverity(second));
      await expect(codeReview.score).toHaveAttribute('data-value', '325');
      await expect(codeReview.found).toHaveAttribute('data-value', '2');
      // I1 is fixed by deleting its line, so only I2 shows the «+» lines of the diff
      expect(second.fix, 'I2 has a fix').not.toBe('');
      for (const text of second.fix.split('\n'))
        await expect(codeReview.cardDiff(second.id)).toContainText(text.trim());
    },
  );

  test(
    'on desktop a shift-widened range hits the problem when only one of its lines is planted',
    { tag: ['@REQ-GAME-03'] },
    async ({ codeReview }) => {
      // 1. Start PR 1. Select the clean line above I1, then shift-click I1's line
      const level = await codeReview.startLevel();
      const issue = level.issues[0]!;
      expect(issue.lines, 'I1 is a one-line problem').toHaveLength(1);
      const n = issue.lines[0]!;
      expect(
        level.issues.some((i) => i.file === issue.file && i.lines.includes(n - 1)),
        'the line above I1 is in no problem',
      ).toBe(false);
      await codeReview.selectLine(issue.file, n - 1);
      await codeReview.lineNumber(issue.file, n).click({ modifiers: ['Shift'] });
      await expect(codeReview.line(issue.file, n - 1)).toHaveAttribute('data-state', 'selected');
      await expect(codeReview.line(issue.file, n)).toHaveAttribute('data-state', 'selected');

      // 2. Click cr-comment
      await codeReview.comment.click();
      await expect(codeReview.sheetTitle).toHaveAttribute('data-value', `${n - 1}-${n}`);

      // 3. Pick I1.kind and I1.severity, click cr-submit
      await codeReview.send(issue.kind, issue.severity);
      await expect(codeReview.score).toHaveAttribute('data-value', '125');
      await expect(codeReview.card(issue.id)).toBeVisible();
    },
  );

  test.describe('phone', () => {
    test.use({ device: 'phone', viewport: { width: 390, height: 800 } });

    test(
      'on a phone the dock widens the range up, and down to the planted line',
      { tag: ['@REQ-GAME-03'] },
      async ({ codeReview }) => {
        // 1. Start PR 1; click the line below I1, then cr-extend-up
        const level = await codeReview.startLevel();
        const issue = level.issues[0]!;
        const n = issue.lines[0]!;
        expect(issue.file, 'I1 is in the file open first').toBe(level.files[0]!.path);
        await expect(codeReview.play).toHaveAttribute('data-state', 'phone');
        await codeReview.line(issue.file, n + 1).click();
        await expect(codeReview.dockLines).toHaveAttribute('data-value', `${n + 1}-${n + 1}`);
        await codeReview.extendUp.click();
        await expect(codeReview.dockLines).toHaveAttribute('data-value', `${n}-${n + 1}`);

        // 2. Click the clean line above I1
        expect(
          level.issues.some((i) => i.file === issue.file && i.lines.includes(n - 1)),
          'the line above I1 is in no problem',
        ).toBe(false);
        await codeReview.line(issue.file, n - 1).click();
        await expect(codeReview.dockLines).toHaveAttribute('data-value', `${n - 1}-${n - 1}`);

        // 3. Click cr-extend-down
        await codeReview.extendDown.click();
        await expect(codeReview.dockLines).toHaveAttribute('data-value', `${n - 1}-${n}`);

        // 4. Click cr-report, pick I1.kind and I1.severity, click cr-submit
        await codeReview.dockReport.click();
        await codeReview.send(issue.kind, issue.severity);
        await expect(codeReview.score).toHaveAttribute('data-value', '125');
        await expect(codeReview.card(issue.id)).toBeVisible();
      },
    );
  });

  test(
    'a clean line and a wrong kind each cost 25, and a false report breaks the combo',
    { tag: ['@REQ-GAME-03'] },
    async ({ codeReview }) => {
      // 1. Start PR 1, report I1 correctly
      const level = await codeReview.startLevel();
      await codeReview.reportIssue(level, 0);
      await expect(codeReview.score).toHaveAttribute('data-value', '125');
      await expect(codeReview.combo).toBeVisible();

      // 2. Report I2's file and first line with wrongKind(I2)
      const issue = level.issues[1]!;
      await codeReview.selectLine(issue.file, issue.lines[0]!);
      await codeReview.comment.click();
      await expect(codeReview.sheet).toBeVisible();
      await codeReview.send(
        wrongKind(issue, await attrs(codeReview.kinds, 'data-key')),
        issue.severity,
      );
      await expect(codeReview.score).toHaveAttribute('data-value', '100');
      await expect(codeReview.toast).toHaveAttribute('data-state', 'false');
      await expect(codeReview.found).toHaveAttribute('data-value', '1');
      await expect(codeReview.combo).toHaveCount(0);

      // 3. Report cleanLine(L) with any kind
      const clean = cleanLine(level);
      await codeReview.report(clean.file, clean.line, issue.kind, issue.severity);
      await expect(codeReview.score).toHaveAttribute('data-value', '75');
      await expect(codeReview.toast).toHaveAttribute('data-state', 'false');

      // 4. Report I2 correctly
      await codeReview.reportIssue(level, 1);
      await expect(codeReview.score).toHaveAttribute('data-value', '200');
    },
  );

  test(
    'a hint costs 50 and names the first problem not found yet',
    { tag: ['@REQ-GAME-03'] },
    async ({ codeReview }) => {
      // 1. Start PR 1, report I1 correctly
      const level = await codeReview.startLevel();
      await codeReview.reportIssue(level, 0);
      await expect(codeReview.score).toHaveAttribute('data-value', '125');

      // 2. Click cr-hint
      await codeReview.hint.click();
      await expect(codeReview.score).toHaveAttribute('data-value', '75');
      await expect(codeReview.toast).toHaveAttribute('data-state', 'hint');
      await expect(codeReview.toast).toContainText(level.issues[1]!.hint);
      await expect(codeReview.toast).not.toContainText(level.issues[0]!.hint);
    },
  );

  test(
    'the 2:00 timer turns low at 19 s and ends the level at 0, with found and missed problems and a score not below 0',
    { tag: ['@REQ-GAME-03'] },
    async ({ page, codeReview }) => {
      // 1. codeReview.startFrozen(), report I1 correctly, click cr-hint three times
      const level = await codeReview.startFrozen();
      await expect(codeReview.timer).toHaveAttribute('data-value', '120');
      await expect(codeReview.timer).toHaveAttribute('data-state', 'ok');
      await codeReview.reportIssue(level, 0);
      await expect(codeReview.score).toHaveAttribute('data-value', '125');
      for (const score of ['75', '25', '-25']) {
        await codeReview.hint.click();
        await expect(codeReview.score).toHaveAttribute('data-value', score);
      }

      // 2. page.clock.runFor(100_000)
      await page.clock.runFor(100_000);
      await expect(codeReview.timer).toHaveAttribute('data-value', '20');
      await expect(codeReview.timer).toHaveAttribute('data-state', 'ok');

      // 3. page.clock.runFor(1_000)
      await page.clock.runFor(1_000);
      await expect(codeReview.timer).toHaveAttribute('data-value', '19');
      await expect(codeReview.timer).toHaveAttribute('data-state', 'low');

      // 4. page.clock.runFor(18_000)
      await page.clock.runFor(18_000);
      await expect(codeReview.timer).toHaveAttribute('data-value', '1');
      await expect(codeReview.play).toBeVisible();

      // 5. page.clock.runFor(1_000)
      await page.clock.runFor(1_000);
      const [first, ...rest] = level.issues.map((i) => i.id);
      await expect(codeReview.result).toHaveAttribute('data-state', 'time');
      await expect(codeReview.resultFound).toHaveAttribute('data-value', '1');
      await expect.poll(() => attrs(codeReview.issues('found'), 'data-key')).toEqual([first]);
      await expect.poll(() => attrs(codeReview.issues('missed'), 'data-key')).toEqual(rest);
      await expect(codeReview.resultScore).toHaveAttribute('data-value', '0');
      await expect(codeReview.breakdown('found')).toContainText('+100');
      await expect(codeReview.breakdown('severity')).toContainText('+25');
      await expect(codeReview.breakdown('hints')).toContainText('−150');
      // no `completedAt`: a timed-out PR is not cleared
      await expect.poll(async () => (await codeReview.saved())?.[level.id]).toEqual({ best: 0 });
    },
  );

  test(
    'finding every problem ends the level at once with +2 per second left',
    { tag: ['@REQ-GAME-03'] },
    async ({ page, codeReview }) => {
      // 1. startFrozen, then page.clock.runFor(30_000)
      const level = await codeReview.startFrozen();
      await page.clock.runFor(30_000);
      await expect(codeReview.timer).toHaveAttribute('data-value', '90');

      // 2. Report every issue but the last, in data order, each with its kind and severity
      const last = level.issues.length - 1;
      for (let i = 0; i < last; i++) await codeReview.reportIssue(level, i);
      await expect(codeReview.found).toHaveAttribute('data-value', String(last));
      await expect(codeReview.play).toBeVisible();

      // 3. Report the last issue correctly
      await codeReview.reportIssue(level, last);
      await expect(codeReview.result).toHaveAttribute('data-state', 'all');
      await expect(codeReview.resultFound).toHaveAttribute('data-value', String(last + 1));
      await expect(codeReview.issues('found')).toHaveCount(last + 1);
      await expect(codeReview.issues('missed')).toHaveCount(0);
      await expect(codeReview.resultScore).toHaveAttribute(
        'data-value',
        String(125 + 225 * last + 180),
      );
      await expect(codeReview.breakdown('found')).toContainText(`+${100 * (last + 1)}`);
      await expect(codeReview.breakdown('combo')).toContainText(`+${100 * last}`);
      await expect(codeReview.breakdown('severity')).toContainText(`+${25 * (last + 1)}`);
      await expect(codeReview.breakdown('time')).toContainText('+180');
    },
  );

  test(
    'a cleared PR is still marked done after a reload, in English too',
    { tag: ['@REQ-GAME-03'] },
    async ({ page, shell, codeReview }) => {
      // 1. Start PR 1 and report every issue correctly
      const level = await codeReview.startLevel();
      for (const i of level.issues.keys()) await codeReview.reportIssue(level, i);
      await expect(codeReview.result).toHaveAttribute('data-state', 'all');
      const best = Number(await codeReview.resultScore.getAttribute('data-value'));
      expect(best).toBeGreaterThan(0);

      // 2. Open /pr with a full page load
      await page.goto('pr');
      await expect(codeReview.level(level.id)).toHaveAttribute('data-state', 'done');
      await expect(codeReview.progress).toHaveAttribute('data-value', '1');
      const saved = await codeReview.saved();
      expect(saved?.[level.id]?.best).toBe(best);
      expect(saved?.[level.id]?.completedAt).toEqual(expect.any(String));

      // 3. Open /en/pr: both languages share the progress
      await page.goto('en/pr');
      await shell.expectLanguage('en');
      await expect(codeReview.level(level.id)).toHaveAttribute('data-state', 'done');
      await expect(codeReview.progress).toHaveAttribute('data-value', '1');
    },
  );

  test(
    '× asks first: stay keeps the run, exit goes to /pr and saves nothing',
    { tag: ['@REQ-GAME-03'] },
    async ({ page, codeReview }) => {
      // 1. Start PR 1, report I1 correctly, click cr-close
      const level = await codeReview.startLevel();
      await codeReview.reportIssue(level, 0);
      await codeReview.close.click();
      await expect(codeReview.closeDialog).toBeVisible();

      // 2. Click cr-close-stay
      await codeReview.stay.click();
      await expect(codeReview.play).toBeVisible();
      await expect(codeReview.closeDialog).toHaveCount(0);
      await expect(codeReview.score).toHaveAttribute('data-value', '125');
      await expect(codeReview.found).toHaveAttribute('data-value', '1');

      // 3. Click cr-close, then cr-close-exit
      await codeReview.close.click();
      await codeReview.exit.click();
      await expect(page).toHaveURL(/\/pr$/);
      await expect(codeReview.level(level.id)).toHaveAttribute('data-state', 'new');
      expect(await codeReview.saved()).toBeNull();
    },
  );
});
