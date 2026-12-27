# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/games-bughunt.spec.ts >> «Знайди баг» >> a wrong kind and a clean target each cost 25, and a false report breaks the combo
- Location: tests/e2e/games-bughunt.spec.ts:116:3

# Error details

```
Error: http://localhost:4273/assets/levels-CaYZDetr.js does not export BUG_LEVELS
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - main [ref=e4]:
    - generic [ref=e5]:
      - generic [ref=e6]:
        - generic [ref=e7]: ЗНАЙДИ БАГ · 1 / 20
        - link "Закрити гру" [ref=e8] [cursor=pointer]:
          - /url: /bug
      - generic [ref=e12]:
        - generic [ref=e13]: РІВЕНЬ 1 · JUNIOR
        - heading "Форма реєстрації" [level=1] [ref=e14]
        - paragraph [ref=e15]: "Застосунок «Нотатка». Розробник каже: «Готово, можна релізити». Перевір за специфікацією."
        - region "Специфікація" [ref=e16]:
          - generic [ref=e17]: СПЕЦИФІКАЦІЯ
          - list [ref=e18]:
            - listitem [ref=e19]: Email обовʼязковий і має бути валідним.
            - listitem [ref=e20]: "Пароль: щонайменше 8 символів."
            - listitem [ref=e21]: Кнопка «Створити акаунт» неактивна, доки форма не валідна.
            - listitem [ref=e22]: "Після надсилання: POST /api/users → 201 і екран «Перевірте пошту»."
        - generic [ref=e23]:
          - generic [ref=e24]:
            - generic [ref=e25]: "3"
            - generic [ref=e26]: баги сховано
          - generic [ref=e27]:
            - generic [ref=e28]: 1:30
            - generic [ref=e29]: на рівень
          - generic [ref=e30]:
            - generic [ref=e31]: −25
            - generic [ref=e32]: за хибний звіт
        - paragraph [ref=e33]: Тапни по елементу, рядку консолі чи запиту, щоб повідомити про баг. Специфікація лишається під рукою під час гри.
      - button "Почати · таймер 1:30" [ref=e35] [cursor=pointer]
  - status
```

# Test source

