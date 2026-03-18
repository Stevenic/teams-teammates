import 'dotenv/config';
import { App } from '@microsoft/teams.apps';
import { ConsoleLogger } from '@microsoft/teams.common';
import { DevtoolsPlugin } from '@microsoft/teams.dev';
import { loadBotEnv } from '../shared/env.js';

const env = loadBotEnv('SCRIBE');

const app = new App({
  clientId: env.clientId,
  clientSecret: env.clientSecret,
  tenantId: env.tenantId,
  logger: new ConsoleLogger('scribe', { level: 'debug' }),
  plugins: [new DevtoolsPlugin()],
});

app.on('install.add', async ({ send }) => {
  await send("Hello! I'm **Scribe** — I maintain the expert system and documentation. Ask me anything about our knowledge base.");
});

app.on('message', async ({ send, activity }) => {
  await send(`[Scribe] You said: "${activity.text}"`);
});

app.event('start', (logger) => {
  logger.info(`Scribe bot running on port ${env.port}`);
});

app.event('error', ({ error }) => {
  console.error('[Scribe] Unhandled error:', error);
});

app.start(env.port).catch(console.error);
