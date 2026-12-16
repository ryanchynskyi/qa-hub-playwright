import type { Page } from '@playwright/test';
import { z } from 'zod';

/**
 * Levels of the two games, read from the build under test: they are client-only, the API does not
 * know them, and the DOM never marks an answer before it is found. The app loads them as a lazy
 * chunk `/assets/levels-<hash>.js`; importing the same file again gives the same module.
 */
const Severity = z.enum(['low', 'medium', 'high', 'critical']);
export type Severity = z.infer<typeof Severity>;

/** What a correct report needs; `also…` are the other answers the game accepts. */
const Answer = z.object({
  id: z.string(),
  kind: z.string(),
  alsoKinds: z.array(z.string()).optional(),
  severity: Severity,
  alsoSeverities: z.array(Severity).optional(),
  hint: z.string(),
});
export type Answer = z.infer<typeof Answer>;

const Target = z.object({ id: z.string() });
const BugLevel = z.object({
  id: z.string(),
  n: z.number(),
  spec: z.array(z.string()),
  screen: z.array(Target),
  console: z.array(Target),
  network: z.array(Target),
  bugs: z.array(Answer.extend({ targets: z.array(z.string()).min(1) })),
});
export type BugLevel = z.infer<typeof BugLevel>;

const CodeLevel = z.object({
  id: z.string(),
  n: z.number(),
  files: z.array(z.object({ path: z.string(), code: z.string() })),
  issues: z.array(
    Answer.extend({
      file: z.string(),
      lines: z.array(z.number()).min(1),
      title: z.string(),
      explain: z.string(),
      /** The corrected lines; empty means «delete the reported ones». */
      fix: z.string(),
      kb: z.object({ href: z.string() }).optional(),
    }),
  ),
});
export type CodeLevel = z.infer<typeof CodeLevel>;

/** Opens a page of the game and returns the exported levels of the chunk it loaded. */
async function openLevels<T>(
  page: Page,
  path: string,
  name: string,
  schema: z.ZodType<T[]>,
): Promise<T[]> {
  const [response] = await Promise.all([
    page.waitForResponse(/\/assets\/levels-[^/]+\.js$/),
    page.goto(path),
  ]);
  const levels = await page.evaluate(
    async ([url, key]) => ((await import(url)) as Record<string, unknown>)[key],
    [response.url(), name] as const,
  );
  if (!levels) throw new Error(`${response.url()} does not export ${name}`);
  return schema.parse(levels);
}

const first = <T extends { n: number }>(levels: T[]): T => levels.find((level) => level.n === 1)!;

export const openBugLevel = async (page: Page, path: string): Promise<BugLevel> =>
  first(await openLevels(page, path, 'BUG_LEVELS', BugLevel.array()));
export const openCodeLevel = async (page: Page, path: string): Promise<CodeLevel> =>
  first(await openLevels(page, path, 'CODE_LEVELS', CodeLevel.array()));

/** The first of `kinds` (every `data-key` of the sheet) that the game does not accept. */
export function wrongKind(answer: Answer, kinds: readonly string[]): string {
  return kinds.find((kind) => ![answer.kind, ...(answer.alsoKinds ?? [])].includes(kind))!;
}

export function wrongSeverity(answer: Answer): Severity {
  const accepted = [answer.severity, ...(answer.alsoSeverities ?? [])];
  return Severity.options.find((severity) => !accepted.includes(severity))!;
}

/** A line with code that belongs to no problem. */
export function cleanLine(level: CodeLevel): { file: string; line: number } {
  for (const { path, code } of level.files) {
    const index = code
      .split('\n')
      .findIndex(
        (text, i) =>
          text.trim() !== '' &&
          !level.issues.some((issue) => issue.file === path && issue.lines.includes(i + 1)),
      );
    if (index >= 0) return { file: path, line: index + 1 };
  }
  throw new Error(`Level ${level.id} has no clean line`);
}

/** Saved results of a game by level id; a level without `completedAt` is not cleared. */
export const readLevelProgress = (
  page: Page,
  key: 'qa-hub-bughunt-v1' | 'qa-hub-codereview-v1',
): Promise<Record<string, { best: number; completedAt?: string }> | null> =>
  page.evaluate((k) => {
    const raw = localStorage.getItem(k);
    if (raw === null) return null;
    return (JSON.parse(raw) as { levels: Record<string, { best: number; completedAt?: string }> })
      .levels;
  }, key);

/**
 * Stops the page's clock on the brief, so the timer moves only with `page.clock.runFor`. Call
 * before `open`, which must end with the level's chunk loaded.
 */
export async function freezeClock<T>(page: Page, open: () => Promise<T>): Promise<T> {
  const start = new Date('2026-01-15T10:00:00Z');
  await page.clock.install({ time: start });
  const result = await open();
  await page.clock.pauseAt(new Date(start.getTime() + 60_000));
  return result;
}
