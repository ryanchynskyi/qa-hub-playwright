---
name: signed-in-needs-sign-in
description: The user fixture only creates the account; a signed-in test takes signIn(user) or authedPage
metadata:
  type: feedback
  class: auth-state
  origin: '2026-12-16 phase2-dashboard: two PLAN-14 tests took `user` without `authedPage` and ran as a guest'
  since: 2026-12-16
---

`user` registers an account through the API and never touches the page. Two tests arranged data for it
and opened the home, which showed a guest's checklist.

**Why:** both were red on the first run; a test of something absent would have been green as a guest.
**How to apply:** for each test that arranges data with `user.token`, check that its arguments have
`signIn` (call it before the first goto) or `authedPage`. Prefer `signIn` when the page object opens
the page: no unused `authedPage`, no URL assertion just to use it.
