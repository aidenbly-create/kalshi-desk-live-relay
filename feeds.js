'use strict';
// Generic "latest JSON snapshot" feeds for the paper desks added after V2 (2026-12-08).
// Self-contained like perps.js/options.js: wraps the request listener; unmatched requests fall through.
//   POST /push-<name>   (x-push-secret)   one JSON snapshot from the box
//   GET  /d/<VIEW_TOKEN>/<name>/state     latest snapshot ({} until the first push)
// Feeds: r3 (Daily Edge Book), personal (ARES training/schedule plan), finance (AJ Finances desk snapshot), ss (strategy-search book), trades (merged trade ledger for the Live Trades feed).
// To add a feed: append its name to FEEDS below, push to /push-<name>, GET <name>/state.
const zlib = require('zlib');
const crypto = require('crypto');
const FEEDS = ['r3', 'ss', 'trades', 'team', 'master', 'tournament', 'desk300', 'voice', 'powell', 'tour', 'finance', 'personal'];
const MAX_MB = Number(process.env.FEEDS_MAX_EGRESS_MB || 5000);
function attach(server) {
  const SECRET = process.env.PUSH_SECRET || '', ROOT = '/d/' + (process.env.VIEW_TOKEN || '');
  const store = {}; for (const f of FEEDS) store[f] = { body: null, gz: null, at: 0 };
  const eg = { month: '', bytes: 0 };
  const add = (n) => { const m = new Date().toISOString().slice(0, 7); if (eg.month !== m) { eg.month = m; eg.bytes = 0; } eg.bytes += n; };
  const same = (a, b) => { const A = Buffer.from(String(a)), B = Buffer.from(String(b)); return A.length === B.length && crypto.timingSafeEqual(A, B); };
  const send = (res, code, body, type, extra) => {
    const b = Buffer.isBuffer(body) ? body : Buffer.from(body);
    res.writeHead(code, Object.assign({ 'Content-Type': type || 'text/plain; charset=utf-8', 'Content-Length': b.length,
      'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff' }, extra || {}));
    res.end(res.req && res.req.method === 'HEAD' ? undefined : b);
  };
  function handle(req, res) {
    const p = req.url.split('?')[0];
    const pm = req.method === 'POST' && /^\/push-([a-z0-9]+)$/.exec(p);
    if (pm && store[pm[1]]) {
      const st = store[pm[1]];
      if (!SECRET || !same(req.headers['x-push-secret'] || '', SECRET)) return send(res, 404, 'not found'), true;
      const chunks = []; let n = 0;
      req.on('data', (c) => { n += c.length; if (n > 2 << 20) { req.destroy(); return; } chunks.push(c); });
      req.on('end', () => {
        try { const buf = Buffer.concat(chunks); JSON.parse(buf.toString('utf8')); st.body = buf; st.gz = zlib.gzipSync(buf); st.at = Date.now();
          send(res, 200, '{"ok":true}', 'application/json'); } catch (e) { send(res, 400, 'bad json'); }
      });
      return true;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return false;
    const gm = new RegExp('^' + ROOT.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '/([a-z0-9]+)/state$').exec(p);
    if (gm && store[gm[1]]) {
      const st = store[gm[1]];
      if (eg.bytes > MAX_MB * 1e6) return send(res, 503, '{"budget":true}', 'application/json'), true;
      if (!st.body) return send(res, 200, '{}', 'application/json'), true;
      const etag = '"' + st.at + '"';   // clients send If-None-Match -> 304 with no body (saves bandwidth when nothing changed)
      if (req.headers['if-none-match'] === etag) return send(res, 304, '', 'application/json', { ETag: etag }), true;
      const gz = /\bgzip\b/.test(req.headers['accept-encoding'] || ''); const b = gz ? st.gz : st.body; add(b.length);
      return send(res, 200, b, 'application/json', Object.assign({ ETag: etag, Vary: 'Accept-Encoding', 'X-Relay-Age': String((Date.now() - st.at) / 1000) },
        gz ? { 'Content-Encoding': 'gzip' } : {})), true;
    }
    return false;
  }
  const orig = server.listeners('request');
  server.removeAllListeners('request');
  server.on('request', (req, res) => {
    let done = false;
    try { done = handle(req, res); } catch (e) { done = false; }
    if (!done) for (const l of orig) l.call(server, req, res);
  });
}
module.exports = { attach };
