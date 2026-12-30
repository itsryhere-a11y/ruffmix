import { del } from '@vercel/blob';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { db, who, token, limit } from './_lib.js';
const J = (d, status = 200, headers) => Response.json(d, { status, headers });
const fail = (error, status = 400) => J({ error }, status);
const cookie = (t, age) => ({ 'set-cookie': `s=${t}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}` });
const text = (v, n = 80) => String(v ?? '').trim().slice(0, n);
const mine = (url, me) => new RegExp(`^https://[\\w-]+\\.public\\.blob\\.vercel-storage\\.com/media/${me}/[\\w.-]+$`).test(url) ? url : '';

// Data is stored under permanent account ids; only the shown username changes. These translate between the two.
// Values are wrapped in objects so Redis doesn't parse names like "true" or "null".
const idFor = async name => (await db.get('n:' + name))?.id ?? (await db.exists('u:' + name) ? name : null);
const namer = async () => { const names = await db.hgetall('names') || {}; return id => names[id]?.n ?? id; };
const rekey = (o, show) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [show(k), v]));
const NAME = /^[a-z]\w{2,19}$/, WEEK = 6048e5, NAME_CHANGES = 2;
const recentChanges = u => (u?.changes || []).filter(t => Date.now() - t < WEEK);
const hashPw = (pw, salt) => scryptSync(pw, salt, 32).toString('hex');
const checkPw = (pw, u) => timingSafeEqual(Buffer.from(hashPw(pw, u.salt)), Buffer.from(u.hash));
const signIn = async (id, v = 0) => { const t = randomBytes(24).toString('hex'); await db.set('s:' + t, { u: id, v }, { ex: 2592000 }); return cookie(t, 2592000); };
// Stops two requests editing the same account at once.
const locked = async (id, job) => {
  if (!await db.set('lock:' + id, 1, { nx: true, ex: 10 })) return fail('Still saving your last change. Try again.', 429);
  try { return await job(); } finally { await db.del('lock:' + id); }
};

const inbox = async (me, show) => ({
  msgs: (await db.lrange('in:' + me, 0, -1)).map(m => ({ ...m, from: show(m.from), to: show(m.to) })),
  collabs: Object.values(await db.hgetall('collabs') || {}).filter(c => c.from === me || c.to === me).map(c => ({ ...c, from: show(c.from), to: show(c.to) }))
});

