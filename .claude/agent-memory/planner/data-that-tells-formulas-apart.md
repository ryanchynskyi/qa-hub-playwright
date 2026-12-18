---
name: data-that-tells-formulas-apart
description: Seed data where the right formula and the likely wrong one give different numbers, past every earlier guard
metadata:
  type: feedback
  class: weak-assert
  origin: '2026-12-17: phase3-stats plan 5.1 gave 50 with and without Recall; in 6.2 chapterScores dropped chapter E before the rule under test'
  since: 2026-12-18
---

**Why:** with such data a broken formula gives the expected number and the test stays green; the
review found it, a mutant would have survived.
**How to apply:** for a computed value, name the likely wrong variants (another denominator, a missing
term, `r/5` for `(r-1)/4`) and pick data where each gives a different result; check in the code that
no earlier filter or guard already removes the case the scenario is about.
