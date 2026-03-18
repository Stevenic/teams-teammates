/**
 * Bot ID routing and message dispatch.
 *
 * Two modes:
 * - Single-endpoint: one App instance, one bot ID. Messages route
 *   to the active teammate based on ConversationState.
 * - Multi-endpoint: one App instance per bot ID, all in the same
 *   process. Incoming messages dispatch by bot ID to the correct
 *   teammate's App instance.
 *
 * Both modes share the same Express server process.
 */

import { App } from '@microsoft/teams.apps';
import { ConsoleLogger } from '@microsoft/teams.common';
import type {
  FrameworkConfig,
  EndpointMode,
  TeammateContext,
  Activity,
  ConversationReference,
  CardAttachment,
  HandoffActionData,
  HandoffResult,
  ILogger,
  IStorage,
} from './types.js';
import type { TeammateRegistry } from './teammate.js';
import type { ConversationStateManager } from './state.js';
import type { HandoffEngine } from './handoff.js';
import type { MemoryManager } from './memory.js';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SdkContext = any;

/**
 * In-memory storage implementing our IStorage interface.
 * Scoped per-teammate by prefixing keys.
 */
class ScopedStorage implements IStorage {
  private readonly store = new Map<string, unknown>();

  constructor(private readonly prefix: string) {}

  get<T>(key: string): T | undefined {
    return this.store.get(`${this.prefix}:${key}`) as T | undefined;
  }

  set<T>(key: string, value: T): void {
    this.store.set(`${this.prefix}:${key}`, value);
  }

  delete(key: string): void {
    this.store.delete(`${this.prefix}:${key}`);
  }
}

export class Router {
  private readonly apps: Map<string, App> = new Map();
  private readonly storages: Map<string, IStorage> = new Map();
  private readonly mode: EndpointMode;
  private readonly port: number;
  private readonly _memoryManager: MemoryManager;

  constructor(
    private readonly config: FrameworkConfig,
    private readonly registry: TeammateRegistry,
    private readonly stateManager: ConversationStateManager,
    private readonly handoffEngine: HandoffEngine,
    memoryManager: MemoryManager,
    private readonly log: ILogger,
  ) {
    this.mode = config.mode || 'single-endpoint';
    this.port = config.port || 3978;
    this._memoryManager = memoryManager;
  }

  /**
   * Initialize the router — create App instances and register handlers.
   */
  async init(): Promise<void> {
    if (this.mode === 'single-endpoint') {
      this.initSingleEndpoint();
    } else {
      this.initMultiEndpoint();
    }
  }

  /**
   * Start all App instances.
   */
  async start(): Promise<void> {
    if (this.mode === 'single-endpoint') {
      const app = this.apps.get('_single');
      if (!app) throw new Error('Single-endpoint app not initialized');
      await app.start(this.port);
      this.log.info(`Framework listening on port ${this.port} (single-endpoint)`);
    } else {
      // Multi-endpoint: each app on its own port
      let portOffset = 0;
      for (const [name, app] of this.apps) {
        const appPort = this.port + portOffset;
        await app.start(appPort);
        this.log.info(`${name} listening on port ${appPort}`);
        portOffset++;
      }
    }
  }

  /**
   * Stop all App instances.
   */
  async stop(): Promise<void> {
    // The Teams SDK App doesn't expose a stop() method in v2,
    // so we rely on process-level shutdown. This is a placeholder
    // for when the SDK adds graceful shutdown support.
    this.log.info('Router stopping...');
  }

  /** Memory manager reference (used for session ID resolution) */
  get memoryManager(): MemoryManager {
    return this._memoryManager;
  }

  /**
   * Single-endpoint mode: one App, internal routing by conversation state.
   */
  private initSingleEndpoint(): void {
    const { clientId, clientSecret, tenantId } = this.config;
    if (!clientId || !clientSecret || !tenantId) {
      throw new Error('Single-endpoint mode requires clientId, clientSecret, and tenantId in config.');
    }

    const app = new App({
      clientId,
      clientSecret,
      tenantId,
      logger: new ConsoleLogger('framework', { level: this.config.logLevel || 'info' }),
    });

    // Route every message to the active teammate
    app.on('message', async (sdkCtx: SdkContext) => {
      const activity = sdkCtx.activity as Activity;
      const conversationId = activity.conversation.id;

      this.stateManager.touch(conversationId);

      const state = this.stateManager.get(conversationId);
      const teammate = this.registry.get(state.activeTeammate);

      if (!teammate) {
        this.log.error(`No teammate "${state.activeTeammate}" found for conversation ${conversationId}`);
        await sdkCtx.send(`Sorry, I'm having trouble routing your message. Please try again.`);
        return;
      }

      const ctx = this.buildContext(sdkCtx, teammate.name, activity);
      await teammate.handler(ctx);
    });

    // Handle card actions (for handoff consent cards)
    this.registerCardActionHandler(app);

    // Install event
    this.registerInstallHandler(app, () => {
      const dt = this.registry.get(this.config.defaultTeammate || this.registry.list()[0]);
      return dt ? `Hello! I'm ready to help. You're connected to **${dt.name}** — ${dt.description}` : undefined;
    });

    app.event('error', ({ error }) => {
      this.log.error(`Unhandled error: ${error}`);
    });

    this.apps.set('_single', app);
  }

