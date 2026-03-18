# Teams Teammates — Bot Platform Expert System

An AI-native expert system for building conversational bots and agents on Microsoft Teams and Slack. ~100 micro-expert files across 7 domains provide SDK-accurate rules, patterns, and pitfalls that any AI coding tool can consume.

## Domains

| Domain | Experts | Focus |
|--------|---------|-------|
| **Teams** | 35 | `@microsoft/teams-ai` SDK — app init, routing, AI features, auth, Graph, MCP, A2A |
| **Slack** | 18 | `@slack/bolt` SDK — events, commands, shortcuts, Block Kit, OAuth, Deno CLI |
| **Bridge** | 26 | Cross-platform patterns — architecture, identity, UI mapping, transport |
| **Convert** | 8 | Language migration — JS→TS, Java→TS, Ruby→TS, Kotlin→TS, type mapping |
| **Deploy** | 4 | Cloud deployment — Azure Bot Service, AWS, CLI references |
| **Models** | 7 | AI model integration — OpenAI, Anthropic, Bedrock, Foundry, OSS |
| **Security** | 2 | Input validation, secrets management |

## Getting Started

See [EXPERTS-ONBOARD.md](EXPERTS-ONBOARD.md) for the step-by-step onboarding playbook.

## Structure

```
experts/           # Micro-expert files organized by domain
  index.md         # Root router — routes tasks to the right domain
  */index.md       # Domain routers — routes to specific experts
  _expert-ts.md    # Expert file template
agents/            # Agent configurations
templates/         # .teammates framework files
.teammates/        # AI teammate definitions (Beacon, Scribe, Pipeline, Forge)
```

## AI Teammates

This project uses the [teammates](Team-Teammates/) framework for multi-agent collaboration:

- **Beacon** — Expert routing infrastructure and meta-tools
- **Scribe** — Expert content, onboarding, and documentation
- **Pipeline** — Evaluation harness and quality assurance
- **Forge** — Bot/agent implementation from expert guidance

## License

See [Team-Teammates/LICENSE](Team-Teammates/LICENSE).
