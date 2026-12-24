import http from 'node:http';
import { readFile, mkdir, appendFile } from 'node:fs/promises';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { bySlug, sizes, grinds, repeats, unitPrice, SHIPPING, FREE_SHIPPING_FROM, MAX_QTY } from './lib/coffees.js';
import { methods } from './lib/brew.js';
import * as pages from './lib/pages.js';

const PORT = Number(process.env.PORT) || 3001;
const HOST = process.env.HOST || '127.0.0.1';
const root = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(root, 'public');
const dataDir = process.env.DATA_DIR || path.join(root, 'data');
const types = { '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
const receipts = new Map(); // order summaries for the confirmation page, cleared on restart

const save = async (file, record) => {
  await mkdir(dataDir, { recursive: true });
  await appendFile(path.join(dataDir, file), JSON.stringify(record) + '\n');
};

/* ---------- cart: kept in a cookie, checked on every read ---------- */
const own = (o, k) => Object.hasOwn(o, k);
function line(slug, size, grind, repeat, qty) {
  qty = Math.floor(Number(qty));
  if (!own(bySlug, slug) || !own(sizes, size) || !own(grinds, grind) || !own(repeats, repeat) || !(qty >= 1)) return null;
  const coffee = bySlug[slug];
  qty = Math.min(qty, MAX_QTY);
  const unit = unitPrice(coffee, size, repeat);
  return { key: [slug, size, grind, repeat].join('.'), coffee, size, grind, repeat, qty, unit, total: unit * qty };
}
function readCart(req) {
  const raw = /(?:^|;\s*)cart=([^;]*)/.exec(req.headers.cookie || '')?.[1] || '';
  const seen = new Map();
  for (const x of raw.split('~').slice(0, 40)) { const l = line(...x.split('.')); if (l) seen.set(l.key, l); }
  return [...seen.values()];
}
const cartCookie = (lines) => `cart=${lines.map((l) => `${l.key}.${l.qty}`).join('~')}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${lines.length ? 2592000 : 0}`;
function totals(lines) {
  const subtotal = lines.reduce((n, l) => n + l.total, 0);
  return { subtotal, shipping: subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING };
}

/* ---------- forms ---------- */
async function readForm(req) {
  let size = 0; const chunks = [];
  for await (const c of req) { size += c.length; if (size > 20000) throw Object.assign(new Error('too large'), { status: 413 }); chunks.push(c); }
  return Object.fromEntries([...new URLSearchParams(Buffer.concat(chunks).toString())].map(([k, v]) => [k, v.trim().slice(0, 2000)]));
}
const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s || '');
function check(form, rules) {
  const errors = {};
  for (const [k, message] of Object.entries(rules)) if (k === 'email' ? !isEmail(form.email) : !form[k]) errors[k] = message;
  return errors;
}
const EMAIL = 'Enter an email address, like name@example.com';

