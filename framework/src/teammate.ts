/**
 * Teammate registration and lifecycle management.
 *
 * Manages the registry of teammate definitions and their lifecycle hooks.
 * The registry is the single source of truth for which teammates exist
 * and how to reach them.
 */

import type { TeammateDefinition, ILogger } from './types.js';

export class TeammateRegistry {
  private readonly teammates = new Map<string, TeammateDefinition>();

  constructor(private readonly log: ILogger) {}

  /**
   * Register a teammate. Throws if a teammate with the same name
   * is already registered (names must be unique).
   */
  register(teammate: TeammateDefinition): void {
    const key = teammate.name.toLowerCase();
    if (this.teammates.has(key)) {
      throw new Error(`Teammate "${teammate.name}" is already registered.`);
    }
    this.teammates.set(key, teammate);
    this.log.info(`Registered teammate: ${teammate.name}`);
  }

  /**
   * Look up a teammate by name (case-insensitive).
   */
  get(name: string): TeammateDefinition | undefined {
    return this.teammates.get(name.toLowerCase());
  }

  /**
   * List all registered teammate names.
   */
  list(): string[] {
    return Array.from(this.teammates.values()).map((t) => t.name);
  }

  /**
   * Call onStart() on all teammates that define it.
   */
  async startAll(): Promise<void> {
    for (const teammate of this.teammates.values()) {
      if (teammate.onStart) {
        this.log.info(`Starting teammate: ${teammate.name}`);
        await teammate.onStart();
      }
    }
  }

  /**
   * Call onShutdown() on all teammates that define it.
   */
  async shutdownAll(): Promise<void> {
    for (const teammate of this.teammates.values()) {
      if (teammate.onShutdown) {
        this.log.info(`Shutting down teammate: ${teammate.name}`);
        await teammate.onShutdown();
      }
    }
  }
}
