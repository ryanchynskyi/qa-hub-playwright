---
name: every-member-gets-a-value
description: A claim about a set (each tab, each kind, every line of a breakdown) needs the own value of every member, not a visible container or one example
metadata:
  type: feedback
  class: weak-assert
  origin: '2026-12-16 phase2-admin-tabs 1.1, 2.5 and phase2-games 2.8, 3.8: tabs proven by the panel key, the body text for the bug only, breakdown lines only visible'
  since: 2026-12-16
---

Three of five generator runs of the day proved a set by its container or by one member.
**Why:** a courses tab that draws the analytics, a feedback without its text and a breakdown with
wrong numbers would all have stayed green; `test-reviewer` found each of them.
**How to apply:** when the step says each, every, a list or a breakdown, write a table member → its
own value (a block only this tab has, the second line of each kind, `+200` for the combo) and assert
all of them. No locator for a member → report it for `src/`.
