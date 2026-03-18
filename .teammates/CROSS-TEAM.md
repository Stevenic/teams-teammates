# Cross-Team Notes

Shared lessons that affect multiple teammates. Record here instead of duplicating across individual WISDOM.md files.

This file also serves as a **shared index** — teammates can add pointers to private docs in their folder that other teammates might find useful.

Reverse chronological. Tag affected teammates.

## Ownership Scopes

Every teammate **owns everything** under their `.teammates/<name>/` folder — SOUL.md, WISDOM.md, memory/, and any private docs they create. This is unconditional: no teammate needs permission to edit their own folder, and no other teammate should modify it.

The **Boundary Rule** (see PROTOCOL.md) applies to the **codebase** — source code, configs, and shared framework files — not to a teammate's own `.teammates/<name>/` directory.

| Teammate | Self-owned folder | Codebase ownership (see SOUL.md for full details) |
|---|---|---|
| **Beacon** | `.teammates/beacon/**` | `experts/index.md`, `experts/*/index.md`, `experts/analyzer.md`, `experts/builder.md`, `experts/researcher.md`, `experts/fallback.md`, `experts/_expert-ts.md`, `experts/prompt-engineer.md`, `experts/update-experts.md` |
| **Pipeline** | `.teammates/pipeline/**` | `evals/**` |
| **Scribe** | `.teammates/scribe/**` | `experts/teams/**/*.md`, `experts/slack/**/*.md`, `experts/bridge/**/*.md`, `experts/convert/**/*.md`, `experts/deploy/**/*.md`, `experts/models/**/*.md`, `experts/security/**/*.md`, `EXPERTS-ONBOARD.md`, `experts/README.md`, `.teammates/README.md`, `.teammates/PROTOCOL.md`, `.teammates/CROSS-TEAM.md`, `.teammates/TEMPLATE.md`, `PROPOSAL.md` |
| **Forge** | `.teammates/forge/**` | `src/**`, `package.json`, `tsconfig.json`, `.env.sample` (reads `experts/**/*.md` for guidance) |

When adding a new teammate, add a row to this table.

## Shared Docs

<!-- Add pointers to docs that other teammates might find useful. -->

- **[PROPOSAL.md](../../PROPOSAL.md)** — Design proposal for extending the teammates framework to Microsoft Teams. Relevant to all teammates for understanding the project's direction. (Owned by **Scribe**)

## Notes

### 2026-03-17 — Team imported from teammates monorepo
**Affects: @beacon, @pipeline, @scribe**

All three teammates were imported from the `teammates` monorepo (TypeScript packages: recall, cli, consolonia) and adapted for this project (bot platform expert system — markdown micro-experts for Slack/Teams bot development). Previous project context is preserved in each teammate's "Previous Projects" section. Key domain shifts:
- **Beacon**: TypeScript package ownership → expert routing infrastructure ownership
- **Pipeline**: GitHub Actions CI/CD → eval harness and expert validation
- **Scribe**: Framework templates and docs → expert content authoring and onboarding playbook
