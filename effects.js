/* Moon mist, bouquet wrapping, touchable portrait, heart trail and cherry blossom breeze */
const fx = { x: -999, y: -999, sx: -999, sy: -999, vx: 0, vy: 0, on: 0, last: 0, trail: [], bits: [], rects: [] };
const phone = matchMedia('(max-width: 899px)').matches;
const smooth = (t, a, d) => { const x = Math.max(0, Math.min(1, (t - a) / d)); return x * x * x * (x * (x * 6 - 15) + 10); };

/* Florist wrapping, in units of R with the knot at 0,0. Painted once per size. */
let wraps;
function sheetOfPaper(R, draw) {
  const d = Math.min(devicePixelRatio || 1, 2), c = document.createElement('canvas');
  c.width = 3.8 * R * d; c.height = 3.2 * R * d;
  const x = c.getContext('2d'); x.scale(R * d, R * d); x.translate(1.9, 2.3); draw(x); return c;
}
function fold(x, path, colours, alpha) {
  const p = new Path2D(path), gr = x.createLinearGradient(-1.5, -1.8, 1.2, .6);
  colours.forEach((col, i) => gr.addColorStop(i / (colours.length - 1), col));
  x.save(); x.globalAlpha = alpha; x.shadowColor = '#12051f'; x.shadowBlur = 18; x.fillStyle = gr; x.fill(p); x.restore();
  x.save(); x.clip(p);
  for (let i = -5; i <= 5; i++) { /* creases: a soft shadow beside a highlight */
    x.lineWidth = .05; x.strokeStyle = '#6b2f5522'; x.beginPath(); x.moveTo(i * .025, .08); x.quadraticCurveTo(i * .13, -.6, i * .3, -1.9); x.stroke();
    x.lineWidth = .009; x.strokeStyle = '#fff8ee55'; x.beginPath(); x.moveTo(i * .025 + .03, .08); x.quadraticCurveTo(i * .13 + .05, -.6, i * .3 + .06, -1.9); x.stroke();
  }
  x.fillStyle = '#fff4d8';
  for (let i = 0; i < 70; i++) { x.globalAlpha = Math.random() * .6; x.fillRect(Math.random() * 3 - 1.5, Math.random() * 2.6 - 1.9, .009, .009); }
  x.restore();
  x.strokeStyle = '#fff1e2bb'; x.lineWidth = .012; x.stroke(p);
}
function wrapper(t, kx, ky, R, layer) {
  if (!wraps || wraps.R !== R) wraps = { R,
    back: sheetOfPaper(R, x => {
      fold(x, 'M0 .05C-.5-.3-1.1-.9-1.55-1.75C-1.25-1.72-1.1-1.95-.8-2.02C-.5-1.6-.2-1.3 0-1.2Z', ['#f3e9df', '#b8a9b4', '#d9c3ad'], .55);
      fold(x, 'M0 .05C.5-.3 1.1-.9 1.55-1.7C1.25-1.74 1.05-2 .78-2.05C.5-1.6 .2-1.3 0-1.2Z', ['#f6d9df', '#c99aab', '#ecd9c4'], .55);
    }),
    left: sheetOfPaper(R, x => {
      fold(x, 'M.24 0C-.15-.25-.9-.75-1.5-1.32C-1.05-1.2-.55-1.12 .38-.62C.3-.35 .26-.15 .24 0ZM-.12-.04C-.2 .2-.42 .45-.62 .66C-.3 .56-.05 .72 .2 .6L.12-.03Z', ['#fbeee4', '#d8c2b8', '#f4dccd', '#b79aa6'], .9);
    }),
    right: sheetOfPaper(R, x => {
      fold(x, 'M-.24 0C.15-.25 .9-.75 1.52-1.36C1.02-1.22 .5-1.14-.42-.6C-.32-.35-.27-.15-.24 0ZM.12-.04C.22 .22 .45 .44 .64 .68C.32 .57 .06 .76-.2 .62L-.12-.03Z', ['#fadde3', '#dca9b9', '#f8e4dc', '#c48fa4'], .9);
    }) };
  const put = (img, k, dir) => {
    if (k <= 0) return;
    g.save(); g.translate(kx, ky); g.rotate(dir * (1 - k) * .28); g.scale(.18 + .82 * k, .65 + .35 * k); g.globalAlpha = k;
    g.drawImage(img, -1.9 * R, -2.3 * R, 3.8 * R, 3.2 * R); g.restore();
  };
  if (layer === 'back') put(wraps.back, smooth(t, 17.3, 2.6), 0);
  else { put(wraps.left, smooth(t, 18, 2.8), -1); put(wraps.right, smooth(t, 18.8, 2.8), 1); }
}

