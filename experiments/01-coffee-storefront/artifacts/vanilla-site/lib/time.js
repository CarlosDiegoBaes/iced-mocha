// Roast days and opening hours, always worked out in the roastery's time zone.
const ZONE = 'America/Los_Angeles';
const ROAST_DAYS = [1, 4]; // Monday, Thursday
const CLOSED = ['12-25', '01-01']; // month-day, no roasting, shipping or visitors
const CUTOFF_HOUR = 20; // orders close 8 pm the evening before
export const hours = [
  ['Monday', null], ['Tuesday', [7, 16]], ['Wednesday', [7, 16]], ['Thursday', [7, 16]],
  ['Friday', [7, 16]], ['Saturday', [8, 16]], ['Sunday', [8, 16]],
];
export const clock = (h) => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;

function local(now) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: ZONE, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' })
    .formatToParts(now).map((x) => [x.type, Number(x.value)]));
  const date = new Date(Date.UTC(p.year, p.month - 1, p.day));
  return { date, hour: p.hour };
}
const plus = (d, n) => new Date(d.getTime() + n * 864e5);
const closed = (d) => CLOSED.includes(d.toISOString().slice(5, 10));
const fmt = (d) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' }).format(d);

export function nextRoast(now = new Date()) {
  const { date, hour } = local(now);
  for (let n = 1; ; n++) {
    const day = plus(date, n);
    if (ROAST_DAYS.includes(day.getUTCDay()) && !closed(day) && !(n === 1 && hour >= CUTOFF_HOUR)) {
      let ship = plus(day, 1); while (closed(ship) || ship.getUTCDay() === 0) ship = plus(ship, 1);
      return { cutoff: n === 1 ? 'today' : fmt(plus(day, -1)), roast: fmt(day), ship: fmt(ship) };
    }
  }
}
export function openNow(now = new Date()) {
  const { date, hour } = local(now);
  const at = (d) => (closed(d) ? null : hours[(d.getUTCDay() + 6) % 7][1]);
  const t = at(date);
  if (t && hour >= t[0] && hour < t[1]) return `Open now until ${clock(t[1])}`;
  if (t && hour < t[0]) return `Closed now, opens today at ${clock(t[0])}`;
  for (let n = 1; ; n++) {
    const d = plus(date, n); const h = at(d);
    if (h) return `Closed now, opens ${n === 1 ? 'tomorrow' : hours[(d.getUTCDay() + 6) % 7][0]} at ${clock(h[0])}`;
  }
}
