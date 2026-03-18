import 'dotenv/config';
import { App } from '@microsoft/teams.apps';
import { ConsoleLogger } from '@microsoft/teams.common';
import { DevtoolsPlugin } from '@microsoft/teams.dev';
import { loadBotEnv } from '../shared/env.js';

const env = loadBotEnv('FORGE');

const app = new App({
  clientId: env.clientId,
  clientSecret: env.clientSecret,
  tenantId: env.tenantId,
  logger: new ConsoleLogger('forge', { level: 'debug' }),
  plugins: [new DevtoolsPlugin()],
});

app.on('install.add', async ({ send }) => {
  await send("Hey! I'm **Forge** — I build bots and agents. What are we shipping?");
});

app.on('message', async ({ send, activity }) => {
  await send(`[Forge] You said: "${activity.text}"`);
});

app.event('start', (logger) => {
  logger.info(`Forge bot running on port ${env.port}`);
});

app.event('error', ({ error }) => {
  console.error('[Forge] Unhandled error:', error);
});

app.start(env.port).catch(console.error);
