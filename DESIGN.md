# Teammates for Teams — Design Document

A framework for building multi-agent services on Microsoft Teams. Developers define domain-specific teammates that run behind a shared backend, with an always-available Teams Expert handling platform operations internally.

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Endpoint Modes                        │
│                                                         │
│  Single endpoint (default)    Multi-endpoint (opt-in)   │
│  ┌─────────────────────┐     ┌──────┐ ┌──────┐ ┌────┐  │
│  │  One Teams App       │     │App A │ │App B │ │ .. │  │
│  │  (all teammates      │     │      │ │      │ │    │  │
│  │   behind one bot ID) │     │Bot A │ │Bot B │ │ .. │  │
│  └──────────┬──────────┘     └──┬───┘ └──┬───┘ └─┬──┘  │
│             │                   │        │       │      │
│             ▼                   ▼        ▼       ▼      │
│  ┌──────────────────────────────────────────────────┐   │
│  │              Shared Backend (one process)         │   │
│  │                                                   │   │
│  │  ┌─────────────────────────────────────────────┐  │   │
│  │  │            Framework Core                    │  │   │
│  │  │                                              │  │   │
│  │  │  ┌──────────┐ ┌──────────┐ ┌─────────────┐  │  │   │
│  │  │  │ Bot ID   │ │ Handoff  │ │ Memory      │  │  │   │
│  │  │  │ Router   │ │ Protocol │ │ System      │  │  │   │
│  │  │  └──────────┘ └──────────┘ └─────────────┘  │  │   │
│  │  │                                              │  │   │
│  │  │  ┌──────────────────────────────────────┐    │  │   │
│  │  │  │ Teams Expert (internal, never user-  │    │  │   │
│  │  │  │ facing, always available in-process)  │    │  │   │
│  │  │  └──────────────────────────────────────┘    │  │   │
│  │  └──────────────────────────────────────────────┘  │   │
│  │                                                   │   │
│  │  ┌───────────┐ ┌───────────┐ ┌───────────┐       │   │
│  │  │Teammate A │ │Teammate B │ │Teammate C │  ...  │   │
│  │  │(domain)   │ │(domain)   │ │(domain)   │       │   │
│  │  └───────────┘ └───────────┘ └───────────┘       │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

## Design Decisions

### 1. Endpoint Model

Developers choose one of two modes:

| Mode | Default? | User Experience | Developer Setup |
|------|----------|-----------------|-----------------|
| **Single endpoint** | **Yes** | One bot identity. Handoffs are invisible — the user sees a seamless conversation. | One Teams app registration, one bot ID, one manifest. |
| **Multi-endpoint** | Opt-in | Multiple bot identities. Each teammate is a distinct @mention target. | Multiple app registrations, multiple bot IDs, multiple manifests. |

**Single endpoint** is the default because most developers want a unified bot experience. Teammates are internal skills, not separate identities.

**Multi-endpoint** exists for cases where separate app identities, permissions, or catalog entries matter.

### 2. Deployment Model — Shared Backend

All teammates run in the same service process. Each Teams app registration (in multi-endpoint mode) or the single app registration (in single-endpoint mode) points to the same backend.

- **Handoff** = internal function call (no network hop)
- **Teams Expert** = always available in-process
- **Shared state** = memory, preferences, and conversation context live in the same process (no serialization needed)

Multi-service deployment (each teammate in a separate process) is a possible future extension, not in scope for v1.

### 3. Handoff Protocol

When teammate A wants to hand off to teammate B:

1. Framework sends an **Adaptive Card** to the user with handoff details (who, why, what context is being shared)
2. User approves or declines
3. On approval, the handoff executes as an internal function call
4. The **"Always Allow"** option on the card suppresses future consent prompts for that specific teammate pair

