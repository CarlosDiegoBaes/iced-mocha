import { statSync, readdirSync } from 'node:fs';
import { coffees, bySlug, sizes, grinds, everies, methods, choice, states, FREE_FROM, SHIPPING, MAX_QTY } from './data.js';
import { html, raw, money, day, shortDay, windowFor, topics, unit, nextRoast, TRANSIT } from './lib.js';

const pub = new URL('../public/', import.meta.url);
let v = 0; for (const d of ['', 'img/', 'fonts/']) try { for (const f of readdirSync(new URL(d, pub))) v = Math.max(v, statSync(new URL(d + f, pub)).mtimeMs); } catch {}
const V = Math.round(v).toString(36);
export const asset = p => `/static/${p}?v=${V}`;

const name = (c, tag = 'span') => raw(`<${tag} class="name l${c.loud}">${c.name}</${tag}>`);
const notes = c => c.notes.join(', ');
const tin = (c, o = {}) => html`<img class="tin ${o.cls || ''}" src="${asset(`img/tin-${c.slug}-s.webp`)}" srcset="${asset(`img/tin-${c.slug}-s.webp`)} 480w, ${asset(`img/tin-${c.slug}.webp`)} 1000w" sizes="${o.sizes || '240px'}" width="1000" height="1200" alt="${o.alt ?? ''}" ${raw(o.eager ? 'fetchpriority="high"' : 'loading="lazy"')}>`;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

const links = [['/coffee', 'Coffee'], ['/subscribe', 'Subscribe'], ['/brew', 'Brew'], ['/roastery', 'Roastery']];
export function page({ title, desc, path = '', count = 0, cls = '', body, noindex, preload }) {
  return '<!doctype html>' + html`<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}">${noindex && raw('<meta name="robots" content="noindex">')}
<meta name="theme-color" content="#8fb3e8"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:type" content="website">
<link rel="icon" href="${asset('favicon.svg')}" type="image/svg+xml">
<link rel="preload" href="${asset('fonts/anybody.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${asset('fonts/hanken.woff2')}" as="font" type="font/woff2" crossorigin>${preload}
<link rel="stylesheet" href="${asset('app.css')}"><script type="module" src="${asset('app.js')}"></script></head>
<body class="${cls}"><a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="logo" href="/" ${raw(path === '/' ? 'aria-current="page"' : '')}>Loudspoon</a>
<nav aria-label="Main"><ul>${links.map(([h, t]) => html`<li><a href="${h}" ${raw(path === h ? 'aria-current="page"' : path.startsWith(h + '/') ? 'aria-current="true"' : '')}>${t}</a></li>`)}</ul></nav>
<a class="bagl" href="/bag" ${raw(path === '/bag' ? 'aria-current="page"' : '')}>Bag <span data-count>${count}</span></a></header>
<main id="main" tabindex="-1">${body}</main>
<footer class="foot"><picture><source media="(max-width: 700px)" srcset="${asset('img/pile-s.webp')}"><img src="${asset('img/pile.webp')}" alt="" width="1800" height="756" loading="lazy"></picture>
<div class="footin"><p class="footname">Loudspoon</p>
<ul>${[...links, ['/delivery', 'Delivery and freshness'], ['/contact', 'Contact']].map(([h, t]) => html`<li><a href="${h}">${t}</a></li>`)}</ul>
<p class="sample">Loudspoon is a made-up roaster and this is a sample shop. The coffees, farms and prices are invented, nothing is charged and nothing ships.</p></div></footer>
<div class="toast" role="status" aria-live="polite" data-toast></div></body></html>`;
}

