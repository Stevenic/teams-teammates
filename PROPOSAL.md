Your mapping is accurate. The primitives are domain-agnostic by design, and the three-layer architecture (Orchestrator → Registry → Adapter) translates cleanly. Here's what I'd flag from the framework side:

## What Translates Directly

**Identity (SOUL.md → Teammate Profile)** — This is the cleanest mapping. The SOUL.md structure (Identity, Principles, Boundaries, Quality Bar, Ownership) works as-is. The content changes (channel scopes instead of file globs) but the structure doesn't.

**Handoffs** — The envelope pattern is transport-agnostic. Your example (Sales → Legal with context, acceptance criteria, open questions) is exactly the handoff spec we have today. The only difference is delivery mechanism (Teams message vs JSON between processes).

**Memory Tiers** — The three-tier model (daily logs → episodic summaries → wisdom) maps to any storage backend. SharePoint/Graph replaces the filesystem, but the compaction lifecycle is identical: raw interactions compact into summaries, durable lessons distill into wisdom.

**Recall** — Semantic search over accumulated knowledge. The algorithm is the same (hybrid recency + semantic retrieval with type-based priority boosting). The index just lives in a different place.

## What Needs Rethinking

**Ownership Patterns** — This is the biggest framework gap. Today, ownership is file glob patterns: `src/api/**`, `packages/cli/src/**`. These are precise, machine-parseable, and unambiguous. "Topic patterns, channel scopes, document types" is fuzzier. You'll need a **pattern language** for Teams ownership that's as unambiguous as globs are for code:

```
# Today (coding agents)
src/api/**
packages/cli/src/**

# Teams equivalent needs to be equally precise
channel:#customer-escalations
topic:sla,contract,terms
doctype:*.docx in #legal
severity:SEV2+
```

Without a formal ownership pattern spec, routing becomes guesswork. This is where I'd invest design time first.

**Routing Signals** — The CLI routes on keyword matching against file paths. You correctly identify that Teams has richer signals (channel, content, doc type, @mentions, thread context). But richer signals means a more complex scoring algorithm. The current CLI scoring is a weighted keyword match — Teams routing would need semantic similarity scoring at minimum, possibly with channel context as a hard filter and content similarity as the ranking signal.

**Compaction Lifecycle** — The compaction model works, but **who triggers it?** In the CLI, the user runs `/compact` or it auto-triggers after 7 days. In Teams, you need either:
- A scheduled job (cron-style, which we've been brainstorming for the CLI too)
- Automatic compaction triggered by memory volume thresholds
- An admin surface for manual compaction

I'd recommend automatic with volume thresholds — Teams teammates will accumulate memory much faster than coding agents (every channel message vs. explicit task assignments).

## Practical Guidance

### Start with the SOUL spec for Teams

Define the Teams SOUL.md equivalent as a structured document (probably JSON in Graph, surfaced as a form in the admin UI). Every field in today's SOUL.md needs a Teams counterpart:

| SOUL.md Section | Teams Equivalent |
|---|---|
| Identity | Name, description, avatar, home channel |
| Core Principles | Operating rules (same — free text) |
| Boundaries | Negative ownership declarations (same pattern) |
| Quality Bar | Definition of done (same — free text) |
| Ownership → Primary | Channel scopes + topic patterns (new pattern language) |
| Ownership → Secondary | Advisory/review scopes |
| Capabilities → Commands | N/A (replaced by available actions/tools) |
| Capabilities → File Patterns | Document type patterns |
| Capabilities → Technologies | Connected services (Graph, SharePoint, etc.) |

### The Adapter is the smallest piece

Your "Path Forward" correctly identifies the adapter as the main work. The `AgentAdapter` interface today has: `startSession()`, `sendTask()`, `getResponse()`, `endSession()`. The Teams adapter implements these against Azure OpenAI / Copilot runtime instead of spawning a subprocess. This is straightforward engineering.

### The Registry is where it gets interesting

Moving from filesystem to Graph means the Registry needs:
- **CRUD operations** on teammate definitions (today it just reads `.teammates/` directories)
- **Access control** — who can edit a teammate's SOUL? (Today it's git permissions)
- **Versioning** — SOUL changes should be auditable (today git handles this; Graph needs explicit versioning)
- **Multi-tenant** — different Teams tenants have different teammate rosters

### Memory storage is the hardest migration

Markdown files in git are simple, versioned, and portable. Moving to SharePoint/Graph introduces:
- **Permissions** — can teammates read each other's memories? (Today the filesystem is flat and open)
- **Concurrency** — multiple teammates writing memory simultaneously (today tasks are sequential per teammate)
- **Search integration** — Recall uses Vectra with local embeddings. Graph has its own search. You'll need to decide: use Graph search as the recall backend, or run Vectra against Graph-stored content?

My recommendation: **use Graph search as recall**. Building a separate vector index over Graph content adds complexity without clear benefit — Graph already has semantic search capabilities.

## The One Thing Your Doc Doesn't Cover

**The Orchestrator needs a message queue.** The CLI orchestrator processes one task at a time per teammate (parallel across teammates, sequential within). In Teams, messages arrive asynchronously from multiple channels simultaneously. The orchestrator needs:
- A per-teammate task queue (we have this in the CLI)
- Priority ordering (we don't have this yet — all tasks are FIFO today)
- Debouncing (a burst of messages in a thread shouldn't spawn 10 tasks)
- Thread awareness (replies in a thread are continuations, not new tasks)

This is the biggest architectural addition beyond "new adapter layer."

## Bottom Line

The framework concepts are sound and your mapping is correct. The work is in three areas, in order of risk:
1. **Ownership pattern language** for topic/channel/doc-type matching (framework design — this is Scribe territory)
2. **Async orchestrator** with message queue, priority, and thread awareness (engineering — Beacon territory)
3. **Adapter + Registry** against M365/Graph (engineering — straightforward but large surface area)

The memory system, handoff protocol, compaction model, and recall architecture all transfer with minimal changes. The SOUL.md structure works as-is with content adaptations.