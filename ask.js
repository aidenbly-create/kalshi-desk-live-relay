'use strict';
// "Talk to JARVIS": the viewer page posts a question, the box worker (pusher_ask.py) answers it from the live desk data, the page polls for the spoken answer.
//   POST /d/<VIEW_TOKEN>/ask              {q:"how is perps doing"}  -> {id}            (token in the path = the same auth as the feeds)
//   GET  /d/<VIEW_TOKEN>/ask/<id>?v=<n>   -> {id,ver,stage,q,text?,mp3?,dur?}  or {id,ver,same:true} when nothing new since version n
//   POST /d/<VIEW_TOKEN>/ask-audio        raw audio body (webm/opus, mp4/aac, ogg, wav; <= 1 MB) -> {id}   (box transcribes it with faster-whisper)
//   GET  /ask-audio/<id>        (x-push-secret)  the box downloads the recording
//   GET  /ask-pull?wait=20      (x-push-secret)  box long-polls for new questions -> {qs:[{id,q,ts}]}
//   POST /ask-answer            (x-push-secret)  box posts {id,stage:"heard"|"thinking"|"done"|"error",q?,text,mp3(b64),dur}
// Question text is untrusted: it is length-capped and control-char-stripped here and only ever used as quoted text inside the LLM prompt on the box.
// Limits: 1 question / 5 s and 60 / hour across the dashboard, 10 waiting at once, 300 chars, 2 KB body. Memory only; entries expire after 15 min.
const crypto = require('crypto');
const MAX_Q = 300, MIN_GAP_MS = 5000, PER_HOUR = 60, MAX_PENDING = 10, MAX_AUDIO = 1 << 20, TTL_MS = 15 * 60 * 1000, MAX_ANSWER = 2 << 20;
function attach(server) {
  const SECRET = process.env.PUSH_SECRET || '', ROOT = '/d/' + (process.env.VIEW_TOKEN || '');
  const same = (a, b) => { const A = Buffer.from(String(a)), B = Buffer.from(String(b)); return A.length === B.length && crypto.timingSafeEqual(A, B); };
  const recs = new Map(); const times = []; let waiters = []; let lastAsk = 0;
  const send = (res, code, body, extra) => {
    const b = Buffer.from(typeof body === 'string' ? body : JSON.stringify(body));
    res.writeHead(code, Object.assign({ 'Content-Type': 'application/json', 'Content-Length': b.length, 'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff' }, extra || {}));
    res.end(res.req && res.req.method === 'HEAD' ? undefined : b);
  };
  const gc = () => { const now = Date.now(); for (const [k, r] of recs) if (now - r.ts > TTL_MS) recs.delete(k); while (times.length && now - times[0] > 3600e3) times.shift(); };
  const readBody = (req, limit, cb) => { const ch = []; let n = 0, dead = false;
    req.on('data', (c) => { n += c.length; if (n > limit) { dead = true; req.destroy(); return; } ch.push(c); });
    req.on('end', () => { if (!dead) cb(Buffer.concat(ch).toString('utf8')); }); };
  const pendingList = () => [...recs.values()].filter((r) => r.stage === 'queued' && !r.taken);
  function wake() { const ps = pendingList(); if (!ps.length) return; const w = waiters; waiters = [];
    for (const x of w) { clearTimeout(x.t); ps.forEach((r) => { r.taken = true; }); send(x.res, 200, { qs: ps.map((r) => ({ id: r.id, q: r.q, audio: !!r.audio, mime: r.mime, ts: r.ts / 1000 })) }); } }
  function handle(req, res) {
    const u = req.url.split('?'); const p = u[0], qs = new URLSearchParams(u[1] || '');
    const limited = (res) => { gc(); const now = Date.now();
      if (now - lastAsk < MIN_GAP_MS) return send(res, 429, { error: 'one question every 5 seconds', retry_s: Math.ceil((MIN_GAP_MS - (now - lastAsk)) / 1000) }), true;
      if (times.length >= PER_HOUR) return send(res, 429, { error: 'hourly limit reached (60 questions)', retry_s: Math.ceil((3600e3 - (now - times[0])) / 1000) }), true;
      if (pendingList().length >= MAX_PENDING) return send(res, 429, { error: 'too many questions waiting', retry_s: 10 }), true;
      return false; };
    const enqueue = (extra) => { const now = Date.now(); lastAsk = now; times.push(now); const id = crypto.randomBytes(6).toString('hex');
      recs.set(id, Object.assign({ id, q: '', ts: now, stage: 'queued', ver: 1, taken: false }, extra)); wake(); return id; };
    if (req.method === 'POST' && p === ROOT + '/ask') {
      readBody(req, 2048, (body) => {
        let q; try { q = JSON.parse(body).q; } catch (_) { return send(res, 400, { error: 'bad json' }); }
        if (typeof q !== 'string') return send(res, 400, { error: 'q must be text' });
        q = q.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();
        if (!q) return send(res, 400, { error: 'empty question' });
        if (q.length > MAX_Q) return send(res, 413, { error: 'question too long (max ' + MAX_Q + ' characters)' });
        if (limited(res)) return;
        send(res, 200, { id: enqueue({ q }) });
      });
      return true;
    }
    if (req.method === 'POST' && p === ROOT + '/ask-audio') {
      const mime = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
      if (!/^(audio|video)\/(webm|mp4|ogg|wav|x-wav|wave|mpeg|aac|x-m4a|m4a)$/.test(mime)) { send(res, 415, { error: 'unsupported audio type' }); req.resume(); return true; }
      if (+req.headers['content-length'] > MAX_AUDIO) { send(res, 413, { error: 'recording too large (max 1 MB)' }); req.resume(); return true; }
      if (limited(res)) { req.resume(); return true; }
      const ch = []; let n = 0, dead = false;
      req.on('data', (c) => { n += c.length; if (n > MAX_AUDIO) { dead = true; send(res, 413, { error: 'recording too large (max 1 MB)' }); req.destroy(); return; } ch.push(c); });
      req.on('end', () => { if (dead) return; if (n < 800) return send(res, 400, { error: 'recording too short' });
        if (limited(res)) return; send(res, 200, { id: enqueue({ audio: Buffer.concat(ch), mime }) }); });
      return true;
    }
    if (req.method === 'GET' && p.startsWith('/ask-audio/')) {
      if (!SECRET || !same(req.headers['x-push-secret'] || '', SECRET)) return send(res, 404, 'not found'), true;
      const r = recs.get(p.slice(11)); if (!r || !r.audio) return send(res, 404, { error: 'no audio' }), true;
      res.writeHead(200, { 'Content-Type': r.mime, 'Content-Length': r.audio.length, 'Cache-Control': 'no-store' }); res.end(r.audio); return true;
    }
    const gm = req.method === 'GET' && p.startsWith(ROOT + '/ask/') && /^[0-9a-f]{12}$/.exec(p.slice(ROOT.length + 5));
    if (gm) { const r = recs.get(gm[0]); if (!r) return send(res, 404, { error: 'unknown or expired' }), true;
      if (+qs.get('v') >= r.ver) return send(res, 200, { id: r.id, ver: r.ver, same: true, stage: r.stage }), true;
      return send(res, 200, { id: r.id, ver: r.ver, stage: r.stage, q: r.q, text: r.text, mp3: r.mp3, dur: r.dur, err: r.err }), true; }
    if (req.method === 'GET' && p === '/ask-pull') {
      if (!SECRET || !same(req.headers['x-push-secret'] || '', SECRET)) return send(res, 404, 'not found'), true;
      gc(); const ps = pendingList();
      if (ps.length) { ps.forEach((r) => { r.taken = true; }); return send(res, 200, { qs: ps.map((r) => ({ id: r.id, q: r.q, audio: !!r.audio, mime: r.mime, ts: r.ts / 1000 })) }), true; }
      const wait = Math.min(25, Math.max(0, +qs.get('wait') || 0)) * 1000; if (!wait) return send(res, 200, { qs: [] }), true;
      const w = { res, t: setTimeout(() => { waiters = waiters.filter((x) => x !== w); send(res, 200, { qs: [] }); }, wait) };
      waiters.push(w); req.on('close', () => { waiters = waiters.filter((x) => x !== w); clearTimeout(w.t); }); return true;
    }
    if (req.method === 'POST' && p === '/ask-answer') {
      if (!SECRET || !same(req.headers['x-push-secret'] || '', SECRET)) return send(res, 404, 'not found'), true;
      readBody(req, MAX_ANSWER, (body) => {
        let a; try { a = JSON.parse(body); } catch (_) { return send(res, 400, { error: 'bad json' }); }
        const r = a && recs.get(String(a.id)); if (!r) return send(res, 404, { error: 'unknown id' });
        r.stage = ['heard', 'thinking', 'done', 'error'].includes(a.stage) ? a.stage : 'done';
        if (typeof a.q === 'string') r.q = a.q.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, MAX_Q);
        if (r.stage === 'done' || r.stage === 'error') r.audio = null;
        if (typeof a.text === 'string') r.text = a.text.slice(0, 600); if (typeof a.mp3 === 'string') r.mp3 = a.mp3; if (typeof a.dur === 'number') r.dur = a.dur;
        if (typeof a.err === 'string') r.err = a.err.slice(0, 200); r.ver++; send(res, 200, { ok: true });
      });
      return true;
    }
    return false;
  }
  const orig = server.listeners('request'); server.removeAllListeners('request');
  server.on('request', (req, res) => { let done = false; try { done = handle(req, res); } catch (e) { done = false; } if (!done) for (const l of orig) l.call(server, req, res); });
}
module.exports = { attach };