// ---------- home
export function home() {
  const h = [['How', 1], ['loud', 3], ['do', 4], ['you', 6], ['like', 8], ['it?', 10]];
  const w = nextRoast(), show = ['hum', 'whistle', 'racket'].map(s => bySlug[s]);
  const body = html`<section class="hero"><h1 class="swell"><span class="sw1">${h.slice(0, 3).map(([t, l]) => html`<span class="l${l} w${l}">${t}</span> `)}</span><span class="sw2">${h.slice(3).map(([t, l]) => html`<span class="l${l} w${l}">${t}</span> `)}</span></h1>
<form class="finder" method="post" action="/bag/add" data-add data-finder><input type="hidden" name="size" value="250"><input type="hidden" name="grind" value="whole"><input type="hidden" name="every" value="0"><input type="hidden" name="qty" value="1">
<p class="lead">Eight coffees, roasted to order. <span class="js">Drag the spoon, or pick a bowl.</span><span class="nojs">Pick a bowl.</span> <span class="lead2">Left is quiet, right is loud. Top is fruit, bottom is cocoa.</span><span class="lead3">Top is quiet, bottom is loud. Left is fruit, right is cocoa.</span></p>
<fieldset class="table"><legend class="vh">Pick a coffee by taste</legend>
<span class="ax ax-t" aria-hidden="true"></span><span class="ax ax-b" aria-hidden="true"></span>
${coffees.map(c => html`<label class="bowl at-${c.slug}"><input type="radio" name="slug" value="${c.slug}" ${raw(c.slug === 'whistle' ? 'checked' : '')}><img src="${asset(`img/bowl-${c.slug}-s.webp`)}" srcset="${asset(`img/bowl-${c.slug}-s.webp`)} 260w, ${asset(`img/bowl-${c.slug}.webp`)} 440w" sizes="(max-width: 700px) 130px, 220px" alt="" width="440" height="440">${name(c)}<span class="vh">, loudness ${c.loud} of 10. ${notes(c)}.</span></label>`)}
<img class="spoon" data-spoon src="${asset('img/spoon.webp')}" alt="" width="800" height="800" draggable="false"><span class="grab" data-grab></span></fieldset>
<div class="answers">${coffees.map(c => html`<div class="answer for-${c.slug}"><p class="aname">${name(c)}</p><p class="anotes"><strong>${notes(c)}</strong><span>${c.line}</span></p><p class="aprice">${money(c.price)}<span>250 g, whole bean</span></p><a class="btn ghost" href="/coffee/${c.slug}">See ${c.name}</a><a class="more" href="/coffee/${c.slug}">See ${c.name}</a></div>`)}
<button class="btn">Add to bag</button></div></form></section>

<section class="ready"><div class="readyhead"><h2>Fresh isn’t the same as ready</h2><p>Coffee needs a rest after roasting. Too soon and it tastes gassy and flat. So every coffee here comes with dates, worked out from the day we roast it.</p><p class="when">Order today and we roast on <strong>${day(w)}</strong>. It reaches you about <strong>${shortDay(new Date(w.getTime() + TRANSIT * 864e5))}</strong>. The blue part of each bar is the wait.</p></div>
${chart(show)}</section>

<section class="shelf"><div class="shelfhead"><h2>Eight tins, quiet to loud</h2><p>Loudness is how much flavour arrives at once. It isn’t strength or caffeine. The wider the name, the louder the coffee.</p></div><ul>${coffees.map(c => html`<li><a href="/coffee/${c.slug}">${tin(c, { sizes: '(max-width: 700px) 45vw, 25vw' })}<span class="shelfname">${name(c)}</span><span>${notes(c)}</span><span>${money(c.price)}</span></a></li>`)}</ul></section>

<section class="pair"><div><h2>Keep it coming</h2><p>Pick a coffee, or let us choose a different one each time. It costs 10% less than a single tin.</p><a class="btn" href="/subscribe">Set up a subscription</a></div>
<div><h2>Now brew it</h2><p>Four recipes that scale to your mug, each with a timer that tells you what to do next.</p><ul class="mlinks">${methods.map(m => html`<li><a href="/brew/${m.slug}">${m.name}</a></li>`)}</ul></div></section>`;
  return { title: 'Loudspoon Coffee: pick a coffee by how loud it tastes', desc: 'Eight freshly roasted coffees laid out from quiet to loud. Move the spoon, find yours, and see the dates it will taste best.', body, path: '/', cls: 'home', preload: html`<link rel="preload" href="${asset('img/spoon.webp')}" as="image">` };
}

function chart(list) {
  const days = 60;
  return html`<div class="rest" role="group" aria-label="When each coffee is ready">${list.map(c => {
    const w = windowFor(c), x = n => (n / days * 100).toFixed(2);
    return html`<div class="restrow"><h3><a href="/coffee/${c.slug}">${name(c)}</a></h3><div class="restbar">
<svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><rect class="b0" width="100" height="10"/><rect class="b1" width="${x(c.rest[0])}" height="10"/><rect class="fill-${c.slug}" x="${x(c.rest[0])}" width="${x(c.rest[1] - c.rest[0])}" height="10"/></svg>
<dl class="rr-${c.slug}"><div class="hot"><dt>Ready</dt><dd>${shortDay(w.ready)}</dd></div><div class="til"><dt>Drink by</dt><dd>${shortDay(w.until)}</dd></div></dl></div></div>`;
  })}</div>`;
}