```ts
  1   | import type { Page } from '@playwright/test';
  2   | import { z } from 'zod';
  3   | 
  4   | /**
  5   |  * Levels of the two games, read from the build under test: they are client-only, the API does not
  6   |  * know them, and the DOM never marks an answer before it is found. The app loads them as a lazy
  7   |  * chunk `/assets/levels-<hash>.js`; importing the same file again gives the same module.
  8   |  */
  9   | const Severity = z.enum(['low', 'medium', 'high', 'critical']);
  10  | export type Severity = z.infer<typeof Severity>;
  11  | 
  12  | /** What a correct report needs; `also…` are the other answers the game accepts. */
  13  | const Answer = z.object({
  14  |   id: z.string(),
  15  |   kind: z.string(),
  16  |   alsoKinds: z.array(z.string()).optional(),
  17  |   severity: Severity,
  18  |   alsoSeverities: z.array(Severity).optional(),
  19  |   hint: z.string(),
  20  | });
  21  | export type Answer = z.infer<typeof Answer>;
  22  | 
  23  | const Target = z.object({ id: z.string() });
  24  | const BugLevel = z.object({
  25  |   id: z.string(),
  26  |   n: z.number(),
  27  |   spec: z.array(z.string()),
  28  |   screen: z.array(Target),
  29  |   console: z.array(Target),
  30  |   network: z.array(Target),
  31  |   bugs: z.array(Answer.extend({ targets: z.array(z.string()).min(1) })),
  32  | });
  33  | export type BugLevel = z.infer<typeof BugLevel>;
  34  | 
  35  | const CodeLevel = z.object({
  36  |   id: z.string(),
  37  |   n: z.number(),
  38  |   files: z.array(z.object({ path: z.string(), code: z.string() })),
  39  |   issues: z.array(
  40  |     Answer.extend({
  41  |       file: z.string(),
  42  |       lines: z.array(z.number()).min(1),
  43  |       title: z.string(),
  44  |       explain: z.string(),
  45  |       /** The corrected lines; empty means «delete the reported ones». */
  46  |       fix: z.string(),
  47  |       kb: z.object({ href: z.string() }).optional(),
  48  |     }),
  49  |   ),
  50  | });
  51  | export type CodeLevel = z.infer<typeof CodeLevel>;
  52  | 
  53  | /** Opens a page of the game and returns the exported levels of the chunk it loaded. */
  54  | async function openLevels<T>(
  55  |   page: Page,
  56  |   path: string,
  57  |   name: string,
  58  |   schema: z.ZodType<T[]>,
  59  | ): Promise<T[]> {
  60  |   const [response] = await Promise.all([
  61  |     page.waitForResponse(/\/assets\/levels-[^/]+\.js$/),
  62  |     page.goto(path),
  63  |   ]);
  64  |   const levels = await page.evaluate(
  65  |     async ([url, key]) => ((await import(url)) as Record<string, unknown>)[key],
  66  |     [response.url(), name] as const,
  67  |   );
> 68  |   if (!levels) throw new Error(`${response.url()} does not export ${name}`);
      |                      ^ Error: http://localhost:4273/assets/levels-CaYZDetr.js does not export BUG_LEVELS
  69  |   return schema.parse(levels);
  70  | }
  71  | 
  72  | const first = <T extends { n: number }>(levels: T[]): T => levels.find((level) => level.n === 1)!;
  73  | 
  74  | export const openBugLevel = async (page: Page, path: string): Promise<BugLevel> =>
  75  |   first(await openLevels(page, path, 'BUG_LEVELS', BugLevel.array()));
  76  | export const openCodeLevel = async (page: Page, path: string): Promise<CodeLevel> =>
  77  |   first(await openLevels(page, path, 'CODE_LEVELS', CodeLevel.array()));
  78  | 
  79  | /** The first of `kinds` (every `data-key` of the sheet) that the game does not accept. */
  80  | export function wrongKind(answer: Answer, kinds: readonly string[]): string {
  81  |   return kinds.find((kind) => ![answer.kind, ...(answer.alsoKinds ?? [])].includes(kind))!;
  82  | }
  83  | 
  84  | export function wrongSeverity(answer: Answer): Severity {
  85  |   const accepted = [answer.severity, ...(answer.alsoSeverities ?? [])];
  86  |   return Severity.options.find((severity) => !accepted.includes(severity))!;
  87  | }
  88  | 
  89  | /** A line with code that belongs to no problem. */
  90  | export function cleanLine(level: CodeLevel): { file: string; line: number } {
  91  |   for (const { path, code } of level.files) {
  92  |     const index = code
  93  |       .split('\n')
  94  |       .findIndex(
  95  |         (text, i) =>
  96  |           text.trim() !== '' &&
  97  |           !level.issues.some((issue) => issue.file === path && issue.lines.includes(i + 1)),
  98  |       );
  99  |     if (index >= 0) return { file: path, line: index + 1 };
  100 |   }
  101 |   throw new Error(`Level ${level.id} has no clean line`);
  102 | }
  103 | 
  104 | /** Saved results of a game by level id; a level without `completedAt` is not cleared. */
  105 | export const readLevelProgress = (
  106 |   page: Page,
  107 |   key: 'qa-hub-bughunt-v1' | 'qa-hub-codereview-v1',
  108 | ): Promise<Record<string, { best: number; completedAt?: string }> | null> =>
  109 |   page.evaluate((k) => {
  110 |     const raw = localStorage.getItem(k);
  111 |     if (raw === null) return null;
  112 |     return (JSON.parse(raw) as { levels: Record<string, { best: number; completedAt?: string }> })
  113 |       .levels;
  114 |   }, key);
  115 | 
  116 | /**
  117 |  * Stops the page's clock on the brief, so the timer moves only with `page.clock.runFor`. Call
  118 |  * before `open`, which must end with the level's chunk loaded.
  119 |  */
  120 | export async function freezeClock<T>(page: Page, open: () => Promise<T>): Promise<T> {
  121 |   const start = new Date('2026-01-15T10:00:00Z');
  122 |   await page.clock.install({ time: start });
  123 |   const result = await open();
  124 |   await page.clock.pauseAt(new Date(start.getTime() + 60_000));
  125 |   return result;
  126 | }
  127 | 
```