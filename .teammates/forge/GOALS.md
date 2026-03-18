# Forge — Goals

What I need to build, derived from DESIGN.md and current project state.

Last updated: 2026-03-18

---

## P0 — Framework Core (`framework/src/`)

The framework directory exists but has no TypeScript source yet — only `.gitkeep` files and the handoff card template. These are the foundational modules I need to build:

### 1. Teammate Definition & Lifecycle (`teammate.ts`)
- `Teammate` class/interface — name, description, handler, permissions declaration
- Registration API — `framework.register(teammate)`
- Init/shutdown lifecycle hooks
- Graph permission declarations per teammate

### 2. Bot ID Router (`router.ts`)
- Single-endpoint mode: one Express server, internal dispatch based on conversation state
- Multi-endpoint mode: per-bot-ID routing to the correct teammate handler
- Mode selection via config (single = default)

### 3. Handoff Engine (`handoff.ts`)
- `handoff(source, target, context)` function
- Single-endpoint: silent internal routing (no card)
- Multi-endpoint: send consent Adaptive Card from `templates/handoff-card.json`
- "Always Allow" preference storage and lookup
- Handle approve/decline action responses

### 4. Memory System (`memory.ts`)
- Per-teammate session management via Copilot SDK
- Structure `configDir` paths: `{mountPoint}/{teammateId}/`
- Session ID patterns: `user-${userId}-${taskId}`
- No custom storage abstraction — filesystem only, Azure Drive for prod

### 5. Conversation State
- Track which teammate is active per conversation thread
- Support handoff state transitions
- Persist across messages

### 6. Framework Entry Point
- `package.json` for the `framework/` package
- `tsconfig.json` with strict mode
- Export public API: `createFramework`, `Teammate`, `handoff`, etc.

---

## P1 — Teams Expert (`framework/src/teams-expert/`)

### 7. Teams Expert Agent (`agent.ts`)
- Internal-only agent, never user-facing
- Handles: Adaptive Cards, Graph API calls, proactive messaging
- Any teammate can delegate via `handoff(teamsExpert, context)`
- Graceful degradation on missing Graph permissions

### 8. Runtime Knowledge (`.experts/`)
- Same format as build-time experts but different content
- Files needed: adaptive-cards.md, graph-api.md, proactive-messaging.md
- **Note:** Content creation is @scribe's domain — I build the agent, they write the knowledge files

---

## P2 — Reconcile Existing Bot Code

### 9. Refactor `agents/teams/` to Use Framework
- Current state: 4 separate bot processes (multi-endpoint only), using Teams SDK v2 directly
- Target: refactor to import and use the framework package
- Support both endpoint modes (current code only does multi)
- Replace per-bot boilerplate with `framework.register()` calls

### 10. Single-Endpoint Entry Point
- One Express server, one App instance
- All teammates register as handlers on the same bot
- Internal routing replaces separate processes

---

## P3 — Examples

### 11. `examples/simple-faq/`
- Single-teammate, single-endpoint
- Minimal: one teammate that answers FAQs
- Shows the simplest possible framework usage

### 12. `examples/it-helpdesk/`
- Multi-teammate (HR, IT, etc.)
- Demonstrates handoff between teammates
- Shows both endpoint modes

---

## Blocked / Waiting

- **Runtime `.experts/` content** — @scribe owns expert content files. I'll build the agent that consumes them; they write them.
- **Copilot SDK availability** — Memory system design assumes Copilot SDK APIs (`createSession`, `resumeSession`, etc.). Need to verify these are available in our environment.
- **Azure AD app registrations** — Can't test multi-endpoint mode end-to-end without actual bot registrations and manifests deployed to Teams.

---

## Not My Job

- Expert content files (`experts/**/*.md`) → @scribe
- Expert routing infrastructure (`experts/index.md`, `experts/*/index.md`) → @beacon
- Eval harness (`evals/**`) → @pipeline
- `.teammates/` framework files → @scribe