// ---------- shop
export function shopPage(f) {
  const u = o => { const p = new URLSearchParams(), n = { brew: f.brew, taste: f.taste, decaf: f.decaf ? '1' : '', sort: f.sort, ...o }; for (const k in n) if (n[k]) p.set(k, n[k]); const s = p.toString(); return '/coffee' + (s ? '?' + s : ''); };
  const opt = (t, o, on) => html`<li><a href="${u(o)}" ${raw(on ? 'aria-current="true"' : '')}>${t}</a></li>`;
  const body = html`<div class="wrap"><h1 class="h1">Coffee</h1>
<div class="filters" role="group" aria-label="Filter and sort">
<div><p id="f1">Brewing</p><ul aria-labelledby="f1">${opt('Any', { brew: '' }, !f.brew)}${opt('Filter', { brew: 'filter' }, f.brew === 'filter')}${opt('Espresso', { brew: 'espresso' }, f.brew === 'espresso')}</ul></div>
<div><p id="f2">Taste</p><ul aria-labelledby="f2">${opt('Any', { taste: '' }, !f.taste)}${opt('Fruit', { taste: 'fruit' }, f.taste === 'fruit')}${opt('Cocoa', { taste: 'cocoa' }, f.taste === 'cocoa')}</ul></div>
<div><p id="f3">Caffeine</p><ul aria-labelledby="f3">${opt('Any', { decaf: '' }, !f.decaf)}${opt('Decaf only', { decaf: '1' }, f.decaf)}</ul></div>
<div class="sort"><p id="f4">Order</p><ul aria-labelledby="f4">${opt('Quiet first', { sort: '' }, !f.sort)}${opt('Loud first', { sort: 'loud' }, f.sort === 'loud')}${opt('Price', { sort: 'price' }, f.sort === 'price')}</ul></div></div>
<h2 class="count">${f.list.length ? plural(f.list.length, 'coffee') : 'Nothing matches that'}</h2>
${f.list.length ? html`<ul class="grid">${f.list.map((c, i) => html`<li class="item"><a class="itema" href="/coffee/${c.slug}">${tin(c, { sizes: '(max-width: 700px) 45vw, 25vw', eager: i < 2 })}<h3 class="itemname">${name(c)}</h3></a><p>${notes(c)}</p><p class="dim">${c.country}. ${c.filter && c.espresso ? 'Filter or espresso' : c.filter ? 'Filter' : 'Espresso'}. Loudness ${c.loud} of 10.</p>
<form method="post" action="/bag/add" data-add><input type="hidden" name="slug" value="${c.slug}"><input type="hidden" name="size" value="250"><input type="hidden" name="grind" value="whole"><input type="hidden" name="every" value="0"><input type="hidden" name="qty" value="1"><span>${money(c.price)}</span><button class="textbtn">Add 250 g<span class="vh"> of ${c.name}, whole bean</span></button></form></li>`)}</ul>`
    : html`<div class="empty"><p>${f.brew === 'espresso' && f.taste === 'fruit' ? 'We don’t roast a fruity coffee for espresso at the moment. Whistle comes closest if you like it sharp.' : 'No coffee fits all of those at once.'}</p><a class="btn" href="/coffee">Show all eight</a></div>`}</div>`;
  return { title: 'Coffee, quiet to loud | Loudspoon', desc: 'All eight Loudspoon coffees with tasting notes, brewing advice and prices. Filter by brew method, fruit or cocoa, and decaf.', body, path: '/coffee' };
}

