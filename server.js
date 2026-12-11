'use strict';
// Relay for the Kalshi PAPER desk dashboard. No trading, no Kalshi access, no secrets in the repo.
//   PUSH_SECRET  (env) required: shared secret the box sends in the `x-push-secret` header
//   VIEW_TOKEN   (env) required: long random string; the viewing page lives at /d/<VIEW_TOKEN>/
// Routes (everything else is 404):
//   GET  /healthz                   -> "ok" (for the host's health check)
//   GET  /d/<token>/  /bg.webp  /state   viewing page (OLYMPUS home), backdrop, JSON snapshot (polling fallback)
//   GET  /d/<token>/desk?desk=<key>  /oly/<file>  /v2   OLYMPUS desk interiors, their static assets, the V2 dashboard
//   WS   /d/<token>/ws              viewers (receive only)
//   WS   /push  (x-push-secret)     the box's pusher
//   POST /push  (x-push-secret)     HTTP fallback for the pusher: JSON array of {e,d} messages
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');

const PORT = Number(process.env.PORT || 10000);
const PUSH_SECRET = process.env.PUSH_SECRET || '';
const VIEW_TOKEN = process.env.VIEW_TOKEN || '';
if (PUSH_SECRET.length < 24 || VIEW_TOKEN.length < 24) {
  console.error('PUSH_SECRET and VIEW_TOKEN must be set (>= 24 chars each)');
  process.exit(1);
}
const MAX_VIEWERS = 20;
// Render's free tier includes only 5 GB/month of outbound bandwidth; once spent, free services are suspended.
// Count what we send to viewers (uncompressed = conservative) and stop streaming at MAX_EGRESS_MB per UTC month.
const MAX_EGRESS_MB = Number(process.env.MAX_EGRESS_MB || 4000);
const VIEWER_MAX_AGE_MS = Number(process.env.VIEWER_MAX_AGE_MS || 4 * 3600 * 1000); // forgotten tabs get paused
const egress = { month: '', bytes: 0 };
function addEgress(n) {
  const m = new Date().toISOString().slice(0, 7);
  if (egress.month !== m) { egress.month = m; egress.bytes = 0; }
  egress.bytes += n;
}
const overBudget = () => { addEgress(0); return egress.bytes > MAX_EGRESS_MB * 1e6; };
const PUB = path.join(__dirname, 'public');
const INDEX = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8').replace('<head>', '<head><script>window.RELAY=1</script>');
const BG = fs.readFileSync(path.join(PUB, 'bg.webp'));
// Unified 3-desk dashboard (Kalshi events + Kalshi perps + 0DTE) at the token root; the old Kalshi page lives at /classic/.
const UNIFIED = fs.readFileSync(path.join(PUB, 'desk.html'));
// JARVIS launcher: pre-rendered voice clips (public/voice/*.mp3), whitelisted at startup.
const VOICE = {};
try { for (const f of fs.readdirSync(path.join(PUB, 'voice'))) if (/^[a-z0-9_]+\.mp3$/.test(f)) VOICE[f] = fs.readFileSync(path.join(PUB, 'voice', f)); } catch (_) {}
const GALAXY_JS = fs.readFileSync(path.join(PUB, 'galaxy.js'));
// OLYMPUS OS pages (public/oly, built by olympus/build.js): photoreal home at the token root, desk interiors at desk?desk=<key>,
// the V2 dashboard (desk.html) stays reachable at v2. Every file under public/oly is loaded once at startup and served from memory.
const OLY = {};
(function walk(dir, rel) {
  let ents = [];
  try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return; }
  for (const e of ents) {
    if (!/^[\w.-]+$/.test(e.name)) continue;
    const r = rel ? rel + '/' + e.name : e.name;
    if (e.isDirectory()) walk(path.join(dir, e.name), r);
    else OLY[r] = fs.readFileSync(path.join(dir, e.name));
  }
})(path.join(PUB, 'oly'), '');
const OLY_TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json', '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg' };
const olyType = (f) => OLY_TYPES[path.extname(f)] || 'application/octet-stream';
const olyCache = (f) => /^(lib|t|v)\//.test(f) ? 'private, max-age=604800' : 'private, max-age=300';
const HOME = OLY['home.html'] || null, DESKPAGE = OLY['desk.html'] || null;