/* Moonlight and mist */
function moonSky(t, mx, my, mr) {
  const dawn = smooth(t, 1.2, 7);
  const h = g.createRadialGradient(mx, my, mr * .7, mx, my, mr * 3.2);
  [[0, .34], [.12, .2], [.3, .1], [.55, .04], [1, 0]].forEach(([s, a]) => h.addColorStop(s, `rgba(206,218,255,${a * dawn})`));
  g.fillStyle = h; g.fillRect(mx - mr * 3.2, my - mr * 3.2, mr * 6.4, mr * 6.4);
  for (let i = 0; i < 7; i++) {
    const x = mx + Math.sin(t * .05 + i * 2.1) * mr * 1.5, y = my + (i - 3) * mr * .35;
    glow(silver, x, y, mr * 1.5, .085 * smooth(t, .5, 4), mr * .3);
  }
}
function moonMist(t, mx, my, mr) {
  const left = 1 - smooth(t, 2.5, 6);
  if (left > 0) for (let i = 0; i < 6; i++) glow(violet, mx + Math.cos(i * 2.4) * mr * .6 + t * (i % 2 ? 3 : -3), my + Math.sin(i * 2.4) * mr * .55, mr * .95, left * .5, mr * .6);
}

/* Touching the finished portrait */
function living(t, left, top, w, k0) {
  if (still || baked < tiles.length) return;
  const r = cv.getBoundingClientRect(), px = fx.x - r.left, py = fx.y - r.top, h = PH * k0;
  const inside = px > left && px < left + w && py > top && py < top + h && performance.now() - fx.last < 2500;
  fx.on += ((inside ? 1 : 0) - fx.on) * .05;
  if (inside && fx.on < .08) { fx.sx = px; fx.sy = py; }
  fx.vx = (fx.vx + (px - fx.sx) * .02) * .84; fx.vy = (fx.vy + (py - fx.sy) * .02) * .84;
  if (inside) { fx.sx += fx.vx; fx.sy += fx.vy; }
  if (fx.on < .01) return;
  const reach = w * .17, wave = (t * .7 % 1) * reach * 1.5;
  for (let i = 0; i < tiles.length; i += phone ? 2 : 1) {
    const p = tiles[i], x = left + p.x * k0, y = top + p.y * k0, dx = fx.sx - x, dy = fx.sy - y;
    if (Math.abs(dx) > reach || Math.abs(dy) > reach) continue;
    const d = Math.hypot(dx, dy); if (d > reach) continue;
    const f = smooth(1 - d / reach, 0, 1) * fx.on;
    const face = Math.hypot((p.x - 232) / 100, (p.y - 272) / 128) < 1 ? .45 : 1;
    const size = p.s * k0 * (1 + .95 * f * face);
    g.save(); g.translate(x, y); g.rotate((dx > 0 ? 1 : -1) * f * .45 * face); g.drawImage(p.img, -size / 2, -size / 2, size, size); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .24 * f * face; g.drawImage(p.img, -size / 2, -size / 2, size, size); g.restore();
    const ring = Math.max(0, 1 - Math.abs(d - wave) / (reach * .18)) * f;
    if (ring > .05 && i % 3 === 0) glow(i % 2 ? gold : pink, x, y, size * 1.3, ring * .65 * face);
  }
  glow(gold, fx.sx, fx.sy, reach, fx.on * .2);
  for (let i = 0; i < 7; i++) { /* petals lift away and drift back */
    const u = (t * .35 + i / 7) % 1, lift = Math.sin(u * Math.PI), a = i * 2.4 + t * .2;
    petalAt(g, fx.sx + Math.cos(a) * reach * (.4 + lift * .7), fx.sy + Math.sin(a) * reach * .5 - lift * reach * .6, 6.5, a + u * 3, lift * fx.on * .8, i);
  }
}