// ---------- coffee page
const radios = (n, o, cur, extra = () => '') => html`<div class="opts">${Object.entries(o).map(([k, t]) => html`<label><input type="radio" name="${n}" value="${k}" ${raw(k === cur ? 'checked' : '')}><span>${t}${extra(k)}</span></label>`)}</div>`;
export function coffeePage(c, error) {
  const w = windowFor(c), i = coffees.indexOf(c), q = coffees[i - 1], l = coffees[i + 1], m = methods.find(m => m.slug === (c.filter ? 'pour-over' : 'espresso'));
  const sz = Object.fromEntries(Object.entries(sizes).map(([k, s]) => [k, s.label]));
  const body = html`<article class="product"><div class="stage bg-${c.slug}">${tin(c, { cls: 'big', eager: true, sizes: '(max-width: 900px) 80vw, 46vw', alt: `${c.name}, a ${c.country} coffee, in its 250 g tin` })}</div>
<div class="buy"><div class="fit"><h1 class="name l${c.loud} fit-${c.slug}">${c.name}</h1></div><p class="pnotes">${notes(c)}</p><p>${c.line}</p>
${error && html`<p class="formerr" role="alert">${error}</p>`}
<form method="post" action="/bag/add" data-add data-price="${JSON.stringify(Object.fromEntries(Object.keys(sizes).flatMap(z => ['0', '1'].map(e => [z + e, money(unit(c.slug, z, e))]))))}"><input type="hidden" name="slug" value="${c.slug}">
<fieldset><legend>Size</legend>${radios('size', sz, '250', k => html`<small>${money(unit(c.slug, k, '0'))}</small>`)}</fieldset>
<fieldset><legend>Grind</legend>${radios('grind', { whole: 'Whole bean', ...(c.filter ? { filter: 'Filter', press: 'French press' } : {}), ...(c.espresso ? { espresso: 'Espresso' } : {}) }, 'whole')}</fieldset>
<div class="two"><label class="field"><span>How often</span><select name="every">${Object.entries(everies).map(([k, t]) => html`<option value="${k}">${t}${k === '0' ? '' : ', 10% off'}</option>`)}</select></label>
<label class="field qty"><span>Amount</span><input type="number" name="qty" value="1" min="1" max="${MAX_QTY}" inputmode="numeric" required></label></div>
<button class="btn wide">Add to bag<span data-total></span></button></form>
<p class="dates" data-whole>Roasted ${day(w.roast)}, with you about ${day(w.door)}. <strong>Best from ${shortDay(w.ready)} to ${shortDay(w.until)}.</strong>${c.espresso && w.espresso > w.ready && html` For espresso, wait until ${shortDay(w.espresso)}.`}</p>
<p class="dates" data-ground hidden>Roasted and ground ${day(w.roast)}, with you about ${day(w.door)}. <strong>Ground coffee fades quickly, so start it when it lands and finish it within two weeks.</strong></p></div></article>
<div class="wrap detail"><section class="says"><h2>What it’s like</h2><p class="big">${c.body}</p><p><strong>Buy it if</strong> ${c.if}</p><p><strong>Leave it if</strong> ${c.not}</p></section>
<section><h2>What it is</h2><dl class="facts">${[['Country', c.country], ['Region', c.region], ['Process', c.process], ['Variety', c.variety], ['Grown at', c.height], ['Roast', c.roast], ['Loudness', `${c.loud} of 10`]].map(([a, b]) => html`<div><dt>${a}</dt><dd>${b}</dd></div>`)}</dl></section>
<section><h2>How to brew it</h2><p>${c.filter ? html`Start with 15 g of coffee to ${Math.round(15 * c.pour[0])} g of water at ${c.pour[1]} °C, ground ${c.pour[2]}.` : html`Start with 18 g of coffee for a 36 g shot at 92 °C, in 25 to 32 seconds.`}</p><p><a href="/brew/${m.slug}?coffee=${c.slug}">Open this ${m.name.toLowerCase()} recipe with a timer</a></p></section></div>
<nav class="steps" aria-label="Similar loudness">${q ? html`<a href="/coffee/${q.slug}"><span>A little quieter</span>${name(q)}<span>${notes(q)}</span></a>` : html`<p>Nothing on the table is quieter.</p>`}${l ? html`<a href="/coffee/${l.slug}"><span>A little louder</span>${name(l)}<span>${notes(l)}</span></a>` : html`<p>Nothing on the table is louder.</p>`}</nav>`;
  return { title: `${c.name}: ${notes(c)} | Loudspoon`, desc: `${c.name} is a ${c.country} coffee with notes of ${notes(c).toLowerCase()}. ${c.line} From ${money(c.price)}, roasted to order.`, body, path: '/coffee/' + c.slug };
}

// ---------- subscribe
export function subscribe(error, val = {}) {
  const cur = val.slug || choice.slug;
  const body = html`<div class="wrap narrow"><h1 class="h1">Coffee that turns up before you run out</h1><p class="big">10% off every tin. Because this is a sample shop there is no account to manage: a real one would let you skip, swap or stop from a link in each email.</p>
${error && html`<p class="formerr" role="alert">${error}</p>`}
<form class="subform" method="post" action="/bag/add" data-add><input type="hidden" name="from" value="subscribe">
<fieldset><legend>Which coffee</legend><div class="subgrid"><label class="subopt wideopt"><input type="radio" name="slug" value="${choice.slug}" ${raw(cur === choice.slug ? 'checked' : '')}><span><b>Roaster’s choice</b><span>A different coffee each time, moving around the table.</span><span>${money(unit(choice.slug, '250', '1'))} for 250 g</span></span></label>
${coffees.map(c => html`<label class="subopt"><input type="radio" name="slug" value="${c.slug}" ${raw(cur === c.slug ? 'checked' : '')}><span>${name(c, 'b')}<span>${notes(c)}</span><span>${money(unit(c.slug, '250', '1'))} for 250 g</span></span></label>`)}</div></fieldset>
<fieldset><legend>Size of each delivery</legend>${radios('size', { 250: '250 g, about 15 cups', 1000: '1 kg, about 60 cups' }, val.size || '250')}</fieldset>
<fieldset><legend>How often</legend>${radios('every', { 1: 'Every week', 2: 'Every 2 weeks', 4: 'Every 4 weeks' }, val.every || '2')}</fieldset>
<div class="two"><label class="field"><span>Grind</span><select name="grind">${Object.entries(grinds).map(([k, t]) => html`<option value="${k}" ${raw(val.grind === k ? 'selected' : '')}>${t}</option>`)}</select></label><label class="field qty"><span>Tins each time</span><input type="number" name="qty" value="1" min="1" max="${MAX_QTY}" inputmode="numeric" required></label></div>
<button class="btn">Add subscription to bag</button></form></div>`;
  return { title: 'Coffee subscription | Loudspoon', desc: 'A Loudspoon coffee subscription with 10% off every tin. Choose one coffee or let the roaster pick, every one, two or four weeks.', body, path: '/subscribe' };
}

