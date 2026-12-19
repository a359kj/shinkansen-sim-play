/* offline copy of the play page (v239). files.json lists every file with its size and SHA-256 (first 16 hex digits);
   a file is only stored when both agree, so an old copy can never be served as a new one. Map tiles of GSI are kept as they are loaded. */
const FC = 'sim-files-1', GC = 'sim-gsi-1', LU = 'files.json', BASE = new URL('./', self.location).href;
let L = null, LT = 0, LP = null;
const key = (p, h) => BASE + '__c/' + h + '/' + p;
const hex = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
const limit = (p, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(Error('time')), ms); p.then(v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); no(e); }); });

self.addEventListener('install', e => e.waitUntil(self.skipWaiting()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

async function list(fresh) {
  if (L && !(fresh && Date.now() - LT > 5000)) return L;
  if (LP) return LP;
  LP = (async () => {
    const c = await caches.open(FC);
    try {
      const r = await limit(fetch(BASE + LU + '?t=' + Date.now(), { cache: 'no-store' }), L ? 4000 : 6000);
      if (!r.ok) throw Error(r.status);
      const t = await r.text(), n = JSON.parse(t), o = await c.match(BASE + LU).then(x => x ? x.json() : null).catch(() => null);
      await c.put(BASE + LU, new Response(t, { headers: { 'Content-Type': 'application/json' } })).catch(() => { });
      if (o && o.v !== n.v) tidy(n);
      L = n; LT = Date.now();
    } catch (_) { if (!L) { const r = await c.match(BASE + LU); if (r) L = await r.json(); LT = Date.now(); } }
    return L;
  })().finally(() => { LP = null; });
  return LP;
}
/* copies that no longer belong to a file of the list are removed, but only after the new copy is there */
async function tidy(n) {
  const c = await caches.open(FC), now = {}; for (const q of await c.keys()) { const m = q.url.slice(BASE.length).match(/^__c\/([0-9a-f]+)\/(.*)$/); if (m) (now[decodeURI(m[2])] = now[decodeURI(m[2])] || []).push([m[1], q]); }
  for (const p in now) { const f = n.f[p]; for (const [h, q] of now[p]) if (!f || (h !== f[1] && now[p].some(x => x[0] === f[1]))) await c.delete(q); }
}
const TY = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json', webmanifest: 'application/manifest+json', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', mp4: 'video/mp4', woff2: 'font/woff2', txt: 'text/plain; charset=utf-8' };
async function load(p, f, c) {
  const r = await fetch(BASE + p + '?h=' + f[1], { cache: 'no-cache' });
  if (!r.ok) return r;
  const b = await r.arrayBuffer(), ok = b.byteLength === f[0] && await hex(b) === f[1];
  const h = { 'Content-Type': r.headers.get('Content-Type') || TY[p.split('.').pop()] || 'application/octet-stream', 'Content-Length': String(b.byteLength), 'Accept-Ranges': 'bytes' };
  if (ok) { try { await c.put(key(p, f[1]), new Response(b.slice(0), { headers: h })); } catch (_) { } }
  const o = new Response(b, { headers: h }); o.ok239 = ok; return o;
}
async function old(p, c) { const e = '/' + p; for (const q of await c.keys()) if (q.url.startsWith(BASE + '__c/') && decodeURI(q.url).endsWith(e) && decodeURI(q.url).slice(BASE.length).replace(/^__c\/[0-9a-f]+\//, '') === p) return c.match(q); return null; }

async function own(req, p, nav) {
  const l = await list(nav), f = l && l.f[p];
  if (!f && l && l.f[p + '.gz'] && req.method === 'GET') {   /* v272: a page opened before the files were packed asks for the old name */
    const r = await own(new Request(BASE + p + '.gz'), p + '.gz', false); if (!r.ok) return r;
    return new Response(r.body.pipeThrough(new DecompressionStream('gzip')), { headers: { 'Content-Type': TY[p.split('.').pop()] || 'application/octet-stream' } });
  }
  if (!f) return fetch(req);
  const c = await caches.open(FC); let r = await c.match(key(p, f[1]));
  if (req.method === 'HEAD') return r ? new Response(null, { headers: { 'Content-Length': String(f[0]) } }) : fetch(req);
  if (!r) { try { r = await load(p, f, c); } catch (e) { r = await old(p, c); if (!r) throw e; } }
  const g = req.headers.get('range'), m = g && /^bytes=(\d*)-(\d*)$/.exec(g);
  if (m && r.status === 200) {
    const b = await r.arrayBuffer(), n = b.byteLength, a = m[1] ? +m[1] : Math.max(0, n - +m[2]), z = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
    if (a >= n) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
    return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Type': r.headers.get('Content-Type'), 'Content-Range': `bytes ${a}-${z}/${n}`, 'Content-Length': String(z + 1 - a), 'Accept-Ranges': 'bytes' } });
  }
  return r;
}
async function gsi(req, e) {
  const c = await caches.open(GC), h = await c.match(req.url, { ignoreVary: true }); if (h) return h;
  const r = await fetch(req.url, { mode: 'cors', credentials: 'omit' });
  if (r.ok || r.status === 404) { const k = r.ok ? r.clone() : new Response(null, { status: 404, headers: { 'Access-Control-Allow-Origin': '*' } }); const w = c.put(req.url, k).catch(() => { }); try { e.waitUntil(w); } catch (_) { } }
  return r;
}
self.addEventListener('fetch', e => {
  const q = e.request, u = q.url; if (q.method !== 'GET' && q.method !== 'HEAD') return;
  if (u.startsWith('https://cyberjapandata.gsi.go.jp/')) { if (q.method === 'GET') e.respondWith(gsi(q, e)); return; }
  if (!u.startsWith(BASE)) return;
  let p = decodeURI(u.slice(BASE.length).split(/[?#]/)[0]); if (p === '') p = 'index.html';
  if (p === LU || p === 'sw.js' || p.startsWith('__c/')) return;
  e.respondWith(own(q, p, q.mode === 'navigate' || /[?&]z=/.test(u)).catch(() => fetch(q)));   /* v257: ?z= = the page found an announcement file of another version: read files.json again first */
});
