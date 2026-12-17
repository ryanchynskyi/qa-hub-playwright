---
name: build-has-the-code
description: "A \"no request\" claim needs a control case that proves the build can send the request"
metadata:
  type: feedback
  class: weak-assert
  origin: "2026-12-17 phase3-shell NFR-06: \"silent under WebDriver\" was planned on a build without a Umami id, where the analytics never runs"
  since: 2026-12-17
---

Code switched off by a build-time value sends nothing for anybody, and the test of its guard cannot fail.

**Why:** the main session had to add the id to the build and write the suite anew.
**How to apply:** before planning "X is not sent / not loaded", find the state in which it is sent, walk it, and make it the first scenario; if there is none in our build, say so in Ambiguities.
