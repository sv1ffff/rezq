import { getRequestContext } from '@cloudflare/next-on-pages';

type KVNamespace = {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
};

function getKV(): KVNamespace | null {
  try {
    const env = getRequestContext().env as unknown as Record<string, unknown>;
    return (env?.CACHE as KVNamespace) ?? null;
  } catch {
    return null;
  }
}

/**
 * Reads go through the edge KV cache first, so a crawler or a page refresh does not
 * spend D1 rows. Keys are small and short-lived; a miss simply loads from the source.
 */
export async function cached<T>(key: string, ttlSeconds: number, load: () => Promise<T>): Promise<T> {
  const kv = getKV();
  if (!kv) return load();

  try {
    const hit = await kv.get(key);
    if (hit) return JSON.parse(hit) as T;
  } catch {
    // fall through to the source
  }

  const value = await load();
  try {
    await kv.put(key, JSON.stringify(value), { expirationTtl: ttlSeconds });
  } catch {
    // caching is best effort; never fail a request over it
  }
  return value;
}