// ---------- brew
export function brew() {
  const body = html`<div class="wrap"><h1 class="h1">Four ways to brew</h1><p class="big">Set how much you want and the recipe adjusts. Start the timer and it calls each step.</p>
<ul class="methods">${methods.map(m => { const t = m.steps.at(-1)[1]; return html`<li><a href="/brew/${m.slug}"><h2>${m.name}</h2><p>${m.intro}</p><p class="dim">${t < 60 ? t + ' seconds' : `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')} minutes`}. ${m.grind.split(',')[0]} grind.</p></a></li>`; })}</ul></div>`;
  return { title: 'Brew guides with timers | Loudspoon', desc: 'Pour-over, French press, AeroPress and espresso recipes that scale to your cup, with a step-by-step timer.', body, path: '/brew' };
}
const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
export function method(m0, doseQ, coffee) {
  // Opened from a coffee page, the recipe uses that coffee's own ratio, heat and grind.
  const c = coffee && (m0.slug === 'pour-over' ? coffee.filter : m0.slug === 'espresso' && coffee.espresso && !coffee.filter) ? coffee : null;
  const m = !c ? m0 : { ...m0, temp: `${c.pour[1]} °C / ${Math.round(c.pour[1] * 1.8 + 32)} °F`, ...(m0.yield ? {} : { ratio: c.pour[0], grind: c.pour[2][0].toUpperCase() + c.pour[2].slice(1) }) };
  const n = Number(doseQ), dose = Number.isInteger(n) && n >= m.min && n <= m.max ? n : m.dose, total = Math.round(dose * m.ratio);
  const body = html`<div class="wrap brewpage"><div class="brewhead"><h1 class="h1">${m.name}</h1><p class="big">${m.intro}</p>${c && html`<p class="note setfor"><span>Set for <a href="/coffee/${c.slug}">${name(c)}</a></span> <a href="/brew/${m.slug}">Use the standard recipe</a></p>`}
<dl class="facts"><div><dt>You need</dt><dd>${m.need}</dd></div><div><dt>Grind</dt><dd>${m.grind}</dd></div><div><dt>Water</dt><dd>${m.temp}</dd></div></dl></div>
<div class="recipe" data-recipe data-ratio="${m.ratio}"><form class="dose" method="get">${c && html`<input type="hidden" name="coffee" value="${c.slug}">`}<label for="dose">Coffee</label><input type="range" id="dose" name="dose" min="${m.min}" max="${m.max}" value="${dose}" aria-describedby="sum"><button class="textbtn nojs">Update</button>
<p id="sum" class="sum"><span><b data-dose>${dose}</b> g coffee</span><span><b data-water>${total}</b> g ${m.yield ? 'in the cup' : 'water'}</span></p></form>
<div class="timer js"><p class="clock" data-clock>0:00</p><div><button class="btn" type="button" data-start>Start timer</button><button class="textbtn" type="button" data-reset hidden>Reset</button></div><p class="vh" aria-live="polite" data-say></p></div>
<ol class="stepsl">${m.steps.map(([a, b, share, t, d], i) => { const prev = i ? m.steps[i - 1][2] : 0; return html`<li data-from="${a}" data-to="${b}"><span class="t">${clock(a)}</span><div><h2>${t}</h2><p>${share > prev && html`<strong>${m.yield ? 'Stop at' : 'Pour to'} <span data-share="${share}">${Math.round(total * share)}</span> g.</strong> `}${d}</p></div></li>`; })}<li class="done" data-from="${m.steps.at(-1)[1]}"><span class="t">${clock(m.steps.at(-1)[1])}</span><div><h2>Drink</h2><p>It gets sweeter as it cools.</p></div></li></ol></div></div>
<section class="wrap suits"><h2>Good coffees for this</h2><ul>${m.suits.map(s => bySlug[s]).map(c => html`<li><a href="/coffee/${c.slug}">${tin(c, { sizes: '(max-width: 700px) 30vw, 200px' })}${name(c)}<span>${notes(c)}</span></a></li>`)}</ul></section>`;
  return { title: `${m.name} recipe and timer | Loudspoon`, desc: `${m.name} recipe: ${m.dose} g of coffee to ${Math.round(m.dose * m.ratio)} g, step by step with a timer. Scales to the size of your cup.`, body, path: '/brew/' + m.slug };
}

