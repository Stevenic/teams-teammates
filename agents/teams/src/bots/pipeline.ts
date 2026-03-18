import 'dotenv/config';
import { App } from '@microsoft/teams.apps';
import { ConsoleLogger } from '@microsoft/teams.common';
import { DevtoolsPlugin } from '@microsoft/teams.dev';
import { loadBotEnv } from '../shared/env.js';

const env = loadBotEnv('PIPELINE');

const app = new App({
  clientId: env.clientId,
  clientSecret: env.clientSecret,
  tenantId: env.tenantId,
  logger: new ConsoleLogger('pipeline', { level: 'debug' }),
  plugins: [new DevtoolsPlugin()],
});

app.on('install.add', async ({ send }) => {
  await send("Hey! I'm **Pipeline** — I run evals, validation, and quality checks. Let me know what needs testing.");
});

app.on('message', async ({ send, activity }) => {
  await send(`[Pipeline] You said: "${activity.text}"`);
});

app.event('start', (logger) => {
  logger.info(`Pipeline bot running on port ${env.port}`);
});

app.event('error', ({ error }) => {
  console.error('[Pipeline] Unhandled error:', error);
});

app.start(env.port).catch(console.error);
