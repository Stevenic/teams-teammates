/**
 * Per-teammate environment configuration.
 * Each teammate bot needs its own App Registration credentials.
 */

export interface BotEnv {
  clientId: string;
  clientSecret: string;
  tenantId: string;
  port: number;
}

const teammates = ['FORGE', 'SCRIBE', 'BEACON', 'PIPELINE'] as const;
export type TeammateName = (typeof teammates)[number];

/**
 * Load environment variables for a specific teammate.
 * Expects: CLIENT_ID_<NAME>, CLIENT_SECRET_<NAME>, TENANT_ID_<NAME>, PORT_<NAME>
 */
export function loadBotEnv(name: TeammateName): BotEnv {
  const clientId = process.env[`CLIENT_ID_${name}`];
  const clientSecret = process.env[`CLIENT_SECRET_${name}`];
  const tenantId = process.env[`TENANT_ID_${name}`];
  const port = parseInt(process.env[`PORT_${name}`] || '0', 10);

  if (!clientId || !clientSecret || !tenantId) {
    throw new Error(
      `Missing credentials for ${name}. Set CLIENT_ID_${name}, CLIENT_SECRET_${name}, TENANT_ID_${name} in .env`,
    );
  }

  if (!port) {
    throw new Error(`Missing PORT_${name} in .env`);
  }

  return { clientId, clientSecret, tenantId, port };
}
