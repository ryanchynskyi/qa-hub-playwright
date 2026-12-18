---
name: shared-account-limits
description: A per-account server limit also binds the one shared owner account across all tests and runs
metadata:
  type: feedback
  class: test-data-leak
  origin: '2026-12-17: phase3-social scenario 4 had the owner post a comment in every run; API tests hit 429 the same way'
  since: 2026-12-18
---

**Why:** the owner (`adminPage`, `adminToken`) is one account for every test and worker, so a rate
limit (5 comments a minute) that is harmless for a fresh user breaks parallel runs.
**How to apply:** data the owner must create is made once per database through a helper
(`ownerComment`) and reused; a scenario never has the owner write in every run.
