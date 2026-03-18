# Concierge — Wisdom

Distilled principles. Read this first every session (after SOUL.md).

Last compacted: 2026-03-08

---

### DevTools before deploy
Always test conversation flows locally with DevtoolsPlugin before deploying. The local UI catches card rendering issues, missing handlers, and state bugs faster than round-tripping through Teams.

### One handler per intent
Each user intent (command, card action, file upload) gets its own handler function. Monolithic switch statements over `activity.text` become unmaintainable past 5 cases. Register handlers individually and let the framework dispatch.

### Cards fail silently
Adaptive Cards that fail schema validation are silently dropped by Teams — no error, no feedback. Always validate card JSON against the schema before sending. The `CardFactory` helpers catch most issues, but dynamic cards need explicit validation.
