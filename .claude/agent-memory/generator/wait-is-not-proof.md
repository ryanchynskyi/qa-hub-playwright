---
name: wait-is-not-proof
description: A request the test must prove is recorded and compared with an expect; a bare waitForRequest dies by timeout
metadata:
  type: feedback
  class: weak-assert
  origin: '2026-12-16 phase2-admin-tabs 1.3-1.5: `await statsRequest(7)` as the proof; mutants ADM-07-3, -5, -7 ended as `error`, not `killed`'
  since: 2026-12-16
---

`npm run mutate` counts a mutant as killed only when an `expect` fails. A wait that times out says
neither what was sent nor what was expected. The wrong rule came from the main session's plan.
**Why:** three mutants of the period got no verdict until the specs recorded the requests.
**How to apply:** start `recordUrls(page, path)` (`src/helpers/network.ts`) or a page-object recorder
before the action, then `await expect.poll(asked).toEqual([...])`. A wait is fine only to order steps.