/* ---------- routes ---------- */
async function handle(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const p = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : '/';
  const cart = readCart(req);
  const ctx = { path: p, count: cart.reduce((n, l) => n + l.qty, 0) };
  const html = (body, status = 200, headers = {}) => { res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', ...headers }); res.end(req.method === 'HEAD' ? '' : body); };
  const go = (to, headers = {}) => { res.writeHead(303, { Location: to, ...headers }); res.end(); };
  const missing = () => html(pages.notFound(ctx), 404);

  if (req.method === 'POST') {
    const origin = req.headers.origin;
    if (origin && origin.replace(/^https?:\/\//, '') !== req.headers.host) return html(pages.failed(ctx), 403);
    const form = await readForm(req);

    if (p === '/cart/add') {
      const add = line(form.coffee, form.size, form.grind, form.repeat, form.qty);
      if (!add) return missing();
      const same = cart.find((l) => l.key === add.key);
      if (same) same.qty = Math.min(MAX_QTY, same.qty + add.qty); else cart.push(add);
      return go(`/cart?added=${add.coffee.slug}`, { 'Set-Cookie': cartCookie(cart) });
    }
    if (p === '/cart/update') {
      const next = cart.filter((l) => l.key !== form.remove);
      if (!form.remove) for (const l of next) if (l.key === form.key) l.qty = Math.min(MAX_QTY, Math.max(0, Math.floor(Number(form.qty)) || 0));
      return go('/cart', { 'Set-Cookie': cartCookie(next.filter((l) => l.qty > 0)) });
    }
    if (p === '/order') {
      if (!cart.length) return go('/cart');
      const ship = form.delivery === 'ship';
      const errors = check(form, { name: 'Enter your name', email: EMAIL, ...(ship && { street: 'Enter a street address', city: 'Enter a city', state: 'Enter a state' }) });
      if (ship && !/^\d{5}(-\d{4})?$/.test(form.zip || '')) errors.zip = 'Enter a 5-digit ZIP code';
      const sum = totals(cart);
      if (Object.keys(errors).length) return html(pages.cart(ctx, cart, sum, { form, errors }), 422);
      const id = randomBytes(5).toString('hex').toUpperCase();
      const items = cart.map((l) => ({ coffee: l.coffee.slug, name: l.coffee.name, size: l.size, grind: l.grind, repeat: l.repeat, qty: l.qty, total: l.total }));
      const total = sum.subtotal + (ship ? sum.shipping : 0);
      const { name, email, street, city, state, zip, note } = form;
      await save('orders.jsonl', { id, at: new Date().toISOString(), delivery: ship ? 'ship' : 'pickup', items, total, name, email, ...(ship && { street, city, state, zip }), note });
      receipts.set(id, { id, ship, items, total });
      return go(`/order/${id}`, { 'Set-Cookie': cartCookie([]) });
    }
    if (p === '/visit' || p === '/wholesale') {
      const rules = p === '/visit'
        ? { name: 'Enter your name', email: EMAIL, message: 'Write a message' }
        : { name: 'Enter your name', business: 'Enter the name of your business', email: EMAIL, volume: 'Choose a rough amount' };
      const errors = check(form, rules);
      if (Object.keys(errors).length) return html(pages[p.slice(1)](ctx, { form, errors }), 422);
      const record = Object.fromEntries(['name', 'business', 'email', 'volume', 'message'].filter((k) => form[k]).map((k) => [k, form[k]]));
      await save(p === '/visit' ? 'messages.jsonl' : 'wholesale.jsonl', { at: new Date().toISOString(), ...record });
      return go(`${p}?sent=1#form`);
    }
    return missing();
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { Allow: 'GET, HEAD, POST' }); return res.end(); }

  const q = url.searchParams, sent = q.has('sent');
  switch (p) {
    case '/': return html(pages.home(ctx));
    case '/coffees': return html(pages.list(ctx, q.get('for')));
    case '/brew': return html(pages.brew(ctx, 'pour-over', q.get('amount')));
    case '/roastery': return html(pages.roastery(ctx));
    case '/wholesale': return html(pages.wholesale(ctx, { sent }));
    case '/visit': return html(pages.visit(ctx, { sent }));
    case '/help': return html(pages.help(ctx));
    case '/privacy': return html(pages.privacy(ctx));
    case '/cart': return html(pages.cart(ctx, cart, totals(cart), { added: own(bySlug, q.get('added') || '') && bySlug[q.get('added')] }));
  }
  const [, section, id, extra] = p.split('/');
  if (id && !extra) {
    if (section === 'coffees' && own(bySlug, id)) return html(pages.coffee(ctx, bySlug[id]));
    if (section === 'brew' && own(methods, id)) return html(pages.brew(ctx, id, q.get('amount')));
    if (section === 'order' && receipts.has(id)) return html(pages.order(ctx, receipts.get(id)));
  }
  let name; try { name = decodeURIComponent(p); } catch { return missing(); }
  const file = path.join(publicDir, name), type = types[path.extname(file)];
  if (type && !name.includes('\0') && file.startsWith(publicDir + path.sep)) {
    const body = await readFile(file).catch(() => null);
    if (body) { res.writeHead(200, { 'Content-Type': type, 'Cache-Control': type === 'font/woff2' ? 'public, max-age=604800' : 'no-cache' }); return res.end(req.method === 'HEAD' ? '' : body); }
  }
  return missing();
}

const server = http.createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; form-action 'self'; base-uri 'none'");
  handle(req, res).catch((err) => {
    if (!err.status) console.error(err);
    if (res.headersSent) return res.end();
    res.writeHead(err.status || 500, { 'Content-Type': 'text/html; charset=utf-8', Connection: 'close' });
    res.end(pages.failed({ path: '', count: 0 }));
  });
});
server.on('error', (e) => {
  console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} is already in use. Stop the other program, or run: PORT=3002 npm start` : e);
  process.exit(1);
});
server.listen(PORT, HOST, () => console.log(`Ninth Minute is running at http://localhost:${PORT}`));
