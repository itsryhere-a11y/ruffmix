import { Redis } from '@upstash/redis';
const e = process.env;
export const db = new Redis({ url: e.KV_REST_API_URL || e.UPSTASH_REDIS_REST_URL, token: e.KV_REST_API_TOKEN || e.UPSTASH_REDIS_REST_TOKEN });
export const token = r => /(?:^|; )s=([a-f0-9]{48})/.exec(r.headers.get('cookie') || '')?.[1];
// Returns the account's permanent id (the name it signed up with). A password change bumps `v`, which signs out older sessions.
export const who = async r => {
  const s = token(r) && await db.get('s:' + token(r));
  if (!s) return null;
  const u = await db.get('u:' + s.u);
  return u && (u.v || 0) === (s.v || 0) ? s.u : null;
};
export const limit = async (key, max, secs) => { const n = await db.incr(key); if (n === 1) await db.expire(key, secs); return n <= max; };
