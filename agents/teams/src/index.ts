/**
 * Teams Teammates — Multi-Bot Architecture
 *
 * Each teammate runs as a separate process with its own App instance
 * (Teams SDK v2 requires one App per process).
 *
 * Entry points:
 *   src/bots/forge.ts    — port 3978
 *   src/bots/scribe.ts   — port 3979
 *   src/bots/beacon.ts   — port 3980
 *   src/bots/pipeline.ts — port 3981
 *
 * Dev:   npm run dev          (starts all four via concurrently)
 * Solo:  npm run dev:forge    (starts just Forge)
 *
 * Each teammate needs its own Entra ID App Registration,
 * Azure Bot Service resource, and Teams manifest (see appPackage/).
 */

export { loadBotEnv } from './shared/env.js';
export type { BotEnv, TeammateName } from './shared/env.js';
