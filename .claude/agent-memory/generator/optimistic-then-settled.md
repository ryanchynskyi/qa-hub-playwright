---
name: optimistic-then-settled
description: "After an optimistic click the state is asserted again once the control is active again"
metadata:
  type: feedback
  class: weak-assert
  origin: "2026-12-17 phase3-quiz-setup QUIZ-18: the vote was read before the server answered, so a rejected vote looked saved"
  since: 2026-12-17
---

The app draws the new state at once and rolls it back when the server refuses.

**Why:** the test passed on the drawn state alone; test-reviewer raised it.
**How to apply:** click, assert the new state, wait for the control to be enabled again (`toBeEnabled`), assert the state a second time; a reload is the strongest proof.
