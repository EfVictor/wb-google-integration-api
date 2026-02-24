import dotenv from 'dotenv';

dotenv.config();

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) {
    throw new Error(`ENV ${name} is required but not set`);
  }
  return v;
}

function numberEnv(name: string, def: number): number {
  const v = process.env[name];
  if (!v) return def;
  const n = Number(v);
  if (!Number.isFinite(n)) {
    throw new Error(`ENV ${name} must be a number`);
  }
  return n;
}

function stringEnv(name: string, def?: string): string {
  const v = process.env[name];
  if (!v) {
    if (def !== undefined) return def;
    throw new Error(`ENV ${name} must be a string`);
  }
  return v;
}

function listEnv(name: string): string[] {
  const v = process.env[name];
  if (!v) return [];
  return v.split(',').map(s => s.trim()).filter(Boolean);
}

export const env = {
  postgres: {
    host: stringEnv('POSTGRES_HOST', 'postgres'),
    port: numberEnv('POSTGRES_PORT', 5432),
    db: stringEnv('POSTGRES_DB', 'postgres'),
    user: stringEnv('POSTGRES_USER', 'postgres'),
    password: stringEnv('POSTGRES_PASSWORD', 'postgres'),
  },

  wb: {
    apiKey: requireEnv('WB_API_KEY'),
    url: stringEnv(
      'WB_URL',
      'https://common-api.wildberries.ru/api/v1/tariffs/box'
    ),
  },

  cron: {
    wb: stringEnv('WB_CRON', '0 * * * *'),          
    sheets: stringEnv('SHEETS_CRON', '*/30 * * * *') 
  },

  google: {
    sheetsIds: listEnv('GOOGLE_SHEETS_IDS'),
    scriptUrl: requireEnv('GOOGLE_APPS_SCRIPT_URL'),
    secret: requireEnv('GOOGLE_APPS_SCRIPT_SECRET'),
  }
};