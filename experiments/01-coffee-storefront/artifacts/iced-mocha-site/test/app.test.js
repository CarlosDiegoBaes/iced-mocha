import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../server/index.js';
import { cleanLine, addLine, totals, parseBag, packBag, nextRoast, windowFor, checkOrder, today, html } from '../server/lib.js';
import { bySlug, coffees } from '../server/data.js';

let base; before(() => new Promise(r => app.listen(0, '127.0.0.1', () => { base = `http://127.0.0.1:${app.address().port}`; r(); }))); after(() => { app.close(); app.closeAllConnections(); });
const post = (p, b, h = {}) => fetch(base + p, { method: 'POST', redirect: 'manual', body: new URLSearchParams(b), headers: h });
const line = { slug: 'hum', size: '250', grind: 'whole', every: '0', qty: '1' }, bagOf = r => r.headers.get('set-cookie').split(';')[0];
const D = s => new Date(s + 'T00:00:00Z');

test('roasts Monday and Thursday, never the same day, skipping holidays', () => {
  assert.equal(nextRoast(D('2026-12-23')).toISOString().slice(0, 10), '2026-12-24');
  assert.equal(nextRoast(D('2026-12-24')).toISOString().slice(0, 10), '2026-12-28');
  assert.equal(nextRoast(D('2028-12-22')).toISOString().slice(0, 10), '2028-12-28'); // Mon 25 Dec skipped
  assert.equal(today(new Date('2026-12-24T03:00:00Z')).toISOString().slice(0, 10), '2026-12-23');
});
test('coffee is never called ready before it arrives', () => { for (const c of coffees) { const w = windowFor(c); assert.ok(w.ready >= w.door && w.until > w.ready); } });
test('bag rejects bad lines', () => {
  const ok = { s: 'hum', z: '250', g: 'whole', e: '0', q: 1 }; assert.ok(cleanLine(ok));
  for (const x of [{ s: 'nope' }, { s: '__proto__' }, { z: 'constructor' }, { g: 'x' }, { e: '9' }, { q: 0 }, { q: 13 }, { q: 1.5 }, { q: 'a' }, { s: 'roasters-choice' }]) assert.equal(cleanLine({ ...ok, ...x }), null);
  const b = [{ ...ok, q: 12 }]; assert.match(addLine(b, ok), /more than 12/); assert.deepEqual(parseBag('garbage'), []); assert.deepEqual(parseBag(packBag([ok])), [ok]);
});
test('prices come from the server', () => {
  const t = totals([{ s: 'hum', z: '250', g: 'whole', e: '0', q: 2 }]); assert.deepEqual([t.sub, t.ship, t.total], [3700, 600, 4300]);
  assert.equal(totals([{ s: 'hum', z: '1000', g: 'whole', e: '2', q: 1 }]).sub, Math.round(6660 * .9)); assert.equal(totals([{ s: 'hum', z: '1000', g: 'whole', e: '0', q: 1 }]).ship, 0);
});
test('checkout validation', () => {
  const v = { email: 'a@b.co', name: 'A', street: '1 St', city: 'X', state: 'CA', zip: '92040' }; assert.deepEqual(checkOrder(v).errors, {});
  assert.deepEqual(Object.keys(checkOrder({ ...v, email: 'a@b', state: 'ZZ', zip: '1' }).errors), ['email', 'state', 'zip']); assert.equal(Object.keys(checkOrder({}).errors).length, 6);
});
test('html escapes', () => assert.equal(String(html`<p>${'<script>"'}</p>`), '<p>&lt;script&gt;&quot;</p>'));
test('every internal link and asset resolves', async () => {
  const seen = new Set(), todo = ['/'];
  while (todo.length) { const u = todo.pop(); if (seen.has(u)) continue; seen.add(u); const r = await fetch(base + u); assert.equal(r.status, 200, u); if (!r.headers.get('content-type').includes('html')) continue;
    const t = await r.text(); for (const m of t.matchAll(/(?:href|src)="(\/[^"]*)"/g)) todo.push(m[1].replaceAll('&amp;', '&')); for (const m of t.matchAll(/srcset="([^"]*)"/g)) for (const s of m[1].split(', ')) todo.push(s.split(' ')[0]); }
  assert.ok(seen.size > 60);
});
test('buys a coffee without JavaScript', async () => {
  let r = await post('/bag/add', line); assert.equal(r.status, 303); let c = bagOf(r);
  assert.match(await (await fetch(base + '/bag', { headers: { cookie: c } })).text(), /\$24\.50/);
  r = await post('/checkout', { email: 'bad' }, { cookie: c }); assert.equal(r.status, 422); assert.match(await r.text(), /6 things need fixing/);
  r = await post('/checkout', { email: 'a@b.co', name: '<b>Al', street: '1 St', city: 'X', state: 'CA', zip: '92040' }, { cookie: c }); assert.equal(r.status, 303); assert.match(r.headers.get('location'), /^\/order\/[0-9a-f-]{36}$/);
  const o = await fetch(base + r.headers.get('location')), t = await o.text(); assert.equal(o.headers.get('cache-control'), 'no-store'); assert.ok(t.includes('&lt;b&gt;Al') && !t.includes('<b>Al'));
});
test('bag: change, remove, bad amount', async () => {
  const c = bagOf(await post('/bag/add', line)), k = 'hum.250.whole.0';
  assert.equal((await post('/bag/set', { key: k, qty: '99' }, { cookie: c })).status, 422); assert.equal((await post('/bag/set', { key: k, qty: '3' }, { cookie: c })).status, 303);
  assert.match((await post('/bag/set', { key: k, qty: '0' }, { cookie: c })).headers.get('set-cookie'), /Max-Age=0/);
});
test('rejects hostile requests', async () => {
  assert.equal((await post('/bag/add', line, { origin: 'https://evil.example' })).status, 403); assert.equal((await post('/bag/add', { ...line, slug: '__proto__' })).status, 422);
  assert.equal((await post('/contact', { message: 'x'.repeat(20000) })).status, 413); assert.equal((await fetch(base + '/static/..%2fserver%2findex.js')).status, 404); assert.equal((await fetch(base + '/coffee/constructor')).status, 404);
  assert.equal((await fetch(base + '/', { method: 'PUT' })).status, 405); assert.equal((await fetch(base + '/bag/add', { method: 'POST', body: '{}', headers: { 'content-type': 'application/json' } })).status, 400);
});
test('security headers on every kind of response', async () => { for (const u of ['/', '/nope', '/static/app.css']) { const h = (await fetch(base + u)).headers; assert.match(h.get('content-security-policy'), /default-src 'none'/); assert.equal(h.get('x-content-type-options'), 'nosniff'); assert.equal(h.get('x-frame-options'), 'DENY'); } });
test('contact form', async () => { assert.equal((await post('/contact', {})).status, 422); assert.equal((await post('/contact', { name: 'A', email: 'a@b.co', topic: 'An order', message: 'Hello there friend' })).status, 303); });
test('coffee page and its recipe agree', async () => { for (const c of coffees) { const t = await (await fetch(base + '/coffee/' + c.slug)).text(), m = /href="(\/brew\/[^"]+coffee=[^"]+)"/.exec(t)[1], r = await (await fetch(base + m)).text();
  assert.match(r, new RegExp(`${c.pour[1]} °C`), c.slug); assert.ok(t.includes(`${c.pour[1]} °C`)); if (c.filter) { const g = Math.round(15 * c.pour[0]); assert.ok(t.includes(`${g} g of water`) && r.includes(`data-water>${g}<`), c.slug); } } });
