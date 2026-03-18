---
name: Always validate Adaptive Cards before sending
description: Adaptive Cards that fail schema validation are silently dropped by Teams — validate before send
type: feedback
---

Always validate Adaptive Card JSON against the schema before sending to Teams.

**Why:** Teams silently drops cards that fail validation — no error response, no log entry. We lost hours debugging a "bot not responding" issue that turned out to be an invalid card schema (empty `ActionSet`).

**How to apply:** Use the `CardFactory` helpers for static cards. For dynamically-built cards, add a validation step before `context.sendActivity()`. Consider a shared `validateCard()` utility.
