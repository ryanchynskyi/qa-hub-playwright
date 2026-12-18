---
name: private-text-as-boolean
description: A private text (owner projects, another account) is compared as a boolean with an id as the message, never printed
metadata:
  type: feedback
  class: private-text-printed
  origin: '2026-12-18: phase3-social review: toContainText(q.question) in projects.spec.ts would print the owner texts into public CI reports'
  since: 2026-12-18
---

**Why:** a failing `toContainText`, `toHaveText` or `toEqual` prints the expected and received text,
and CI reports of this repo are public.
**How to apply:** `expect.poll(() => text.includes(secret), '<id>').toBe(true)`; scanners return ids or
counts. A spec that reads such texts sets `test.use({ trace: 'off', screenshot: 'off' })`.
