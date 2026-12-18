---
name: due-cards-by-import
description: An account's due or rated Recall cards come from importCards, not from page.clock
metadata:
  type: feedback
  class: test-data-leak
  origin: '2026-12-17: phase3-recall scenarios 2.1, 3.1, 8.1 planned with page.clock'
  since: 2026-12-18
---

**Why:** `page.clock` moves only the browser; the server then counts another day, and due cards and XP
disagree between the two.
**How to apply:** for an account, seed rated and due cards with `importCards` (`src/helpers/recall.ts`,
up to 14 days ahead); move the server clock only in `tests/clock/` and say so in the plan.
