// Everything works without this file. It adds the spoon, live totals, the timer and in-page adding.
document.documentElement.classList.add('js');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

// toast
const toast = $('[data-toast]'); let hide;
function say(text, bad) {
  toast.replaceChildren(text); toast.classList.toggle('bad', !!bad);
  if (!bad) { const a = document.createElement('a'); a.href = '/bag'; a.textContent = 'See bag'; toast.append(' ', a); }
  clearTimeout(hide); const go = () => { if (toast.matches(':hover, :focus-within')) hide = setTimeout(go, 2000); else toast.replaceChildren(); }; hide = setTimeout(go, 7000);
}

// add to bag without leaving the page
for (const f of $$('[data-add]')) f.addEventListener('submit', async e => {
  e.preventDefault(); const b = $('button:not([type=button])', f); b.disabled = true;
  try {
    const r = await fetch(f.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new URLSearchParams(new FormData(f)) }), d = await r.json();
    if (r.ok) { $('[data-count]').textContent = d.count; say(d.message); } else say(d.error, true);
  } catch { say('That didn’t reach us. Check your connection and try again.', true); }
  b.disabled = false; b.focus({ preventScroll: true });
});
for (const f of $$('[data-once]')) f.addEventListener('submit', () => setTimeout(() => { const b = $('.btn', f); b.disabled = true; }));
addEventListener('pageshow', () => $$('[data-once] .btn').forEach(b => { b.disabled = false; }));
$('[data-focus]')?.focus();

// the spoon: drag it anywhere, the nearest bowl answers, let go and it settles there
const spoon = $('[data-spoon]');
if (spoon) {
  const table = spoon.closest('.table'), bowls = $$('.bowl', table); let off = null;
  const move = e => {
    const r = table.getBoundingClientRect(), x = Math.max(0, Math.min(r.width, e.clientX - r.left - off.x)), y = Math.max(0, Math.min(r.height, e.clientY - r.top - off.y));
    spoon.style.left = x + 'px'; spoon.style.top = y + 'px';
    let best, d = Infinity; for (const b of bowls) { const q = Math.hypot(b.offsetLeft + b.offsetWidth / 2 - x, b.offsetTop + b.offsetHeight / 2 - y); if (q < d) { d = q; best = b; } }
    const i = $('input', best); if (!i.checked) i.checked = true;
  };
  // The handle can lie across other bowls, so touch only grabs the round end.
  for (const h of [spoon, $('[data-grab]', table)]) {
  h.addEventListener('pointerdown', e => {
    if (e.button) return; const r = table.getBoundingClientRect(), cs = getComputedStyle(spoon);
    off = { x: e.clientX - r.left - parseFloat(cs.left), y: e.clientY - r.top - parseFloat(cs.top) }; h.setPointerCapture(e.pointerId); spoon.classList.add('drag'); e.preventDefault();
  });
  h.addEventListener('pointermove', e => off && move(e));
  const end = () => { if (!off) return; off = null; spoon.classList.remove('drag'); void spoon.offsetWidth; spoon.style.left = spoon.style.top = ''; };
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) h.addEventListener(t, end);
  }
}

// coffee page: live total and rest advice
const pf = $('form[data-price]');
if (pf) {
  const prices = JSON.parse(pf.dataset.price), out = $('[data-total]', pf), up = () => {
    const d = new FormData(pf), q = +d.get('qty'), c = Math.round(parseFloat(prices[d.get('size') + (d.get('every') === '0' ? '0' : '1')].slice(1)) * 100);
    out.textContent = Number.isInteger(q) && q > 0 && q < 13 ? '$' + (c * q / 100).toFixed(2) : '';
    const whole = d.get('grind') === 'whole'; $('[data-whole]').hidden = !whole; $('[data-ground]').hidden = whole;
  }; pf.addEventListener('input', up); up();
}

// recipe and timer
const rec = $('[data-recipe]');
if (rec) {
  const dose = $('#dose'), ratio = +rec.dataset.ratio, scale = () => {
    const t = Math.round(dose.value * ratio); $('[data-dose]').textContent = dose.value; $('[data-water]').textContent = t; dose.setAttribute('aria-valuetext', `${dose.value} grams`);
    for (const s of $$('[data-share]')) s.textContent = Math.round(t * s.dataset.share);
  }; dose.addEventListener('input', scale); scale();
  const steps = $$('.stepsl li'), clock = $('[data-clock]'), go = $('[data-start]'), reset = $('[data-reset]'), live = $('[data-say]'), end = +steps.at(-1).dataset.from;
  let base = 0, from = null, tick, at = -1;
  const paint = () => {
    const s = Math.min(end, Math.floor((base + (from ? performance.now() - from : 0)) / 1000)); clock.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    const i = steps.findLastIndex(l => s >= +l.dataset.from);
    if (i !== at) { at = i; steps.forEach((l, k) => { l.classList.toggle('now', k === i); l.classList.toggle('past', k < i); k === i ? l.setAttribute('aria-current', 'step') : l.removeAttribute('aria-current'); }); live.textContent = $('div', steps[i]).innerText; }
    if (s >= end) { clearInterval(tick); from = null; base = end * 1000; go.hidden = true; }
  };
  go.addEventListener('click', () => {
    if (from) { base += performance.now() - from; from = null; clearInterval(tick); go.textContent = 'Carry on'; }
    else { from = performance.now(); tick = setInterval(paint, 200); go.textContent = 'Pause'; reset.hidden = false; paint(); }
  });
  reset.addEventListener('click', () => { clearInterval(tick); from = null; base = 0; at = -1; clock.textContent = '0:00'; steps.forEach(l => { l.classList.remove('now', 'past'); l.removeAttribute('aria-current'); }); live.textContent = ''; go.hidden = false; go.textContent = 'Start timer'; reset.hidden = true; go.focus(); });
}
