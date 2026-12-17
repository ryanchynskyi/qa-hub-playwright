---
name: never-click-hidden
description: "browser_click on a hidden element does not fail, it hangs for 1800 s; check that it is visible first"
metadata:
  type: feedback
  class: env-not-ready
  origin: "2026-12-17 phase3-kb-nav: two clicks on elements hidden at this width hung for about an hour together"
  since: 2026-12-17
---

The sidebar and the phone strip are both in the DOM; CSS hides one of them by width.

**Why:** about an hour of the run was lost.
**How to apply:** before clicking an element a layout may hide, take a snapshot (a hidden element is not in it) or read `checkVisibility()` with `browser_evaluate`. For the phone layout set up the page with project "phone". Our viewports are in `src/config/run-factory.ts` (tablet is 1024 px).