  /**
   * Multi-endpoint mode: one App per teammate, each with its own bot ID.
   */
  private initMultiEndpoint(): void {
    const credentials = this.config.credentials;
    if (!credentials) {
      throw new Error('Multi-endpoint mode requires credentials map in config.');
    }

    for (const teammateName of this.registry.list()) {
      const creds = credentials[teammateName];
      if (!creds) {
        throw new Error(`No credentials provided for teammate "${teammateName}" in multi-endpoint mode.`);
      }

      const app = new App({
        clientId: creds.clientId,
        clientSecret: creds.clientSecret,
        tenantId: creds.tenantId,
        logger: new ConsoleLogger(teammateName.toLowerCase(), {
          level: this.config.logLevel || 'info',
        }),
      });

      const teammate = this.registry.get(teammateName)!;

      app.on('message', async (sdkCtx: SdkContext) => {
        const activity = sdkCtx.activity as Activity;
        const ctx = this.buildContext(sdkCtx, teammate.name, activity);
        await teammate.handler(ctx);
      });

      this.registerInstallHandler(app, () =>
        `Hello! I'm **${teammate.name}** — ${teammate.description}`,
      );

      this.registerCardActionHandler(app);

      app.event('error', ({ error }) => {
        this.log.error(`[${teammateName}] Unhandled error: ${error}`);
      });

      this.apps.set(teammateName, app);
    }
  }

  /**
   * Register the card.action handler on an App instance.
   */
  private registerCardActionHandler(app: App): void {
    // card.action is a valid invoke route for handling Adaptive Card Action.Submit
    (app as { on: (route: string, handler: (ctx: SdkContext) => Promise<unknown>) => void })
      .on('card.action', async (sdkCtx: SdkContext) => {
        const activity = sdkCtx.activity as Activity;
        const data = activity.value as HandoffActionData | undefined;
        if (data?.handoffId) {
          const result = this.handoffEngine.handleCardAction(data);
          if (result.success) {
            await sdkCtx.send(`Handoff complete. You're now talking to a new teammate.`);
          } else {
            await sdkCtx.send(result.reason || 'Handoff was not completed.');
          }
          return { status: 200, body: {} };
        }
        return { status: 200, body: {} };
      });
  }

  /**
   * Register the install.add handler on an App instance.
   */
  private registerInstallHandler(app: App, getMessage: () => string | undefined): void {
    (app as { on: (route: string, handler: (ctx: SdkContext) => Promise<void>) => void })
      .on('install.add', async (sdkCtx: SdkContext) => {
        const msg = getMessage();
        if (msg) {
          await sdkCtx.send(msg);
        }
      });
  }

  /**
   * Build a TeammateContext from the SDK's context and our framework state.
   */
  private buildContext(
    sdkCtx: SdkContext,
    teammateName: string,
    activity: Activity,
  ): TeammateContext {
    const conversationId = activity.conversation.id;

    // Get or create scoped storage for this teammate
    let storage = this.storages.get(teammateName);
    if (!storage) {
      storage = new ScopedStorage(teammateName);
      this.storages.set(teammateName, storage);
    }

    const sendFn = async (content: string | CardAttachment) => {
      if (typeof content === 'string') {
        await sdkCtx.send(content);
      } else {
        await sdkCtx.send(JSON.stringify(content));
      }
    };

    const ctx: TeammateContext = {
      activity,
      send: sendFn,
      reply: sendFn,
      log: this.log,
      storage,
      handoff: async (targetName: string, reason: string, sharedContext?: string[]): Promise<HandoffResult> => {
        return this.handoffEngine.requestHandoff(
          teammateName,
          targetName,
          conversationId,
          reason,
          sharedContext || [],
          async (card) => {
            await sdkCtx.send(JSON.stringify(card));
          },
        );
      },
      ref: (sdkCtx.ref || {}) as ConversationReference,
      user: {
        id: activity.from.id,
        name: activity.from.name,
        aadObjectId: activity.from.aadObjectId,
      },
    };

    return ctx;
  }
}