/* Hearts, petals and blossoms */
const TINTS = ['#ff9fc6', '#e9aa9d', '#fff3e6', '#d9c4f5'];
function petalAt(c, x, y, s, rot, a, i) {
  if (a <= 0) return;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, .55 + .45 * Math.abs(Math.sin(rot * 1.7))); c.globalAlpha = Math.min(1, a); c.fillStyle = TINTS[i % 4];
  c.beginPath(); c.moveTo(0, s); c.bezierCurveTo(-s * 1.3, -s * .1, -s * .7, -s * 1.3, 0, -s * .6); c.bezierCurveTo(s * .7, -s * 1.3, s * 1.3, -s * .1, 0, s); c.fill(); c.restore();
}
function heart(c, x, y, s, rot, a, i) {
  c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = Math.max(0, a); c.fillStyle = TINTS[i % 4];
  c.beginPath(); c.moveTo(0, s); c.bezierCurveTo(-s * 1.6, -s * .1, -s * .8, -s * 1.3, 0, -s * .35); c.bezierCurveTo(s * .8, -s * 1.3, s * 1.6, -s * .1, 0, s); c.fill(); c.restore();
}
function breeze(t) {
  const k = smooth(t, 34.5, 5);
  if (still || !k) return;
  const n = phone ? 22 : 45;
  for (let i = 0; i < n; i++) {
    const depth = (i * .618) % 1, speed = .018 + depth * .025;
    const x = ((i * .377 + t * speed) % 1) * (W + 60) - 30;
    const y = ((i * .731 + t * speed * .55) % 1) * (H + 60) - 30 + Math.sin(t * .8 + i) * 18;
    const calm = fx.rects.some(b => x > b[0] && x < b[0] + b[2] && y > b[1] && y < b[1] + b[3]) ? .12 : 1;
    const a = k * calm * (.25 + depth * .5), s = 2.5 + depth * 5;
    if (i % 9 === 0) { g.globalAlpha = a; g.drawImage(minis[i % 2], x - s * 2, y - s * 2, s * 4, s * 4); g.globalAlpha = 1; }
    else petalAt(g, x, y, s, t * (.4 + depth) + i, a, i);
    if (i % 4 === 0) glow(gold, W - x, y * .8, 4, k * calm * (.3 + .3 * Math.sin(t + i)));
  }
}
const minis = ['#ffc4dc', '#fff0f5'].map(col => {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 48; x.translate(24, 24);
  x.fillStyle = col;
  for (let i = 0; i < 5; i++) { x.rotate(Math.PI * .4); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-16, -8, -11, -26, -2, -20); x.lineTo(0, -17); x.lineTo(2, -20); x.bezierCurveTo(11, -26, 16, -8, 0, 0); x.fill(); }
  x.fillStyle = '#e66a9c'; x.beginPath(); x.arc(0, 0, 4, 0, 7); x.fill(); return c;
});

/* Cursor and finger trail on its own layer */
const over = document.createElement('canvas'), o = over.getContext('2d');
over.id = 'trail'; document.body.append(over);
let spot, running = false, before = 0;
function fit() { const d = Math.min(devicePixelRatio || 1, 2); over.width = innerWidth * d; over.height = innerHeight * d; o.setTransform(d, 0, 0, d, 0, 0); }
addEventListener('resize', fit); fit();
function covered(x, y) {
  const r = cv.getBoundingClientRect();
  if (fx.rects.some(b => x - r.left > b[0] && x - r.left < b[0] + b[2] && y - r.top > b[1] && y - r.top < b[1] + b[3])) return true;
  return [...document.querySelectorAll('#letter > .on')].some(el => { const b = el.getBoundingClientRect(); return x > b.left && x < b.right && y > b.top && y < b.bottom; });
}
function move(x, y) {
  fx.x = x; fx.y = y; fx.last = performance.now();
  if (still) return;
  fx.trail.push({ x, y, at: fx.last }); if (fx.trail.length > 24) fx.trail.shift();
  if (!spot || Math.hypot(x - spot[0], y - spot[1]) > (phone ? 42 : 30)) {
    spot = [x, y];
    if (fx.bits.length < (phone ? 24 : 55) && !covered(x, y)) {
      const i = Math.floor(Math.random() * 40);
      fx.bits.push({ x, y, i, s: 3 + Math.random() * 4, vy: .25 + Math.random() * .5, a: .45 + Math.random() * .4, age: 0, rot: Math.random() * 6 });
    }
  }
  if (!running) { running = true; before = fx.last; requestAnimationFrame(drift); }
}
function drift(now) {
  const step = Math.min(3, (now - before) / 16.7); before = now;
  o.clearRect(0, 0, innerWidth, innerHeight);
  fx.trail = fx.trail.filter(p => now - p.at < 550);
  o.lineCap = 'round';
  for (let i = 1; i < fx.trail.length; i++) {
    const p = fx.trail[i], q = fx.trail[i - 1];
    if (covered(p.x, p.y)) continue;
    o.globalAlpha = Math.max(0, 1 - (now - p.at) / 550) * .35; o.strokeStyle = '#ffd7e6'; o.lineWidth = 1.5;
    o.beginPath(); o.moveTo(q.x, q.y); o.lineTo(p.x, p.y); o.stroke();
  }
  fx.bits = fx.bits.filter(p => (p.age += step) < 170);
  for (const p of fx.bits) {
    p.y += p.vy * step; p.x += Math.sin(p.age * .03 + p.i) * .5 * step; p.rot += .012 * step;
    const a = p.a * Math.min(1, p.age / 15) * (1 - p.age / 170) * (covered(p.x, p.y) ? .1 : 1);
    (p.i % 2 ? heart : petalAt)(o, p.x, p.y, p.s, Math.sin(p.rot) * .6, a, p.i);
  }
  o.globalAlpha = 1;
  running = fx.bits.length > 0 || fx.trail.length > 0;
  if (running) requestAnimationFrame(drift);
}
addEventListener('pointermove', e => move(e.clientX, e.clientY));
addEventListener('pointerdown', e => move(e.clientX, e.clientY));
addEventListener('touchmove', e => move(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
