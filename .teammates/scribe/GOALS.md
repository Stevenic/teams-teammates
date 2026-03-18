# Scribe — Goals

Work items derived from the design decisions locked in on 2026-03-18.

Last updated: 2026-03-18

---

## 1. Runtime `.experts/` Content for Teams Expert

**Status:** Not started
**Priority:** High — blocks Forge from implementing Teams Expert agent

The Teams Expert needs runtime knowledge files in `framework/src/teams-expert/.experts/`. These use the same template as build-time experts (`_expert-ts.md` structure) but with runtime-focused content.

Files to create:
- `adaptive-cards.md` — Card rendering, templating, action handling, card update patterns
- `graph-api.md` — Microsoft Graph calls, permission checking, graceful degradation on missing scopes
- `proactive-messaging.md` — Conversation references, service URL caching, trust checks, retry patterns
- `auth.md` — SSO flow, token exchange, consent handling within the Teams Expert context
- `file-handling.md` — File upload/download via Graph, SharePoint integration patterns

Each file must:
- Follow the `_expert-ts.md` template (purpose, rules, instructions, research)
- Contain TypeScript-strict-compatible code patterns
- Be accurate to the Teams AI SDK and Bot Framework APIs
- Focus on **runtime operations** (what the Teams Expert does at execution time), not developer guidance

---

## 2. Handoff Card Template Evolution

**Status:** Initial template created (`framework/src/templates/handoff-card.json`)
**Priority:** Medium — functional but may need iteration

Current template covers the basics (source/target names, reason, shared context, Always Allow toggle, approve/decline). Watch for:
- Feedback from Forge during implementation on missing fields or UX issues
- Whether the card needs conditional sections (e.g., hide "Always Allow" in certain contexts)
- Accessibility review of the Adaptive Card layout

---

## 3. Build-Time Expert Audit

**Status:** Not started
**Priority:** Medium — ensures existing ~100 expert files are aligned with the new framework direction

The project reframing (from "expert system" to "multi-agent framework") means the build-time experts should guide developers building **teammates**, not standalone bots. Audit needed:
- Review Teams domain experts (35 files) for teammate-aware guidance
- Check that patterns reference the framework's teammate lifecycle, not raw Bot Framework boilerplate
- Ensure cross-references between experts still resolve correctly
- Verify code patterns compile with TypeScript strict mode

This is a large task — break into per-domain passes.

---

## 4. Onboarding Playbook Update (`EXPERTS-ONBOARD.md`)

**Status:** Not started
**Priority:** Medium — the current playbook predates the framework reframing

`EXPERTS-ONBOARD.md` needs to be rewritten to guide developers through:
1. Setting up a new teammates project (single endpoint default)
2. Defining their first teammate (SOUL-equivalent config)
3. Adding the Teams Expert as an internal dependency
4. Building runtime `.experts/` content for their domain
5. Optionally switching to multi-endpoint mode

The playbook must remain AI-tool-agnostic per core principles.

---

## 5. Developer Documentation (`docs/`)

**Status:** Not started
**Priority:** Low — depends on framework code existing first

Placeholder for framework documentation. Can't write meaningful docs until Forge has initial implementations of:
- Teammate definition API (`teammate.ts`)
- Handoff protocol (`handoff.ts`)
- Memory system (`memory.ts`)

**Blocked by:** Forge's implementation work.

---

## 6. Example Project Content

**Status:** Directories created (`examples/simple-faq/`, `examples/it-helpdesk/`)
**Priority:** Low — depends on framework code

- `simple-faq/` — Single teammate, single endpoint. Minimal config to show a working teammate.
- `it-helpdesk/` — Multiple teammates (IT Support, HR, Facilities), demonstrates handoff between them.

**Blocked by:** Forge's implementation of the framework core.

---

## Dependencies on Other Teammates

| Goal | Depends on | Teammate |
|------|-----------|----------|
| Runtime `.experts/` | Teams Expert agent interface design | @forge |
| Build-time expert audit | Understanding of teammate lifecycle API | @forge |
| Onboarding playbook | Framework CLI/setup flow | @forge |
| Developer docs | Framework implementation | @forge |
| Example projects | Framework implementation | @forge |
| Domain router updates (if expert structure changes) | Router infrastructure | @beacon |

---

## What I Can Start Now (No Dependencies)

1. **Runtime `.experts/` content** — The format is locked (same as build-time). I can draft these based on Teams AI SDK and Bot Framework knowledge, then iterate once Forge defines the agent interface.
2. **Build-time expert audit** — Review existing files for framework alignment. This is pure content work.
3. **Onboarding playbook outline** — Draft the new structure even if some sections are TBD pending framework implementation.
