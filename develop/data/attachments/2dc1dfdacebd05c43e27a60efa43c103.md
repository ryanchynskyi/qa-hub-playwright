# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: api/interviews.spec.ts >> POST /me/interviews >> the date must be tomorrow … today + 7, chapters non-empty, minutes 15/30/60
- Location: tests/api/interviews.spec.ts:9:3

# Error details

```
Error: http://localhost:4273/api/me/interviews returned 201: {"interview":{"id":"c3605a54-9705-4510-a2e6-cd1583b119df","date":"2026-12-12","level":"middle","chapterIds":["pw-arch"],"minutesPerDay":30,"outcome":null,"readiness":null,"checklist":[],"createdAt":"2026-12-04T04:27:58.881Z","askedAt":null}}

expect(received).toBe(expected) // Object.is equality

Expected: 400
Received: 201
```

# Test source

```ts
  366 |     return this.getJson(`me/interviews/${id}/questions`, AskedQuestions, token);
  367 |   }
  368 | 
  369 |   /** `questionIds` replace the marks, `texts` add own questions (for the admin inbox). */
  370 |   async saveAskedQuestions(
  371 |     token: string,
  372 |     id: string,
  373 |     body: { questionIds: string[]; texts: string[] },
  374 |   ): Promise<z.infer<typeof SavedAskedQuestions>> {
  375 |     const res = await this.raw.put(`me/interviews/${id}/questions`, {
  376 |       data: body,
  377 |       headers: bearer(token),
  378 |     });
  379 |     await expectStatus(res, 200);
  380 |     return SavedAskedQuestions.parse(await res.json());
  381 |   }
  382 | 
  383 |   async askedSearch(token: string, q: string): Promise<z.infer<typeof AskedSearch>['items']> {
  384 |     const params = new URLSearchParams({ q });
  385 |     return (await this.getJson(`quiz/search?${params}`, AskedSearch, token)).items;
  386 |   }
  387 | 
  388 |   adminAsked(adminToken: string): Promise<AdminAsked> {
  389 |     return this.getJson('admin/asked', AdminAsked, adminToken);
  390 |   }
  391 | 
  392 |   /** The owner marks an own question done or open again (PATCH /admin/asked/:id). */
  393 |   async setAskedStatus(
  394 |     adminToken: string,
  395 |     id: number,
  396 |     status: 'open' | 'done',
  397 |   ): Promise<z.infer<typeof AdminAskedItem>> {
  398 |     const res = await this.raw.patch(`admin/asked/${id}`, {
  399 |       data: { status },
  400 |       headers: bearer(adminToken),
  401 |     });
  402 |     await expectStatus(res, 200);
  403 |     return AdminAskedItem.parse(await res.json());
  404 |   }
  405 | 
  406 |   /**
  407 |    * The local e2e API's clock (never on prod): `{ at }` (ISO) or `{ offsetMs }` from real time,
  408 |    * global for the whole server. Tokens minted before a jump look expired after it: log in again.
  409 |    */
  410 |   async setClock(body: { at: string } | { offsetMs: number }): Promise<number> {
  411 |     const res = await this.raw.put('__e2e/clock', { data: body });
  412 |     await expectStatus(res, 200);
  413 |     return z.object({ now: z.number() }).parse(await res.json()).now;
  414 |   }
  415 | 
  416 |   /** Deletes the account the token belongs to (DELETE /me, 204). */
  417 |   async deleteAccount(token: string, email: string): Promise<void> {
  418 |     const res = await this.raw.delete('me', {
  419 |       headers: bearer(token),
  420 |       data: { confirmEmail: email },
  421 |     });
  422 |     await expectStatus(res, 204);
  423 |   }
  424 | 
  425 |   private async getJson<S extends z.ZodType>(
  426 |     path: string,
  427 |     schema: S,
  428 |     token?: string,
  429 |   ): Promise<z.infer<S>> {
  430 |     const res = await this.raw.get(path, { headers: bearer(token) });
  431 |     await expectStatus(res, 200);
  432 |     return schema.parse(await res.json());
  433 |   }
  434 | 
  435 |   private async postJson<S extends z.ZodType>(
  436 |     path: string,
  437 |     data: unknown,
  438 |     schema: S,
  439 |     token?: string,
  440 |     status = 200,
  441 |   ): Promise<z.infer<S>> {
  442 |     const res = await this.raw.post(path, { data, headers: bearer(token) });
  443 |     await expectStatus(res, status);
  444 |     return schema.parse(await res.json());
  445 |   }
  446 | 
  447 |   private async postEmpty<S extends z.ZodType>(
  448 |     path: string,
  449 |     schema: S,
  450 |     token: string,
  451 |   ): Promise<z.infer<S>> {
  452 |     const res = await this.raw.post(path, { headers: bearer(token) });
  453 |     await expectStatus(res, 200);
  454 |     return schema.parse(await res.json());
  455 |   }
  456 | }
  457 | 
  458 | export function bearer(token?: string): Record<string, string> {
  459 |   return token ? { authorization: `Bearer ${token}` } : {};
  460 | }
  461 | 
  462 | /** Status check whose failure message shows the method, URL and body, not just "500 !== 200". */
  463 | export async function expectStatus(res: APIResponse, status: number): Promise<void> {
  464 |   if (res.status() === status) return;
  465 |   const body = await res.text().catch(() => '<no body>');
> 466 |   expect(res.status(), `${res.url()} returned ${res.status()}: ${body.slice(0, 500)}`).toBe(status);
      |                                                                                        ^ Error: http://localhost:4273/api/me/interviews returned 201: {"interview":{"id":"c3605a54-9705-4510-a2e6-cd1583b119df","date":"2026-12-12","level":"middle","chapterIds":["pw-arch"],"minutesPerDay":30,"outcome":null,"readiness":null,"checklist":[],"createdAt":"2026-12-04T04:27:58.881Z","askedAt":null}}
  467 | }
  468 | 
  469 | /** A rejection in the common error format: the status, then the `error` code. */
  470 | export async function expectError(res: APIResponse, status: number, error: string): Promise<void> {
  471 |   await expectStatus(res, status);
  472 |   expect(ApiError.parse(await res.json()).error, res.url()).toBe(error);
  473 | }
  474 | 
```