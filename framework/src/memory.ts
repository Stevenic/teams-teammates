/**
 * Per-teammate memory / session management.
 *
 * Wraps the Copilot SDK's filesystem-based session persistence.
 * The framework's only job here is to structure configDir paths
 * so that each teammate's state is isolated:
 *
 *   {configDir}/{teammateName}/{sessionId}/
 *
 * The Copilot SDK handles actual persistence — we just manage
 * session IDs and directory layout.
 *
 * Production: mount Azure Drive at configDir for durability.
 * Dev: local filesystem (default ~/.copilot/session-state/).
 */

import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import type { ILogger } from './types.js';

/** Default base directory for Copilot SDK session state */
const DEFAULT_CONFIG_DIR = join(
  process.env['HOME'] || process.env['USERPROFILE'] || '.',
  '.copilot',
  'session-state',
);

/**
 * Session ID helpers.
 *
 * The Copilot SDK uses session IDs like:
 *   user-{userId}-{taskId}
 *   tenant-{tenantId}-workflow
 *
 * We extend this with teammate scoping:
 *   {teammateName}-user-{userId}-{conversationId}
 */
export function buildSessionId(
  teammateName: string,
  userId: string,
  conversationId: string,
): string {
  const safeName = teammateName.toLowerCase().replace(/[^a-z0-9-]/g, '-');
  const safeUser = userId.replace(/[^a-zA-Z0-9-]/g, '-');
  const safeConv = conversationId.replace(/[^a-zA-Z0-9-]/g, '-');
  return `${safeName}-user-${safeUser}-${safeConv}`;
}

/**
 * Get the configDir path for a specific teammate.
 */
export function getTeammateConfigDir(
  teammateName: string,
  baseConfigDir?: string,
): string {
  const base = baseConfigDir || DEFAULT_CONFIG_DIR;
  const safeName = teammateName.toLowerCase().replace(/[^a-z0-9-]/g, '-');
  return join(base, safeName);
}

/**
 * Memory manager — initializes directory structure and provides
 * session ID utilities for teammates.
 */
export class MemoryManager {
  private readonly baseDir: string;

  constructor(
    configDir: string | undefined,
    private readonly log: ILogger,
  ) {
    this.baseDir = configDir || DEFAULT_CONFIG_DIR;
  }

  /**
   * Ensure the base directory and per-teammate subdirectories exist.
   */
  ensureDirectories(teammateNames: string[]): void {
    try {
      mkdirSync(this.baseDir, { recursive: true });
      for (const name of teammateNames) {
        const dir = getTeammateConfigDir(name, this.baseDir);
        mkdirSync(dir, { recursive: true });
        this.log.debug(`Memory dir ready: ${dir}`);
      }
    } catch (err) {
      this.log.warn(`Could not create memory directories: ${err}`);
    }
  }

  /**
   * Build a session ID for a teammate + user + conversation.
   */
  sessionId(teammateName: string, userId: string, conversationId: string): string {
    return buildSessionId(teammateName, userId, conversationId);
  }

  /**
   * Get the configDir for a specific teammate (for passing to Copilot SDK).
   */
  configDirFor(teammateName: string): string {
    return getTeammateConfigDir(teammateName, this.baseDir);
  }
}
