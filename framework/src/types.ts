/**
 * Core type definitions for the Teams Teammates framework.
 */

/**
 * Activity context passed to teammate handlers.
 * Wraps the Teams SDK context with framework-level additions.
 */
export interface TeammateContext {
  /** The raw Teams SDK activity */
  activity: Activity;
  /** Send a text message (or card) back to the user */
  send: (content: string | CardAttachment) => Promise<void>;
  /** Reply to the current activity */
  reply: (content: string | CardAttachment) => Promise<void>;
  /** Framework-level logger */
  log: ILogger;
  /** Per-teammate storage scoped to this teammate */
  storage: IStorage;
  /** Hand off to another teammate */
  handoff: (targetName: string, reason: string, sharedContext?: string[]) => Promise<HandoffResult>;
  /** The conversation reference for proactive messaging */
  ref: ConversationReference;
  /** Current user info */
  user: UserInfo;
  /** Graph API client (delegated) — undefined if not signed in */
  userGraph?: unknown;
  /** Graph API client (app-only) */
  appGraph?: unknown;
}

/**
 * Minimal activity shape — the Teams SDK provides the full type,
 * but we define the subset the framework depends on.
 */
export interface Activity {
  type: string;
  text?: string;
  from: { id: string; name?: string; aadObjectId?: string };
  conversation: { id: string; tenantId?: string };
  channelId?: string;
  recipient?: { id: string; name?: string };
  value?: unknown;
  [key: string]: unknown;
}

export interface ConversationReference {
  activityId?: string;
  bot: { id: string; name?: string };
  channelId: string;
  conversation: { id: string; tenantId?: string };
  serviceUrl: string;
  user?: { id: string; name?: string; aadObjectId?: string };
}

export interface UserInfo {
  id: string;
  name?: string;
  aadObjectId?: string;
}

export interface CardAttachment {
  contentType: string;
  content: unknown;
}

/**
 * A teammate definition — the unit of domain logic in the framework.
 */
export interface TeammateDefinition {
  /** Unique name (used for routing, handoff, storage scoping) */
  name: string;
  /** Human-readable description shown in handoff cards */
  description: string;
  /** Message handler — called when this teammate is the active responder */
  handler: (ctx: TeammateContext) => Promise<void>;
  /** Optional: Graph permissions this teammate requires */
  graphPermissions?: string[];
  /** Optional: lifecycle hook called on framework start */
  onStart?: () => Promise<void> | void;
  /** Optional: lifecycle hook called on framework shutdown */
  onShutdown?: () => Promise<void> | void;
}

/**
 * Endpoint mode configuration.
 */
export type EndpointMode = 'single-endpoint' | 'multi-endpoint';

/**
 * Per-teammate credentials for multi-endpoint mode.
 */
export interface TeammateCredentials {
  clientId: string;
  clientSecret: string;
  tenantId: string;
}

/**
 * Framework configuration passed to createFramework().
 */
export interface FrameworkConfig {
  /** Endpoint mode — default: 'single-endpoint' */
  mode?: EndpointMode;

  /** Teammates to register */
  teammates: TeammateDefinition[];

  /**
   * Single-endpoint credentials (required in single-endpoint mode).
   * In multi-endpoint mode, each teammate provides its own credentials.
   */
  clientId?: string;
  clientSecret?: string;
  tenantId?: string;

  /**
   * Multi-endpoint credentials — keyed by teammate name.
   * Only used when mode is 'multi-endpoint'.
   */
  credentials?: Record<string, TeammateCredentials>;

  /** Port to listen on (default: 3978) */
  port?: number;

  /** Base directory for Copilot SDK session storage (default: ~/.copilot/session-state) */
  configDir?: string;

  /** Log level (default: 'info') */
  logLevel?: 'debug' | 'info' | 'warn' | 'error';

  /** Default teammate name — the first responder for new conversations */
  defaultTeammate?: string;
}

/**
 * Handoff request data.
 */
export interface HandoffRequest {
  id: string;
  sourceTeammate: string;
  targetTeammate: string;
  reason: string;
  sharedContext: string[];
  conversationId: string;
  timestamp: number;
}

/**
 * Result of a handoff attempt.
 */
export interface HandoffResult {
  success: boolean;
  /** If declined or failed, the reason */
  reason?: string;
}

/**
 * Handoff card action data submitted by the user.
 */
export interface HandoffActionData {
  action: 'approve' | 'decline';
  handoffId: string;
  conversationId: string;
  alwaysAllow?: string; // "true" | "false" from Adaptive Card toggle
}

/**
 * Conversation state — tracks which teammate is active per conversation.
 */
export interface ConversationState {
  /** Currently active teammate name */
  activeTeammate: string;
  /** Timestamp of last activity */
  lastActivity: number;
  /** Pending handoff request, if any */
  pendingHandoff?: HandoffRequest;
}

/**
 * Minimal logger interface compatible with Teams SDK's ILogger.
 */
export interface ILogger {
  debug(message: string, ...args: unknown[]): void;
  info(message: string, ...args: unknown[]): void;
  warn(message: string, ...args: unknown[]): void;
  error(message: string, ...args: unknown[]): void;
}

/**
 * Generic key-value storage interface.
 */
export interface IStorage {
  get<T>(key: string): T | undefined;
  set<T>(key: string, value: T): void;
  delete(key: string): void;
}

/**
 * The running framework instance returned by createFramework().
 */
export interface FrameworkInstance {
  /** Start listening for incoming activities */
  start(): Promise<void>;
  /** Graceful shutdown */
  stop(): Promise<void>;
  /** Get a registered teammate by name */
  getTeammate(name: string): TeammateDefinition | undefined;
  /** List all registered teammate names */
  listTeammates(): string[];
}
