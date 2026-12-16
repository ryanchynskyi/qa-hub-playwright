---
name: no-op-looks-the-same
description: Before an expect after an action, ask what the page shows if the action did nothing
metadata:
  type: feedback
  class: weak-assert
  origin: '2026-12-16 phase2-sql: keyboard tabs, a broken storage row and a row count all stayed green on a broken app'
  since: 2026-12-16
---

An expect that also holds when the click, the filter or the check did nothing proves nothing.

**Why:** three SQL tests were green for a no-op: `kbTab('sql')` was never asserted `on` and the regex
matched the old key twice; the "dropped" row had no `solvedAt`, so kept it looked the same; the row
count was compared with a number read from the same rows.
**How to apply:** for each expect name the value the page would show without the effect; if it is the
same, change the setup (a broken row that would count if kept), assert the switch itself
(`data-state`), or compare the exact value, not a regex that contains it.