// ---------- roastery
export function roastery() {
  const stages = [['Green', 'Dense and grassy. It smells of hay.'], ['Yellow', 'Water leaves. The smell turns to toast.'], ['First crack', 'Beans pop like corn. Fruity coffees stop soon after.'], ['Development', 'Sugars brown. Caramel and cocoa arrive.'], ['Dark', 'As far as Brass goes. Past here you taste the roast, not the coffee.']];
  const body = html`<div class="wrap"><h1 class="h1">We’re named after a slurp</h1><div class="cols"><p class="big">To taste coffee properly you take it off a spoon and slurp it, hard, so it sprays across your whole mouth. It is rude and it works. A good tasting table sounds terrible.</p>
<div><p>Every coffee we sell got there by being slurped next to seven or eight others, in identical white bowls, with the names hidden. That table is what you see on our front page.</p></div></div></div>
<section class="band"><div class="wrap"><h2 class="h2">Green to dark</h2><img class="beans" src="${asset('img/beans-s.webp')}" srcset="${asset('img/beans-s.webp')} 900w, ${asset('img/beans.webp')} 1800w" sizes="100vw" width="1800" height="288" alt="Nine coffee beans in a row, from green through yellow and brown to nearly black" loading="lazy"><ol class="stages">${stages.map(([a, b]) => html`<li><h3>${a}</h3><p>${b}</p></li>`)}</ol></div></section>
<div class="wrap detail"><section class="says"><h2>What loudness means</h2><p class="big">Loudness is how much flavour arrives at once: acidity, sweetness, body and ferment together. It is not strength, caffeine or quality.</p><p>We score it from 1 to 10 at the table, against each other, so a 7 only means louder than a 5. The wider a coffee’s name is printed, the louder it tastes.</p></section>
<section><h2>How we buy</h2><p>A short list, bought in season, from groups we would buy from again. When a lot runs out the coffee changes, but its place on the table stays the same.</p><p class="note">This is where a real roaster should publish what it paid and to whom. Loudspoon is a sample, so there are no real figures and we haven’t made any up.</p></section>
<section><h2>When we roast</h2><p>Mondays and Thursdays, to order. The next roast is ${day(nextRoast())}.</p><p><a href="/delivery">Delivery and freshness</a></p></section></div>`;
  return { title: 'The roastery and how we taste | Loudspoon', desc: 'Why Loudspoon is named after a slurp, how each coffee gets a loudness score from 1 to 10, and what happens between green and dark.', body, path: '/roastery' };
}

export function delivery() {
  const qs = [['When will it arrive?', html`We roast on Mondays and Thursdays and post the same day. Allow about ${TRANSIT} days after that. Order today and we roast on ${day(nextRoast())}.`], ['What does delivery cost?', `${money(SHIPPING)} anywhere in the US, free on orders of ${money(FREE_FROM)} or more.`],
    ['Why not drink it straight away?', 'Fresh coffee is full of gas, which pushes water away and makes the cup taste thin. Most of ours settle after 7 to 14 days. Lighter and fruitier coffees take longest, and espresso needs at least 10.'], ['How exact are the ready dates?', 'They are a guide. Roasters disagree about rest, and a coffee will not spoil on its last date. It just gets quieter.'],
    ['How should I store it?', 'In its tin, lid on, away from heat and light. For longer than two months, freeze it in small airtight portions and brew it straight from frozen.'], ['Should I buy it ground?', 'Whole beans keep for weeks, ground coffee for days. If you don’t own a grinder we will grind it for you. Buy small and drink it quickly.'], ['What if I don’t like it?', 'A real shop would swap it for something quieter or louder. This one is a sample, so there is nothing to send back.']];
  const body = html`<div class="wrap narrow"><h1 class="h1">Delivery and freshness</h1><div class="faq">${qs.map(([q, a]) => html`<section><h2>${q}</h2><p>${a}</p></section>`)}</div><p>Something else? <a href="/contact">Write to us</a>.</p></div>`;
  return { title: 'Delivery and freshness | Loudspoon', desc: 'When Loudspoon roasts, how long delivery takes and costs, how long to rest coffee, and how to store it.', body, path: '/delivery' };
}

