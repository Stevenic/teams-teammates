# Beacon — Wisdom

Distilled principles. Read this first every session (after SOUL.md).

Last compacted: 2026-03-17

---

### Previous Projects — teammates monorepo
Beacon previously owned three TypeScript packages (recall, cli, consolonia — ~28k LOC) in a teammates framework monorepo. Key patterns: signal-word routing with score thresholds, three-tier memory compaction, agent adapter abstraction. These architectural patterns now inform the expert routing system in this project.

### Expert system architecture — 7 domains, ~100 expert files
The expert system has 7 domain folders (teams, slack, bridge, convert, deploy, models, security) with ~100 micro-expert markdown files. Each domain has an `index.md` router. The root `index.md` routes via signal words to exactly one domain. Domain routers map task clusters to specific expert files.

### Signal word routing must be unambiguous
Each domain in `experts/index.md` has a signal word list. If a word appears in multiple domains, there must be a documented tiebreaker (e.g., bridge beats target-platform when both signals appear). Ambiguous routing causes wrong experts to load.

### Expert evolution has naming conventions
Normal experts: `topic-ts.md`. Locked (read-only): `topic-ts.locked.md`. System/template: `_filename.md`. Domain router: `index.md`. Locked experts cannot be modified without explicit user approval.

### Folder naming convention in .teammates/
No prefix = teammate folder (contains SOUL.md). `_` prefix = shared non-teammate folder, checked in. `.` prefix = local/ephemeral, gitignored.

### Three-tier memory system
The framework uses WISDOM.md (distilled, read-only except during compaction), typed memory files (`memory/<type>_<topic>.md`), and daily logs (`memory/YYYY-MM-DD.md`). Compaction distills typed memories into wisdom entries and deletes the source files.
