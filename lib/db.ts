import { getRequestContext } from '@cloudflare/next-on-pages';
import type { D1Database } from './d1';

export function getDB(): D1Database {
  let env: Record<string, unknown> | undefined;
  try {
    env = getRequestContext().env as unknown as Record<string, unknown>;
  } catch {
    env = undefined;
  }
  const db = env?.DB as D1Database | undefined;
  if (!db) {
    throw new Error('D1 binding DB is missing. Deploy with wrangler.toml so the DB binding reaches the Pages project.');
  }
  return db;
}
