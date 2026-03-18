# Beacon — Goals

Derived from DESIGN.md decisions and Beacon's ownership areas (routing infrastructure, meta-tools, domain routers).

---

## G1. Dual-Layer Expert Tooling

**Context:** DESIGN.md locks in two knowledge layers — build-time `experts/` and runtime `framework/src/teams-expert/.experts/`. Both use the same format (same template structure, same sections). Beacon owns the meta-tools that create and analyze experts.

**Work:**
- [ ] Update `experts/builder.md` to support a `--layer` parameter (build-time vs runtime) so it can scaffold experts in either location
- [ ] Update `experts/analyzer.md` to scan both layers and report coverage gaps per layer
- [ ] Update `experts/_expert-ts.md` template with a note that the same template applies to runtime `.experts/` files (different content, same structure)
- [ ] Ensure `experts/researcher.md` workflow works for runtime expert content (Teams platform operations, not SDK guidance)

## G2. Runtime Knowledge Seed Files

**Context:** `framework/src/teams-expert/.experts/` needs initial runtime expert files. The directory exists but content needs to be created. Beacon owns the tooling; Scribe writes the content. Beacon's job is ensuring the routing and structure are ready.

**Work:**
- [ ] Create `framework/src/teams-expert/.experts/index.md` — a runtime domain router for the Teams Expert's knowledge (Adaptive Cards, Graph API, proactive messaging, etc.)
- [ ] Define task clusters and signal words for runtime routing (distinct from build-time `experts/teams/index.md`)
- [ ] Hand off content creation for individual runtime experts to Scribe once the router is ready

## G3. Framework-Aligned Root Router

**Context:** The expert system predates the framework design. Now that the framework architecture is locked (single/multi endpoint, handoff protocol, Teams Expert, memory system), the root router (`experts/index.md`) may need new signal words or routing rules for framework-level tasks.

**Work:**
- [ ] Audit `experts/index.md` signal words against DESIGN.md concepts (handoff, consent card, Teams Expert, endpoint modes, memory system, Copilot SDK)
- [ ] Add framework-level signals if needed (e.g., "handoff", "consent card", "endpoint mode", "Teams Expert") — route these to the appropriate domain
- [ ] Decide: do framework infrastructure tasks (router.ts, handoff.ts, memory.ts) need their own domain, or do they route through Teams?

## G4. Handoff Card Template Validation

**Context:** `framework/src/templates/handoff-card.json` was created. The card data contract and action responses are documented in DESIGN.md. Beacon should verify the template is structurally correct and the action responses match what the handoff engine will expect.

**Work:**
- [ ] Review `handoff-card.json` against Adaptive Card v1.5 schema
- [ ] Verify data binding fields match the DESIGN.md data contract
- [ ] Flag any issues to Forge (who owns the framework runtime code)

## G5. Example Project Expert Coverage

**Context:** DESIGN.md includes `examples/simple-faq/` and `examples/it-helpdesk/`. Developers building from these examples will use the expert system. The analyzer should confirm the expert system covers the patterns these examples will use.

**Work:**
- [ ] Once example projects have code, run `experts/analyzer.md` against them to validate expert coverage
- [ ] Document any gaps found and hand off to Scribe for new expert creation

---

## Priority Order

1. **G3** (root router audit) — foundational, affects all other routing
2. **G1** (dual-layer tooling) — enables G2 and future runtime expert work
3. **G2** (runtime router) — unblocks Scribe for runtime content
4. **G4** (handoff card) — quick review, low effort
5. **G5** (example coverage) — blocked on example code existing
