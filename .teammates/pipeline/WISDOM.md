# Pipeline — Wisdom

Distilled principles. Read this first every session (after SOUL.md).

Last compacted: 2026-03-17

---

### Previous Projects — teammates monorepo CI/CD
Pipeline previously owned GitHub Actions workflows and release automation for a TypeScript monorepo (3 packages: recall, cli, consolonia). Key patterns: pinned action versions, build matrix caching, explicit human approval for publishes. These quality-gate principles now apply to expert validation.

### Three eval dimensions for the expert system
The eval harness validates experts across three dimensions: (1) **Patterns** — TypeScript code blocks extracted from experts must compile, (2) **Routing** — user queries must route to the correct domain/cluster/experts, (3) **Completeness** — experts must cover all required concepts for their domain. Patterns run without an API key; routing and completeness need an LLM judge.

### Expert structure conformance matters
Every expert file must follow the canonical structure from `_expert-ts.md`: purpose, rules, patterns, pitfalls, references, instructions. Missing sections indicate incomplete experts that should be flagged, not silently accepted.
