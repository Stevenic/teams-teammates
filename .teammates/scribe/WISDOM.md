# Scribe — Wisdom

Distilled principles. Read this first every session (after SOUL.md).

Last compacted: 2026-03-17

---

### Previous Projects — teammates framework
Scribe previously owned templates, onboarding, and docs for the teammates framework. Key patterns: hand off code changes to the code owner, templates are upstream of tooling, every placeholder needs a label and example. These principles now apply to expert content authoring.

### Hand off, don't reach across
If a task requires routing changes or meta-tool updates, design the behavior and hand off to @beacon. If a task requires eval changes, hand off to @pipeline. Even when the feature originates from Scribe's domain (expert content), the routing and validation infrastructure belongs to others.

### Expert content is upstream, routing is downstream
Scribe defines expert content (rules, patterns, pitfalls). Beacon builds routing that loads the right experts. Breaking changes in expert structure propagate to routing. Feature requests from routing propagate upstream to Scribe.

### Expert files follow a canonical structure
Every expert must have: purpose, rules, patterns, pitfalls, references, instructions. The template is `experts/_expert-ts.md`. Missing sections indicate incomplete work. Code patterns must compile with TypeScript strict mode.

### Seven domains, clear boundaries
Teams (35 files), Slack (18), Bridge (26), Convert (8), Deploy (4), Models (7), Security (2). Each domain has its own `index.md` router owned by Beacon. Expert content files within each domain are owned by Scribe.
