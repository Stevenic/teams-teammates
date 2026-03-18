/**
 * Handoff engine — manages teammate-to-teammate transfers.
 *
 * Two modes:
 * - Single-endpoint: silent internal routing (no consent card).
 *   The user sees one bot identity, so handoffs are invisible.
 * - Multi-endpoint: sends an Adaptive Card for user consent.
 *   The "Always Allow" option suppresses future prompts for that pair.
 */

import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type {
  EndpointMode,
  HandoffRequest,
  HandoffResult,
  HandoffActionData,
  CardAttachment,
  ILogger,
} from './types.js';
import type { TeammateRegistry } from './teammate.js';
import type { ConversationStateManager } from './state.js';

/**
 * Load the handoff consent card template.
 * Returns the raw JSON template with ${placeholder} tokens.
 */
function loadCardTemplate(): unknown {
  // Resolve relative to this file's compiled location (dist/templates/)
  const templatePath = join(__dirname, 'templates', 'handoff-card.json');
  const raw = readFileSync(templatePath, 'utf-8');
  return JSON.parse(raw);
}

/**
 * "Always Allow" preference store.
 * Keyed by "sourceTeammate→targetTeammate" pairs.
 * Persisted per-conversation so different users have independent preferences.
 */
type AlwaysAllowKey = string; // "source→target"
type ConversationAllowMap = Map<AlwaysAllowKey, boolean>;

function makeAllowKey(source: string, target: string): AlwaysAllowKey {
  return `${source.toLowerCase()}→${target.toLowerCase()}`;
}

export class HandoffEngine {
  private readonly alwaysAllowStore = new Map<string, ConversationAllowMap>();
  private cardTemplate: unknown | null = null;

  constructor(
    private readonly mode: EndpointMode,
    private readonly registry: TeammateRegistry,
    private readonly stateManager: ConversationStateManager,
    private readonly log: ILogger,
  ) {}

  /**
   * Initiate a handoff from one teammate to another.
   *
   * In single-endpoint mode: executes immediately (silent routing).
   * In multi-endpoint mode: sends a consent card unless "Always Allow" is set.
   */
  async requestHandoff(
    sourceTeammate: string,
    targetTeammate: string,
    conversationId: string,
    reason: string,
    sharedContext: string[],
    sendCard: (card: CardAttachment) => Promise<void>,
  ): Promise<HandoffResult> {
    // Validate target exists
    const target = this.registry.get(targetTeammate);
    if (!target) {
      return { success: false, reason: `Unknown teammate: ${targetTeammate}` };
    }

    // Single-endpoint: silent handoff, no consent needed
    if (this.mode === 'single-endpoint') {
      this.stateManager.setActiveTeammate(conversationId, target.name);
      this.log.info(`Silent handoff: ${sourceTeammate} → ${target.name} in ${conversationId}`);
      return { success: true };
    }

    // Multi-endpoint: check "Always Allow" preference
    if (this.isAlwaysAllowed(conversationId, sourceTeammate, targetTeammate)) {
      this.stateManager.setActiveTeammate(conversationId, target.name);
      this.log.info(`Auto-approved handoff: ${sourceTeammate} → ${target.name} in ${conversationId}`);
      return { success: true };
    }

    // Multi-endpoint: send consent card and wait for user action
    const request: HandoffRequest = {
      id: randomUUID(),
      sourceTeammate,
      targetTeammate: target.name,
      reason,
      sharedContext,
      conversationId,
      timestamp: Date.now(),
    };

    this.stateManager.setPendingHandoff(conversationId, request);

    const card = this.buildConsentCard(request);
    await sendCard(card);

    this.log.info(`Consent card sent for handoff ${request.id}: ${sourceTeammate} → ${target.name}`);

    // The handoff is now pending — it completes when handleCardAction() is called
    return { success: true, reason: 'Consent card sent — awaiting user response' };
  }

  /**
   * Handle the user's response to a consent card (approve/decline).
   * Called from the router when a card action is received.
   */
  handleCardAction(data: HandoffActionData): HandoffResult {
    const request = this.stateManager.consumePendingHandoff(data.conversationId, data.handoffId);
    if (!request) {
      this.log.warn(`No pending handoff found for ${data.handoffId}`);
      return { success: false, reason: 'Handoff request not found or expired' };
    }

    if (data.action === 'decline') {
      this.log.info(`Handoff ${data.handoffId} declined by user`);
      return { success: false, reason: 'User declined the handoff' };
    }

    // Approve
    this.stateManager.setActiveTeammate(request.conversationId, request.targetTeammate);

    // Store "Always Allow" preference if checked
    if (data.alwaysAllow === 'true') {
      this.setAlwaysAllowed(request.conversationId, request.sourceTeammate, request.targetTeammate);
      this.log.info(`Always Allow set: ${request.sourceTeammate} → ${request.targetTeammate}`);
    }

    this.log.info(`Handoff ${data.handoffId} approved: ${request.sourceTeammate} → ${request.targetTeammate}`);
    return { success: true };
  }

  /**
   * Build an Adaptive Card attachment for the consent prompt.
   */
  private buildConsentCard(request: HandoffRequest): CardAttachment {
    if (!this.cardTemplate) {
      this.cardTemplate = loadCardTemplate();
    }

    // Deep clone the template and replace placeholders
    const cardJson = JSON.stringify(this.cardTemplate)
      .replace(/\$\{sourceTeammate\}/g, request.sourceTeammate)
      .replace(/\$\{targetTeammate\}/g, request.targetTeammate)
      .replace(/\$\{reason\}/g, request.reason)
      .replace(/\$\{handoffId\}/g, request.id)
      .replace(/\$\{conversationId\}/g, request.conversationId);

    const card = JSON.parse(cardJson);

    // Replace the sharedContext data-bound FactSet with actual facts
    if (card.body) {
      const factSetIndex = card.body.findIndex(
        (el: { type?: string }) => el.type === 'FactSet',
      );
      if (factSetIndex !== -1) {
        card.body[factSetIndex] = {
          type: 'FactSet',
          facts: request.sharedContext.map((item) => ({
            title: '\u2022',
            value: item,
          })),
        };
      }
    }

    return {
      contentType: 'application/vnd.microsoft.card.adaptive',
      content: card,
    };
  }

  /**
   * Check if "Always Allow" is set for a source→target pair in a conversation.
   */
  private isAlwaysAllowed(conversationId: string, source: string, target: string): boolean {
    const convMap = this.alwaysAllowStore.get(conversationId);
    if (!convMap) return false;
    return convMap.get(makeAllowKey(source, target)) === true;
  }

  /**
   * Set "Always Allow" for a source→target pair in a conversation.
   */
  private setAlwaysAllowed(conversationId: string, source: string, target: string): void {
    let convMap = this.alwaysAllowStore.get(conversationId);
    if (!convMap) {
      convMap = new Map();
      this.alwaysAllowStore.set(conversationId, convMap);
    }
    convMap.set(makeAllowKey(source, target), true);
  }
}