export async function POST(req) {
  const b = await req.json(), { a } = b, me = await who(req);
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || 'local';

  if (a === 'signup' || a === 'login') {
    if (!await limit('rl:' + ip, 20, 600)) return fail('Too many tries. Wait 10 minutes.', 429);
    const name = text(b.name, 20).toLowerCase(), pw = String(b.pw || '');
    if (!NAME.test(name) || pw.length < 8 || pw.length > 100) return fail('Username: 3–20 letters, numbers or _, starting with a letter. Password: 8+ characters.');
    if (a === 'signup') {
      const salt = randomBytes(16).toString('hex');
      // claim the name first, so a signup and a rename can't both get it
      const claimed = await db.set('n:' + name, { id: name }, { nx: true });
      if (!claimed || !await db.set('u:' + name, { salt, hash: hashPw(pw, salt) }, { nx: true })) return fail('That username is taken.', 409);
      return J({}, 200, await signIn(name));
    }
    const id = await idFor(name), u = id && await db.get('u:' + id);
    if (!u || (await namer())(id) !== name || !checkPw(pw, u)) return fail('Wrong username or password.', 401);
    return J({}, 200, await signIn(id, u.v));
  }
  if (a === 'feed') {
    const [s, al, plays, likes] = await Promise.all([db.hgetall('songs'), db.hgetall('albums'), db.hgetall('plays'), me ? db.smembers('likes:' + me) : []]);
    const songs = Object.values(s || {}).filter(x => x.pub || x.user === me || x.collabs?.includes(me));
    const albums = Object.values(al || {}).filter(x => x.user === me || songs.some(y => y.album === x.id));
    const follows = me ? (await db.smembers('follows:' + me)).map(String) : [];
    const show = await namer(), credit = x => ({ ...x, user: show(x.user), ...x.collabs && { collabs: x.collabs.map(show) } });
    const former = await db.hgetall('former') || {};
    const changes = me ? recentChanges(await db.get('u:' + me)) : [];
    return J({ me: me && show(me), uid: me, songs: songs.map(credit), albums: albums.map(credit), plays: plays || {}, likes, follows: follows.map(show), inbox: me ? await inbox(me, show) : null,
      profiles: rekey(await db.hgetall('profiles'), show), followers: rekey(await db.hgetall('followers'), show),
      aliases: Object.fromEntries(Object.entries(former).map(([old, x]) => [old, show(x.id)]).filter(([old, now]) => old !== now)),
      nameChanges: { left: Math.max(0, NAME_CHANGES - changes.length), next: changes.length >= NAME_CHANGES ? changes[0] + WEEK : 0 } });
  }
  const song = b.id ? await db.hget('songs', b.id) : null;
  const visible = song && (song.pub || song.user === me || song.collabs?.includes(me));
  if (a === 'pulse') {
    let live = 0;
    if (visible) {
      const k = 'live:' + b.id;
      await db.zadd(k, { score: Date.now(), member: me || ip });
      await db.zremrangebyscore(k, 0, Date.now() - 15000);
      await db.expire(k, 60);
      live = await db.zcard(k);
    }
    return J({ live, plays: await db.hgetall('plays') || {} });
  }
  if (a === 'play') {
    // one counted stream per listener per song length
    if (visible && await db.set(`seen:${b.id}:${me || ip}`, 1, { nx: true, ex: Math.max(30, song.dur | 0) })) await db.hincrby('plays', b.id, 1);
    return J({});
  }
  if (a === 'comments') { const show = await namer(); return J(visible ? (await db.lrange('c:' + b.id, 0, -1)).map(c => ({ ...c, user: show(c.user) })) : []); }
  if (!me) return fail('Log in first.', 401);

  if (a === 'logout') { await db.del('s:' + token(req)); return J({}, 200, cookie('', 0)); }
  if (a === 'username') return locked(me, async () => {
    const name = String(b.name ?? '').trim().toLowerCase(), u = await db.get('u:' + me), old = (await namer())(me);
    if (!NAME.test(name)) return fail('3–20 letters, numbers or _, starting with a letter.');
    if (name === old) return fail('That’s already your username.');
    const changes = recentChanges(u);
    if (changes.length >= NAME_CHANGES) return fail(`You can change your username ${NAME_CHANGES} times every 7 days. Try again after ${new Date(changes[0] + WEEK).toISOString().slice(0, 10)}.`, 429);
    const owner = await idFor(name);
    if (owner && owner !== me) return fail('That username is taken.', 409);
    if (!owner && !await db.set('n:' + name, { id: me }, { nx: true })) return fail('That username is taken.', 409);
    // old names stay reserved for this account, so nobody can impersonate it through old links
    await db.set('n:' + old, { id: me });
    await db.hset('former', { [old]: { id: me } });
    await db.hset('names', { [me]: { n: name } });
    await db.set('u:' + me, { ...u, changes: [...changes, Date.now()] });
    return J({ name });
  });
  if (a === 'password') return locked(me, async () => {
    if (!await limit('pw:' + me, 10, 600)) return fail('Too many tries. Wait 10 minutes.', 429);
    const u = await db.get('u:' + me), old = String(b.old || ''), pw = String(b.pw || '');
    if (!checkPw(old, u)) return fail('Your current password is wrong.', 403);
    if (pw.length < 8 || pw.length > 100) return fail('New password must be 8–100 characters.');
    if (pw === old) return fail('Pick a password you’re not already using.');
    const salt = randomBytes(16).toString('hex'), v = (u.v || 0) + 1;
    await db.set('u:' + me, { ...u, salt, hash: hashPw(pw, salt), v });
    await db.del('s:' + token(req));
    return J({}, 200, await signIn(me, v));
  });
  if (a === 'comment' && visible && text(b.text)) { await db.rpush('c:' + b.id, { user: me, t: +b.t || 0, text: text(b.text, 300) }); await db.ltrim('c:' + b.id, -200, -1); }
  if (a === 'like' && visible) await db[b.on ? 'sadd' : 'srem']('likes:' + me, b.id);
  if (a === 'follow') {
    const user = await idFor(text(b.user, 20));
    if (user && user !== me && await db[b.on ? 'sadd' : 'srem']('follows:' + me, user)) await db.hincrby('followers', user, b.on ? 1 : -1);
  }
  if (a === 'profile') {
    const p = await db.hget('profiles', me) || {};
    if ('dm' in b) p.dm = !!b.dm;
    if ('bio' in b) p.bio = text(b.bio, 600);
    for (const k of ['avatar', 'banner']) if (mine(b[k], me)) { if (p[k] && p[k] !== b[k]) await del(p[k]); p[k] = b[k]; }
    await db.hset('profiles', { [me]: p });
  }
  if (a === 'inbox') return J(await inbox(me, await namer()));
  if (a === 'message') {
    const to = await idFor(text(b.to, 20)), body = text(b.text, 500);
    if (!to || to === me || !body) return fail('That message can’t be sent.');
    const p = await db.hget('profiles', to);
    const replying = p?.dm === undefined && (await db.lrange('in:' + me, 0, -1)).some(m => m.from === to);
    if (!p?.dm && !replying) return fail('This artist isn’t accepting messages.', 403);
    if (!await limit('dm:' + me, 60, 600)) return fail('Too many messages. Try again soon.', 429);
    const m = { from: me, to, text: body, at: Date.now() };
    for (const u of [me, to]) { await db.rpush('in:' + u, m); await db.ltrim('in:' + u, -300, -1); }
  }
  if (a === 'collab') {
    const kind = b.kind === 'albums' ? 'albums' : 'songs', item = await db.hget(kind, b.target);
    if (!item || item.user === me || item.collabs?.includes(me) || (kind === 'songs' && !item.pub)) return fail('You can’t request a collab on that.');
    if (Object.values(await db.hgetall('collabs') || {}).some(c => c.from === me && c.target === item.id && c.status === 'pending')) return fail('You already asked. Waiting for a reply.');
    if (!await limit('cr:' + me, 20, 86400)) return fail('Daily request limit reached.', 429);
    const id = 'c' + randomBytes(8).toString('hex');
    await db.hset('collabs', { [id]: { id, from: me, to: item.user, kind, target: item.id, title: item.title, text: text(b.text, 300), status: 'pending', at: Date.now() } });
  }
  if (a === 'answer') {
    const c = await db.hget('collabs', b.id);
    if (c?.to !== me || c.status !== 'pending') return fail('Request not found.', 404);
    const item = await db.hget(c.kind, c.target);
    if (b.ok && item) { item.collabs = [...new Set([...item.collabs || [], c.from])]; await db.hset(c.kind, { [item.id]: item }); }
    await db.hset('collabs', { [c.id]: { ...c, status: b.ok && item ? 'accepted' : 'declined' } });
  }
  const id = 'x' + randomBytes(8).toString('hex');
  if (a === 'addAlbum') await db.hset('albums', { [id]: { id, user: me, title: text(b.title) || 'Untitled', cover: '' } });
  if (a === 'addSong') {
    const url = mine(b.url, me);
    if (!url) return fail('Bad file.');
    const album = !b.video && b.album && (await db.hget('albums', b.album))?.user === me ? b.album : '';
    await db.hset('songs', { [id]: { id, user: me, title: text(b.title) || 'Untitled', url, album, ...b.video && { video: true, cover: mine(b.cover, me) }, pub: !!b.pub, dur: +b.dur || 0, peaks: [].concat(b.peaks || []).slice(0, 100).map(Number), at: Date.now() } });
  }
  if (a === 'save' || a === 'remove') {
    const kind = b.kind === 'albums' ? 'albums' : 'songs', item = await db.hget(kind, b.target);
    if (item?.user !== me) return fail('Not yours.', 403);
    if (a === 'remove') {
      await db.hdel(kind, item.id);
      if (item.cover) await del(item.cover);
      if (kind === 'songs') { await db.hdel('plays', item.id); await db.del('c:' + item.id); await del(item.url); }
    } else {
      if (text(b.title)) item.title = text(b.title);
      if ('pub' in b) item.pub = !!b.pub;
      if ('album' in b) item.album = (await db.hget('albums', b.album))?.user === me ? b.album : '';
      if (mine(b.cover, me)) { if (item.cover && item.cover !== b.cover) await del(item.cover); item.cover = b.cover; }
      await db.hset(kind, { [item.id]: item });
    }
  }
  return J({});
}
