---
name: root-is-not-recovery
description: "A retry or recovery is asserted by the recovered content, not by a root that also wraps the error card"
metadata:
  type: feedback
  class: weak-assert
  origin: "2026-12-17 phase3-shell GEN-08: the retry of the leaderboard was asserted by the page root, which also holds the error card"
  since: 2026-12-17
---

The page root is on screen before, during and after the failure, so its visibility says nothing about the retry.

**Why:** the retry scenario would have stayed green with a dead button; test-reviewer raised it.
**How to apply:** in a recovery step expect something only a successful load draws (a row, a value) and the error card gone.
