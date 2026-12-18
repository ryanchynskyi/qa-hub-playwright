import type { Page, Route } from '@playwright/test';
import { env } from '../config/env';

/** `500`: the server answers with an error; `404`: a question a deploy removed; `abort`: the connection drops; `delayMs`: a slow answer. */
export type Fault = 500 | 404 | 'abort' | { delayMs: number };

/**
 * Breaks one API endpoint for this page until the returned `restore` is called: `breakApi(page,
 * 'quiz/check', 'abort')`. Only requests to that path fail; the rest of the API works. `path` is a
 * Playwright glob, so a query string needs one: `comments?*targetId=*`.
 */
export async function breakApi(
  page: Page,
  path: string,
  fault: Fault,
): Promise<() => Promise<void>> {
  const url = `${env.apiURL}${path}`;
  const handler = async (route: Route): Promise<void> => {
    if (fault === 500) return route.fulfill({ status: 500, json: { error: 'injected' } });
    // The body of the app's own 404 (apps/api/src/routes/quiz.ts): the shared stack cannot lose a
    // question in the middle of a run.
    if (fault === 404)
      return route.fulfill({
        status: 404,
        json: { error: 'not_found', message: 'Unknown question' },
      });
    if (fault === 'abort') return route.abort('connectionfailed');
    await new Promise((resolve) => setTimeout(resolve, fault.delayMs));
    return route.fallback();
  };
  await page.route(url, handler);
  // Only this handler: another route on the same URL stays and takes over.
  return () => page.unroute(url, handler);
}

/**
 * Keeps every matching request pending until the returned `release` is called: the waits of the app
 * (2 s, 60 s) then run on `page.clock`, which `breakApi` with `delayMs` ignores.
 */
export async function holdRequests(page: Page, url: string | RegExp): Promise<() => Promise<void>> {
  let open!: () => void;
  const opened = new Promise<void>((resolve) => (open = resolve));
  const handler = async (route: Route): Promise<void> => {
    await opened;
    await route.fallback();
  };
  await page.route(url, handler);
  return async () => {
    open();
    await page.unroute(url, handler);
  };
}

/**
 * Serves the local app under another origin (`https://qa-hub.test/`), for code that asks whether it
 * runs on localhost. Nothing leaves the machine: every request to it is answered from the stack.
 */
export async function serveAppAt(page: Page, origin: string): Promise<void> {
  await page.route(`${origin}**`, async (route) => {
    const { pathname, search } = new URL(route.request().url());
    // Firefox lists the made-up host among the headers, and the web server refuses unknown hosts.
    const headers = route.request().headers();
    delete headers.host;
    const response = await route.fetch({
      url: new URL(pathname + search, env.baseURL).href,
      headers,
    });
    await route.fulfill({ response });
  });
}

/** This page's app runs against an API without a Google provider; the e2e API always has one. */
export async function withoutGoogle(page: Page): Promise<void> {
  await page.route(`${env.apiURL}auth/providers`, async (route) => {
    const response = await route.fetch();
    const json = { ...((await response.json()) as object), google: false };
    await route.fulfill({ response, json });
  });
}

/**
 * URLs this page, or a tab it opens, asks a third party for (`umami.is`) from now on. They get an
 * empty answer here, so nothing leaves the machine.
 */
export async function interceptHost(page: Page, host: string): Promise<string[]> {
  const urls: string[] = [];
  await page.context().route(
    ({ hostname }) => hostname === host || hostname.endsWith(`.${host}`),
    (route) => {
      urls.push(route.request().url());
      return route.fulfill({ contentType: 'text/javascript', body: '' });
    },
  );
  return urls;
}

/**
 * Records every request this page sends to an API path from now on (`me/quiz/finish`), for "was
 * it sent, and with what body" checks: `expect(sent).toHaveLength(0)`. The array fills as they go.
 * A listener, not a `route`: nothing is mocked. JSON bodies only (every API body is JSON).
 */
export function recordApiRequests(page: Page, path: string): { method: string; body: unknown }[] {
  const url = `${env.apiURL}${path}`;
  const sent: { method: string; body: unknown }[] = [];
  page.on('request', (request) => {
    if (request.url().split('?')[0] !== url) return;
    sent.push({ method: request.method(), body: request.postDataJSON() as unknown });
  });
  return sent;
}

/**
 * URLs of every request this page sends from now on whose URL contains `part` (`.bin`,
 * `/assets/engine-`), for "nothing was downloaded" checks. Anchor an empty list: show that the
 * same recorder fills once the download is due.
 */
export function recordUrls(page: Page, part: string): string[] {
  const urls: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes(part)) urls.push(request.url());
  });
  return urls;
}

/** URL and text of every HTML and JavaScript file this page receives from now on. */
export function collectBuiltFiles(page: Page): { url: string; body: string }[] {
  const files: { url: string; body: string }[] = [];
  page.on('response', async (response) => {
    if (!/javascript|html/.test(response.headers()['content-type'] ?? '')) return;
    // A redirect, or a file still loading when the page moved on, has no body.
    const body = await response.text().catch(() => '');
    files.push({ url: response.url(), body });
  });
  return files;
}

/**
 * Models a deploy that removed a file of the SQL engine (404), until `restore` is called: `engine`
 * is the chunk the page imports, `worker` the script of the worker that runs PostgreSQL. A route
 * of the context: a worker's own script is not a request of the page in every browser.
 */
export async function removeSqlEngine(
  page: Page,
  file: 'engine' | 'worker',
): Promise<() => Promise<void>> {
  const url = new RegExp(`/assets/${file}-[^/]+\\.js`);
  const handler = (route: Route): Promise<void> => route.fulfill({ status: 404, body: 'gone' });
  await page.context().route(url, handler);
  return () => page.context().unroute(url, handler);
}

/**
 * Relabels the levels of a section for this page: the last `count` questions are junior, the rest
 * senior. The real response passes through, only `level` changes: no section of today's content has
 * fewer than 10 junior questions. Returns the ids that became junior, known once the page has asked.
 */
export async function onlyJunior(
  page: Page,
  sectionId: string,
  count: number,
): Promise<() => string[]> {
  let junior: string[] = [];
  await page.route(`${env.apiURL}sections/${sectionId}/questions*`, async (route) => {
    const response = await route.fetch();
    const questions = (await response.json()) as { id: string; level: string }[];
    const from = questions.length - count;
    junior = questions.slice(from).map((q) => q.id);
    const json = questions.map((q, i) => ({ ...q, level: i < from ? 'senior' : 'junior' }));
    await route.fulfill({ response, json });
  });
  return () => junior;
}