// ---------- forms
const field = (id, label, d, o = {}) => { const er = d.errors[id], a = `id="${id}" name="${id}" ${o.req === false ? '' : 'required'} ${er ? `aria-invalid="true" aria-describedby="${id}-e"` : ''} ${o.attr || ''}`;
  return html`<div class="field ${o.cls || ''}"><label for="${id}">${label}${o.req === false && raw(' <small>(optional)</small>')}</label>${o.type === 'textarea' ? html`<textarea ${raw(a)} rows="${o.rows || 3}">${d.v[id]}</textarea>` : o.type === 'select' ? html`<select ${raw(a)}><option value="">Choose</option>${o.options.map(x => html`<option ${raw(d.v[id] === x ? 'selected' : '')}>${x}</option>`)}</select>` : html`<input ${raw(a)} type="${o.type || 'text'}" value="${d.v[id] ?? ''}">`}${er && html`<p class="err" id="${id}-e">${er}</p>`}</div>`; };
const summary = d => { const e = Object.entries(d.errors); return e.length > 0 && html`<div class="formerr" role="alert" tabindex="-1" data-focus><p>${e.length === 1 ? 'One thing needs fixing' : `${e.length} things need fixing`}</p><ul>${e.map(([k, m]) => html`<li><a href="#${k}">${m}</a></li>`)}</ul></div>`; };
const blank = { v: {}, errors: {} };

export function contact(d = blank, sent) {
  const body = sent ? html`<div class="wrap narrow"><h1 class="h1">Got it</h1><p class="big">Your message passed every check. This is a sample shop, so nobody will read it and it hasn’t been stored.</p><a class="btn" href="/coffee">Back to the coffee</a></div>`
    : html`<div class="wrap narrow"><h1 class="h1">Contact</h1><p class="big">Tell us what you drink now and we’ll point at a bowl.</p>${summary(d)}<form class="stack" method="post" action="/contact" novalidate data-once>${field('name', 'Name', d, { attr: 'autocomplete="name" maxlength="80"' })}${field('email', 'Email', d, { type: 'email', attr: 'autocomplete="email" maxlength="120"' })}${field('topic', 'About', d, { type: 'select', options: topics })}${field('message', 'Message', d, { type: 'textarea', rows: 6, attr: 'maxlength="1500"' })}<button class="btn">Send message</button><p class="dim">Sample form: messages are checked, then discarded.</p></form></div>`;
  return { title: sent ? 'Message sent | Loudspoon' : 'Contact | Loudspoon', desc: 'Write to Loudspoon about an order, choosing a coffee or buying for a cafe.', body, path: '/contact' };
}

