---
name: Help command implementation
description: Building a /help command that shows available commands as an Adaptive Card
type: project
---

Adding a `/help` command that renders available commands as an Adaptive Card with descriptions and usage examples.

**Why:** Users keep asking "what can this bot do?" — a discoverable help command reduces support load and improves first-run experience.

**How to apply:** The help card should be auto-generated from command registrations so it stays in sync as new commands are added. Don't hardcode the command list.
