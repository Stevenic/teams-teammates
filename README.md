# Teammates for Teams

A framework for building multi-agent services on Microsoft Teams. Define domain-specific teammates that collaborate behind a shared backend, with an always-available Teams Expert handling platform operations.

## How It Works

Developers define **teammates** — domain-specific AI agents that each handle a slice of functionality. The framework runs them all in a single backend process and handles routing, handoffs, memory, and Teams platform operations.

```
User ↔ Teams App ↔ Framework Core ↔ [Teammate A, Teammate B, Teams Expert, ...]
```

**Two endpoint modes:**

- **Single endpoint** (default) — One Teams app, one bot identity. Teammates are internal — users see a seamless conversation.
- **Multi-endpoint** (opt-in) — Each teammate is a separate Teams app with its own identity, independently installable.

## Key Concepts

| Concept | Description |
|---------|-------------|
| **Teammate** | A domain-specific agent with its own identity, knowledge, and boundaries |
| **Teams Expert** | Built-in internal agent for platform operations (Adaptive Cards, Graph, proactive messaging). Never user-facing. |
| **Handoff** | Consent-based delegation between teammates via Adaptive Card (multi-endpoint) or silent internal routing (single endpoint) |
| **Knowledge layers** | Build-time `experts/` for development guidance, runtime `.experts/` for Teams Expert operations |

## Project Structure

```
framework/          # Core runtime (npm package)
  src/              # Teammate lifecycle, routing, handoff, memory, Teams Expert
experts/            # Build-time knowledge for AI coding tools (~100 expert files)
examples/           # Example projects (simple-faq, it-helpdesk)
docs/               # Developer documentation
```

## Build-Time Expert Domains

The `experts/` directory contains SDK-accurate knowledge consumed by AI coding tools during development:

| Domain | Experts | Focus |
|--------|---------|-------|
| **Teams** | 35 | `@microsoft/teams-ai` SDK — app init, routing, AI features, auth, Graph |
| **Slack** | 18 | `@slack/bolt` SDK — events, commands, shortcuts, Block Kit, OAuth |
| **Bridge** | 26 | Cross-platform patterns — architecture, identity, UI mapping |
| **Convert** | 8 | Language migration — JS→TS, Java→TS, Ruby→TS, Kotlin→TS |
| **Deploy** | 4 | Cloud deployment — Azure Bot Service, AWS |
| **Models** | 7 | AI model integration — OpenAI, Anthropic, Bedrock, Foundry |
| **Security** | 2 | Input validation, secrets management |

## Getting Started

See [EXPERTS-ONBOARD.md](EXPERTS-ONBOARD.md) for the expert system onboarding playbook, or [DESIGN.md](DESIGN.md) for the full architecture.

## AI Teammates

This project uses the [teammates](.teammates/README.md) framework for multi-agent collaboration:

- **Beacon** — Expert routing infrastructure and meta-tools
- **Scribe** — Expert content, onboarding, and documentation
- **Pipeline** — Evaluation harness and quality assurance
- **Forge** — Bot/agent implementation from expert guidance

## License

See [Team-Teammates/LICENSE](Team-Teammates/LICENSE).
