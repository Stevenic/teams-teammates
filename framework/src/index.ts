/**
 * Teammates for Teams Framework — Public API
 *
 * Usage:
 *
 *   import { createFramework } from '@teammates-for-teams/framework';
 *
 *   const app = createFramework({
 *     mode: 'single-endpoint',
 *     clientId: process.env.CLIENT_ID,
 *     clientSecret: process.env.CLIENT_SECRET,
 *     tenantId: process.env.TENANT_ID,
 *     teammates: [myTeammate, anotherTeammate],
 *   });
 *
 *   await app.start();
 */

import { ConsoleLogger } from '@microsoft/teams.common';
import type { FrameworkConfig, FrameworkInstance, TeammateDefinition } from './types.js';
import { TeammateRegistry } from './teammate.js';
import { Router } from './router.js';
import { HandoffEngine } from './handoff.js';
import { MemoryManager } from './memory.js';
import { ConversationStateManager } from './state.js';

/**
 * Create and configure a framework instance.
 *
 * This is the main entry point — it wires together:
 * - TeammateRegistry (registration & lifecycle)
 * - ConversationStateManager (active teammate per conversation)
 * - HandoffEngine (consent cards & "Always Allow")
 * - MemoryManager (per-teammate Copilot SDK session directories)
 * - Router (Teams SDK App instances & message dispatch)
 */
export function createFramework(config: FrameworkConfig): FrameworkInstance {
  if (!config.teammates || config.teammates.length === 0) {
    throw new Error('At least one teammate must be provided.');
  }

  const log = new ConsoleLogger('framework', { level: config.logLevel || 'info' });
  const mode = config.mode || 'single-endpoint';
  const defaultTeammate = config.defaultTeammate || config.teammates[0].name;

  // 1. Build the teammate registry
  const registry = new TeammateRegistry(log);
  for (const teammate of config.teammates) {
    registry.register(teammate);
  }

  // 2. Conversation state manager
  const stateManager = new ConversationStateManager(defaultTeammate, log);

  // 3. Handoff engine
  const handoffEngine = new HandoffEngine(mode, registry, stateManager, log);

  // 4. Memory manager
  const memoryManager = new MemoryManager(config.configDir, log);

  // 5. Router (creates Teams SDK App instances)
  const router = new Router(config, registry, stateManager, handoffEngine, memoryManager, log);

  return {
    async start() {
      log.info(`Starting framework in ${mode} mode with ${registry.list().length} teammate(s)`);

      // Ensure memory directories exist
      memoryManager.ensureDirectories(registry.list());

      // Initialize lifecycle hooks
      await registry.startAll();

      // Initialize and start the router
      await router.init();
      await router.start();

      // Set up periodic cleanup of stale conversations
      setInterval(() => stateManager.cleanup(), 5 * 60 * 1000);

      log.info('Framework started.');
    },

    async stop() {
      log.info('Shutting down framework...');
      await router.stop();
      await registry.shutdownAll();
      log.info('Framework stopped.');
    },

    getTeammate(name: string): TeammateDefinition | undefined {
      return registry.get(name);
    },

    listTeammates(): string[] {
      return registry.list();
    },
  };
}

// Re-export all public types
export type {
  FrameworkConfig,
  FrameworkInstance,
  TeammateDefinition,
  TeammateContext,
  TeammateCredentials,
  EndpointMode,
  HandoffRequest,
  HandoffResult,
  HandoffActionData,
  CardAttachment,
  ConversationState,
  Activity,
  ConversationReference,
  UserInfo,
  ILogger,
  IStorage,
} from './types.js';

// Re-export utilities for advanced usage
export { TeammateRegistry } from './teammate.js';
export { ConversationStateManager } from './state.js';
export { HandoffEngine } from './handoff.js';
export { MemoryManager, buildSessionId, getTeammateConfigDir } from './memory.js';
export { Router } from './router.js';
