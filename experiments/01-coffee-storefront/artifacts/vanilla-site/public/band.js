// Draws a bed of coffee beans running from raw (left) to dark (right).
// <canvas data-band data-from="0" data-to="780"> ; the hero band also has a slider.
const STOPS = [[0, 169, 182, 138], [180, 181, 183, 127], [300, 205, 178, 94], [420, 185, 138, 67], [540, 143, 90, 43], [600, 116, 65, 31], [660, 86, 48, 26], [720, 59, 33, 20], [780, 36, 21, 15]];
const PAD = 22; // half the slider thumb, so the thumb and the beans agree

function color(t, light = 0) {
  let i = 1;
  while (i < STOPS.length - 1 && STOPS[i][0] < t) i++;
  const a = STOPS[i - 1], b = STOPS[i], f = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])));
  const c = [1, 2, 3].map((k) => {
    const v = a[k] + (b[k] - a[k]) * f;
    return Math.round(light > 0 ? v + (255 - v) * light : v * (1 + light));
  });
  return `rgb(${c})`;
}
function random(seed) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const swell = (t) => 1 + 0.32 * Math.max(0, Math.min(1, (t - 530) / 80)); // beans grow at first crack

function bean(ctx, b, lift = 0) {
  const r = b.r * (1 + lift * 0.28), w = r, h = r * 0.7;
  ctx.save();
  ctx.translate(b.x, b.y - lift * 5);
  ctx.fillStyle = `rgba(20,14,6,${0.28 + lift * 0.1})`;
  ctx.beginPath(); ctx.ellipse(1.5, 3 + lift * 9, w * 1.02, h * 1.06, b.a, 0, 7); ctx.fill();
  ctx.rotate(b.a);
  // Light always comes from the top left, whichever way the bean is turned.
  const lx = Math.cos(-b.a - 2.2) * w * 0.45, ly = Math.sin(-b.a - 2.2) * h * 0.45;
  const g = ctx.createRadialGradient(lx, ly, r * 0.05, 0, 0, w * 1.05);
  g.addColorStop(0, color(b.t, 0.3)); g.addColorStop(0.45, color(b.t)); g.addColorStop(1, color(b.t, -0.38));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, 0, w, h, 0, 0, 7); ctx.fill();
  if (b.face) {
    const k = b.bend * h;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-w * 0.9, 0); ctx.bezierCurveTo(-w * 0.35, -k, w * 0.35, k, w * 0.9, 0);
    ctx.strokeStyle = color(b.t, -0.62); ctx.lineWidth = r * 0.17; ctx.stroke();
    ctx.strokeStyle = color(b.t, b.t > 500 ? 0.42 : 0.12); ctx.lineWidth = r * 0.045; ctx.stroke(); // chaff left in the crease
  }
  ctx.restore();
}

export function band(canvas) {
  const from = +canvas.dataset.from, to = +canvas.dataset.to;
  const still = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  let beans = [], W = 0, H = 0, dpr = 1, focus = null;

  const xOf = (t) => PAD + ((t - from) / (to - from)) * (W - PAD * 2);
  const tOf = (x) => Math.max(from, Math.min(to, from + ((x - PAD) / (W - PAD * 2)) * (to - from)));

  function layout() {
    W = canvas.clientWidth; H = canvas.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
    if (!W || !H) return;
    for (const c of [canvas, still]) { c.width = W * dpr; c.height = H * dpr; }
    const rnd = random(9), size = Math.max(11, Math.min(21, W / 62));
    beans = [];
    for (let x = -size; x < W + size * 2;) {
      const s = size * swell(tOf(x)), row = s * 1.22;
      for (let y = -rnd() * row; y < H + s; y += row) {
        const px = x + (rnd() - 0.5) * s * 0.9;
        beans.push({ x: px, y: y + (rnd() - 0.5) * s * 0.7, r: s * (0.92 + rnd() * 0.2), a: rnd() * Math.PI * 2, t: tOf(px) + (rnd() - 0.5) * 22, face: rnd() > 0.34, bend: (rnd() - 0.5) * 1.1, z: rnd() });
      }
      x += s * 1.22;
    }
    beans.sort((a, b) => a.z - b.z);
    const c = still.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = c.createLinearGradient(0, 0, W, 0);
    for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, color(tOf((W * i) / 12), -0.55));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (const b of beans) bean(c, b);
    paint();
  }
  function paint() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(still, 0, 0);
    if (focus === null) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const x = xOf(focus), reach = Math.max(34, W * 0.035);
    for (const b of beans) {
      const d = Math.abs(b.x - x) / reach;
      if (d < 1) bean(ctx, b, 1 - d * d);
    }
  }
  new ResizeObserver(layout).observe(canvas);
  return { xOf, focus(t) { focus = t; if (W) paint(); }, ready: () => W > 0 };
}
