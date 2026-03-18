/**
 * Conversation state tracking.
 *
 * Tracks which teammate is currently active in each conversation thread.
 * This is the routing authority for single-endpoint mode: when a message
 * arrives, the state tells us which teammate should handle it.
 */

import type { ConversationState, HandoffRequest, ILogger } from './types.js';

export class ConversationStateManager {
  private readonly states = new Map<string, ConversationState>();

  constructor(private readonly defaultTeammate: string, private readonly log: ILogger) {}

  /**
   * Get the state for a conversation. Creates a default state
   * (routed to the default teammate) if none exists.
   */
  get(conversationId: string): ConversationState {
    let state = this.states.get(conversationId);
    if (!state) {
      state = {
        activeTeammate: this.defaultTeammate,
        lastActivity: Date.now(),
      };
      this.states.set(conversationId, state);
      this.log.debug(`New conversation ${conversationId} → ${this.defaultTeammate}`);
    }
    return state;
  }

  /**
   * Set the active teammate for a conversation (after a handoff completes).
   */
  setActiveTeammate(conversationId: string, teammateName: string): void {
    const state = this.get(conversationId);
    const previous = state.activeTeammate;
    state.activeTeammate = teammateName;
    state.lastActivity = Date.now();
    state.pendingHandoff = undefined;
    this.log.info(`Conversation ${conversationId}: ${previous} → ${teammateName}`);
  }

  /**
   * Store a pending handoff request (waiting for user consent in multi-endpoint mode).
   */
  setPendingHandoff(conversationId: string, request: HandoffRequest): void {
    const state = this.get(conversationId);
    state.pendingHandoff = request;
    this.log.debug(`Pending handoff in ${conversationId}: ${request.sourceTeammate} → ${request.targetTeammate}`);
  }

  /**
   * Retrieve and clear a pending handoff request.
   */
  consumePendingHandoff(conversationId: string, handoffId: string): HandoffRequest | undefined {
    const state = this.get(conversationId);
    if (state.pendingHandoff?.id === handoffId) {
      const request = state.pendingHandoff;
      state.pendingHandoff = undefined;
      return request;
    }
    return undefined;
  }

  /**
   * Touch the last activity timestamp for a conversation.
   */
  touch(conversationId: string): void {
    const state = this.get(conversationId);
    state.lastActivity = Date.now();
  }

  /**
   * Clean up stale conversations older than the given age (ms).
   * Default: 30 minutes (matches Copilot SDK idle timeout).
   */
  cleanup(maxAgeMs: number = 30 * 60 * 1000): number {
    const cutoff = Date.now() - maxAgeMs;
    let removed = 0;
    for (const [id, state] of this.states) {
      if (state.lastActivity < cutoff) {
        this.states.delete(id);
        removed++;
      }
    }
    if (removed > 0) {
      this.log.debug(`Cleaned up ${removed} stale conversation(s)`);
    }
    return removed;
  }
}
