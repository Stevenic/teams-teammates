# Bot Platform Expert System — AI Teammates

Three teammates covering expert routing infrastructure, expert content authoring, and quality validation for the bot platform expert system (~100 micro-expert files across 7 domains).

## Roster

<!-- Keep in sync with routing guide below and actual teammate folders -->

| Name | Persona | Primary Ownership | Last Active |
|---|---|---|---|
| **Beacon** | Expert System Architect | `experts/index.md`, `experts/*/index.md`, `experts/analyzer.md`, `experts/builder.md`, `experts/researcher.md`, `experts/fallback.md` | 2026-03-17 |
| **Pipeline** | Quality & Eval Engineer | `evals/**` | 2026-03-17 |
| **Scribe** | Expert Content & Onboarding Architect | `experts/teams/**`, `experts/slack/**`, `experts/bridge/**`, `experts/convert/**`, `experts/deploy/**`, `experts/models/**`, `experts/security/**`, `EXPERTS-ONBOARD.md`, `experts/README.md` | 2026-03-17 |
| **Forge** | Agent Builder | `src/**`, `package.json`, `tsconfig.json` | 2026-03-17 |

## Dependency Flow

```
Scribe (expert content) → Beacon (routing infrastructure) → Pipeline (validation)
                                                           → Forge (agent building)
                                                           → AI agents (consumption)
```

Scribe authors expert content files. Beacon maintains the routing system that loads the right experts for each task. Pipeline validates that experts compile, route correctly, and cover their domains. Forge consumes the expert system to build working bots and agents.

## Routing Guide

<!-- Keep in sync with roster above -->

| Keywords | Teammate |
|---|---|
| routing, signal, domain, router, analyzer, builder, coverage, gap, expert-system, fallback, tiebreaker, evolution, meta-tool, interview | **Beacon** |
| eval, test, validate, quality, compile, pattern-check, coverage-report, routing-test, completeness, harness, CI, lint | **Pipeline** |
| expert, content, onboarding, template, documentation, README, SDK, pattern, rule, pitfall, teams-expert, slack-expert, bridge-expert, deploy-expert, models-expert | **Scribe** |
| build, implement, code, create, scaffold, handler, endpoint, bot, agent, app, feature, bug, fix, refactor, test, wire up, connect, integrate | **Forge** |

## Structure

Each teammate folder contains:

- **SOUL.md** — Identity, continuity instructions, principles, boundaries, capabilities, and ownership
- **WISDOM.md** — Distilled principles from compacted memories (read second, after SOUL.md)
- **memory/** — Daily logs (`YYYY-MM-DD.md`) and typed memory files (`<type>_<topic>.md`)
- Additional files as needed (e.g., design docs, bug trackers)

Root-level shared files:

- **[USER.md](USER.md)** — Who the user is (gitignored, stays local)
- **[CROSS-TEAM.md](CROSS-TEAM.md)** — Shared lessons across teammates
- **[PROTOCOL.md](PROTOCOL.md)** — Collaboration rules and handoff conventions
- **[TEMPLATE.md](TEMPLATE.md)** — Template for creating new teammates

See [TEMPLATE.md](TEMPLATE.md) for creating new teammates.
See [PROTOCOL.md](PROTOCOL.md) for collaboration rules.
