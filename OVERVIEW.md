# Teammates for Teams — Project Overview

## Executive Summary

**Teammates for Teams** is a TypeScript framework for building multi-agent services on Microsoft Teams. It lets developers define domain-specific AI agents ("teammates") that run behind a shared backend, collaborate through structured handoffs, and leverage an always-available Teams Expert for platform operations.

The framework is powered by the **Microsoft Copilot SDK** for agent orchestration, uses **Azure Drives** for durable production storage, and relies on **Teammates infrastructure** — including the **recall service (powered by Vectra)** — for agent memory and context retrieval.

The goal: developers define *what* each teammate does. The framework handles routing, handoffs, memory, and Teams platform integration.

---

## Architecture at a Glance

```
User ↔ Teams App ↔ Framework Core ↔ [Teammate A, Teammate B, Teams Expert, ...]
```

All teammates run in a **single backend process**. The framework core handles:

- **Routing** — dispatching incoming messages to the right teammate
- **Handoff** — consent-based delegation between teammates
- **Memory** — per-teammate persistent state via the Copilot SDK
- **Teams Expert** — an internal agent for platform operations (Adaptive Cards, Graph API, proactive messaging)

---

## Key Design Decisions

### 1. Two Endpoint Modes

| Mode | Default? | Description |
|------|----------|-------------|
| **Single endpoint** | Yes | One Teams app, one bot identity. Teammates are internal — users see one seamless conversation. |
| **Multi-endpoint** | Opt-in | Each teammate is a separate Teams app with its own identity, independently installable from the catalog. |

Most developers will use single endpoint. Multi-endpoint exists for cases where separate app identities, permissions, or catalog entries matter.

### 2. Shared Backend Deployment

All teammates run in the same service process regardless of endpoint mode. Handoffs between teammates are internal function calls — no network hops, no serialization. This is the simplest and most performant model.

### 3. Consent-Based Handoff

In **multi-endpoint mode**, when one teammate hands off to another, the user sees an Adaptive Card with:
- Who is handing off and to whom
- Why the handoff is happening
- What context is being shared
- An **"Always Allow"** toggle to suppress future prompts for that pair

In **single-endpoint mode**, handoffs are invisible — it's all one bot identity.

### 4. Teams Expert — Built-in Platform Agent

An internal library agent that ships with the framework. It handles Adaptive Cards, Microsoft Graph API calls, proactive messaging, authentication flows, and file operations. It's never surfaced to end users — any teammate can delegate to it when platform operations are needed.

### 5. Two Knowledge Layers

| Layer | When | Purpose |
|-------|------|---------|
| **Build-time** (`experts/`) | Development | ~100 expert files consumed by AI coding tools to guide developers building teammates |
| **Runtime** (`.experts/`) | Execution | Knowledge files consumed by the Teams Expert agent at runtime for platform operations |

Same markdown format, different content. Build-time knowledge is never shipped to production.

### 6. Orchestration, Storage, and Memory

| Component | Technology | Role |
|-----------|-----------|------|
| **Agent orchestration** | Microsoft Copilot SDK | Session management, context compaction, agent lifecycle |
| **Session persistence** | Azure Drive mount | Copilot SDK writes to filesystem; Azure Drive makes it durable in production |
| **Agent memory / recall** | Teammates recall service (Vectra) | Semantic search over agent memory for context retrieval across sessions |

The Copilot SDK is filesystem-only — no pluggable storage backend. Production deployments mount Azure Blob Storage as an Azure Drive at the SDK's `configDir` path. The SDK thinks it's writing to disk; the OS-level mount provides durability and cross-container persistence.

| Environment | Storage |
|-------------|---------|
| Local dev | Local filesystem (`~/.copilot/session-state/`) |
| Production | Azure Drive mount at `configDir` |
| Containers | Docker volume or Azure Drive |

### 7. Graph Permission Model

The framework surfaces all of Microsoft Graph. Each teammate declares which permissions it needs. The Teams Expert handles Graph calls on behalf of teammates and degrades gracefully when permissions are missing. Actual permission grants depend on the Azure AD app registration for each deployment — this is the most variable part per installation.

---

## Framework Core — Implementation Status

The framework core (`framework/src/`) has been built with 6 modules, all compiling under TypeScript strict mode:

| Module | Purpose |
|--------|---------|
| `types.ts` | Core interfaces — `TeammateDefinition`, `TeammateContext`, `FrameworkConfig`, `HandoffRequest`, etc. |
| `teammate.ts` | Teammate registry — registration, lookup, lifecycle hooks |
| `router.ts` | Message routing — single-endpoint (state-based dispatch) and multi-endpoint (per-teammate App) |
| `handoff.ts` | Handoff engine — consent cards, silent routing, "Always Allow" preference store |
| `memory.ts` | Memory manager — structures `configDir` paths per-teammate for Copilot SDK sessions |
| `state.ts` | Conversation state — tracks active teammate per conversation, pending handoffs |
| `index.ts` | Entry point — `createFramework()` factory and public API |

### Developer Experience

```typescript
import { createFramework } from '@teammates-for-teams/framework';

const app = createFramework({
  mode: 'single-endpoint',
  clientId: process.env.CLIENT_ID!,
  clientSecret: process.env.CLIENT_SECRET!,
  tenantId: process.env.TENANT_ID!,
  teammates: [
    {
      name: 'HR Assistant',
      description: 'Handles HR questions and policies',
      handler: async (ctx) => {
        await ctx.send(`You asked: ${ctx.activity.text}`);
      },
    },
    {
      name: 'IT Support',
      description: 'Handles IT issues and laptop setup',
      handler: async (ctx) => {
        // Can hand off to another teammate when needed
        await ctx.handoff('HR Assistant', 'This is an HR question');
      },
    },
  ],
});

await app.start();
```

---

## What's Next

| Priority | Item | Status |
|----------|------|--------|
| **P0** | Framework core | Done — compiling clean |
| **P1** | Teams Expert agent shell | Not started |
| **P2** | Rewrite existing prototype agents as framework consumers | Not started |
| **P3** | Example projects (simple-faq, it-helpdesk) | Directories exist, no code yet |
| — | Runtime `.experts/` knowledge content for Teams Expert | In progress (Scribe) |
| — | Build-time expert audit for framework alignment | Not started |
| — | Developer documentation | Not started |

---

## Project Structure

```
teammates-for-teams/
├── framework/                    # Core runtime (npm package)
│   └── src/                      # 6 core modules + Teams Expert
├── experts/                      # Build-time knowledge (~100 files, 7 domains)
├── examples/                     # Example projects
├── docs/                         # Developer documentation
├── DESIGN.md                     # Full architecture and design decisions
├── README.md                     # Project overview
└── OVERVIEW.md                   # ← this file
```
