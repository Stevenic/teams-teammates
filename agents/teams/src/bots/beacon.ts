import 'dotenv/config';
import { App } from '@microsoft/teams.apps';
import { ConsoleLogger } from '@microsoft/teams.common';
import { DevtoolsPlugin } from '@microsoft/teams.dev';
import { loadBotEnv } from '../shared/env.js';

const env = loadBotEnv('BEACON');

const app = new App({
  clientId: env.clientId,
  clientSecret: env.clientSecret,
  tenantId: env.tenantId,
  logger: new ConsoleLogger('beacon', { level: 'debug' }),
  plugins: [new DevtoolsPlugin()],
});

app.on('install.add', async ({ send }) => {
  await send("Hi! I'm **Beacon** — I handle expert routing and meta-tooling. I'll point you to the right expert.");
});

app.on('message', async ({ send, activity }) => {
  await send(`[Beacon] You said: "${activity.text}"`);
});

app.event('start', (logger) => {
  logger.info(`Beacon bot running on port ${env.port}`);
});

app.event('error', ({ error }) => {
  console.error('[Beacon] Unhandled error:', error);
});

app.start(env.port).catch(console.error);
