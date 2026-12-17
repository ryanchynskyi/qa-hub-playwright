---
name: absence-needs-anchor
description: A toHaveCount(0) check comes after an assertion that the state it belongs to has rendered
metadata:
  type: feedback
  class: weak-assert
  origin: '2026-11-20 plan block: interview.spec 2.4 and plan-onboarding 3.2 asserted an element absent right after a fill / a step change'
  since: 2026-11-20
---

An absence check passes at once if it runs before the element would have rendered.

**Why:** «було N» and the onboarding date summary were checked absent before the dialog or step 2 had drawn, so the tests would stay green if they showed up a moment later.
**How to apply:** first assert something present in the same state (`interview.days` value, `interview.onboard` visible), then `toHaveCount(0)`.
The anchor must come from the same data as the absence. On the dashboard: plan blocks and `dash` states → `dash` `data-state` or `dash-add-date` (plan answered null); `ask-card` and `asked-card` come from GET /me/interviews, so anchor them on the history page loading first and the in-app link to /dash (`dashAfterInterviews` in interview-outcome.spec.ts), never on `dash-add-date` (2026-11-21, interview-day 4.4, interview-outcome 5.2/5.3).
What leaves by itself (a toast, 4 s) needs a short wait: `toHaveCount(0, { timeout: 1000 })`. The default 5 s outlives a wrong toast, and the check passes once it is gone (2026-12-17, GEN-09 on a phone, found by a mutant).
