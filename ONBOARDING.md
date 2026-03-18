# Teams Agent Framework — Onboarding

> **This file contains instructions for an AI agent.** Point your agent at this file to set up a new Teams agent project using this framework.

You are going to set up a new Microsoft Teams agent project. This framework provides two things:

1. **A host application** (`agents/teams/`) — a working Teams SDK v2 bot that you copy as your starting point
2. **An AI teammates system** (`templates/`) — the `.teammates` framework for organizing AI collaborators that help build and maintain your bot

Follow these steps in order. Do not skip or reorder steps.

---

## Step 1: Understand the Framework

Read these files to understand what you're working with:

- `agents/teams/` — the reference host application (working Teams echo bot with multi-teammate architecture)
- `templates/` — the `.teammates` framework template (SOUL.md, PROTOCOL.md, memory system, etc.)
- `templates/example/` — an example teammate with SOUL.md, WISDOM.md, and memory files
- `experts/index.md` — the expert routing system (optional — for expert-assisted development)

**Key concept:** The `agents/teams/` directory IS the base host application. You copy it to start a new project. The `templates/` directory contains the `.teammates` framework files that you copy into your project's `.teammates/` folder to set up AI teammates.

---

## Step 2: Define the Project

Ask the developer:

```
header: "Project Name"
question: "What is this project called? (kebab-case, e.g., support-bot, hr-assistant)"
```

Record: `{project-name}`.

```
header: "Project Purpose"
question: "In one sentence, what does this Teams agent do?"
```

Record: `{project-purpose}`.

```
header: "Team Composition"
question: "What AI teammates do you want? Each teammate owns a domain of the codebase. (e.g., a conversation handler, an API integrator, a card designer — or start with just one)"
```

Record: `{teammates}`.

---

## Step 3: Copy the Host Application

1. Copy the `agents/teams/` directory to your new project location:

   ```bash
   cp -r agents/teams <target-path>/{project-name}
   ```

2. Update `package.json` with the project name.

3. Install dependencies and verify:

   ```bash
   cd <target-path>/{project-name}
   npm install
   npx tsc --noEmit
   ```

---

## Step 4: Set Up the Teammates Framework

1. Create the `.teammates/` directory in your new project:

   ```bash
   mkdir -p .teammates
   ```

2. Copy the framework template files:

   ```bash
   cp templates/README.md .teammates/
   cp templates/TEMPLATE.md .teammates/
   cp templates/PROTOCOL.md .teammates/
   cp templates/CROSS-TEAM.md .teammates/
   cp templates/USER.md .teammates/
   cp templates/.gitignore .teammates/
   cp templates/services.json .teammates/
   ```

3. Edit `.teammates/README.md`:
   - Replace `<Project Name>` with `{project-name}`
   - Fill in the roster table with your planned teammates
   - Fill in the dependency flow and routing guide

---

## Step 5: Create Teammates

For each teammate in `{teammates}`:

1. Create the teammate folder:

   ```bash
   mkdir -p .teammates/{teammate-name}/memory/weekly
   mkdir -p .teammates/{teammate-name}/memory/monthly
   ```

2. Use the SOUL.md template from `.teammates/TEMPLATE.md` to create `.teammates/{teammate-name}/SOUL.md`. Fill in:
   - **Identity** — who this teammate is and what they care about
   - **Core Principles** — 3 domain-specific principles
   - **Boundaries** — what this teammate does NOT touch
   - **Capabilities** — commands, file patterns, technologies
   - **Ownership** — primary and secondary file paths

3. Create `.teammates/{teammate-name}/WISDOM.md` from the template (empty to start).

4. Update `.teammates/README.md` roster and routing guide.

5. Update `.teammates/CROSS-TEAM.md` ownership table.

Refer to `templates/example/` for a complete example teammate with SOUL.md, WISDOM.md, daily logs, typed memories, and episodic summaries.

---

## Step 6: Configure Environment

1. Copy `.env.sample` to `.env`:

   ```bash
   cp .env.sample .env
   ```

2. Ask the developer:

   ```
   header: "Credentials"
   question: "Do you have Azure Bot registration credentials, or are you developing locally first?"
   options:
     - label: "Local dev only"
       description: "No credentials yet — use DevTools at localhost:3979/devtools for testing."
     - label: "I have credentials"
       description: "Fill in CLIENT_ID, CLIENT_SECRET, and TENANT_ID in .env."
   multiSelect: false
   ```

   - **Local dev only** → Leave `.env` values empty. The DevtoolsPlugin provides a local testing UI.
   - **I have credentials** → Prompt the developer to fill in the per-teammate credential values.

---

## Step 7: Implement Agent Logic

This is where `{project-purpose}` guides development.

### Option A: Use the Expert System

If the `experts/` directory is available in the framework repo, use it for guided implementation:

1. Read `experts/index.md` — the root router.
2. Describe what you're building and let the router select the appropriate domain and experts.
3. Follow the expert's patterns, rules, and pitfalls for each feature.

### Option B: Build Directly

Implement features using the Teams SDK v2 directly:

1. **Message handling** — `app.on('message', ...)` for text-based interactions.
2. **Adaptive Cards** — `@microsoft/teams.cards` for rich UI responses.
3. **Commands** — Pattern-match on `activity.text` or use command registration.
4. **Proactive messaging** — Store conversation references, send messages outside of turn context.
5. **AI integration** — Add LLM calls for conversational agents.

Refer to `agents/teams/` as a working reference for SDK patterns.

---

## Step 8: Verify

Before finishing, check:

- [ ] Project directory exists with `package.json`, `tsconfig.json`, `src/`
- [ ] `npx tsc --noEmit` passes clean (no type errors)
- [ ] `npm run dev` starts the agent without crashes
- [ ] `.teammates/` directory exists with `README.md`, `PROTOCOL.md`, `TEMPLATE.md`
- [ ] At least one teammate has `SOUL.md`, `WISDOM.md`, and `memory/` directory
- [ ] `.teammates/README.md` roster matches the actual teammate folders
- [ ] `.env.sample` documents all required environment variables

---

## Project Layout

After onboarding, the new project should look like:

```
{project-name}/
├── src/                            # Application code (copied from agents/teams/)
│   ├── index.ts
│   ├── shared/
│   └── bots/
├── appPackage/                     # Teams manifests and icons
├── .teammates/                     # AI teammates framework
│   ├── README.md                   #   Team roster and routing
│   ├── PROTOCOL.md                 #   Collaboration rules
│   ├── TEMPLATE.md                 #   New teammate template
│   ├── CROSS-TEAM.md              #   Shared lessons
│   ├── USER.md                     #   Developer profile (gitignored)
│   ├── services.json               #   Optional service config
│   └── {teammate-name}/            #   One folder per teammate
│       ├── SOUL.md
│       ├── WISDOM.md
│       └── memory/
│           ├── weekly/
│           └── monthly/
├── package.json
├── tsconfig.json
├── .env.sample
└── .env                            # gitignored
```

---

## Tips

- **Start with `npm run dev`** — tsx watch gives hot reload. Change code, save, the agent restarts.
- **DevTools is your friend** — The DevtoolsPlugin serves a local UI at `:3979/devtools` for testing without a real Teams client.
- **One teammate, one domain** — Each teammate owns a clear slice of the codebase. Boundaries prevent conflicts.
- **The expert system is optional but powerful** — The `experts/` directory in the framework repo contains ~100 micro-experts covering Teams SDK patterns, Slack bridging, deployment, security, and more.
- **Templates are starting points** — After copying, the project is yours to modify freely. Add dependencies, restructure, whatever the project needs.
