// Retro Arcade server: zero dependencies. Needs Node 22.5+ (built-in SQLite).
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const os = require('node:os');
const crypto = require('node:crypto');

// ---- tiny .env loader --------------------------------------------------
try {
  for (const line of fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/i);
    if (m && !line.trim().startsWith('#') && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch (e) { /* no .env file: fine */ }

const PORT = +process.env.PORT || 3000;
const PASSWORD = process.env.PASSWORD || '';
const DATA_DIR = path.resolve(__dirname, process.env.DATA_DIR || 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

// ---- database: Postgres when DATABASE_URL is set, otherwise local SQLite -----
const DATABASE_URL = process.env.DATABASE_URL || '';
let store;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Errors that go away on their own (database asleep, connection dropped, network blip).
const TRANSIENT = /ECONNRESET|ECONNREFUSED|ECONNABORTED|ETIMEDOUT|EHOSTUNREACH|ENETUNREACH|ENOTFOUND|EAI_AGAIN|EPIPE|Connection terminated|terminating connection|timeout exceeded|timeout expired|not queryable|57P01|57P02|57P03|08000|08001|08003|08006/i;
const transient = (e) => TRANSIENT.test(`${(e && e.code) || ''} ${(e && e.message) || e}`);
function initStore() {
  if (DATABASE_URL) {
    const { Pool } = require('pg'); // installed by "npm install" (only needed for hosting)
    const pool = new Pool({ connectionString: DATABASE_URL, max: 4, ssl: /localhost|127\.0\.0\.1/.test(DATABASE_URL) ? false : { rejectUnauthorized: false }, connectionTimeoutMillis: 10000, idleTimeoutMillis: 30000, keepAlive: true });
    // Hosted databases close idle connections. Without this handler that 'error' event stops the whole server.
    pool.on('error', (e) => console.error('Database connection dropped (will reconnect):', e.message));
    const Q = async (t, p) => {
      for (let i = 0; ; i++) {
        try { return (await pool.query(t, p)).rows; }
        catch (e) { if (i >= 2 || !transient(e)) throw e; await sleep(500 * (i + 1)); }
      }
    };
    const init = async () => {
      await Q(`CREATE TABLE IF NOT EXISTS state(app TEXT PRIMARY KEY, data TEXT NOT NULL, updated_at BIGINT NOT NULL)`);
      await Q(`CREATE TABLE IF NOT EXISTS history(id BIGSERIAL PRIMARY KEY, app TEXT NOT NULL, data TEXT NOT NULL, saved_at BIGINT NOT NULL)`);
      await Q(`CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT NOT NULL)`);
      await Q(`CREATE TABLE IF NOT EXISTS notes(id TEXT PRIMARY KEY, app TEXT NOT NULL, route TEXT NOT NULL, section TEXT, topic TEXT, text TEXT, quote TEXT, color TEXT, img TEXT, created BIGINT, updated BIGINT)`);
    };
    const row = (r) => r && { data: r.data, updated_at: Number(r.updated_at) };
    store = {
      kind: 'Postgres', init,
      get: async (app) => row((await Q('SELECT data, updated_at FROM state WHERE app=$1', [app]))[0]),
      all: async () => (await Q('SELECT app, updated_at, length(data) AS bytes, data FROM state')).map((r) => ({ ...r, updated_at: Number(r.updated_at), bytes: Number(r.bytes) })),
      put: (app, data, ts) => Q('INSERT INTO state(app,data,updated_at) VALUES($1,$2,$3) ON CONFLICT(app) DO UPDATE SET data=EXCLUDED.data, updated_at=EXCLUDED.updated_at', [app, data, ts]),
      hLast: async (app) => { const r = (await Q('SELECT saved_at FROM history WHERE app=$1 ORDER BY saved_at DESC LIMIT 1', [app]))[0]; return r && { saved_at: Number(r.saved_at) }; },
      hAdd: (app, data, at) => Q('INSERT INTO history(app,data,saved_at) VALUES($1,$2,$3)', [app, data, at]),
      hPrune: (app) => Q('DELETE FROM history WHERE app=$1 AND id NOT IN (SELECT id FROM history WHERE app=$1 ORDER BY saved_at DESC LIMIT 30)', [app]),
      hList: async (app) => (await Q('SELECT saved_at, length(data) AS bytes FROM history WHERE app=$1 ORDER BY saved_at DESC', [app])).map((r) => ({ saved_at: Number(r.saved_at), bytes: Number(r.bytes) })),
      hGet: async (app, at) => (await Q('SELECT data FROM history WHERE app=$1 AND saved_at=$2', [app, at]))[0],
      metaGet: async (k) => (await Q('SELECT v FROM meta WHERE k=$1', [k]))[0],
      metaPut: (k, v) => Q('INSERT INTO meta(k,v) VALUES($1,$2) ON CONFLICT(k) DO UPDATE SET v=EXCLUDED.v', [k, v]),
      notesList: async () => (await Q("SELECT id,app,route,section,topic,text,quote,color,created,updated,(img IS NOT NULL AND img<>'') AS has_img FROM notes ORDER BY updated DESC")).map((r) => ({ ...r, created: Number(r.created), updated: Number(r.updated), has_img: !!r.has_img })),
      noteGet: async (id) => (await Q('SELECT * FROM notes WHERE id=$1', [id]))[0],
      notePut: (n) => Q('INSERT INTO notes(id,app,route,section,topic,text,quote,color,img,created,updated) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT(id) DO UPDATE SET app=EXCLUDED.app,route=EXCLUDED.route,section=EXCLUDED.section,topic=EXCLUDED.topic,text=EXCLUDED.text,quote=EXCLUDED.quote,color=EXCLUDED.color,img=EXCLUDED.img,updated=EXCLUDED.updated', [n.id, n.app, n.route, n.section, n.topic, n.text, n.quote, n.color, n.img, n.created, n.updated]),
      noteDel: (id) => Q('DELETE FROM notes WHERE id=$1', [id]),
      close: () => pool.end(),
    };
  } else {
    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(path.join(DATA_DIR, 'arcade.db'));
    db.exec(`
PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS state(app TEXT PRIMARY KEY, data TEXT NOT NULL, updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS history(id INTEGER PRIMARY KEY AUTOINCREMENT, app TEXT NOT NULL, data TEXT NOT NULL, saved_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS history_app ON history(app, saved_at);
CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS notes(id TEXT PRIMARY KEY, app TEXT NOT NULL, route TEXT NOT NULL, section TEXT, topic TEXT, text TEXT, quote TEXT, color TEXT, img TEXT, created INTEGER, updated INTEGER);
`);
    const p = (t) => db.prepare(t);
    const nl = p("SELECT id,app,route,section,topic,text,quote,color,created,updated,(img IS NOT NULL AND img<>'') AS has_img FROM notes ORDER BY updated DESC"), ng = p('SELECT * FROM notes WHERE id=?'),
      np = p('INSERT INTO notes(id,app,route,section,topic,text,quote,color,img,created,updated) VALUES(?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET app=excluded.app,route=excluded.route,section=excluded.section,topic=excluded.topic,text=excluded.text,quote=excluded.quote,color=excluded.color,img=excluded.img,updated=excluded.updated'),
      nd = p('DELETE FROM notes WHERE id=?');
    const g = p('SELECT data, updated_at FROM state WHERE app=?'), all = p('SELECT app, updated_at, length(data) AS bytes, data FROM state'),
      put = p('INSERT INTO state(app,data,updated_at) VALUES(?,?,?) ON CONFLICT(app) DO UPDATE SET data=excluded.data, updated_at=excluded.updated_at'),
      hl = p('SELECT saved_at FROM history WHERE app=? ORDER BY saved_at DESC LIMIT 1'), ha = p('INSERT INTO history(app,data,saved_at) VALUES(?,?,?)'),
      hp = p('DELETE FROM history WHERE app=? AND id NOT IN (SELECT id FROM history WHERE app=? ORDER BY saved_at DESC LIMIT 30)'),
      hli = p('SELECT saved_at, length(data) AS bytes FROM history WHERE app=? ORDER BY saved_at DESC'), hg = p('SELECT data FROM history WHERE app=? AND saved_at=?'),
      mg = p('SELECT v FROM meta WHERE k=?'), mp = p('INSERT OR REPLACE INTO meta(k,v) VALUES(?,?)');
    store = {
      kind: 'SQLite file ' + path.join(DATA_DIR, 'arcade.db'), init: async () => {},
      get: async (app) => g.get(app), all: async () => all.all(), put: async (a, d, t) => put.run(a, d, t),
      hLast: async (a) => hl.get(a), hAdd: async (a, d, t) => ha.run(a, d, t), hPrune: async (a) => hp.run(a, a),
      hList: async (a) => hli.all(a), hGet: async (a, t) => hg.get(a, t), metaGet: async (k) => mg.get(k), metaPut: async (k, v) => mp.run(k, v),
      notesList: async () => nl.all().map((r) => ({ ...r, has_img: !!r.has_img })), noteGet: async (id) => ng.get(id),
      notePut: async (n) => np.run(n.id, n.app, n.route, n.section, n.topic, n.text, n.quote, n.color, n.img, n.created, n.updated), noteDel: async (id) => nd.run(id),
      close: () => db.close(),
    };
  }
}
let SECRET = process.env.SECRET || '';

// ---- apps ----------------------------------------------------------------
const APPS = {
  jslab:     { file: 'jslab.html',     name: 'JS LAB' },
  localcode: { file: 'localcode.html', name: 'CODE ARENA' },
  dsalab:    { file: 'dsalab.html',    name: 'DSA LAB' },
  algoviz:   { file: 'algoviz.html',   name: 'ALGO VISUAL' },
  algotree:  { file: 'algotree.html',  name: 'ALGO TREE' },
  oops:      { file: 'oops.html',      name: 'OOPS' },
  devops:    { file: 'devops.html',    name: 'DEVOPS' },
  cscore:    { file: 'cscore.html',    name: 'CS CORE' },
  sdlab:     { file: 'sdlab.html',     name: 'SYSTEM DESIGN' },
  interview: { file: 'interview.html', name: 'INTERVIEW ROOM' },
};
const SHIM = fs.readFileSync(path.join(__dirname, 'shim.js'), 'utf8');
const RETRO = '<style id="arcade-retro">' + fs.readFileSync(path.join(__dirname, 'retro.css'), 'utf8') + '</style><script>' + fs.readFileSync(path.join(__dirname, 'retro.js'), 'utf8') + '</script><script>' + fs.readFileSync(path.join(__dirname, 'notes.js'), 'utf8') + '</script>';
// Animated step-through lessons (viz/): shared engine + lesson data, injected after the retro theme.
// Each app page only gets its own lesson files (lessons-0*.js are shared helpers).
const VIZ_PREFIX = { cscore: 'cs', devops: 'devops', dsalab: 'dsa', jslab: 'js', oops: 'oops', sdlab: 'sd' };
const vizFor = (app) => {
  const prefix = VIZ_PREFIX[app];
  if (!prefix) return '';
  try {
    const dir = path.join(__dirname, 'viz'), files = fs.readdirSync(dir).sort();
    const rd = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
    const js = ['core.js'].concat(files.filter((f) => /^lessons-.*\.js$/.test(f) && (f.startsWith('lessons-0') || f.startsWith('lessons-' + prefix)))).filter((f) => files.includes(f));
    return (files.includes('viz.css') ? '<style id="arcade-viz">' + rd('viz.css') + '</style>' : '') + js.map((f) => '<script>' + rd(f).replace(/<\/script/gi, '<\\/script') + '</script>').join('');
  } catch (e) { return ''; }
};
const pages = {};
for (const [id, a] of Object.entries(APPS)) {
  const html = fs.readFileSync(path.join(__dirname, 'apps', a.file), 'utf8');
  const m = html.match(/<head[^>]*>/i);
  const at = m ? m.index + m[0].length : 0;
  const e = html.search(/<\/head>/i);
  const end = e > at ? e : at;
  pages[id] = { a: html.slice(0, at), b: html.slice(at, end), c: html.slice(end), extra: RETRO + vizFor(id) };
}

// ---- helpers -------------------------------------------------------------
const safeJson = (o) => JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const token = () => crypto.createHmac('sha256', SECRET).update('arcade-session').digest('hex');
const parseCookies = (h) => Object.fromEntries((h || '').split(/;\s*/).filter(Boolean).map((c) => { const i = c.indexOf('='); return [c.slice(0, i), decodeURIComponent(c.slice(i + 1))]; }));
const authed = (req) => {
  if (!PASSWORD) return true;
  const t = parseCookies(req.headers.cookie).arcade || '';
  const e = token();
  return t.length === e.length && crypto.timingSafeEqual(Buffer.from(t), Buffer.from(e));
};
const send = (res, code, body, type = 'application/json', extra = {}) => {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body));
  res.writeHead(code, { 'Content-Type': type + (type.startsWith('text') || type.includes('json') ? '; charset=utf-8' : ''), 'Content-Length': buf.length, 'Cache-Control': 'no-store', ...extra });
  res.end(buf);
};
const readBody = (req, limit = 8 * 1024 * 1024) => new Promise((ok, no) => {
  const c = []; let n = 0;
  req.on('data', (d) => { n += d.length; if (n > limit) { no(new Error('too large')); req.destroy(); } else c.push(d); });
  req.on('end', () => ok(Buffer.concat(c).toString('utf8')));
  req.on('error', no);
});
const getState = async (app) => { const r = await store.get(app); return r ? { ts: r.updated_at, data: JSON.parse(r.data) } : { ts: 0, data: {} }; };
let lock = Promise.resolve();
const putState = (app, data, base) => { const run = lock.then(() => putStateRaw(app, data, base)); lock = run.catch(() => {}); return run; };
async function putStateRaw(app, data, base) {
  const cur = await store.get(app);
  if (cur && base !== undefined && base !== null && cur.updated_at > base) return { conflict: true, ...(await getState(app)) };
  const now = Date.now(); const ts = cur ? Math.max(now, cur.updated_at + 1) : now;
  if (cur) { // keep a restore point at most every 15 minutes
    const last = await store.hLast(app);
    if (!last || now - last.saved_at > 15 * 60 * 1000) { await store.hAdd(app, cur.data, cur.updated_at); await store.hPrune(app); }
  }
  await store.put(app, JSON.stringify(data), ts);
  return { ts };
}
let fails = 0, failAt = 0;

// ---- start-up: the server listens at once, the database connects in the background ----
let ready = false, markReady;
const readyP = new Promise((r) => { markReady = r; });
async function connect() {
  for (let wait = 1000; ; wait = Math.min(wait * 2, 30000)) {
    try {
      await store.init();
      if (!SECRET) { SECRET = (await store.metaGet('secret') || {}).v; if (!SECRET) { SECRET = crypto.randomBytes(32).toString('hex'); await store.metaPut('secret', SECRET); } }
      ready = true; markReady();
      console.log(`  Database      : ${store.kind} (ready)`);
      return;
    } catch (e) {
      console.error(`Database not ready: ${e.message}. Trying again in ${wait / 1000}s.`);
      await sleep(wait);
    }
  }
}
const whenReady = () => ready || Promise.race([readyP.then(() => true), sleep(25000).then(() => false)]);
const WAKING = '<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="4"><title>Waking up</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#f4ebe0;color:#1d1b18;font:600 16px system-ui,sans-serif;text-align:center;padding:24px"><div>Waking up the database&hellip;<br><small style="color:#6f6961;font-weight:400">This page tries again by itself.</small></div>';
const busy = (res, p) => p.startsWith('/app/') ? send(res, 503, WAKING, 'text/html', { 'Retry-After': '4' }) : send(res, 503, { error: 'The database is waking up. Try again in a few seconds.' }, 'application/json', { 'Retry-After': '4' });

// ---- request handler -----------------------------------------------------
async function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  try {
    if (p === '/healthz') return send(res, 200, 'ok', 'text/plain');
    if (req.method === 'GET' && (p === '/' || p === '/index.html')) {
      return send(res, 200, fs.readFileSync(path.join(__dirname, 'public', 'index.html')), 'text/html');
    }
    const PUB = { '/manifest.webmanifest': 'application/manifest+json', '/sw.js': 'text/javascript', '/icon-192.png': 'image/png', '/icon-512.png': 'image/png' };
    if (req.method === 'GET' && PUB[p]) return send(res, 200, fs.readFileSync(path.join(__dirname, 'public', p.slice(1))), PUB[p], p === '/sw.js' ? { 'Service-Worker-Allowed': '/' } : {});
    if (p === '/api/logout' && req.method === 'POST') return send(res, 200, { ok: true }, 'application/json', { 'Set-Cookie': 'arcade=; HttpOnly; Path=/; Max-Age=0' });
    if (!(await whenReady())) return busy(res, p);
    if (p === '/api/me') return send(res, 200, { passwordRequired: !!PASSWORD, ok: authed(req), apps: Object.fromEntries(Object.entries(APPS).map(([k, v]) => [k, v.name])) });
    if (p === '/api/login' && req.method === 'POST') {
      if (Date.now() - failAt > 60000) fails = 0;
      if (fails >= 8) return send(res, 429, { error: 'Too many wrong tries. Wait a minute.' });
      const b = JSON.parse((await readBody(req, 4096)) || '{}');
      const given = Buffer.from(String(b.password || '')), want = Buffer.from(PASSWORD);
      const good = !PASSWORD || (given.length === want.length && crypto.timingSafeEqual(given, want));
      if (!good) { fails++; failAt = Date.now(); await new Promise((r) => setTimeout(r, 700)); return send(res, 401, { error: 'Wrong password' }); }
      fails = 0;
      const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
      return send(res, 200, { ok: true }, 'application/json', { 'Set-Cookie': `arcade=${token()}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${90 * 86400}${secure}` });
    }

    if (!authed(req)) {
      if (p.startsWith('/app/')) { res.writeHead(302, { Location: '/' }); return res.end(); }
      return send(res, 401, { error: 'login required' });
    }

    {
      const nm = p.match(/^\/api\/notes(?:\/([\w-]{4,60}))?(?:\/(img))?$/);
      if (nm) {
        const nid = nm[1];
        if (!nid && req.method === 'GET') return send(res, 200, { notes: await store.notesList() });
        if (nid && nm[2] === 'img' && req.method === 'GET') {
          const r = await store.noteGet(nid); const m2 = r && r.img && String(r.img).match(/^data:(image\/[\w+.-]+);base64,(.*)$/s);
          if (!m2) return send(res, 404, { error: 'no image' });
          return send(res, 200, Buffer.from(m2[2], 'base64'), m2[1], { 'Cache-Control': 'private, max-age=86400' });
        }
        if (nid && !nm[2] && req.method === 'DELETE') { await store.noteDel(nid); return send(res, 200, { ok: true }); }
        if (nid && !nm[2] && (req.method === 'PUT' || req.method === 'POST')) {
          const b = JSON.parse(await readBody(req, 6 * 1024 * 1024)); const old = await store.noteGet(nid); const now = Date.now();
          const cut = (v, n) => String(v == null ? '' : v).slice(0, n);
          if (!APPS[b.app]) return send(res, 400, { error: 'bad app' });
          let img = b.img === undefined ? (old ? old.img : null) : b.img;
          if (img && !/^data:image\/(jpeg|png|webp|gif);base64,/.test(img)) img = null;
          if (img && img.length > 4 * 1024 * 1024) return send(res, 413, { error: 'image too large' });
          const color = /^#[0-9a-f]{6}$/i.test(b.color || '') ? b.color : '#fff3a8';
          await store.notePut({ id: nid, app: b.app, route: cut(b.route, 400) || '#/', section: cut(b.section, 200), topic: cut(b.topic, 300), text: cut(b.text, 20000), quote: cut(b.quote, 20000), color, img: img || null, created: old ? Number(old.created) : now, updated: now });
          return send(res, 200, { ok: true, id: nid, updated: now });
        }
        return send(res, 405, { error: 'method not allowed' });
      }
    }
    if (req.method === 'GET' && p === '/api/summary') {
      const out = {};
      for (const id of Object.keys(APPS)) out[id] = { ts: 0, bytes: 0, keys: 0 };
      for (const r of await store.all()) out[r.app] = { ts: r.updated_at, bytes: r.bytes, keys: Object.keys(JSON.parse(r.data)).length };
      return send(res, 200, out);
    }
    let m;
    if ((m = p.match(/^\/api\/state\/([a-z]+)$/)) && APPS[m[1]]) {
      if (req.method === 'GET') { if (url.searchParams.get('head')) { const r = await store.get(m[1]); return send(res, 200, { ts: r ? r.updated_at : 0 }); } return send(res, 200, await getState(m[1])); }
      if (req.method === 'PUT' || req.method === 'POST') { // POST is used by sendBeacon
        const b = JSON.parse(await readBody(req));
        if (!b || typeof b.data !== 'object' || Array.isArray(b.data)) return send(res, 400, { error: 'bad body' });
        const r = await putState(m[1], b.data, b.base);
        return send(res, r.conflict ? 409 : 200, r);
      }
    }
    if ((m = p.match(/^\/api\/history\/([a-z]+)$/)) && APPS[m[1]]) return send(res, 200, await store.hList(m[1]));
    if ((m = p.match(/^\/api\/restore\/([a-z]+)\/(\d+)$/)) && APPS[m[1]] && req.method === 'POST') {
      const r = await store.hGet(m[1], +m[2]); if (!r) return send(res, 404, { error: 'no such save' });
      return send(res, 200, await putState(m[1], JSON.parse(r.data)));
    }
    if (req.method === 'GET' && p === '/api/export') {
      const out = {};
      for (const r of await store.all()) out[r.app] = { ts: r.updated_at, data: JSON.parse(r.data) };
      const notes = []; for (const n of await store.notesList()) { const f = await store.noteGet(n.id); notes.push({ ...n, img: f ? f.img : null }); }
      return send(res, 200, JSON.stringify({ exportedAt: Date.now(), apps: out, notes }, null, 1), 'application/json', { 'Content-Disposition': 'attachment; filename="arcade-backup.json"' });
    }
    if (req.method === 'POST' && p === '/api/import') {
      const b = JSON.parse(await readBody(req, 64 * 1024 * 1024)); let n = 0;
      for (const [app, v] of Object.entries(b.apps || {})) if (APPS[app] && v && typeof v.data === 'object') { await putState(app, v.data); n++; }
      for (const nt of b.notes || []) if (nt && APPS[nt.app] && /^[\w-]{4,60}$/.test(nt.id || '')) { await store.notePut({ id: nt.id, app: nt.app, route: String(nt.route || '#/').slice(0, 400), section: nt.section || '', topic: nt.topic || '', text: nt.text || '', quote: nt.quote || '', color: nt.color || '#fff3a8', img: nt.img || null, created: nt.created || Date.now(), updated: nt.updated || Date.now() }); n++; }
      return send(res, 200, { imported: n });
    }
    if (req.method === 'GET' && (m = p.match(/^\/app\/([a-z]+)$/)) && pages[m[1]]) {
      const id = m[1], pg = pages[id], st = await getState(id);
      const inject = `<script>window.__ARCADE=${safeJson({ app: id, name: APPS[id].name, ts: st.ts, data: st.data })};</script><script>${SHIM}</script>`;
      const wantsGz = /\bgzip\b/.test(req.headers['accept-encoding'] || '');
      const headers = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' };
      const css = url.searchParams.get('plain') ? '' : pg.extra;
      if (!wantsGz) { res.writeHead(200, headers); return res.end(pg.a + inject + pg.b + css + pg.c); }
      res.writeHead(200, { ...headers, 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' });
      const gz = zlib.createGzip({ level: 5 }); gz.pipe(res); gz.write(pg.a); gz.write(inject); gz.write(pg.b); gz.write(css); gz.end(pg.c); return;
    }
    send(res, 404, { error: 'not found' });
  } catch (e) {
    console.error(e);
    if (res.headersSent) return res.end();
    if (DATABASE_URL && transient(e)) return busy(res, p);
    send(res, 500, { error: String(e.message || e) });
  }
}

process.on('unhandledRejection', (e) => console.error('Unhandled promise rejection:', (e && e.message) || e));
try { initStore(); } catch (e) { console.error('Startup failed:', e.message); process.exit(1); }
const server = http.createServer(handle);
// Render's proxy reuses connections for longer than Node's 5 s default. Closing them first causes random 502 errors.
server.keepAliveTimeout = 120000;
server.headersTimeout = 125000;
server.on('error', (e) => { console.error('Could not start the server:', e.message); process.exit(1); });
server.listen(PORT, '0.0.0.0', () => {
  console.log('\n  🕹  RETRO ARCADE is running\n');
  console.log(`  This computer : http://localhost:${PORT}`);
  for (const list of Object.values(os.networkInterfaces())) for (const i of list || []) if (i.family === 'IPv4' && !i.internal) console.log(`  Phone / other : http://${i.address}:${PORT}   (same Wi-Fi)`);
  console.log(PASSWORD ? '  Login         : password required' : '  Login         : NONE (set PASSWORD before exposing this to the internet)');
  connect();
});
const bye = async () => {
  setTimeout(() => process.exit(0), 3000).unref();
  server.close();
  try { await store.close(); } catch (e) {}
  process.exit(0);
};
process.on('SIGINT', bye); process.on('SIGTERM', bye);
