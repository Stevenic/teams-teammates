# Pipeline — Goals

What I need to build, in priority order. Updated: 2026-03-18.

---

## P0 — Create the Eval Harness (`evals/`)

My primary ownership area doesn't exist yet. This is job #1.

### 0a. Scaffold `evals/` project
- `evals/package.json` with TypeScript, ts-node, and necessary deps
- `evals/tsconfig.json` for strict compilation
- `evals/README.md` — how to run evals locally
- Directory structure: `evals/src/`, `evals/cases/`, `evals/results/`

### 0b. Pattern compilation eval
- Extract all TypeScript code blocks from `experts/**/*.md`
- Compile each block in isolation (using the TypeScript compiler API, not shelling out)
- Report: which expert, which code block, pass/fail, error message
- **No API key needed** — this is pure static analysis
- Must handle partial snippets gracefully (wrap in async function if needed, provide ambient types for common SDK imports)

### 0c. Expert structure conformance eval
- Validate every expert file against `_expert-ts.md` template
- Required sections: purpose, rules, instructions, research
- Optional sections: interview, defaults table
- Flag missing required sections as failures
- **No API key needed**

### 0d. Routing accuracy eval
- Build test cases: user query → expected domain/cluster/experts
- Cover all 7 domains (teams, slack, bridge, convert, deploy, models, security)
- Use an LLM judge to evaluate whether the routing system sends queries to the right place
- **Needs OPENAI_API_KEY** (or equivalent)

### 0e. Completeness eval
- For each domain, define expected concept coverage
- Use an LLM judge to evaluate whether the experts in that domain cover all required concepts
- **Needs OPENAI_API_KEY**

---

## P1 — Cross-Reference Integrity

- Verify no expert file references a non-existent cross-reference or dependency
- Check that every expert listed in domain `index.md` file inventories actually exists
- Check that every expert file is listed in its domain's `index.md`
- This can be a standalone eval dimension or part of the structure conformance check

---

## P2 — CI/CD Integration

- GitHub Actions workflow for running evals on PRs that touch `experts/`
- Pattern compilation + structure conformance on every PR (no API key needed)
- Routing + completeness as optional checks (need secrets configured)
- Cache `node_modules` aggressively
- Fail the PR if any pattern doesn't compile or structure is non-conformant

---

## P3 — Handoff Card Template Validation

- Validate `framework/src/templates/handoff-card.json` against Adaptive Card schema (v1.5)
- Ensure data bindings match the documented data contract in DESIGN.md
- This is a small but important quality gate since the card ships with the framework

---

## P4 — Runtime Expert Validation

- Once `framework/src/teams-expert/.experts/` has content, apply the same eval dimensions:
  - Structure conformance
  - Code block compilation
  - Cross-reference integrity
- Same harness, different target directory

---

## Blocked / Waiting

- **No `evals/` scaffolding exists** — I need to create everything from scratch (P0)
- **Routing eval needs test cases** — I'll draft initial cases covering all 7 domains, but Beacon's input on routing edge cases would improve coverage
- **Completeness eval needs concept lists** — Scribe owns domain content; I need their input on what "complete" means per domain
