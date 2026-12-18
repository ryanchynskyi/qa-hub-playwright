---
name: every-entry-of-a-start
description: "Several buttons that start the same thing are several code paths; each needs its own scenario"
metadata:
  type: feedback
  class: weak-assert
  origin: "2026-12-17 phase3-quiz-setup QUIZ-04/05: the order of a run was planned for the start button only, the quick preset picks its questions in other code"
  since: 2026-12-17
---

The start button, the presets and the quick run share a screen, not the code that picks the questions.

**Why:** the order of the quick preset had no test until test-reviewer asked for it.
**How to apply:** list every control that starts the thing under test, look up its handler, and plan one scenario per handler.
