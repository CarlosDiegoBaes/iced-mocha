import { coffees, bySlug, seconds, sizes, grinds, repeats, unitPrice, money, beanColor, REPEAT_DISCOUNT, FREE_SHIPPING_FROM, SHIPPING, MAX_QTY } from './coffees.js';
import { methods } from './brew.js';
import { nextRoast, openNow, hours, clock } from './time.js';

/* Contact details used across the site. Placeholders: change them here. */
const shop = { street: '1418 Dock Yard Lane', city: 'Tacoma, WA 98421', phone: '(253) 555-0142', email: 'hello@ninthminute.example' };

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const list = (a) => a.join(', ');
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const midName = (m) => (m.name === 'AeroPress' || m.name === 'French press' ? m.name : m.name.toLowerCase());
const plural = (n, [one, many]) => `${n} ${n === 1 ? one : many}`;

/* ---------- layout ---------- */
const nav = [['/coffees', 'Coffees'], ['/brew', 'Brew guides'], ['/roastery', 'Roastery'], ['/wholesale', 'Wholesale'], ['/visit', 'Visit']];

function layout(ctx, { title, description, main, cls = '' }) {
  const here = (h) => (ctx.path === h ? ' aria-current="page"' : ctx.path.startsWith(h + '/') ? ' aria-current="true"' : '');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description || 'Ninth Minute is a specialty coffee roaster in Tacoma, Washington. Every bag is printed with the minute we stopped the roast.')}">
<meta name="theme-color" content="#c9d3b4">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/anek-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
<script type="module" src="/site.js"></script>
</head>
<body class="${cls}">
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <a class="logo" href="/"${ctx.path === '/' ? ' aria-current="page"' : ''}>Ninth Minute</a>
  <button class="menu-button" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
  <nav id="nav" aria-label="Main"><ul>${nav.map(([h, t]) => `<li><a href="${h}"${here(h)}>${t}</a></li>`).join('')}</ul></nav>
  <a class="cart-link" href="/cart"${here('/cart')}>Cart${ctx.count ? ` <span class="count">${ctx.count}<span class="sr"> ${ctx.count === 1 ? 'item' : 'items'}</span></span>` : ''}</a>
