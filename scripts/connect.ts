import { existsSync } from 'node:fs';
import { Client } from 'pg';

for (const file of ['.env.local', '.env']) if (existsSync(file)) process.loadEnvFile(file);

export function need(name: string): string {
  const value = process.env[name];
  if (!value) { console.error(`${name} is missing. See .env.example.`); process.exit(1); }
  return value;
}
export async function connect() {
  const client = new Client({ connectionString: need('DATABASE_URL') });
  await client.connect();
  return client;
}
