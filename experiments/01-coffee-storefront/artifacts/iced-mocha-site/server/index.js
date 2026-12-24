import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { brotliCompressSync, gzipSync, constants } from 'node:zlib';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { bySlug, methods } from './data.js';
import * as V from './views.js';
import { parseBag, packBag, addLine, cleanLine, totals, key, shop, checkOrder, checkContact, today } from './lib.js';

const HEAD = {
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Cross-Origin-Opener-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
};
const TYPES = { css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', svg: 'image/svg+xml', webp: 'image/webp', woff2: 'font/woff2', txt: 'text/plain; charset=utf-8' };
const PUB = new URL('../public/', import.meta.url), cache = new Map(), orders = new Map();
const fail = (code) => Object.assign(new Error('http ' + code), { code });

function send(req, res, code, type, body, extra = {}) {
  let buf = Buffer.from(body); const enc = req.headers['accept-encoding'] || '', h = { ...HEAD, 'Content-Type': type, Vary: 'Accept-Encoding', ...extra };
  if (/text|json|svg/.test(type) && buf.length > 800) {
    if (/\bbr\b/.test(enc)) { buf = brotliCompressSync(buf, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }); h['Content-Encoding'] = 'br'; } else if (/\bgzip\b/.test(enc)) { buf = gzipSync(buf); h['Content-Encoding'] = 'gzip'; }
  }
  h['Content-Length'] = buf.length; res.writeHead(code, h); res.end(req.method === 'HEAD' ? undefined : buf);
}
async function serveStatic(req, res, path, versioned) {
  const m = /^((?:img|fonts)\/)?[a-z0-9-]+\.(css|js|svg|webp|woff2|txt)$/i.exec(path); if (!m) throw fail(404);
  let f = cache.get(path);
  if (!f) { try { f = await readFile(new URL(path, PUB)); } catch { throw fail(404); } if (process.env.NODE_ENV === 'production') cache.set(path, f); }
  send(req, res, 200, TYPES[m[2].toLowerCase()], f, { 'Cache-Control': versioned ? 'public, max-age=31536000, immutable' : 'public, max-age=3600' });
}
async function readForm(req) {
  if (!/^application\/x-www-form-urlencoded/.test(req.headers['content-type'] || '')) throw fail(400);
  let n = 0; const parts = [];
  for await (const c of req) { n += c.length; if (n > 16384) throw fail(413); parts.push(c); }
  return Object.fromEntries(new URLSearchParams(Buffer.concat(parts).toString()));
}
// Forms must come from this site. Browsers send at least one of these headers on a POST.
function sameSite(req) {
  const s = req.headers['sec-fetch-site'], o = req.headers.origin;
  if (s) return s === 'same-origin' || s === 'none';
  if (o) try { return new URL(o).host === req.headers.host; } catch { return false; }
  return true;
}
const cookie = (req, n) => (req.headers.cookie || '').split(/;\s*/).find(c => c.startsWith(n + '='))?.slice(n.length + 1);
const setBag = b => ({ 'Set-Cookie': `bag=${packBag(b)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${b.length ? 2592000 : 0}` });