</header>
<main id="main" tabindex="-1">
${main}
</main>
<footer class="bottom">
  <p class="foot-name">Ninth Minute</p>
  <address>${shop.street}<br>${shop.city}<br><a href="tel:+12535550142">${shop.phone}</a><br><a href="mailto:${shop.email}">${shop.email}</a></address>
  <ul>${nav.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul>
  <ul><li><a href="/help">Orders and shipping</a></li><li><a href="/privacy">Privacy</a></li><li><a href="/cart">Cart</a></li></ul>
</footer>
</body>
</html>`;
}

/* ---------- shared pieces ---------- */
function bag(c) {
  const t = seconds(c.stop);
  const stretch = Math.round(80 + ((t - 590) / 120) * 15);
  const id = `b-${c.slug}`;
  return `<svg class="bag" viewBox="0 0 200 300" aria-hidden="true" focusable="false">
<defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".12" stop-color="#fff" stop-opacity="0"/><stop offset=".86" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".26"/></linearGradient></defs>
<path id="${id}-p" d="M9 8 191 8 192 42 197 70 195 293Q195 299 189 299L11 299Q5 299 5 293L3 70 8 42Z" fill="${c.bag}"/>
<path d="M9 8 191 8 192 42 8 42Z" fill="#000" opacity=".13"/><path d="M4 22h192v9H4z" fill="${c.ink}" opacity=".9"/>
<g fill="${c.ink}"><text x="18" y="69" font-size="20" font-weight="700">${esc(c.name)}</text>
<text transform="translate(176 287) rotate(-90)" font-size="100" font-weight="750" style="font-stretch:${stretch}%" letter-spacing="-2">${c.stop}</text></g>
<g transform="translate(43 262) rotate(-32)"><ellipse rx="24" ry="17" fill="${beanColor(t)}" stroke="${c.ink}" stroke-opacity=".35"/><path d="M-22 0C-9-11 9 11 22 0" fill="none" stroke="#000" stroke-opacity=".55" stroke-width="3.6"/></g>
<path d="M9 8 191 8 192 42 197 70 195 293Q195 299 189 299L11 299Q5 299 5 293L3 70 8 42Z" fill="url(#${id})"/></svg>`;
}

function bandFigure(from, to, at, label) {
  const n = 6, g = Array.from({ length: n + 1 }, (_, i) => beanColor(from + ((to - from) * i) / n));
  return `<canvas data-band data-from="${from}" data-to="${to}"${at ? ` data-at="${at}"` : ''} role="img" aria-label="${esc(label)}" style="background:linear-gradient(90deg,${g.join(',')})"></canvas>`;
}

function field({ form = {}, errors = {} }, name, label, { type = 'text', auto, hint, area, required = true, attrs = '' } = {}) {
  const err = errors[name], ids = [hint && `${name}-hint`, err && `${name}-err`].filter(Boolean).join(' ');
  const common = `id="${name}" name="${name}"${auto ? ` autocomplete="${auto}"` : ''}${ids ? ` aria-describedby="${ids}"` : ''}${err ? ' aria-invalid="true"' : ''}${required ? ' aria-required="true"' : ''} ${attrs}`;
  return `<div class="field"><label for="${name}">${label}${required ? '' : ' (optional)'}</label>
${hint ? `<p class="hint" id="${name}-hint">${hint}</p>` : ''}${err ? `<p class="error" id="${name}-err">${err}</p>` : ''}
${area ? `<textarea ${common} rows="5" maxlength="2000">${esc(form[name])}</textarea>` : `<input ${common} type="${type}" maxlength="200" value="${esc(form[name])}">`}</div>`;
}
const options = (map, selected) => Object.entries(map).map(([k, v]) => `<option value="${k}"${String(selected) === k ? ' selected' : ''}>${v.label || v}</option>`).join('');

/* ---------- home ---------- */
export function home(ctx) {
  const first = coffees[0], r = nextRoast();
  const data = coffees.map((c) => ({ slug: c.slug, name: c.name, country: c.country, stop: c.stop, t: seconds(c.stop), notes: list(c.notes) }));
  const picks = [['Pour-over or drip', 'gatura', 'pour-over'], ['Espresso', 'night-shift', 'espresso'], ['French press', 'sitio-alto', 'french-press'], ['After dinner', 'half-past-six', null]];
  return layout(ctx, {
    title: 'Ninth Minute, specialty coffee roaster in Tacoma', cls: 'home',
    main: `<section class="hero">
  <h1><span>Stopped at</span> <span><span>the right</span> <span>minute.</span></span></h1>
  <div class="hero-words">
    <div class="pitch"><p>Two minutes in the roaster separate jasmine and lemon from cedar and baker’s chocolate. We find the right moment for each coffee, and print it on the bag.</p>
    <a class="button" href="/coffees">Shop coffees</a></div>
    <div class="stage"><p class="stage-title">${first.name} stops at ${first.stop}</p><p class="stage-text">${first.country}. Tastes like ${list(first.notes)}.</p><p><a class="stage-link" href="/coffees/${first.slug}">See ${first.name}</a></p></div>
  </div>
  <div class="roast">
    <output class="flag" for="roast-time" aria-hidden="true">${first.stop}</output>
    <div class="roast-bed">${bandFigure(0, 780, seconds(first.stop), 'Coffee beans turning from pale green to dark brown as they roast').replace('<canvas', '<canvas id="hero-band"')}
    <input id="roast-time" type="range" min="0" max="780" step="1" value="${seconds(first.stop)}" aria-label="Minutes in the roaster"></div>
    <ol class="ticks" aria-hidden="true">${[[0, 'Raw'], [300, 'Turning yellow'], [540, 'First crack'], [780, 'Too far']].map(([t, l]) => `<li style="--f:${t / 780}">${l}</li>`).join('')}</ol>
  </div>
  <script type="application/json" id="roast-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
</section>

<section class="wrap shelf-section">
  <div class="head"><h2>On the shelf, lightest to darkest</h2><p>Order by 8 pm ${r.cutoff} and we roast it on ${r.roast}.</p></div>
  <ul class="shelf" tabindex="0" aria-label="Coffees, lightest to darkest">${coffees.map((c) => `<li><a href="/coffees/${c.slug}">${bag(c)}<span class="shelf-text"><strong>${c.name}</strong><span>${cap(list(c.notes))}</span><span>${money(c.price)}</span></span></a></li>`).join('')}</ul>
</section>

<section class="picks"><div class="wrap picks-in">
  <h2>Tell us how you make it</h2>
  <dl>${picks.map(([how, slug, m]) => `<div><dt>${how}</dt><dd><a href="/coffees/${slug}">${bySlug[slug].name}</a> ${esc(cap(list(bySlug[slug].notes)))}.</dd><dd>${m ? `<a href="/brew/${m}">${methods[m].name} guide</a>` : 'Decaf, and good in any brewer'}</dd></div>`).join('')}</dl>
</div></section>

<section class="wrap story">
  <h2>Why the ninth minute</h2>
  <div class="prose"><p>For the first nine minutes, coffee mostly dries and browns. Then steam splits the beans with a sound like popcorn. Roasters call it first crack, and it is the point where a seed turns into something you would want to drink.</p>
  <p>Everything we do happens in the three minutes after that. Stop early and you taste the fruit and the farm. Wait and you get chocolate, weight and less acidity. Neither is better. They are different coffees, so they get different times.</p>
  <p><a href="/roastery">How we roast and buy</a></p></div>
</section>

<section class="visit-strip"><div class="wrap">
  <h2>Come and hear it crack</h2>
  <p>The roaster sits behind the bar in Tacoma. We roast on Mondays and Thursdays, and taste the week’s coffees with anyone who turns up on Saturday at 10 am.</p>
  <p class="where"><strong>${openNow()}</strong><br>${shop.street}, ${shop.city}</p>
  <a class="button light" href="/visit">Hours and directions</a>
</div></section>`,
  });
}

/* ---------- coffees ---------- */
const filters = { filter: 'Filter', espresso: 'Espresso', milk: 'With milk', decaf: 'Decaf' };
function grid(items) {
  return `<ul class="grid">${items.map((c) => `<li><a href="/coffees/${c.slug}"><span class="plate" style="--c:${c.bag}">${bag(c)}</span><span class="row"><strong>${c.name}</strong><span>${money(c.price)}</span></span><span>${c.country}</span><span>${cap(list(c.notes))}</span></a></li>`).join('')}</ul>`;
}
function listPage(ctx, want) {
  if (!Object.hasOwn(filters, want || '')) want = null;
  const items = want ? coffees.filter((c) => c.best.includes(want)) : coffees;
  const r = nextRoast();
  return layout(ctx, {
    title: `${want ? `${filters[want]} coffees` : 'Coffees'}, Ninth Minute`,
    main: `<div class="wrap page"><h1>Coffees</h1>
<p class="lead">Lightest first. The number on the bag is the minute we stopped the roast: a lower number means brighter and more fruit, a higher one means heavier and more chocolate.</p>
<nav class="filters" aria-label="Filter coffees"><ul><li><a href="/coffees"${want ? '' : ' aria-current="true"'}>All ${coffees.length}</a></li>${Object.entries(filters).map(([k, v]) => `<li><a href="/coffees?for=${k}"${want === k ? ' aria-current="true"' : ''}>${v}</a></li>`).join('')}</ul></nav>
<h2 class="sr">${want ? filters[want] : 'All coffees'}</h2>
${grid(items)}
<p class="note">Prices are for 250 g. Next roast is ${r.roast}, shipping ${r.ship}. Shipping is ${money(SHIPPING)}, or free from ${money(FREE_SHIPPING_FROM)}.</p></div>`,
  });
}
export { listPage as list };

export function coffee(ctx, c) {
  const i = coffees.indexOf(c), t = seconds(c.stop), after = t - 540, r = nextRoast(), m = methods[c.guide];
  const prices = Object.fromEntries(Object.keys(sizes).map((s) => [s, [unitPrice(c, s, 'once'), unitPrice(c, s, '2w')]]));
  const radio = (name, map, on, extra) => Object.entries(map).map(([k, v]) => `<label class="choice"><input type="radio" name="${name}" value="${k}"${k === on ? ' checked' : ''}><span>${v.label || v}${extra ? extra(k) : ''}</span></label>`).join('');
  const late = `${after >= 60 ? plural(Math.floor(after / 60), ['minute', 'minutes']) : ''}${after >= 60 && after % 60 ? ' and ' : ''}${after % 60 ? `${after % 60} seconds` : ''}`;
  return layout(ctx, {
    title: `${c.name}, ${c.country}, Ninth Minute`, description: c.about,
    main: `<div class="product">
  <div class="product-bag" style="--c:${c.bag}">${bag(c)}</div>
  <div class="product-text">
    <h1>${c.name}</h1>
    <p class="origin">${c.region === 'Espresso blend' ? `Espresso blend from ${c.country}` : `${c.region}, ${c.country}`}</p>
    <p class="taste">${cap(list(c.notes))}</p>
    <p>${c.about}</p>
    <form class="buy" method="post" action="/cart/add" data-prices='${JSON.stringify(prices)}'>
      <input type="hidden" name="coffee" value="${c.slug}">
      <fieldset><legend>Size</legend><div class="choices">${radio('size', sizes, '250', (k) => `, ${money(unitPrice(c, k, 'once'))}`)}</div></fieldset>
      <fieldset><legend>How often</legend><div class="choices">${radio('repeat', repeats, 'once', (k) => (k === 'once' ? '' : `, ${REPEAT_DISCOUNT * 100}% off`))}</div></fieldset>
      <div class="pair"><div class="field"><label for="grind">Grind</label><select id="grind" name="grind">${options(grinds, 'whole')}</select></div>
      <div class="field qty"><label for="qty">Bags</label><input id="qty" name="qty" type="number" inputmode="numeric" min="1" max="${MAX_QTY}" value="1" required></div></div>
      <button class="button wide">Add to cart<span class="buy-price"></span></button>
    </form>
    <p class="note">Roasted ${r.roast} if you order by 8 pm ${r.cutoff}. Shipped or ready to collect ${r.ship}.</p>
  </div>
</div>
<section class="stop"><div class="wrap"><h2>${c.stop} in the roaster</h2><p>That is ${late} after first crack. ${i === 0 ? 'Nothing else we sell is this light.' : i === coffees.length - 1 ? 'Nothing else we sell is this dark.' : ''}</p></div>
<div class="pinned" style="--f:${((t - 480) / 270).toFixed(4)}"><span class="flag" aria-hidden="true">${c.stop}</span>${bandFigure(480, 750, t, `Beans from light to dark, marked where ${c.name} stops`)}</div></section>
<div class="wrap details">
  <section><h2>Where it’s from</h2><p>${c.producer}</p>
  <dl class="facts">${[['Country', c.country], ['Region', c.region === 'Espresso blend' ? null : c.region], ['Variety', c.variety], ['Process', c.process], ['Altitude', c.altitude], ['Harvest', c.harvest]].filter((x) => x[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></section>
  <section><h2>How we’d make it</h2><p>${m.name}, using water at ${m.temp === 'Cold tap' ? 'fridge temperature' : m.temp} and one part coffee to ${m.ratio} parts ${m.yields ? 'espresso in the cup' : 'water'}. ${m.intro}</p><p><a href="/brew/${c.guide}">Open the ${midName(m)} guide</a></p>
  <p>Rest the bag for about ${i < 4 ? 'ten' : 'seven'} days after the roast date. It tastes best in the five weeks after that.</p></section>
</div>
<nav class="wrap near" aria-label="Similar coffees">${[[coffees[i - 1], 'A little lighter'], [coffees[i + 1], 'A little darker']].map(([x, l]) => (x ? `<a href="/coffees/${x.slug}">${bag(x)}<span>${l}<strong>${x.name}</strong>${cap(list(x.notes))}</span></a>` : '')).join('')}</nav>`,
  });
}

/* ---------- brew ---------- */
export function brew(ctx, id, amount) {
  const m = methods[id], c = bySlug[m.coffee], max = m.max || 6;
  const n = Math.min(max, Math.max(1, Math.floor(Number(amount)) || (max > 1 ? 2 : 1)));
  const water = m.water * n, dose = Math.round(water / m.ratio);
  const picker = Object.entries(methods).map(([k, v]) => `<li><a href="/brew/${k}"${k === id ? ' aria-current="true"' : ''}>${v.name}</a></li>`).join('');
  return layout(ctx, {
    title: `${m.name} guide, Ninth Minute`, description: m.intro,
    main: `<div class="wrap page"><nav class="filters" aria-label="Brew methods"><ul>${picker}</ul></nav>
<div class="brew-top"><div><h1>${m.name}</h1><p class="lead">${m.intro}</p></div>
${max > 1 ? `<form class="amount" method="get" action="/brew/${id}"><label for="amount">I’m making</label><select id="amount" name="amount">${Array.from({ length: max }, (_, k) => `<option value="${k + 1}"${k + 1 === n ? ' selected' : ''}>${plural(k + 1, m.unit)}</option>`).join('')}</select><button class="button">Work it out</button></form>` : ''}</div>
<dl class="recipe"><div class="big"><dt>Coffee</dt><dd>${dose} g</dd></div><div class="big"><dt>${m.yields ? 'Espresso in the cup' : 'Water'}</dt><dd>${water} g</dd></div>
<div><dt>Grind</dt><dd>${m.grind}</dd></div><div><dt>Water temperature</dt><dd>${m.temp}</dd></div><div><dt>Time</dt><dd>${m.total}</dd></div></dl>
<div class="brew-body"><div><h2>Steps</h2>
<ol class="steps">${m.steps.map((s) => `<li${s.at === undefined ? '' : ` data-at="${s.at}"`}><h3>${s.at === undefined ? '' : `<span class="at">${Math.floor(s.at / 60)}:${String(s.at % 60).padStart(2, '0')}</span> `}${s.title}</h3><p>${s.text}${s.water && !m.noTimer ? ` <strong>Pour until the scale reads ${Math.round((water * s.water) / 5) * 5} g.</strong>` : ''}</p></li>`).join('')}</ol></div>
<aside>${m.noTimer ? '' : `<div class="timer" hidden><p class="timer-face" role="timer">0:00</p><button class="button timer-go" type="button">Start timer</button> <button class="text-button timer-reset" type="button">Reset</button><p class="sr timer-say" aria-live="polite"></p></div>`}
<a class="brew-pick" href="/coffees/${c.slug}">${bag(c)}<span>Good with this<strong>${c.name}</strong>${cap(list(c.notes))}</span></a></aside></div></div>`,
  });
}

/* ---------- roastery ---------- */
export function roastery(ctx) {
  return layout(ctx, {
    title: 'The roastery, Ninth Minute',
    main: `<div class="wrap page"><h1>The roastery</h1><p class="lead">One 15-kilo drum roaster, two roast days a week and eight coffees. We keep it small enough to taste every batch.</p></div>
<section class="stop">${bandFigure(0, 780, null, 'Coffee beans turning from pale green to dark brown as they roast')}</section>
<div class="wrap"><h2>What happens in twelve minutes</h2>
<ol class="stages">
<li><h3>0:00</h3><p>Raw beans go into a hot drum. They are pale green, hard and about 11% water.</p></li>
<li><h3>5:00</h3><p>Most of that water has gone. The beans turn yellow and smell like toast.</p></li>
<li><h3>9:00</h3><p>First crack. Steam splits the beans and they swell. We cut the heat back so the next part goes slowly.</p></li>
<li><h3>9:50 to 11:50</h3><p>One person listens, smells and watches the color, then drops the batch into the cooling tray at the time printed on the bag.</p></li>
</ol>
<div class="columns">
<section><h2>Finding the time</h2><p>When a new coffee arrives we roast it five times, stopping 20 seconds later each time. We taste all five without knowing which is which, and keep the one everybody finishes.</p><p>Beans change as they age in storage, so we repeat the test every two months. If the time moves, so does the number on the bag.</p></section>
<section><h2>Buying</h2><p>We buy from the same growers and cooperatives each year where we can, and agree the price before harvest. Every coffee page says where it was grown, how it was processed and when it was picked.</p><p>When a coffee runs out, it is gone until the next harvest. We would rather leave a gap on the shelf than fill it with something else under the same name.</p></section>
<section><h2>Checking</h2><p>Every batch is tasted the next morning, before anything ships. If it doesn’t taste like the words on the bag, it doesn’t go in the bag.</p></section>
</div>
<p class="end"><a class="button" href="/coffees">Shop coffees</a> <a href="/visit">Visit the roastery</a></p></div>`,
  });
}

/* ---------- wholesale and visit ---------- */
const sentNote = (t) => `<p class="sent" role="status">${t}</p>`;
export function wholesale(ctx, s = {}) {
  const vol = { under10: 'Under 10 kg a month', '10to40': '10 to 40 kg a month', over40: 'More than 40 kg a month', unsure: 'Not sure yet' };
  const e = s.errors?.volume;
  return layout(ctx, {
    title: 'Wholesale, Ninth Minute',
    main: `<div class="wrap page split"><div><h1>Wholesale</h1><p class="lead">Coffee for cafés, restaurants, offices and shops, roasted on the same days and to the same times as everything else here.</p>
<h2>What you get</h2><ul class="plain"><li>Any coffee on the shelf in 1 kg bags, or 250 g bags to sell</li><li>Delivery the day after roasting around Tacoma, and by courier elsewhere</li><li>A visit to set up your grinder and recipe, then again whenever a coffee changes</li><li>Training for new staff at our bar</li></ul>
<h2>How it starts</h2><p>Send the form and we’ll arrange a tasting, here or at your place. There is no minimum order and no contract.</p></div>
<div class="panel" id="form">${s.sent ? sentNote('Request sent. We’ll reply by email within two working days.') : `<h2>Ask for a tasting</h2><form method="post" action="/wholesale#form" novalidate>
${field(s, 'name', 'Your name', { auto: 'name' })}${field(s, 'business', 'Business', { auto: 'organization' })}${field(s, 'email', 'Email', { type: 'email', auto: 'email' })}
<div class="field"><label for="volume">How much coffee do you use?</label>${e ? `<p class="error" id="volume-err">${e}</p>` : ''}<select id="volume" name="volume"${e ? ' aria-invalid="true" aria-describedby="volume-err"' : ''}><option value="">Choose one</option>${options(vol, s.form?.volume)}</select></div>
${field(s, 'message', 'Anything else', { area: true, required: false })}<button class="button">Ask for a tasting</button></form>`}</div></div>`,
  });
}
export function visit(ctx, s = {}) {
  return layout(ctx, {
    title: 'Visit, Ninth Minute',
    main: `<div class="wrap page split"><div><h1>Visit</h1><p class="lead">${openNow()}.</p>
<address>${shop.street}<br>${shop.city}<br><a href="tel:+12535550142">${shop.phone}</a></address>
<h2>Hours</h2><table class="hours"><tbody>${hours.map(([d, h]) => `<tr><th scope="row">${d}</th><td>${h ? `${clock(h[0])} to ${clock(h[1])}` : 'Closed, we’re roasting'}</td></tr>`).join('')}</tbody></table><p class="note">Also closed on December 25 and January 1.</p>
<h2>Saturday tasting</h2><p>Every Saturday at 10 am we line up the week’s coffees and taste them with whoever is here. It’s free, takes about 40 minutes and you don’t need to know anything.</p>
<h2>Getting here</h2><p>There are four parking spaces in front and a bike rack by the door. The entrance and the toilet are step-free. Dogs are welcome on the bar side.</p></div>
<div class="panel" id="form">${s.sent ? sentNote('Message sent. We’ll reply by email within two working days.') : `<h2>Send a message</h2><form method="post" action="/visit#form" novalidate>
${field(s, 'name', 'Your name', { auto: 'name' })}${field(s, 'email', 'Email', { type: 'email', auto: 'email' })}${field(s, 'message', 'Message', { area: true, hint: 'If it’s about an order, include the order number.' })}<button class="button">Send message</button></form>`}</div></div>`,
  });
}

/* ---------- cart and order ---------- */
const lineText = (l) => `${sizes[l.size].label}, ${grinds[l.grind].toLowerCase()}, ${repeats[l.repeat].toLowerCase()}`;
export function cart(ctx, lines, sum, s = {}) {
  if (!lines.length) return layout(ctx, { title: 'Cart, Ninth Minute', main: `<div class="wrap page"><h1>Your cart is empty</h1><p class="lead">Not sure where to start? Las Peñas is our everyday coffee and works in any brewer.</p><p class="end"><a class="button" href="/coffees">Shop coffees</a> <a href="/coffees/las-penas">See Las Peñas</a></p></div>` });
  const ship = s.form ? s.form.delivery === 'ship' : true;
  return layout(ctx, {
    title: 'Cart, Ninth Minute',
    main: `<div class="wrap page"><h1>Cart</h1>${s.added ? sentNote(`${s.added.name} added. <a href="/coffees">Keep shopping</a>`) : ''}
<div class="split cart-split"><div>
<ul class="lines">${lines.map((l, i) => `<li><a class="line-bag" href="/coffees/${l.coffee.slug}" tabindex="-1" aria-hidden="true">${bag(l.coffee)}</a><div><h2><a href="/coffees/${l.coffee.slug}">${l.coffee.name}</a></h2><p>${cap(lineText(l))}</p>
<form method="post" action="/cart/update" class="line-form"><input type="hidden" name="key" value="${l.key}"><label for="q${i}">Bags<span class="sr"> of ${l.coffee.name}</span></label><input id="q${i}" name="qty" type="number" inputmode="numeric" min="0" max="${MAX_QTY}" value="${l.qty}"><button class="text-button">Update</button><button class="text-button" name="remove" value="${l.key}">Remove</button></form></div><p class="line-total">${money(l.total)}</p></li>`).join('')}</ul></div>
<form class="panel order" method="post" action="/order" novalidate><h2>Your details</h2>
<p>You don’t pay here. We confirm your order by email with a payment link, and roast once it’s paid.</p>
${field(s, 'name', 'Name', { auto: 'name' })}${field(s, 'email', 'Email', { type: 'email', auto: 'email' })}
<fieldset><legend>Delivery</legend><div class="choices"><label class="choice"><input type="radio" name="delivery" value="ship"${ship ? ' checked' : ''}><span>Ship it, ${sum.shipping ? money(sum.shipping) : 'free'}</span></label><label class="choice"><input type="radio" name="delivery" value="pickup"${ship ? '' : ' checked'}><span>Pick up in Tacoma, free</span></label></div></fieldset>
<div class="address if-ship">${field(s, 'street', 'Street address', { auto: 'street-address' })}${field(s, 'city', 'City', { auto: 'address-level2' })}<div class="pair">${field(s, 'state', 'State', { auto: 'address-level1' })}${field(s, 'zip', 'ZIP code', { auto: 'postal-code', attrs: 'inputmode="numeric"' })}</div></div>
${field(s, 'note', 'Note for the roaster', { area: true, required: false })}
<dl class="sums"><div><dt>Coffee</dt><dd>${money(sum.subtotal)}</dd></div><div class="if-ship"><dt>Shipping</dt><dd>${sum.shipping ? money(sum.shipping) : 'Free'}</dd></div><div class="sum if-ship"><dt>Total</dt><dd>${money(sum.subtotal + sum.shipping)}</dd></div><div class="sum if-pickup"><dt>Total</dt><dd>${money(sum.subtotal)}</dd></div></dl>
<button class="button wide">Place order</button></form></div></div>`,
  });
}
export function order(ctx, o) {
  const r = nextRoast();
  return layout(ctx, {
    title: 'Order placed, Ninth Minute',
    main: `<div class="wrap page"><h1>Order placed</h1><p class="lead">Your order number is <strong>${o.id}</strong>. We’ll email you a payment link. Pay by 8 pm ${r.cutoff} and we roast on ${r.roast}, then ${o.ship ? 'ship' : 'have it ready to collect'} on ${r.ship}.</p>
<dl class="sums receipt">${o.items.map((l) => `<div><dt>${l.qty} × ${l.name}<br><small>${cap(lineText(l))}</small></dt><dd>${money(l.total)}</dd></div>`).join('')}<div class="sum"><dt>Total${o.ship ? ' with shipping' : ''}</dt><dd>${money(o.total)}</dd></div></dl>
<p class="end"><a class="button" href="/brew">Open the brew guides</a> <a href="/visit#form">Ask about this order</a></p></div>`,
  });
}

/* ---------- help, privacy, errors ---------- */
export function help(ctx) {
  const qa = [
    ['When will my coffee ship?', 'We roast on Mondays and Thursdays and usually ship the day after. Orders close at 8 pm the evening before each roast.'],
    ['What does shipping cost?', `${money(SHIPPING)} per order within the United States, and free from ${money(FREE_SHIPPING_FROM)}. We don’t ship abroad yet. Pickup in Tacoma is always free.`],
    ['How do I pay?', 'Place your order on the site and we’ll email a payment link. We start roasting once it’s paid.'],
    ['How do repeat orders work?', `Choose every 2 or 4 weeks on any coffee and it costs ${REPEAT_DISCOUNT * 100}% less. We email a payment link before each one. Skip or stop by replying to that email.`],
    ['Should I buy whole beans?', 'Yes, if you have a grinder. Ground coffee loses most of its smell within a few days. If you don’t have one, pick the grind that matches your brewer and buy smaller bags.'],
    ['How long does it keep?', 'Leave it closed for a week or so after the roast date, then drink it within about five weeks. Keep it in its bag, somewhere cool and dark. Not the fridge.'],
    ['I don’t like it, or it arrived damaged.', 'Tell us within 30 days. We’ll send a different coffee or refund you, and you don’t need to post anything back.'],
  ];
  return layout(ctx, { title: 'Orders and shipping, Ninth Minute', main: `<div class="wrap page"><h1>Orders and shipping</h1><div class="qa">${qa.map(([q, a]) => `<section><h2>${q}</h2><p>${a}</p></section>`).join('')}</div><p class="end"><a class="button" href="/visit#form">Send a message</a></p></div>` });
}
export function privacy(ctx) {
  return layout(ctx, { title: 'Privacy, Ninth Minute', main: `<div class="wrap page prose"><h1>Privacy</h1>
<h2>What we keep</h2><p>When you place an order or send a form, we keep what you typed: your name, email, address if we’re shipping to you, and your message. We use it to answer you and to send your coffee.</p>
<h2>Cookies</h2><p>One cookie, which remembers what is in your cart for 30 days. It is only set when you add something. There is no advertising or visitor tracking on this site.</p>
<h2>Seeing or deleting your details</h2><p>Email <a href="mailto:${shop.email}">${shop.email}</a> and we’ll send you a copy or delete them.</p></div>` });
}
export const notFound = (ctx) => layout(ctx, { title: 'Page not found, Ninth Minute', main: `<div class="wrap page"><h1>There’s no page here</h1><p class="lead">The link may be old, or the coffee may have sold out for the season.</p><p class="end"><a class="button" href="/coffees">Shop coffees</a> <a href="/">Go to the home page</a></p></div>` });
export const failed = (ctx) => layout(ctx, { title: 'Something went wrong, Ninth Minute', main: `<div class="wrap page"><h1>That didn’t go through</h1><p class="lead">Nothing was saved. Go back and try again, or email <a href="mailto:${shop.email}">${shop.email}</a>.</p></div>` });