const lineText = l => `${sizes[l.z].label}, ${grinds[l.g].toLowerCase()}${l.e === '0' ? '' : ', ' + everies[l.e].toLowerCase()}`;
const thumb = l => l.coffee ? tin(l.coffee, { sizes: '96px' }) : tin(coffees[3], { sizes: '96px' });
const sums = t => html`<dl class="sums"><div><dt>Coffee</dt><dd>${money(t.sub)}</dd></div><div><dt>Delivery</dt><dd>${t.ship ? money(t.ship) : 'Free'}</dd></div><div class="tot"><dt>Total</dt><dd>${money(t.total)}</dd></div></dl>`;
export function bagPage(t, error) {
  const body = !t.lines.length ? html`<div class="wrap narrow"><h1 class="h1">Your bag is empty</h1><p class="big">Go and put a spoon in something.</p><p class="row"><a class="btn" href="/">Find a coffee</a><a href="/coffee">See all eight</a></p></div>`
    : html`<div class="wrap"><h1 class="h1">Your bag</h1>${error && html`<p class="formerr" role="alert">${error}</p>`}<div class="bagcols"><ul class="lines">${t.lines.map(l => html`<li>${thumb(l)}<div><h2>${l.coffee ? html`<a href="/coffee/${l.s}">${name(l.coffee)}</a>` : l.name}</h2><p>${lineText(l)}</p>
<div class="lineact"><form method="post" action="/bag/set" data-qty><input type="hidden" name="key" value="${l.key}"><label class="vh" for="q-${l.key}">Amount of ${l.name}</label><input id="q-${l.key}" type="number" name="qty" value="${l.q}" min="1" max="${MAX_QTY}" inputmode="numeric" required><button class="textbtn">Update</button></form>
<form method="post" action="/bag/set"><input type="hidden" name="key" value="${l.key}"><input type="hidden" name="qty" value="0"><button class="textbtn">Remove<span class="vh"> ${l.name}</span></button></form></div></div><p class="linesum">${money(l.sum)}</p></li>`)}</ul>
<aside class="summary"><h2 class="vh">Order total</h2>${sums(t)}${t.toFree > 0 && html`<p>Add ${money(t.toFree)} more for free delivery.</p>`}<a class="btn wide" href="/checkout">Check out</a></aside></div></div>`;
  return { title: 'Your bag | Loudspoon', desc: 'The coffees in your bag.', body, path: '/bag', noindex: true };
}
export function checkout(t, d = blank) {
  const body = html`<div class="wrap"><h1 class="h1">Check out</h1><p class="demo"><strong>This is a demo.</strong> No card, no charge, no parcel. A made-up address is fine.</p>${summary(d)}
<div class="bagcols"><form class="stack" method="post" action="/checkout" novalidate data-once>${field('email', 'Email', d, { type: 'email', attr: 'autocomplete="email" maxlength="120"' })}${field('name', 'Full name', d, { attr: 'autocomplete="name" maxlength="80"' })}${field('street', 'Street address', d, { attr: 'autocomplete="address-line1" maxlength="120"' })}${field('unit', 'Apartment or unit', d, { req: false, attr: 'autocomplete="address-line2" maxlength="40"' })}
<div class="three">${field('city', 'City', d, { attr: 'autocomplete="address-level2" maxlength="80"' })}${field('state', 'State', d, { type: 'select', options: states, attr: 'autocomplete="address-level1"' })}${field('zip', 'ZIP code', d, { attr: 'autocomplete="postal-code" inputmode="numeric" maxlength="10"' })}</div>${field('note', 'Gift note', d, { req: false, type: 'textarea', rows: 2, attr: 'maxlength="200"' })}<button class="btn">Place demo order, ${money(t.total)}</button></form>
<aside class="summary"><h2>In your bag</h2><ul class="mini">${t.lines.map(l => html`<li><span>${l.q} × ${l.name}<small>${lineText(l)}</small></span><span>${money(l.sum)}</span></li>`)}</ul>${sums(t)}<p><a href="/bag">Change your bag</a></p></aside></div></div>`;
  return { title: 'Check out | Loudspoon', desc: 'Demo checkout.', body, path: '/checkout', noindex: true };
}
export function order(o) {
  const body = html`<div class="wrap"><h1 class="h1">That’s ordered, ${o.v.name.split(/\s+/)[0]}</h1><p class="demo"><strong>Demo order ${o.id.slice(0, 6).toUpperCase()}.</strong> Nothing was charged, emailed or posted. If this were real, it would go to ${o.v.city}, ${o.v.state}.</p>
<div class="bagcols"><section><h2 class="h2">When to open each tin</h2><ul class="opens">${o.t.lines.map(l => { const w = l.coffee ? windowFor(l.coffee, new Date(o.day)) : null, ground = l.g !== 'whole'; return html`<li>${thumb(l)}<div><h3>${l.coffee ? name(l.coffee) : l.name}</h3><p>${lineText(l)}${l.q > 1 && `, ${l.q} tins`}</p><p><strong>${!w ? 'Dates come with each tin.' : ground ? `Open it when it lands, about ${shortDay(w.door)}.` : `Open it on ${day(l.g === 'espresso' ? w.espresso : w.ready)}.`}</strong> ${w && !ground && `At its best until ${shortDay(w.until)}.`}</p></div></li>`; })}</ul></section>
<aside class="summary"><h2 class="vh">Order total</h2>${sums(o.t)}<p><a href="/brew">Learn a recipe while you wait</a></p></aside></div></div>`;
  return { title: 'Order placed | Loudspoon', desc: 'Your demo order.', body, path: '/order', noindex: true };
}
export function oops(code) {
  const [t, p] = code === 404 ? ['It’s quiet in here', 'There is no page at this address. The coffee is this way.'] : code === 403 ? ['That didn’t come from our site', 'We blocked the request to be safe. Go back and try again.'] : code === 413 ? ['That was too much to send', 'Shorten what you wrote and try again.'] : ['We spilled something', 'The page failed on our side. Your bag is safe, so try again in a moment.'];
  return { title: `${t} | Loudspoon`, desc: p, noindex: true, body: html`<div class="wrap narrow"><h1 class="h1">${t}</h1><p class="big">${p}</p><p class="row"><a class="btn" href="/">Back to the table</a><a href="/coffee">See all eight</a></p></div>` };
}
