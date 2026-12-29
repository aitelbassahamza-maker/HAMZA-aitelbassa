import 'server-only';

/** Render gives its own address in RENDER_EXTERNAL_URL, so a demo there needs no setting. */
const siteUrl = (process.env.SITE_URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:3000').replace(/\/$/, '');

/** Which services are connected. Everything else reads these flags instead of process.env. */
export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '',
  supabaseSecret: process.env.SUPABASE_SECRET_KEY ?? '',
  databaseUrl: process.env.DATABASE_URL ?? '',
  siteUrl,
  aiKey: process.env.ANTHROPIC_API_KEY ?? '',
  aiModel: process.env.AI_MODEL || 'claude-opus-5-6',
};

const connected = [env.supabaseUrl, env.supabaseKey, env.supabaseSecret, env.databaseUrl];

/**
 * Demo mode uses an embedded database with public sample accounts, so it must never start by accident:
 * in production it needs DEMO_MODE=true, and a half-filled Supabase configuration is an error.
 */
export function isDemo(): boolean {
  const filled = connected.filter(Boolean).length;
  if (filled === connected.length) return false;
  if (filled > 0) {
    throw new Error('Supabase is only partly configured. Set all four variables listed in .env.example, or none.');
  }
  if (process.env.NODE_ENV === 'production' && process.env.DEMO_MODE !== 'true') {
    throw new Error('No database configured. Set the Supabase variables, or DEMO_MODE=true to run the demo.');
  }
  return true;
}

export const hasAi = () => env.aiKey !== '';