const ASTRO = {};
try {
  for (const f of fs.readdirSync(path.join(PUB, 'astro'))) {
    if (!/^[\w.-]+$/.test(f)) continue;
    ASTRO[f] = fs.readFileSync(path.join(PUB, 'astro', f));
  }
} catch (_) {}
const astroType = (f) => f.endsWith('.webp') ? 'image/webp' : f.endsWith('.png') ? 'image/png' : (f.endsWith('.txt') || f.endsWith('.md')) ? 'text/plain; charset=utf-8' : 'application/octet-stream';
const log = (m) => console.log(new Date().toISOString() + ' ' + m);
const same = (a, b) => {
  const A = Buffer.from(String(a)), B = Buffer.from(String(b));
  return A.length === B.length && crypto.timingSafeEqual(A, B);
};

// ---- state (memory only; the pusher re-sends `init` whenever the relay is empty or restarted)
const cache = { groups: [], decisions: [], eq_series: [], state: null };
let lastPush = 0;
let pusher = null;
const viewers = new Set();
const snapshot = () => ({
  groups: cache.groups, decisions: cache.decisions, eq_series: cache.eq_series, state: cache.state,
  relay_age: lastPush ? (Date.now() - lastPush) / 1000 : 1e9, relay_now: Date.now() / 1000,
});

function broadcast(msg) {
  const s = JSON.stringify(msg);
  if (overBudget()) {
    for (const v of viewers) { try { v.send(JSON.stringify({ e: 'budget' })); v.close(4002, 'budget'); } catch (_) {} }
    return;
  }
  for (const v of viewers) {
    if (v.readyState === 1 && v.bufferedAmount < 1 << 20) { v.send(s); addEgress(s.length); }
  }
}

function ingest(m) {
  if (!m || typeof m.e !== 'string') return;
  lastPush = Date.now();
  if (m.e === 'init' && m.d && typeof m.d === 'object') {
    cache.groups = Array.isArray(m.d.groups) ? m.d.groups : [];
    cache.decisions = Array.isArray(m.d.decisions) ? m.d.decisions.slice(-160) : [];
    cache.eq_series = Array.isArray(m.d.eq_series) ? m.d.eq_series : [];
    cache.state = m.d.state || null;
    broadcast({ e: 'init', d: snapshot() });
  } else if (m.e === 'state' && m.d && typeof m.d === 'object') {
    cache.state = m.d;
    if (Array.isArray(m.d.eq_full)) cache.eq_series = m.d.eq_full;
    broadcast({ e: 'state', d: m.d });
  } else if (m.e === 'decisions' && Array.isArray(m.d)) {
    cache.decisions = cache.decisions.concat(m.d).slice(-160);
    broadcast({ e: 'decisions', d: m.d });
  }
}

// ---- HTTP
function send(res, code, body, type, extra) {
  const b = Buffer.isBuffer(body) ? body : Buffer.from(body);
  res.writeHead(code, Object.assign({
    'Content-Type': type || 'text/plain; charset=utf-8', 'Content-Length': b.length,
    'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff', 'Permissions-Policy': 'microphone=(self)',   /* mic allowed for this origin (talk to JARVIS) */
  }, extra || {}));
  res.end(req_isHead(res) ? undefined : b);
}
const req_isHead = (res) => res.req && res.req.method === 'HEAD';
const nf = (res) => send(res, 404, 'not found');
const BASE = '/d/' + VIEW_TOKEN;