In single-endpoint mode, handoffs are invisible to the user (no consent card needed — it's all one bot). The consent card is only relevant in multi-endpoint mode where the responding bot identity changes.

### 4. Teams Expert

An **internal library agent** that handles Teams platform operations (Adaptive Cards, Graph API calls, proactive messaging, etc.).

- Never surfaced to end users — it's a framework-internal resource
- Any teammate can delegate to it via `handoff(teamsExpert, context)`
- Must handle permission denials gracefully (e.g., if the app lacks Graph permissions the teammate requested)
- Ships as part of the framework package

### 5. Knowledge Layers

| Layer | When | Who consumes it | What it contains |
|-------|------|-----------------|------------------|
| **Build-time** (`experts/`) | Development | AI coding tools helping devs build teammates | SDK patterns, pitfalls, architecture guidance (~100 expert files) |
| **Runtime** (Teams Expert `.experts/`) | Execution | The Teams Expert agent at runtime | Platform operation knowledge — card rendering, Graph calls, proactive messaging |

Build-time knowledge is never shipped to production. Runtime knowledge is bundled with the framework.

### 6. Install Model

- **Single endpoint**: One Teams app, one manifest, one catalog entry. All teammates are internal to that app.
- **Multi-endpoint**: Each domain teammate is a separate Teams app published to the Teams app catalog. Independently installable.

## Framework Core Responsibilities

1. **Bot ID Routing** — Incoming message arrives → framework inspects bot ID → dispatches to the correct teammate handler
2. **Teammate Lifecycle** — Registration, initialization, shutdown of teammate instances
3. **Handoff Engine** — Consent card generation, "Always Allow" preference storage, handoff execution
4. **Teams Expert** — Internal platform operations agent, always available
5. **Memory System** — Per-teammate persistent memory within the shared process
6. **Conversation State** — Track which teammate is active in each conversation thread

## Directory Structure

```
teammates-for-teams/
├── framework/                          # Core runtime (npm package)
│   ├── src/
│   │   ├── teammate.ts                 # Teammate definition & lifecycle
│   │   ├── router.ts                   # Bot ID routing & message dispatch
│   │   ├── handoff.ts                  # Consent card + "Always Allow" + execution
│   │   ├── memory.ts                   # Per-teammate persistent memory
│   │   └── teams-expert/               # Built-in internal agent
│   │       ├── agent.ts                # Teams Expert logic
│   │       └── .experts/              # Runtime knowledge files
│   │           ├── adaptive-cards.md
│   │           ├── graph-api.md
│   │           ├── proactive-messaging.md
│   │           └── ...
│   ├── package.json
│   └── tsconfig.json
│
├── experts/                            # Build-time knowledge (~100 files)
│   ├── index.md                        # Root router
│   ├── teams/                          # Teams SDK experts (35)
│   ├── slack/                          # Slack SDK experts (18)
│   ├── bridge/                         # Cross-platform experts (26)
│   ├── convert/                        # Migration experts (8)
│   ├── deploy/                         # Deployment experts (4)
│   ├── models/                         # AI model experts (7)
│   └── security/                       # Security experts (2)
│
├── examples/                           # Example projects
│   ├── simple-faq/                     # Single-teammate, single-endpoint
│   └── it-helpdesk/                    # Multi-teammate example
│
├── docs/                               # Developer documentation
│
├── DESIGN.md                           # ← this file
├── EXPERTS-ONBOARD.md                  # Expert system onboarding playbook
└── README.md                           # Project overview
```

## Resolved Questions

### Runtime Knowledge Format

Runtime `.experts/` files use the **same format** as build-time `experts/` files (same template structure: purpose, rules, patterns, pitfalls, references, instructions). The content differs — build-time experts teach developers how to build teammates, runtime experts teach the Teams Expert how to operate within Teams — but the format is identical.

### Memory Persistence Backend

All agents are powered by **Microsoft Copilot** via the Copilot SDK. The SDK persists session state (conversation history, checkpoints, planning state, artifacts) to the **filesystem** at `~/.copilot/session-state/{sessionId}/`. There is **no pluggable storage interface** — storage is managed entirely by the Copilot CLI, not exposed to SDK consumers.

**What the Copilot SDK gives us:**
- Automatic session persistence to disk (`~/.copilot/session-state/`)
- `createSession(config)` / `resumeSession(sessionId)` / `deleteSession(sessionId)` / `listSessions()`
- Customizable `configDir` to override the filesystem directory (but not the backend type)
- Infinite sessions with automatic context compaction (background at 80%, blocking at 95%)
- Session ID patterns for multi-tenant use: `user-${userId}-${taskId}`, `tenant-${tenantId}-workflow`

**What it does NOT give us:**
- No cloud storage backend (no Blob Storage, no Redis, no DynamoDB)
- No session locking (concurrent access is undefined)
- No API key persistence (must re-provide on resume)
- No custom tool state persistence (tools should be stateless)
- 30-minute idle timeout with auto-cleanup

**Production path: Azure Drive mount.** Since the SDK is filesystem-only, production deployments must mount Azure Blob Storage as an Azure Drive at the Copilot CLI's `configDir` path. This gives durability and cross-container persistence while staying compatible with the SDK's filesystem assumption.

| Environment | Storage | How |
|-------------|---------|-----|
| **Local dev** | Local filesystem | Default — `~/.copilot/session-state/` |
| **Production** | Azure Blob Storage | Mount as Azure Drive at `configDir` path |
| **Containers** | Docker volume or Azure Drive | Mount persistent volume to `~/.copilot/session-state/` |

The framework does not need a custom storage abstraction — the Copilot SDK handles persistence. The framework's job is to structure session IDs and `configDir` so that per-teammate state is isolated and survives restarts.

### Handoff Consent Card

A **standard Adaptive Card template** ships with the framework. Only used in multi-endpoint mode (single-endpoint handoffs are invisible).

See [`framework/src/templates/handoff-card.json`](framework/src/templates/handoff-card.json) for the card definition.

**Card layout:**

```
┌─────────────────────────────────────────────┐
│  🔄 Handoff Request                         │
│                                             │
│  **HR Assistant** wants to hand off to      │
│  **IT Support**                             │
│                                             │
│  **Reason:** Your question about laptop     │
│  setup is better handled by IT Support.     │
│                                             │
│  **Shared context:**                        │
│  • Your name and role                       │
│  • This conversation's history              │
│                                             │
│  ☐ Always allow HR Assistant → IT Support   │
│                                             │
│  [ Approve ]  [ Decline ]                   │
└─────────────────────────────────────────────┘
```

**Data contract** — the framework populates these fields at runtime:

| Field | Type | Description |
|-------|------|-------------|
| `sourceTeammate` | string | Display name of the requesting teammate |
| `targetTeammate` | string | Display name of the target teammate |
| `reason` | string | Why the handoff is happening |
| `sharedContext` | string[] | List of context items being transferred |
| `conversationId` | string | Internal — used for the action callback |
| `handoffId` | string | Internal — unique ID for this handoff request |

**Action responses:**

| Action | `action.data` |
|--------|--------------|
| Approve | `{ "action": "approve", "handoffId": "...", "alwaysAllow": true/false }` |
| Decline | `{ "action": "decline", "handoffId": "..." }` |

When "Always Allow" is checked and the user approves, the framework stores the `sourceTeammate → targetTeammate` pair in the "Always Allow" preference store and skips the consent card for future handoffs between that pair.

### Graph Permission Model

The framework surfaces **all of Microsoft Graph** to teammates, but each teammate must **request the specific permissions it needs**. This is implementation-specific — different deployments will need different Graph scopes depending on what their teammates do.

Key principles:

- The framework does not restrict which Graph APIs a teammate can call
- Each teammate declares its required Graph permissions
- The Teams Expert handles Graph calls on behalf of teammates and must degrade gracefully when permissions are missing
- Actual permission grants are determined by the Azure AD app registration for each deployment
- This is expected to be the most variable part of any implementation
