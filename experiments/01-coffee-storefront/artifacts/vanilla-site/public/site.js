import { band } from './band.js';

const root = document.documentElement;
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// Menu on small screens
const menu = document.querySelector('.menu-button');
menu?.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(root.classList.toggle('menu-open')));
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && root.classList.contains('menu-open')) { menu.click(); menu.focus(); }
});

// Bean bands
for (const canvas of document.querySelectorAll('canvas[data-band]')) {
  const b = band(canvas);
  if (canvas.dataset.at) b.focus(+canvas.dataset.at);
  if (canvas.id === 'hero-band') hero(canvas, b);
}

function hero(canvas, b) {
  const input = document.querySelector('#roast-time');
  const flag = document.querySelector('.flag');
  const title = document.querySelector('.stage-title');
  const text = document.querySelector('.stage-text');
  const link = document.querySelector('.stage-link');
  const coffees = JSON.parse(document.querySelector('#roast-data').textContent);
  const stages = [
    [80, 'Raw', 'Green, dense and smelling of cut grass. You could not grind it if you tried.'],
    [285, 'Drying', 'Water is leaving the bean. The roastery smells like hay.'],
    [420, 'Turning yellow', 'Now it smells like bread in a toaster.'],
    [540, 'Browning', 'Sugars start to brown and the beans smell like biscuits.'],
    [580, 'First crack', 'Steam splits the beans with a sound like popcorn, and they swell. From here every second counts.'],
    [722, null],
    [781, 'Too far for us', 'Oil reaches the surface and every coffee starts to taste the same.'],
  ];
  const update = () => {
    const t = +input.value;
    let [, name, words] = stages.find(([end]) => t < end);
    const c = name ? null : coffees.reduce((a, x) => (Math.abs(x.t - t) < Math.abs(a.t - t) ? x : a));
    if (c) { name = `${c.name} stops at ${c.stop}`; words = `${c.country}. Tastes like ${c.notes}.`; link.href = `/coffees/${c.slug}`; link.textContent = `See ${c.name}`; }
    link.hidden = !c;
    title.textContent = name; text.textContent = words;
    flag.textContent = mmss(t);
    flag.style.left = `${b.xOf(t)}px`;
    input.setAttribute('aria-valuetext', `${mmss(t)}. ${name}. ${words}`);
    // The headline widens as the beans do.
    root.style.setProperty('--stretch', `${75 + 50 * Math.min(1, t / 700) ** 1.5}%`);
    b.focus(t);
  };
  input.addEventListener('input', update);
  new ResizeObserver(() => requestAnimationFrame(update)).observe(canvas);
}

// Brew guide: apply the amount without pressing the button
document.querySelector('.amount select')?.addEventListener('change', (e) => e.target.form.requestSubmit());

// Brew timer
const timer = document.querySelector('.timer');
if (timer) {
  timer.hidden = false;
  const face = timer.querySelector('.timer-face'), go = timer.querySelector('.timer-go'), reset = timer.querySelector('.timer-reset'), say = timer.querySelector('.timer-say');
  const steps = [...document.querySelectorAll('.steps li')];
  const end = +steps.at(-1).dataset.at;
  let start = 0, held = 0, tick = null, now = -1;
  const show = () => {
    const s = held + (tick ? (Date.now() - start) / 1000 : 0);
    face.textContent = mmss(Math.min(s, end));
    const i = s === 0 && !tick ? -1 : steps.findLastIndex((x) => +x.dataset.at <= s);
    if (i !== now) {
      now = i;
      steps.forEach((x, k) => { x.classList.toggle('now', k === i); if (k === i) x.setAttribute('aria-current', 'step'); else x.removeAttribute('aria-current'); });
      say.textContent = i < 0 ? '' : steps[i].querySelector('h3').textContent;
    }
    if (s >= end) { stop(end); go.disabled = true; go.textContent = 'Finished'; }
  };
  const stop = (at) => { clearInterval(tick); tick = null; held = at; };
  go.addEventListener('click', () => {
    if (tick) { stop(held + (Date.now() - start) / 1000); go.textContent = 'Resume timer'; }
    else { start = Date.now(); tick = setInterval(show, 200); go.textContent = 'Pause timer'; show(); }
  });
  reset.addEventListener('click', () => { stop(0); go.disabled = false; go.textContent = 'Start timer'; show(); });
}

// Product page: keep the button price right as options change
const buy = document.querySelector('.buy');
if (buy) {
  const prices = JSON.parse(buy.dataset.prices), out = buy.querySelector('.buy-price');
  const update = () => {
    const f = new FormData(buy), cents = prices[f.get('size')][f.get('repeat') === 'once' ? 0 : 1] * Math.max(1, +f.get('qty') || 1);
    out.textContent = ', $' + (cents / 100).toFixed(2).replace(/\.00$/, '');
  };
  buy.addEventListener('input', update); addEventListener('pageshow', update); update();
}

// Move focus to the first problem after a form comes back with errors
document.querySelector('[aria-invalid="true"]')?.focus();
