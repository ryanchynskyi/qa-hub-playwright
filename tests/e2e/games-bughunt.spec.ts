// spec: specs/phase2-games.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { wrongKind, wrongSeverity } from '../../src/helpers/games';
import { attrs } from '../../src/helpers/locators';

const ID = 'signup-form';

/** A whole number in a text, not a part of a longer one. */
const number = (n: number) => new RegExp(`(?<!\\d)${n}(?!\\d)`);

test.describe('«Знайди баг»', () => {
  test(
    'level 1 opens by its URL on a full-screen brief',
    { tag: ['@REQ-GAME-02'] },
    async ({ bugHunt, shell }) => {
      // 1. Hard-load /bug/signup-form; take L = the level with n === 1
      const level = await bugHunt.openBrief();
      expect(level.id).toBe(ID);
      await expect(bugHunt.briefSpecLines).toHaveText(level.spec);

      // 2. Read the brief
      await expect(bugHunt.brief).toContainText(number(level.bugs.length));
      await expect(bugHunt.brief).toContainText(number(25));
      await expect(bugHunt.start).toContainText('1:30');
      await expect(shell.sidebar).toHaveCount(0);
      await expect(shell.a11yFab).toHaveCount(0);
    },
  );

  test(
    'a node, a console row, a request and an Elements row all open the report sheet',
    { tag: ['@REQ-GAME-02'] },
    async ({ bugHunt }) => {
      // 1. Start level 1. Open the sheet from L.screen[0]
      const level = await bugHunt.startLevel();
      await bugHunt.openTarget(level, level.screen[0]!.id);
      await expect(bugHunt.sheet).toBeVisible();
      await expect(bugHunt.sheetTarget).toHaveAttribute('data-key', level.screen[0]!.id);
      const kinds = await bugHunt.kinds.all();
      expect(kinds.length, 'kinds in the sheet').toBeGreaterThan(0);
      for (const kind of kinds) await expect(kind).toHaveAttribute('data-state', 'idle');
      await expect(bugHunt.severity('medium')).toHaveAttribute('data-state', 'selected');
      await expect(bugHunt.submit).toBeDisabled();

      // 2. Click bughunt-cancel, then open the sheet from L.console[0]
      await bugHunt.cancel.click();
      await expect(bugHunt.sheet).toHaveCount(0);
      await bugHunt.openTarget(level, level.console[0]!.id);
      await expect(bugHunt.sheetTarget).toHaveAttribute('data-key', level.console[0]!.id);

      // 3. Click bughunt-cancel, then open the sheet from L.network[0]
      await bugHunt.cancel.click();
      await expect(bugHunt.sheet).toHaveCount(0);
      await bugHunt.openTarget(level, level.network[0]!.id);
      await expect(bugHunt.sheetTarget).toHaveAttribute('data-key', level.network[0]!.id);

      // 4. Click bughunt-cancel, then open the sheet from the Elements row of L.screen[1]
      await bugHunt.cancel.click();
      await expect(bugHunt.sheet).toHaveCount(0);
      await bugHunt.openElement(level.screen[1]!.id);
      await expect(bugHunt.sheetTarget).toHaveAttribute('data-key', level.screen[1]!.id);
    },
  );

  test(
    'correct reports score +125, then +225 by combo, and get numbered markers',
    { tag: ['@REQ-GAME-02'] },
    async ({ bugHunt }) => {
      // 1. Start level 1
      const level = await bugHunt.startLevel();
      await expect(bugHunt.score).toHaveAttribute('data-value', '0');
      await expect(bugHunt.markers).toHaveCount(0);
      await expect(bugHunt.combo).toHaveCount(0);

      // 2. Report B1 with its kind and severity
      await bugHunt.reportBug(level, 0);
      await expect(bugHunt.score).toHaveAttribute('data-value', '125');
      await expect(bugHunt.found).toHaveAttribute('data-value', '1');
      await expect(bugHunt.toast).toHaveAttribute('data-state', 'found');
      await expect(bugHunt.markers).toHaveCount(1);
      await expect(bugHunt.markers).toHaveAttribute('data-value', '1');
      await expect(bugHunt.combo).toBeVisible();

      // 3. Report B2 with its kind and severity, right after
      await bugHunt.reportBug(level, 1);
      await expect(bugHunt.score).toHaveAttribute('data-value', '350');
      await expect(bugHunt.found).toHaveAttribute('data-value', '2');
      // one bug marks each of its targets, so compare the numbers, not the count
      await expect
        .poll(async () => [...new Set(await attrs(bugHunt.markers, 'data-value'))].sort())
        .toEqual(['1', '2']);
    },
  );

  test(
    'wrong severity earns no bonus, and a second target of a found bug earns nothing',
    { tag: ['@REQ-GAME-02'] },
    async ({ bugHunt }) => {
      // 1. Start level 1. Report B.targets[0] with B.kind and a wrong severity
      const level = await bugHunt.startLevel();
      const bug = level.bugs.find((b) => b.targets.length > 1)!;
      await bugHunt.report(level, bug.targets[0]!, bug.kind, wrongSeverity(bug));
      await expect(bugHunt.score).toHaveAttribute('data-value', '100');
      await expect(bugHunt.toast).toHaveAttribute('data-state', 'found');

      // 2. Report B.targets[1] with B.kind and B.severity
      await bugHunt.report(level, bug.targets[1]!, bug.kind, bug.severity);
      await expect(bugHunt.toast).toHaveAttribute('data-state', 'already');
      await expect(bugHunt.score).toHaveAttribute('data-value', '100');
      await expect(bugHunt.found).toHaveAttribute('data-value', '1');
      await expect(bugHunt.combo).toBeVisible();
    },
  );

  test(
    'a wrong kind and a clean target each cost 25, and a false report breaks the combo',
    { tag: ['@REQ-GAME-02'] },
    async ({ bugHunt }) => {
      // 1. Start level 1, report B1 correctly
      const level = await bugHunt.startLevel();
      await bugHunt.reportBug(level, 0);
      await expect(bugHunt.score).toHaveAttribute('data-value', '125');
      await expect(bugHunt.combo).toBeVisible();

      // 2. Report B2.targets[0] with a wrong kind
      const bug = level.bugs[1]!;
      await bugHunt.openTarget(level, bug.targets[0]!);
      const kind = wrongKind(bug, await attrs(bugHunt.kinds, 'data-key'));
      await bugHunt.cancel.click();
      await expect(bugHunt.sheet).toHaveCount(0);
      await bugHunt.report(level, bug.targets[0]!, kind, bug.severity);
      await expect(bugHunt.score).toHaveAttribute('data-value', '100');
      await expect(bugHunt.toast).toHaveAttribute('data-state', 'false');
      await expect(bugHunt.found).toHaveAttribute('data-value', '1');
      await expect(bugHunt.combo).toHaveCount(0);

      // 3. Report B2 correctly
      await bugHunt.reportBug(level, 1);
      await expect(bugHunt.score).toHaveAttribute('data-value', '225');

      // 4. Report a screen node that is in no bug's targets, with any kind
      const targets = level.bugs.flatMap((b) => b.targets);
      const clean = level.screen.find((node) => !targets.includes(node.id))!;
      await bugHunt.report(level, clean.id, bug.kind, bug.severity);
      await expect(bugHunt.score).toHaveAttribute('data-value', '200');
      await expect(bugHunt.toast).toHaveAttribute('data-state', 'false');
    },
  );

  test(
    'a hint costs 50 and names the first bug not found yet',
    { tag: ['@REQ-GAME-02'] },
    async ({ bugHunt }) => {
      // 1. Start level 1, report B1 correctly
      const level = await bugHunt.startLevel();
      await bugHunt.reportBug(level, 0);
      await expect(bugHunt.score).toHaveAttribute('data-value', '125');

      // 2. Click bughunt-hint
      await bugHunt.hint.click();
      await expect(bugHunt.score).toHaveAttribute('data-value', '75');
      await expect(bugHunt.toast).toHaveAttribute('data-state', 'hint');
      await expect(bugHunt.toast).toContainText(level.bugs[1]!.hint);
      await expect(bugHunt.toast).not.toContainText(level.bugs[0]!.hint);
    },
  );

  test(
    'the timer turns low at 19 s, not at 20 s',
    { tag: ['@REQ-GAME-02'] },
    async ({ page, bugHunt }) => {
      // 1. bugHunt.startFrozen()
      await bugHunt.startFrozen();
      await expect(bugHunt.timer).toHaveAttribute('data-value', '90');
      await expect(bugHunt.timer).toHaveAttribute('data-state', 'ok');

      // 2. page.clock.runFor(70_000)
      await page.clock.runFor(70_000);
      await expect(bugHunt.timer).toHaveAttribute('data-value', '20');
      await expect(bugHunt.timer).toHaveAttribute('data-state', 'ok');

      // 3. page.clock.runFor(1_000)
      await page.clock.runFor(1_000);
      await expect(bugHunt.timer).toHaveAttribute('data-value', '19');
      await expect(bugHunt.timer).toHaveAttribute('data-state', 'low');
    },
  );

  test(
    'time up opens the result with found and missed bugs, and the score never drops below 0',
    { tag: ['@REQ-GAME-02'] },
    async ({ page, bugHunt }) => {
      // 1. startFrozen, report B1 correctly, click bughunt-hint three times
      const level = await bugHunt.startFrozen();
      await bugHunt.reportBug(level, 0);
      await expect(bugHunt.score).toHaveAttribute('data-value', '125');
      for (const score of ['75', '25', '-25']) {
        await bugHunt.hint.click();
        await expect(bugHunt.score).toHaveAttribute('data-value', score);
      }

      // 2. page.clock.runFor(89_000)
      await page.clock.runFor(89_000);
      await expect(bugHunt.timer).toHaveAttribute('data-value', '1');
      await expect(bugHunt.play).toBeVisible();

      // 3. page.clock.runFor(1_000)
      await page.clock.runFor(1_000);
      const [first, ...rest] = level.bugs.map((b) => b.id);
      await expect(bugHunt.result).toHaveAttribute('data-state', 'time');
      await expect(bugHunt.resultFound).toHaveAttribute('data-value', '1');
      await expect.poll(() => attrs(bugHunt.foundBugs, 'data-key')).toEqual([first]);
      await expect.poll(() => attrs(bugHunt.missedBugs, 'data-key')).toEqual(rest);

      // 4. Read the score and the breakdown
      await expect(bugHunt.resultScore).toHaveAttribute('data-value', '0');
      await expect(bugHunt.breakdown('found')).toContainText('+100');
      await expect(bugHunt.breakdown('severity')).toContainText('+25');
      await expect(bugHunt.breakdown('hints')).toContainText('−150');
    },
  );

  test(
    'finding all three ends the level at once with +2 per second left',
    { tag: ['@REQ-GAME-02'] },
    async ({ page, bugHunt }) => {
      // 1. startFrozen, then page.clock.runFor(30_000)
      const level = await bugHunt.startFrozen();
      await page.clock.runFor(30_000);
      await expect(bugHunt.timer).toHaveAttribute('data-value', '60');

      // 2. Report B1 and B2 correctly
      await bugHunt.reportBug(level, 0);
      await bugHunt.reportBug(level, 1);
      await expect(bugHunt.found).toHaveAttribute('data-value', '2');
      await expect(bugHunt.play).toBeVisible();

      // 3. Report B3 correctly
      await bugHunt.reportBug(level, 2);
      await expect(bugHunt.result).toHaveAttribute('data-state', 'all');
      await expect(bugHunt.resultFound).toHaveAttribute('data-value', '3');
      await expect(bugHunt.foundBugs).toHaveCount(3);
      await expect(bugHunt.missedBugs).toHaveCount(0);
      await expect(bugHunt.resultScore).toHaveAttribute('data-value', '695');
      await expect(bugHunt.breakdown('found')).toContainText('+300');
      await expect(bugHunt.breakdown('combo')).toContainText('+200');
      await expect(bugHunt.breakdown('severity')).toContainText('+75');
      await expect(bugHunt.breakdown('time')).toContainText('+120');
    },
  );

  test(
    'a cleared level is still marked done after a reload, in English too',
    { tag: ['@REQ-GAME-02'] },
    async ({ page, shell, bugHunt }) => {
      // 1. Start level 1 and report B1, B2, B3 correctly
      const level = await bugHunt.startLevel();
      for (const i of [0, 1, 2]) await bugHunt.reportBug(level, i);
      await expect(bugHunt.result).toHaveAttribute('data-state', 'all');
      const best = Number(await bugHunt.resultScore.getAttribute('data-value'));
      expect(best).toBeGreaterThan(0);

      // 2. Open /bug with a full page load
      await page.goto('bug');
      await expect(bugHunt.level(ID)).toHaveAttribute('data-state', 'done');
      await expect(bugHunt.progress).toHaveAttribute('data-value', '1');
      const saved = await bugHunt.saved();
      expect(saved?.[ID]?.best).toBe(best);
      expect(saved?.[ID]?.completedAt).toEqual(expect.any(String));

      // 3. Open /en/bug: both languages share the progress
      await page.goto('en/bug');
      await shell.expectLanguage('en');
      await expect(bugHunt.level(ID)).toHaveAttribute('data-state', 'done');
      await expect(bugHunt.progress).toHaveAttribute('data-value', '1');
    },
  );

  test(
    'a timed-out run saves its score without clearing the level, and a worse run keeps the old best',
    { tag: ['@REQ-GAME-02'] },
    async ({ page, bugHunt }) => {
      // 1. startFrozen, report B1 and B2 correctly (350), page.clock.runFor(90_000)
      const level = await bugHunt.startFrozen();
      await bugHunt.reportBug(level, 0);
      await bugHunt.reportBug(level, 1);
      await expect(bugHunt.score).toHaveAttribute('data-value', '350');
      await page.clock.runFor(90_000);
      await expect(bugHunt.result).toHaveAttribute('data-state', 'time');
      await expect.poll(async () => (await bugHunt.saved())?.[ID]).toEqual({ best: 350 });

      // 2. Click bughunt-retry, wait for bughunt-play with timer 90, run it out with no reports
      await bugHunt.retry.click();
      await expect(bugHunt.play).toBeVisible();
      await expect(bugHunt.timer).toHaveAttribute('data-value', '90');
      await page.clock.runFor(90_000);
      await expect(bugHunt.resultScore).toHaveAttribute('data-value', '0');
      expect((await bugHunt.saved())?.[ID]?.best).toBe(350);

      // 3. Click bughunt-back
      await bugHunt.back.click();
      await expect(bugHunt.level(ID)).toHaveAttribute('data-state', 'new');
      await expect(bugHunt.progress).toHaveAttribute('data-value', '0');
    },
  );

  test(
    '× asks first: stay keeps the run, exit goes to /bug and saves nothing',
    { tag: ['@REQ-GAME-02'] },
    async ({ page, bugHunt }) => {
      // 1. Start level 1, report B1 correctly, click bughunt-close
      const level = await bugHunt.startLevel();
      await bugHunt.reportBug(level, 0);
      await bugHunt.close.click();
      await expect(bugHunt.closeDialog).toBeVisible();

      // 2. Click bughunt-close-stay
      await bugHunt.stay.click();
      await expect(bugHunt.play).toBeVisible();
      await expect(bugHunt.closeDialog).toHaveCount(0);
      await expect(bugHunt.score).toHaveAttribute('data-value', '125');
      await expect(bugHunt.found).toHaveAttribute('data-value', '1');

      // 3. Click bughunt-close, then bughunt-close-exit
      await bugHunt.close.click();
      await bugHunt.exit.click();
      await expect(page).toHaveURL(/\/bug$/);
      await expect(bugHunt.level(ID)).toHaveAttribute('data-state', 'new');
      expect(await bugHunt.saved()).toBeNull();
    },
  );
});
