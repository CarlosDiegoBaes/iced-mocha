import { coffees, bySlug, sizes, grinds, everies, choice, states, SUB_OFF, FREE_FROM, SHIPPING, MAX_QTY } from './data.js';

// ---- html: everything interpolated is escaped unless it is itself html`` output
class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
export const raw = s => new Safe(s);
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const put = v => v == null || v === false || v === true ? '' : Array.isArray(v) ? v.map(put).join('') : v instanceof Safe ? v.s : esc(v);
export const html = (p, ...v) => new Safe(p.reduce((a, s, i) => a + s + (i < v.length ? put(v[i]) : ''), ''));

export const money = c => '$' + (c / 100).toFixed(2);

// ---- dates. Roast days are Monday and Thursday, skipping a few holidays.
const TZ = 'America/Los_Angeles', DAY = 864e5, HOLIDAYS = ['12-25', '01-01', '07-04'];
export const today = (now = new Date()) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(now).map(x => [x.type, +x.value]));
  return new Date(Date.UTC(p.year, p.month - 1, p.day));
};
export const plus = (d, n) => new Date(d.getTime() + n * DAY);
export const nextRoast = (from = today()) => {
  let d = plus(from, 1);
  while (![1, 4].includes(d.getUTCDay()) || HOLIDAYS.includes(d.toISOString().slice(5, 10))) d = plus(d, 1);
  return d;
};
const fmt = o => d => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...o }).format(d);
export const day = fmt({ weekday: 'short', month: 'short', day: 'numeric' });
export const shortDay = fmt({ month: 'short', day: 'numeric' });
export const TRANSIT = 3;
export const windowFor = (c, from) => {
  const roast = nextRoast(from);
  return { roast, door: plus(roast, TRANSIT), ready: plus(roast, c.rest[0]), espresso: plus(roast, Math.max(10, c.rest[0])), until: plus(roast, c.rest[1]) };
};

// ---- bag: only ids and quantities live in the cookie, prices are always looked up here
const own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
export function cleanLine(x) {
  if (!x || typeof x !== 'object') return null;
  const { s, g } = x, z = String(x.z), e = String(x.e ?? '0'), q = Number(x.q);
  if (!(own(bySlug, s) || s === choice.slug) || !own(sizes, z) || !own(grinds, g) || !own(everies, e)) return null;
  if (!Number.isInteger(q) || q < 1 || q > MAX_QTY || (s === choice.slug && e === '0')) return null;
  return { s, z, g, e, q };
}
export const key = l => [l.s, l.z, l.g, l.e].join('.');
export function parseBag(v) {
  try { const a = JSON.parse(Buffer.from(v || '', 'base64url').toString()); return Array.isArray(a) ? a.slice(0, 20).map(cleanLine).filter(Boolean) : []; } catch { return []; }
}
export const packBag = b => Buffer.from(JSON.stringify(b)).toString('base64url');
export function addLine(bag, line) {
  const at = bag.find(l => key(l) === key(line));
  if (at) { if (at.q + line.q > MAX_QTY) return `That is more than ${MAX_QTY} of one coffee. Write to us for bigger orders.`; at.q += line.q; }
  else if (bag.length >= 20) return 'Your bag is full. Take something out first.';
  else bag.push(line);
  return null;
}
export const unit = (s, z, e) => { const p = Math.round((s === choice.slug ? choice : bySlug[s]).price * sizes[z].mult); return e === '0' ? p : Math.round(p * (1 - SUB_OFF)); };
export function totals(bag) {
  const lines = bag.map(l => ({ ...l, key: key(l), coffee: bySlug[l.s] || null, name: l.s === choice.slug ? choice.name : bySlug[l.s].name, each: unit(l.s, l.z, l.e), sum: unit(l.s, l.z, l.e) * l.q }));
  const sub = lines.reduce((a, l) => a + l.sum, 0), ship = !lines.length || sub >= FREE_FROM ? 0 : SHIPPING;
  return { lines, sub, ship, total: sub + ship, count: bag.reduce((a, l) => a + l.q, 0), toFree: Math.max(0, FREE_FROM - sub) };
}

// ---- form validation
const EMAIL = /^[^\s@<>"]+@[^\s@<>".]+(\.[^\s@<>".]+)+$/;
const trim = (v, n) => String(v ?? '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, n + 1);
function check(body, spec) {
  const v = {}, errors = {};
  for (const [k, [max, required, test, bad]] of Object.entries(spec)) {
    v[k] = trim(body[k], max);
    if (!v[k]) { if (required) errors[k] = required; }
    else if (v[k].length > max) errors[k] = `Keep this under ${max} characters.`;
    else if (test && !test(v[k])) errors[k] = bad;
  }
  return { v, errors };
}
const email = [120, 'Enter your email so we can send the order details.', x => EMAIL.test(x), 'That email looks incomplete. It should look like name@example.com.'];
export const checkOrder = b => check(b, {
  email, name: [80, 'Enter the name for the parcel.'], street: [120, 'Enter a street address.'], unit: [40, ''], city: [80, 'Enter a city.'],
  state: [2, 'Choose a state.', x => states.includes(x), 'Choose a state from the list.'], zip: [10, 'Enter a ZIP code.', x => /^\d{5}(-\d{4})?$/.test(x), 'A ZIP code has five digits, like 92040.'], note: [200, ''],
});
export const topics = ['An order', 'Choosing a coffee', 'Buying for a cafe', 'Something else'];
export const checkContact = b => check(b, {
  name: [80, 'Enter your name.'], email: [120, 'Enter an email so we can reply.', email[2], email[3]], topic: [40, 'Choose a topic.', x => topics.includes(x), 'Choose a topic from the list.'], message: [1500, 'Write your message.', x => x.length >= 10, 'Add a little more, at least 10 characters.'],
});

// ---- shop filters
export function shop(q) {
  const brew = ['filter', 'espresso'].includes(q.get('brew')) ? q.get('brew') : '', taste = ['fruit', 'cocoa'].includes(q.get('taste')) ? q.get('taste') : '', decaf = q.get('decaf') === '1', sort = ['loud', 'price'].includes(q.get('sort')) ? q.get('sort') : '';
  const list = coffees.filter(c => (!brew || c[brew]) && (!taste || (taste === 'fruit') === c.cocoa < 50) && (!decaf || c.decaf));
  list.sort((a, b) => sort === 'price' ? a.price - b.price : sort === 'loud' ? b.loud - a.loud : a.loud - b.loud);
  return { brew, taste, decaf, sort, list };
}