async function route(req, res) {
  const url = new URL(req.url, 'http://x'), p = url.pathname, bag = parseBag(cookie(req, 'bag'));
  const page = (view, code = 200, extra = {}) => send(req, res, code, 'text/html; charset=utf-8', V.page({ ...view, count: extra.count ?? totals(bag).count }), { 'Cache-Control': 'private, no-cache', ...extra.h });
  const go = (to, h = {}) => { res.writeHead(303, { ...HEAD, Location: to, 'Cache-Control': 'no-store', ...h }); res.end(); };
  if (p.startsWith('/static/')) { if (!['GET', 'HEAD'].includes(req.method)) throw fail(405); return serveStatic(req, res, p.slice(8), url.searchParams.has('v')); }

  if (req.method === 'POST') {
    if (!sameSite(req)) throw fail(403);
    const b = await readForm(req), json = (req.headers.accept || '').includes('application/json');
    const j = (code, o, h = {}) => send(req, res, code, 'application/json', JSON.stringify(o), { 'Cache-Control': 'no-store', ...h });
    if (p === '/bag/add') {
      const line = cleanLine({ s: b.slug, z: b.size, g: b.grind, e: b.every, q: b.qty });
      const err = line ? addLine(bag, line) : 'That choice isn’t available. Check the size, grind and amount (1 to 12).';
      if (err) { if (json) return j(422, { error: err }); return page(b.from === 'subscribe' ? V.subscribe(err, b) : Object.hasOwn(bySlug, b.slug || '') ? V.coffeePage(bySlug[b.slug], err) : V.bagPage(totals(bag), err), 422); }
      const t = totals(bag); if (json) return j(200, { count: t.count, message: `${t.lines.find(l => l.key === key(line)).name} is in your bag.` }, setBag(bag));
      return go('/bag', setBag(bag));
    }
    if (p === '/bag/set') {
      const at = bag.findIndex(l => key(l) === b.key), q = Number(b.qty);
      if (at < 0) return go('/bag');
      if (b.qty === '' || !Number.isInteger(q) || q < 0 || q > 12) return page(V.bagPage(totals(bag), 'Choose an amount from 1 to 12.'), 422);
      if (q === 0) bag.splice(at, 1); else bag[at].q = q;
      return go('/bag', setBag(bag));
    }
    if (p === '/checkout') {
      if (!bag.length) return go('/bag');
      const d = checkOrder(b), t = totals(bag);
      if (Object.keys(d.errors).length) return page(V.checkout(t, d), 422);
      const id = randomUUID(); if (orders.size >= 500) orders.delete(orders.keys().next().value);
      orders.set(id, { id, v: d.v, t, day: today().getTime() }); return go('/order/' + id, setBag([]));
    }
    if (p === '/contact') { const d = checkContact(b); return Object.keys(d.errors).length ? page(V.contact(d), 422) : go('/contact?sent=1'); }
    throw fail(404);
  }
  if (!['GET', 'HEAD'].includes(req.method)) throw fail(405);
  const m = /^\/(coffee|brew|order)\/([a-z0-9-]+)$/.exec(p);
  if (m) {
    if (m[1] === 'coffee' && Object.hasOwn(bySlug, m[2])) return page(V.coffeePage(bySlug[m[2]]));
    const w = m[1] === 'brew' && methods.find(x => x.slug === m[2]); if (w) return page(V.method(w, url.searchParams.get('dose'), Object.hasOwn(bySlug, url.searchParams.get('coffee') || '') ? bySlug[url.searchParams.get('coffee')] : null));
    if (m[1] === 'order' && orders.has(m[2])) return page(V.order(orders.get(m[2])), 200, { h: { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
    throw fail(404);
  }
  switch (p) {
    case '/': return page(V.home());
    case '/coffee': return page(V.shopPage(shop(url.searchParams)));
    case '/subscribe': return page(V.subscribe());
    case '/brew': return page(V.brew());
    case '/roastery': return page(V.roastery());
    case '/delivery': return page(V.delivery());
    case '/contact': return page(V.contact(undefined, url.searchParams.get('sent') === '1'));
    case '/bag': return page(V.bagPage(totals(bag)));
    case '/checkout': return bag.length ? page(V.checkout(totals(bag))) : go('/bag');
    case '/robots.txt': return send(req, res, 200, TYPES.txt, 'User-agent: *\nDisallow: /bag\nDisallow: /checkout\nDisallow: /order/\n');
    case '/favicon.ico': return go('/static/favicon.svg');
  }
  throw fail(404);
}
export const app = createServer((req, res) => route(req, res).catch(e => {
  const code = e.code >= 400 && e.code < 500 ? e.code : 500; if (code === 500) console.error(e);
  if (res.headersSent) return res.destroy();
  if (code === 413) res.setHeader('Connection', 'close');
  send(req, res, code, 'text/html; charset=utf-8', V.page(V.oops(code)), { 'Cache-Control': 'no-store', ...(code === 405 ? { Allow: 'GET, HEAD' } : {}) });
}));
app.requestTimeout = 15000;
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const port = Number(process.env.PORT) || 3002, host = process.env.HOST || '127.0.0.1';
  app.listen(port, host, () => console.log(`Loudspoon is on http://localhost:${port}`));
  app.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${port} is busy. Try PORT=3003 npm start` : e); process.exit(1); });
}
