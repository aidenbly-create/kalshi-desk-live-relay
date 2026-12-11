'use strict';
// "Talk to JARVIS": the viewer page posts a question, the box worker (pusher_ask.py) answers it from the live desk data, the page polls for the spoken answer.
//   POST /d/<VIEW_TOKEN>/ask              {q:"how is perps doing"}  -> {id}            (token in the path = the same auth as the feeds)
//   GET  /d/<VIEW_TOKEN>/ask/<id>?v=<n>   -> {id,ver,stage,q,text?,mp3?,dur?}  or {id,ver,same:true} when nothing new since version n
//   POST /d/<VIEW_TOKEN>/ask-audio        raw audio body (webm/opus, mp4/aac, ogg, wav; <= 1 MB) -> {id}   (box transcribes it with faster-whisper)
//   GET  /ask-audio/<id>        (x-push-secret)  the box downloads the recording
//   GET  /ask-pull?wait=20      (x-push-secret)  box long-polls for new questions -> {qs:[{id,q,ts}]}
//   POST /ask-answer            (x-push-secret)  box posts {id,stage:"heard"|"thinking"|"done"|"error",q?,text,mp3(b64),dur}
// Question text is untrusted: it is length-capped and control-char-stripped here and only ever used as quoted text inside the LLM prompt on the box.
//   GET  /d/<VIEW_TOKEN>/ask/<id>?v=<n>&p=<parts played>&wait=15  long-poll: returns as soon as the box posts something new; parts[] = spoken sentences (mp3) after index p
//   Hands-free (2026-12-10): POST ask-audio?hf=1&fu=0|1 = a short VAD segment from the always-listening page; the box answers only if it hears the
//   wake word "JARVIS" (or fu=1: inside the 20 s follow-up window). Box stages for those: 'ignored' (no wake word / no speech), 'wake' (wake word only).
//   hf segments have their own hourly budget (900) and never count against the 240 questions.
//   Callouts: POST /callout (secret) {id,kind,text,mp3,dur}; GET /d/<VIEW_TOKEN>/callouts?since=<seq>&pid=<page id>&quiet=0|1&wait=20 (long-poll, only
//   callouts posted while the page was open); GET /callout-status (secret) -> {viewers, listening, last_s} so the box voices callouts only when a page is open and not quiet.
//   GET  /d/<VIEW_TOKEN>/acks   instant 'thinking' clips the page plays the moment a question is sent;  POST /ask-acks (secret) {lines:[{text,mp3,dur}]}
// Limits: no spacing rule (questions asked back to back queue and are answered in order), 240 / hour across the dashboard, 10 waiting at once, 300 chars, 2 KB body. Memory only; entries expire after 15 min.
const crypto = require('crypto');
const HF_PER_HOUR = 900; const MAX_Q = 300, PER_HOUR = 240, MAX_PENDING = 10, MAX_AUDIO = 1 << 20, TTL_MS = 15 * 60 * 1000, MAX_ANSWER = 2 << 20;
function attach(server) {
  const SECRET = process.env.PUSH_SECRET || '', ROOT = '/d/' + (process.env.VIEW_TOKEN || '');
  const same = (a, b) => { const A = Buffer.from(String(a)), B = Buffer.from(String(b)); return A.length === B.length && crypto.timingSafeEqual(A, B); };
  const recs = new Map(); const times = []; const hfTimes = []; let callouts = [], cseq = 0, cwaiters = []; const viewers = new Map(); let waiters = []; let lastAsk = 0; let acks = []; const watchers = new Map();   // watchers: id -> [{res,t,v,p}] long-pollers waiting for a new version
  const send = (res, code, body, extra) => {
    const b = Buffer.from(typeof body === 'string' ? body : JSON.stringify(body));
    res.writeHead(code, Object.assign({ 'Content-Type': 'application/json', 'Content-Length': b.length, 'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff' }, extra || {}));
    res.end(res.req && res.req.method === 'HEAD' ? undefined : b);
  };
  const gc = () => { const now = Date.now(); for (const [k, r] of recs) if (now - r.ts > TTL_MS) recs.delete(k); while (times.length && now - times[0] > 3600e3) times.shift(); while (hfTimes.length && now - hfTimes[0] > 3600e3) hfTimes.shift(); callouts = callouts.filter((c) => now - c.ts < 600e3); for (const [k, v] of viewers) if (now - v.t > 120e3) viewers.delete(k); };
  const readBody = (req, limit, cb) => { const ch = []; let n = 0, dead = false;
    req.on('data', (c) => { n += c.length; if (n > limit) { dead = true; req.destroy(); return; } ch.push(c); });
    req.on('end', () => { if (!dead) cb(Buffer.concat(ch).toString('utf8')); }); };
  let lastPull = 0; const LEASE_MS = 20000, STALE_MS = 120000;   // a pulled question that is still 'queued' after 20 s (worker died / response lost) is handed out again
  const boxUp = () => Date.now() - lastPull < 35000;
  const pendingList = () => { const now = Date.now(); return [...recs.values()].filter((r) => r.stage === 'queued' && (!r.taken || now - (r.takenAt || 0) > LEASE_MS)); };
  const take = (ps) => { const now = Date.now(); ps.forEach((r) => { r.taken = true; r.takenAt = now; r.tries = (r.tries || 0) + 1; }); };
  const boxInfo = () => ({ up: boxUp(), ago_s: lastPull ? Math.round((Date.now() - lastPull) / 1000) : null });
  function wake() { const ps = pendingList(); if (!ps.length) return; const w = waiters; waiters = [];
    for (const x of w) { clearTimeout(x.t); take(ps); send(x.res, 200, { qs: ps.map((r) => ({ id: r.id, q: r.q, audio: !!r.audio, mime: r.mime, ts: r.ts / 1000, hf: !!r.hf, fu: !!r.fu })) }); } }
  const view = (r, p) => { const o = { id: r.id, ver: r.ver, stage: r.stage, q: r.q, text: r.text, err: r.err, wake: !!r.wake, box: boxInfo(), age_s: Math.round((Date.now() - r.ts) / 1000) };
    if (r.stage === 'queued' && Date.now() - r.ts > STALE_MS && !boxUp()) { o.stage = 'error'; o.err = 'I was offline for a moment, sir, and that question expired. Do ask me again.'; }
    if (r.parts && r.parts.length) { o.parts = r.parts.slice(p || 0); o.np = r.parts.length; if (r.n) o.n = r.n; } else { o.mp3 = r.mp3; o.dur = r.dur; o.np = 0; } return o; };
  const notify = (r) => { const ws = watchers.get(r.id); if (!ws || !ws.length) return; watchers.delete(r.id);
    for (const w of ws) { clearTimeout(w.t); send(w.res, 200, view(r, w.p)); } };
  function handle(req, res) {
    const u = req.url.split('?'); const p = u[0], qs = new URLSearchParams(u[1] || '');
    const limited = (res, hf) => { gc(); const now = Date.now();
      if (hf) { if (hfTimes.length >= HF_PER_HOUR) return send(res, 429, { error: 'hands-free hourly limit reached', retry_s: 60 }), true;
        if (pendingList().length >= MAX_PENDING) return send(res, 429, { error: 'too many questions waiting', retry_s: 5 }), true; return false; }
      if (times.length >= PER_HOUR) return send(res, 429, { error: 'hourly limit reached (240 questions)', retry_s: Math.ceil((3600e3 - (now - times[0])) / 1000) }), true;
      if (pendingList().length >= MAX_PENDING) return send(res, 429, { error: 'too many questions waiting', retry_s: 10 }), true;
      return false; };
    const enqueue = (extra) => { const now = Date.now(); lastAsk = now; (extra && extra.hf ? hfTimes : times).push(now); const id = crypto.randomBytes(6).toString('hex');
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
      const hf = qs.get('hf') === '1', fu = qs.get('fu') === '1';
      if (limited(res, hf)) { req.resume(); return true; }
      const ch = []; let n = 0, dead = false;
      req.on('data', (c) => { n += c.length; if (n > MAX_AUDIO) { dead = true; send(res, 413, { error: 'recording too large (max 1 MB)' }); req.destroy(); return; } ch.push(c); });
      req.on('end', () => { if (dead) return; if (n < 800) return send(res, 400, { error: 'recording too short' });
        if (limited(res, hf)) return; send(res, 200, { id: enqueue(Object.assign({ audio: Buffer.concat(ch), mime }, hf ? { hf: true, fu } : {})) }); });
      return true;
    }
    if (req.method === 'GET' && p.startsWith('/ask-audio/')) {
      if (!SECRET || !same(req.headers['x-push-secret'] || '', SECRET)) return send(res, 404, 'not found'), true;
      const r = recs.get(p.slice(11)); if (!r || !r.audio) return send(res, 404, { error: 'no audio' }), true;
      res.writeHead(200, { 'Content-Type': r.mime, 'Content-Length': r.audio.length, 'Cache-Control': 'no-store' }); res.end(r.audio); return true;
    }
    const gm = req.method === 'GET' && p.startsWith(ROOT + '/ask/') && /^[0-9a-f]{12}$/.exec(p.slice(ROOT.length + 5));
    if (gm) { const r = recs.get(gm[0]); if (!r) return send(res, 404, { error: 'unknown or expired' }), true;
      const pk = Math.max(0, +qs.get('p') || 0), v = +qs.get('v') || 0, wait = Math.min(20, Math.max(0, +qs.get('wait') || 0)) * 1000;
      if (v >= r.ver) {
        if (r.stage === 'queued' && Date.now() - r.ts > STALE_MS && !boxUp()) return send(res, 200, view(r, pk)), true;
        if (wait && !['done', 'error', 'ignored', 'wake'].includes(r.stage)) {      // long-poll: hold until the box posts something new (acts like a push)
          const w = { res, p: pk, t: setTimeout(() => { const l = (watchers.get(r.id) || []).filter((x) => x !== w); l.length ? watchers.set(r.id, l) : watchers.delete(r.id); send(res, 200, { id: r.id, ver: r.ver, same: true, stage: r.stage, box: boxInfo() }); }, wait) };
          if (!watchers.has(r.id)) watchers.set(r.id, []); watchers.get(r.id).push(w);
          req.on('close', () => { clearTimeout(w.t); const l = (watchers.get(r.id) || []).filter((x) => x !== w); l.length ? watchers.set(r.id, l) : watchers.delete(r.id); });
          return true; }
        return send(res, 200, { id: r.id, ver: r.ver, same: true, stage: r.stage, box: boxInfo() }), true; }
      return send(res, 200, view(r, pk)), true; }
    if (req.method === 'GET' && p === ROOT + '/acks') return send(res, 200, { lines: acks }), true;
    if (req.method === 'POST' && p === '/ask-acks') {
      if (!SECRET || !same(req.headers['x-push-secret'] || '', SECRET)) return send(res, 404, 'not found'), true;
      readBody(req, MAX_ANSWER, (body) => { let a; try { a = JSON.parse(body); } catch (_) { return send(res, 400, { error: 'bad json' }); }
        acks = (Array.isArray(a.lines) ? a.lines : []).slice(0, 12).filter((l) => l && typeof l.mp3 === 'string' && typeof l.text === 'string').map((l) => ({ text: l.text.slice(0, 80), mp3: l.mp3, dur: +l.dur || 0 }));
        send(res, 200, { ok: true, n: acks.length }); });
      return true; }
    if (req.method === 'GET' && p === '/ask-pull') {
      if (!SECRET || !same(req.headers['x-push-secret'] || '', SECRET)) return send(res, 404, 'not found'), true;
      gc(); lastPull = Date.now(); const ps = pendingList();
      if (ps.length) { take(ps); return send(res, 200, { qs: ps.map((r) => ({ id: r.id, q: r.q, audio: !!r.audio, mime: r.mime, ts: r.ts / 1000, tries: r.tries, hf: !!r.hf, fu: !!r.fu })) }), true; }
      const wait = Math.min(25, Math.max(0, +qs.get('wait') || 0)) * 1000; if (!wait) return send(res, 200, { qs: [] }), true;
      const w = { res, t: setTimeout(() => { waiters = waiters.filter((x) => x !== w); send(res, 200, { qs: [] }); }, wait) };
      waiters.push(w); req.on('close', () => { waiters = waiters.filter((x) => x !== w); clearTimeout(w.t); }); return true;
    }
    if (req.method === 'POST' && p === '/ask-answer') {
      if (!SECRET || !same(req.headers['x-push-secret'] || '', SECRET)) return send(res, 404, 'not found'), true;
      readBody(req, MAX_ANSWER, (body) => {
        let a; try { a = JSON.parse(body); } catch (_) { return send(res, 400, { error: 'bad json' }); }
        const r = a && recs.get(String(a.id)); if (!r) return send(res, 404, { error: 'unknown id' });
        r.stage = ['heard', 'thinking', 'part', 'done', 'error', 'ignored', 'wake'].includes(a.stage) ? a.stage : 'done'; if (a.wake) r.wake = true;
        if (typeof a.q === 'string') r.q = a.q.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, MAX_Q);
        if (['done', 'error', 'ignored', 'wake'].includes(r.stage)) r.audio = null;
        if (r.stage === 'part') { r.parts = r.parts || []; if (r.parts.length < 6 && typeof a.mp3 === 'string') r.parts.push({ text: String(a.text || '').slice(0, 400), mp3: a.mp3, dur: +a.dur || 0 }); r.stage = 'speaking'; }
        else { if (typeof a.text === 'string') r.text = a.text.slice(0, 600); if (typeof a.mp3 === 'string' && !(r.parts && r.parts.length)) r.mp3 = a.mp3; if (typeof a.dur === 'number') r.dur = a.dur; if (typeof a.n === 'number') r.n = a.n; }
        if (typeof a.err === 'string') r.err = a.err.slice(0, 200); r.ver++; send(res, 200, { ok: true }); notify(r);
      });
      return true;
    }
    // ---- proactive callouts
    if (req.method === 'POST' && p === '/callout') {
      if (!SECRET || !same(req.headers['x-push-secret'] || '', SECRET)) return send(res, 404, 'not found'), true;
      readBody(req, MAX_ANSWER, (body) => { let a; try { a = JSON.parse(body); } catch (_) { return send(res, 400, { error: 'bad json' }); }
        if (!a || typeof a.text !== 'string' || !a.text.trim()) return send(res, 400, { error: 'text required' });
        if (callouts.some((c) => c.id === String(a.id))) return send(res, 200, { ok: true, dup: true });
        const c = { seq: ++cseq, id: String(a.id || cseq).slice(0, 80), kind: String(a.kind || '').slice(0, 20), text: a.text.slice(0, 300), mp3: typeof a.mp3 === 'string' ? a.mp3 : '', dur: +a.dur || 0, ts: Date.now() };
        callouts.push(c); callouts = callouts.slice(-20); send(res, 200, { ok: true, seq: c.seq });
        const w = cwaiters; cwaiters = []; for (const x of w) { clearTimeout(x.t); send(x.res, 200, { seq: cseq, items: callouts.filter((k) => k.seq > x.since), box: boxInfo() }); } });
      return true; }
    if (req.method === 'GET' && p === '/callout-status') {
      if (!SECRET || !same(req.headers['x-push-secret'] || '', SECRET)) return send(res, 404, 'not found'), true;
      gc(); const now = Date.now(); const v = [...viewers.values()].filter((x) => now - x.t < 60e3);
      return send(res, 200, { viewers: v.length, listening: v.filter((x) => !x.quiet).length, last_s: v.length ? Math.round((now - Math.max(...v.map((x) => x.t))) / 1000) : null }), true; }
    if (req.method === 'GET' && p === ROOT + '/callouts') {
      gc(); const pid = String(qs.get('pid') || '').replace(/[^a-z0-9]/gi, '').slice(0, 24); const quiet = qs.get('quiet') === '1';
      if (pid) { viewers.set(pid, { t: Date.now(), quiet }); if (viewers.size > 200) viewers.delete(viewers.keys().next().value); }
      const since = qs.has('since') ? +qs.get('since') : -1;
      if (since < 0 || since > cseq) return send(res, 200, { seq: cseq, items: [], box: boxInfo() }), true;   // first poll (or the relay restarted and seq went back): no backlog          // first poll: no backlog, only what is said while the page is open
      const items = callouts.filter((c) => c.seq > since && Date.now() - c.ts < 180e3);
      const wait = Math.min(20, Math.max(0, +qs.get('wait') || 0)) * 1000;
      if (items.length || !wait || !boxUp()) return send(res, 200, { seq: cseq, items, box: boxInfo() }), true;   // box down: answer at once so the page can say so
      const w = { res, since, t: setTimeout(() => { cwaiters = cwaiters.filter((x) => x !== w); if (pid && viewers.has(pid)) viewers.get(pid).t = Date.now(); send(res, 200, { seq: cseq, items: [], box: boxInfo() }); }, wait) };
      cwaiters.push(w); req.on('close', () => { cwaiters = cwaiters.filter((x) => x !== w); clearTimeout(w.t); }); return true; }
    return false;
  }
  const orig = server.listeners('request'); server.removeAllListeners('request');
  server.on('request', (req, res) => { let done = false; try { done = handle(req, res); } catch (e) { done = false; } if (!done) for (const l of orig) l.call(server, req, res); });
}
module.exports = { attach };
