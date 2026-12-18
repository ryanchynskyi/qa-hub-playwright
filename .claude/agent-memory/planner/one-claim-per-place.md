---
name: one-claim-per-place
description: A value the app passes in several places (a slug, a base path) gets an assertion in each place, not one per screen
metadata:
  type: feedback
  class: weak-assert
  origin: '2026-12-17: phase3-courses review: def.base of the API course was checked on one link per screen; 8 links could lead into the Playwright course unnoticed'
  since: 2026-12-18
---

**Why:** the review found eight places where the API course's links could point into another course
with every test green; mutants CRS-10-12…19 now break one place each.
**How to apply:** list every place that carries the value (buttons, outline items, «Назад», result
links, writes to progress) and give each a step with its own expectation.
