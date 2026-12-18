---
name: sign-in-before-goto
description: An account's test signs in before the page's first goto; after a guest visit the API signIn leaves the page a guest
metadata:
  type: feedback
  class: auth-state
  origin: '2026-12-17: phase3-courses, two red tests: signIn(user) after a guest goto, the page stayed a guest'
  since: 2026-12-18
---

Once a page was opened as a guest, the app remembers `qa-hub-session-hint-checked` and does not look
for a session again, so `signIn(user)` through the API has no effect on that page.

**Why:** two tests of phase3-courses were red on the first run for this reason; the plan had the order.
**How to apply:** sign in before the first `goto` (`authedPage`, or `signIn(user)` first), or through
the form (`auth.goto('login')`, `auth.login(user)`) when the guest visit is part of the scenario.
Logging in with `fetch` inside the page also leaves the app a guest: sign in through `/login` (2026-12-17, phase3-social planner walk).