const server = http.createServer((req, res) => {
  try {
    let p = req.url.split('?')[0];
    if (req.method === 'POST' && p === '/push') return handlePost(req, res);
    if (p === BASE + '/classic') return send(res, 301, '', 'text/plain', { Location: BASE + '/classic/' });
    if (p === BASE + '/classic/') return addEgress(INDEX.length), send(res, 200, INDEX, 'text/html; charset=utf-8');
    if (p.startsWith(BASE + '/classic/')) p = BASE + p.slice((BASE + '/classic').length); // classic page's relative state/ws/bg.webp
    if (req.method !== 'GET' && req.method !== 'HEAD') return nf(res);
    if (p === '/healthz') return send(res, 200, 'ok');
    if (p === BASE) return send(res, 301, '', 'text/plain', { Location: BASE + '/' });
    if (p === BASE + '/') { const b = HOME || UNIFIED; return addEgress(b.length), send(res, 200, b, 'text/html; charset=utf-8'); }
    if (p === BASE + '/v2') return addEgress(UNIFIED.length), send(res, 200, UNIFIED, 'text/html; charset=utf-8');
    if (p === BASE + '/desk' && DESKPAGE) return addEgress(DESKPAGE.length), send(res, 200, DESKPAGE, 'text/html; charset=utf-8');
    if (p.startsWith(BASE + '/oly/')) {
      const f = p.slice(BASE.length + 5), b = OLY[f]; if (!b || f.includes('..')) return nf(res);
      // cinematic background videos: byte ranges (iOS Safari only plays <video> from servers that answer Range with 206)
      const m = f.startsWith('v/') && /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
      if (m) {
        let a = m[1] === '' ? Math.max(0, b.length - Number(m[2] || 0)) : Number(m[1]), z = m[1] !== '' && m[2] !== '' ? Math.min(Number(m[2]), b.length - 1) : b.length - 1;
        if (a > z || a >= b.length) return send(res, 416, '', 'text/plain', { 'Content-Range': 'bytes */' + b.length });
        const part = b.subarray(a, z + 1);
        return addEgress(part.length), send(res, 206, part, olyType(f), { 'Cache-Control': olyCache(f), 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${a}-${z}/${b.length}` });
      }
      return addEgress(b.length), send(res, 200, b, olyType(f), Object.assign({ 'Cache-Control': olyCache(f) }, f.startsWith('v/') ? { 'Accept-Ranges': 'bytes' } : {}));
    }
    if (p === BASE + '/bg.webp') return addEgress(BG.length), send(res, 200, BG, 'image/webp', { 'Cache-Control': 'private, max-age=86400' });
    if (p.startsWith(BASE + '/voice/') && VOICE[p.slice(BASE.length + 7)]) { const b = VOICE[p.slice(BASE.length + 7)]; return addEgress(b.length), send(res, 200, b, 'audio/mpeg', { 'Cache-Control': 'private, max-age=86400' }); }
    if (p === BASE + '/galaxy.js') return addEgress(GALAXY_JS.length), send(res, 200, GALAXY_JS, 'text/javascript; charset=utf-8', { 'Cache-Control': 'private, max-age=3600' });
    if (p.startsWith(BASE + '/astro/')) { const b = ASTRO[p.slice(BASE.length + 7)]; if (!b) return nf(res); return addEgress(b.length), send(res, 200, b, astroType(p.slice(BASE.length + 7)), { 'Cache-Control': 'private, max-age=86400' }); }
    if (p === BASE + '/relay') return send(res, 200, JSON.stringify({ viewers: viewers.size, pusher: !!pusher, last_push_age_s: lastPush ? (Date.now() - lastPush) / 1000 : null, egress_mb_month: +(egress.bytes / 1e6).toFixed(1), budget_mb: MAX_EGRESS_MB, month: egress.month }), 'application/json');
    if (p === BASE + '/state') {
      const s = snapshot();
      return send(res, 200, JSON.stringify(Object.assign({}, s.state || {}, {
        groups: s.groups, decisions: s.decisions, eq_series: s.eq_series, relay_age: s.relay_age, relay_now: s.relay_now,
      })), 'application/json');
    }
    return nf(res);
  } catch (e) {
    log('http error ' + e.message);
    try { send(res, 500, 'error'); } catch (_) {}
  }
});
require('./perps').attach(server); // Kalshi perps paper desk page, see perps.js

function handlePost(req, res) {
  if (!same(req.headers['x-push-secret'] || '', PUSH_SECRET)) return nf(res);
  const chunks = [];
  let n = 0;
  req.on('data', (c) => {
    n += c.length;
    if (n > 2 << 20) { req.destroy(); return; }
    chunks.push(c);
  });
  req.on('end', () => {
    try {
      const arr = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      for (const m of Array.isArray(arr) ? arr : [arr]) ingest(m);
      send(res, 200, JSON.stringify({ ok: true, needInit: !cache.state }), 'application/json');
    } catch (e) {
      send(res, 400, 'bad json');
    }
  });
}

// ---- WebSocket
const wssViewer = new WebSocketServer({ noServer: true, maxPayload: 4096, perMessageDeflate: { threshold: 512 } });
const wssPush = new WebSocketServer({ noServer: true, maxPayload: 2 << 20, perMessageDeflate: true });

server.on('upgrade', (req, socket, head) => {
  let p = req.url.split('?')[0];
  if (p === BASE + '/classic/ws') p = BASE + '/ws';
  socket.on('error', () => {});
  if (p === '/push') {
    if (!same(req.headers['x-push-secret'] || '', PUSH_SECRET)) return socket.destroy();
    return wssPush.handleUpgrade(req, socket, head, (ws) => {
      if (pusher && pusher.readyState === 1) pusher.close(4000, 'replaced');
      pusher = ws; ws.isAlive = true;
      log('pusher connected');
      ws.send(JSON.stringify({ e: 'hello', needInit: true }));
      ws.on('pong', () => { ws.isAlive = true; });
      ws.on('message', (data) => {
        ws.isAlive = true;
        try { ingest(JSON.parse(data.toString())); } catch (_) {}
      });
      ws.on('close', () => { if (pusher === ws) pusher = null; log('pusher disconnected'); });
      ws.on('error', () => {});
    });
  }
  if (p === BASE + '/ws') {
    if (viewers.size >= MAX_VIEWERS || overBudget()) return socket.destroy();
    return wssViewer.handleUpgrade(req, socket, head, (ws) => {
      ws.isAlive = true; viewers.add(ws); ws.born = Date.now();
      ws.on('pong', () => { ws.isAlive = true; });
      ws.on('close', () => viewers.delete(ws));
      ws.on('error', () => {});
      ws.on('message', () => {});
      const first = JSON.stringify(cache.state ? { e: 'init', d: snapshot() } : { e: 'wait' });
      ws.send(first); addEgress(first.length);
    });
  }
  socket.destroy();
});

setInterval(() => {
  for (const v of viewers) if (Date.now() - v.born > VIEWER_MAX_AGE_MS) { try { v.send(JSON.stringify({ e: 'paused' })); v.close(4001, 'idle'); } catch (_) {} }
  for (const set of [viewers, pusher ? [pusher] : []]) {
    for (const ws of set) {
      if (!ws.isAlive) { ws.terminate(); continue; }
      ws.isAlive = false;
      try { ws.ping(); } catch (_) {}
    }
  }
}, 25000);

process.on('uncaughtException', (e) => log('uncaught ' + (e && e.stack || e)));
process.on('unhandledRejection', (e) => log('unhandled ' + e));
process.on('SIGTERM', () => { log('SIGTERM'); server.close(); setTimeout(() => process.exit(0), 500); });
require('./options').attach(server); // 0DTE options paper desk page, see options.js
require('./feeds').attach(server); // r3 / ss / trades / team / master / tournament snapshot feeds, see feeds.js
require('./ask').attach(server); // talk-to-JARVIS question/answer relay, see ask.js
server.listen(PORT, '0.0.0.0', () => log('relay listening on ' + PORT));
// keep-warm (2026-12-10): Render's free plan spins the service down after 15 min with no inbound traffic. At 22:32 ET the box was frozen
// (no pushes) and nobody had the page open, so the relay was stopped and came back empty at 22:45 when AJ opened it. A request through the
// public URL every 10 min keeps it up (one free service = ~744 h/month, inside the 750 free hours), so the last snapshot stays in memory.
if (process.env.RENDER_EXTERNAL_URL) setInterval(() => {
  try { require('https').get(process.env.RENDER_EXTERNAL_URL + '/healthz', (r) => r.resume()).on('error', () => {}); } catch (_) {}
}, 10 * 60 * 1000).unref();
