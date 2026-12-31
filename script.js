const cv = document.getElementById('sky'), g = cv.getContext('2d');
const load = s => Object.assign(new Image(), { src: s });
const moon = load('assets/moon-cut.webp'), wife = load(WIFE_PHOTO);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU = Math.PI * 2, rnd = (a = 1, b = 0) => b + Math.random() * (a - b);
const clamp = v => Math.max(0, Math.min(1, v));
const ease = (t, a, d) => { const x = clamp((t - a) / d); return x * x * (3 - 2 * x); };
function sheet(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function orb(rgb) {
  const [c, x] = sheet(128, 128), r = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, `rgba(${rgb},1)`); r.addColorStop(.3, `rgba(${rgb},.4)`); r.addColorStop(1, `rgba(${rgb},0)`);
  x.fillStyle = r; x.fillRect(0, 0, 128, 128); return c;
}
const pink = orb('255,130,190'), silver = orb('225,230,255'), violet = orb('52,86,170'), gold = orb('255,225,180');
const glow = (img, x, y, r, a, ry = r) => { g.globalAlpha = clamp(a); g.drawImage(img, x - r, y - ry, r * 2, ry * 2); g.globalAlpha = 1; };

/* Glass-like petal: faint body, veins, sparkle dust and a beaded luminous rim */
function petal(body, rim, alpha) {
  const [c, x] = sheet(260, 400); x.translate(130, 385);
  const curve = [[[0, 0], [-35, -60], [-105, -190], [-92, -290]], [[-92, -290], [-80, -370], [-30, -375], [-4, -320]],
    [[-4, -320], [22, -378], [80, -365], [94, -285]], [[94, -285], [112, -180], [40, -60], [0, 0]]];
  const p = new Path2D(); p.moveTo(0, 0); curve.forEach(([, a, b, e]) => p.bezierCurveTo(...a, ...b, ...e));
  const gr = x.createRadialGradient(0, -20, 0, 0, -60, 330);
  gr.addColorStop(0, '#ff1f86'); gr.addColorStop(.35, body); gr.addColorStop(1, '#ffe6f4');
  x.globalAlpha = alpha; x.fillStyle = gr; x.fill(p); x.globalAlpha = 1;
  x.save(); x.clip(p);
  x.lineWidth = 1.2; x.strokeStyle = '#ffd0e855';
  for (let i = -7; i <= 7; i++) { x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(i * 8, -150, i * 14, rnd(-240, -320)); x.stroke(); }
  x.fillStyle = '#fff';
  for (let i = 0; i < 650; i++) { x.globalAlpha = rnd(.95, .25); x.beginPath(); x.arc(rnd(100, -100), rnd(-60, -355), rnd(2, .5), 0, TAU); x.fill(); }
  x.shadowColor = rim; x.shadowBlur = 30; x.lineWidth = 7; x.strokeStyle = rim; x.globalAlpha = .55; x.stroke(p);
  x.restore();
  x.shadowColor = rim; x.shadowBlur = 12; x.strokeStyle = '#fff2fa'; x.lineWidth = 1.5; x.stroke(p);
  x.fillStyle = '#fff';
  for (const [a, b, d, e] of curve) for (let i = 0; i < 22; i++) {
    const k = i / 22, m = 1 - k, at = n => m * m * m * a[n] + 3 * m * m * k * b[n] + 3 * m * k * k * d[n] + k * k * k * e[n];
    x.beginPath(); x.arc(at(0), at(1), rnd(3.4, 1.6), 0, TAU); x.fill();
  }
  return c;
}
const kinds = [
  [petal('#f06aaa', '#ff9fd0', .34), petal('#ff86c0', '#ffd5ea', .68)],
  [petal('#c88ad0', '#e6b8ff', .3), petal('#f29ad2', '#ffe0f6', .62)],
  [petal('#f7a8ca', '#ffd0e4', .36), petal('#ff6fae', '#ffc4de', .66)]
];

function flower(x, y, r, f, open, t) {
  if (open <= 0) return;
  g.save(); g.translate(x, y);
  g.rotate(f.dir); g.scale(1, f.tilt); g.rotate(f.rot + Math.sin(t * .8 + f.rot) * .06);
  g.globalCompositeOperation = f.i ? 'source-over' : 'screen';
  const n = f.i ? 5 : 6;
  [[1.12, 0, n, f.kind], [.74, TAU / 16, f.i ? 5 : 8, f.kind]].forEach(([len, off, count, kind], layer) => {
    const k = ease(open, layer * .2, .8);
    for (let i = 0; i < count; i++) {
      g.save(); g.rotate(off + i * TAU / count + (1 - k) * .5);
      /* closed bud: petals are narrow and point the same way, then fan out */
      if (k < 1) g.rotate(-Math.atan2(Math.sin(off + i * TAU / count), Math.cos(off + i * TAU / count)) * (1 - k) * .9);
      const h = r * len * (.3 + .7 * k) * (1 + Math.sin(i * 7 + f.i) * .07), w = h * (layer ? .52 : .68) * (.4 + .6 * k);
      g.drawImage(kinds[kind][layer], -w / 2, -h * .965, w, h); g.restore();
    }
  });
  glow(pink, 0, 0, r * .4, .6 * open);
  g.fillStyle = '#fff6e8';
  for (let i = 1; i < 40; i++) { const a = i * 2.4, d = Math.sqrt(i) * r * .034 * open; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, r * .011 + .3, 0, TAU); g.fill(); }
  g.restore();
}

/* Irregular dome: [x, y, size]; the first is the close-up flower */
const blooms = [[0,-.1,.5],[-.5,.02,.38],[.47,-.08,.4],[.05,-.66,.34],[-.02,.42,.37],[-.45,-.5,.33],[.5,-.52,.3],[-.4,.45,.3],[.48,.4,.32],[-.86,-.2,.23],[.88,-.14,.24],[-.2,-.96,.2],[.36,-.9,.22],[-.8,.3,.21],[.83,.28,.2],[-.7,-.66,.19],[.8,-.6,.17],[.2,-.3,.3],[-.22,-.24,.32],[.25,.18,.3],[-.25,.16,.28],[.62,.08,.22],[-.66,-.14,.24],[.1,.68,.21],[-.56,.62,.16],[.62,.64,.17],[-.96,.08,.15],[.04,-1.1,.15]]
  .map(([x, y, s], i) => ({ x, y, s, i, kind: i % 3, at: i ? 11 + (i - 1) * .2 : 8, rot: rnd(TAU), dir: Math.atan2(x, -y), tilt: i ? rnd(.98, .66) : .94 }));
const drawOrder = [...blooms].sort((a, b) => (!a.i) - (!b.i) || a.s - b.s);

const bez = (a, b, c, d, k) => (1 - k) ** 3 * a + 3 * (1 - k) ** 2 * k * b + 3 * (1 - k) * k * k * c + k ** 3 * d;
function thread(p, k, color, width) {
  if (k <= 0) return;
  g.beginPath(); g.moveTo(p[0], p[1]);
  for (let i = 1; i <= 24; i++) { const u = k * i / 24; g.lineTo(bez(p[0], p[2], p[4], p[6], u), bez(p[1], p[3], p[5], p[7], u)); }
  g.strokeStyle = color; g.lineWidth = width; g.stroke();
}

function bouquet(t, cx, cy, R) {
  const kx = cx, ky = cy + R * 1.6, spread = 1.3 - .25 * ease(t, 14.5, 3.5);
  g.save(); g.translate(kx, ky); g.rotate(Math.sin(t * .7) * (.022 + .016 * smooth(t, 34.5, 5) * (1 + Math.sin(t * .31)))); g.translate(-kx, -ky);
  g.lineCap = 'round';
  wrapper(t, kx, ky, R, 'back');
  const pos = b => [cx + b.x * R * spread, cy + b.y * R * spread];
  blooms.forEach(b => {
    const k = ease(t, b.i ? b.at - 1.6 : 6.4, 1.8), [ex, ey] = pos(b), side = ((b.i % 9) - 4) * R * .018;
    const up = [kx + side, ky, kx + side, ky - R * .55, ex - b.x * R * .3, ey + R * .7, ex, ey];
    const down = [kx + side, ky, kx + side * 2, ky + R * .2, kx - b.x * R * .3, ky + R * .45, kx - b.x * R * .42 + side, ky + R * (.62 + b.i % 4 * .06)];
    thread(up, k, '#ff77b833', 4); thread(up, k, '#ffc3e0bb', .9); thread(down, k, '#ff9ccb88', 1);
    if (k > 0 && k < 1) glow(pink, bez(up[0], up[2], up[4], up[6], k), bez(up[1], up[3], up[5], up[7], k), R * .09, 1);
  });
  glow(pink, kx, ky, R * .2 * (1 + Math.sin(t * 6) * .15), ease(t, 6, .6));
  wrapper(t, kx, ky, R, 'front');
  drawOrder.forEach(b => {
    const [x, y] = pos(b), close = b.i ? 1 : 2.5 - 1.5 * ease(t, 11.5, 3);
    if (t > b.at - .3 && t < b.at + 1) glow(pink, x, y, R * .12, 1 - ease(t, b.at, 1));
    flower(x, y, R * b.s * close, b, ease(t, b.at, b.i ? 2.2 : 3.2), t);
  });
  const tie = smooth(t, 21.2, 2.6);
  for (const s of [-1, 1]) {
    const loop = [kx, ky, kx + s * R * .5, ky - R * .5, kx + s * R * .95, ky + R * .1, kx, ky];
    const inner = [kx, ky, kx + s * R * .42, ky - R * .34, kx + s * R * .7, ky + R * .08, kx, ky];
    const tail = [kx, ky, kx + s * R * .25, ky + R * .2, kx + s * R * .08, ky + R * .45, kx + s * R * .38, ky + R * .72];
    for (const p of [loop, inner, tail]) { thread(p, tie, '#f4c4d4aa', R * .065); thread(p, tie, '#fff0e488', R * .018); thread(p, tie, '#ff3f9844', 6); thread(p, tie, '#ffb8da', 1.2); }
    for (let i = 1; i < 16 && i / 16 < tie; i++) { const u = i / 16; glow(silver, bez(loop[0], loop[2], loop[4], loop[6], u), bez(loop[1], loop[3], loop[5], loop[7], u), 2.5, .6 + .4 * Math.sin(t * 3 + i)); }
  }
  glow(pink, kx, ky, R * .12, tie);
  for (let i = 0; i < 18; i++) {
    const k = (t * .09 + i / 18) % 1, a = i * 2.4;
    g.save(); g.translate(cx + Math.cos(a) * R * (.9 + k), cy + Math.sin(a) * R * .8 + k * R * .9); g.rotate(a + t);
    g.globalAlpha = ease(t, 16, 2) * (1 - k); g.drawImage(kinds[i % 3][1], -R * .035, -R * .06, R * .07, R * .12); g.restore();
  }
  g.restore();
}

/* Flower mosaic: the photograph is only read for colour, never drawn */
const PW = 460, PH = 827, M = 14, K = 3, DUR = 1.3;
const [mosaic, mx2] = sheet((PW + 2 * M) * K, (PH + 2 * M) * K);
const sprites = new Map();
let tiles, baked = 0, lastT = 0, box;
function sprite(r, gr, bl, v) {
  const key = `${r},${gr},${bl},${v}`;
  if (sprites.has(key)) return sprites.get(key);
  const [c, x] = sheet(32, 32), tone = (k, add = 0) => `rgb(${r * k + add},${gr * k + add},${bl * k + add})`;
  const dark = r + gr + bl < 200;
  x.translate(16, 16); x.rotate(v * .42);
  /* separate notched petals: deeper shade at the heart, pale tips */
  const shade = x.createRadialGradient(0, 0, 2, 0, 0, 15);
  shade.addColorStop(0, tone(.78)); shade.addColorStop(.55, tone(1)); shade.addColorStop(1, tone(1.1, 14));
  for (let i = 0; i < 5; i++) {
    x.rotate(TAU / 5); x.beginPath(); x.moveTo(0, 0);
    x.bezierCurveTo(-7, -4, -10, -14, -5, -15.5); x.lineTo(0, -11.5); x.lineTo(5, -15.5); x.bezierCurveTo(10, -14, 7, -4, 0, 0);
    x.fillStyle = shade; x.fill();
    x.strokeStyle = dark ? tone(1.3, 14) : tone(.82); x.lineWidth = .9; x.stroke();
  }
  x.fillStyle = dark ? tone(1.4, 30) : `rgb(${r * .85 + 30},${gr * .8 + 18},${bl * .55})`;
  x.beginPath(); x.arc(0, 0, 3.2, 0, TAU); x.fill();
  sprites.set(key, c); return c;
}
function build() {
  const [, x] = sheet(PW, PH); x.drawImage(wife, 0, 0, PW, PH);
  const px = x.getImageData(0, 0, PW, PH).data;
  const colour = (cx, cy, n) => {
    const sum = [0, 0, 0]; let c = 0;
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) {
      const i = (Math.max(0, Math.min(PH - 1, Math.round(cy + dy))) * PW + Math.max(0, Math.min(PW - 1, Math.round(cx + dx)))) * 4;
      sum[0] += px[i]; sum[1] += px[i + 1]; sum[2] += px[i + 2]; c++;
    }
    return sum.map(v => Math.min(255, Math.round(v / c / 12) * 12));
  };
  const face = (cx, cy) => ((cx - 232) / 92) ** 2 + ((cy - 272) / 118) ** 2 < 1;
  tiles = [];
  const layer = (step, scale, from, span, keep) => {
    for (let y = step / 2; y < PH; y += step) for (let cx = step / 2; cx < PW; cx += step) {
      const u = cx / PW, v = y / PH;
      if (!keep(cx, y) || Math.abs(u * 2 - 1) ** 5 + Math.abs(v * 2 - 1) ** 5 > rnd(1.15, .85)) continue;
      const tx = cx + rnd(.18, -.18) * step, ty = y + rnd(.18, -.18) * step;
      tiles.push({ x: tx, y: ty, s: step * scale * rnd(1.12, .92), img: sprite(...colour(tx, ty, Math.max(1, step / 3 | 0)), Math.floor(rnd(3))),
        u, v, go: from + v * 9.5 + (1 - Math.abs(u * 2 - 1)) * 1.1 + Math.sin(u * 9 + v * 4) * .45 + rnd(1.1) });
    }
  };
  layer(10, 2.1, 19.5, 0, () => true);                      // underlayer of blooms, so no gaps show
  layer(7, 1.75, 20, 0, (a, b) => !face(a, b));        // hair, clothing, surroundings
  layer(4.2, 1.8, 20.4, 0, face);                        // fine blooms for her features
  tiles.sort((a, b) => a.go - b.go);
  baked = 0; mx2.clearRect(0, 0, mosaic.width, mosaic.height);
}
function portrait(t, left, top, w, mx, my, mr) {
  if (t < lastT) { baked = 0; mx2.clearRect(0, 0, mosaic.width, mosaic.height); }
  lastT = t;
  if (t < 18 || !wife.naturalWidth) return;
  if (!tiles) build();
  const k0 = w / PW, h = PH * k0;
  box = [left, top, w, h];
  /* silver moonbeam falling onto the empty space */
  const beam = ease(t, 18, 2) * (1 - .65 * ease(t, 31, 4)), from = my + mr * .85, end = top + h;
  const gr = g.createLinearGradient(0, from, 0, end);
  gr.addColorStop(0, '#dfe6ff26'); gr.addColorStop(1, '#dfe6ff00');
  g.globalAlpha = beam; g.fillStyle = gr; g.beginPath();
  g.moveTo(mx - mr * .35, from); g.lineTo(mx + mr * .35, from); g.lineTo(left + w * 1.02, end); g.lineTo(left - w * .02, end); g.fill();
  g.globalAlpha = 1;
  glow(silver, left + w / 2, top + h * .4, w * .75, beam * .25, h * .55);
  for (; baked < tiles.length && t >= tiles[baked].go + DUR; baked++) {
    const p = tiles[baked];
    mx2.drawImage(p.img, (p.x + M - p.s / 2) * K, (p.y + M - p.s / 2) * K, p.s * K, p.s * K);
  }
  g.drawImage(mosaic, left - M * k0, top - M * k0, w + 2 * M * k0, h + 2 * M * k0);
  /* each bloom opens from a point of light, exactly where it belongs */
  for (let i = baked; i < tiles.length && tiles[i].go <= t; i++) {
    const p = tiles[i], k = ease(t, p.go, DUR), x = left + p.x * k0, y = top + p.y * k0, size = p.s * k0 * k;
    g.drawImage(p.img, x - size / 2, y - size / 2, size, size);
    if (i % 14 === 0) glow(silver, x, y, 2 + p.s * k0 * .5, Math.sin(k * Math.PI) * .9);
  }
  living(t, left, top, w, k0);
  /* one soft shimmer across the finished portrait */
  const sweep = ease(t, 31.8, 3.2) * 1.3 - .15;
  if (!still && sweep > -.15 && sweep < 1.15) for (let i = 0; i < tiles.length; i += 23) {
    const p = tiles[i], near = 1 - Math.abs((p.u + p.v) / 2 - sweep) / .09;
    if (near > 0) glow(silver, left + p.x * k0, top + p.y * k0, 2 + p.s * k0 * .6, near * .55);
  }
}
/* Tap the finished portrait to look at its flowers up close */
cv.addEventListener('click', e => {
  if (!box || !tiles || baked < tiles.length) return;
  const r = cv.getBoundingClientRect(), x = e.clientX - r.left - box[0], y = e.clientY - r.top - box[1];
  if (x < 0 || y < 0 || x > box[2] || y > box[3]) return;
  const view = document.createElement('div');
  view.id = 'closeup'; view.append(mosaic); document.body.append(view);
  view.scrollTo((view.scrollWidth - view.clientWidth) / 2, view.scrollHeight * .32 - view.clientHeight / 2);
  view.onclick = () => view.remove();
});

const flies = [...Array(60)].map(() => [rnd(), rnd(), rnd(.02, .005), rnd(TAU)]);
let W, H, U, tall, back;
function size() {
  const d = Math.min(devicePixelRatio || 1, 2);
  const wide = innerWidth >= 900 && innerWidth > innerHeight * 1.15;
  document.body.classList.toggle('wide', wide);
  W = cv.clientWidth; tall = !wide; U = Math.min(W, 560);
  H = tall ? U * 3.12 : Math.max(innerHeight, 600);
  cv.style.height = H + 'px'; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
  const [c, x] = sheet(W, H); back = c;
  const sk = x.createLinearGradient(0, 0, 0, H);
  sk.addColorStop(0, '#01030b'); sk.addColorStop(.45, '#071437'); sk.addColorStop(.78, '#0b1c47'); sk.addColorStop(1, '#02050f');
  x.fillStyle = sk; x.fillRect(0, 0, W, H);
  const puff = (img, px, py, rx, ry, al) => { x.globalAlpha = al; x.drawImage(img, px - rx, py - ry, rx * 2, ry * 2); };
  puff(gold, W * .5, H * .84, W * .75, H * .2, .13);
  [[.3, .1], [.56, .09], [.8, .13], [.94, .1]].forEach(([level, al]) => {
    for (let i = 0; i < 70; i++) { const px = rnd(W * 1.2, -W * .2), r = rnd(U * .2, U * .05); puff(i % 6 ? silver : gold, px, H * level + Math.sin(px / W * 9 + level * 20) * H * .025 + rnd(r * .5, -r * .5), r * 1.5, r * .55, al * rnd(.8, .25)); }
  });
  for (let i = 0; i < Math.min(2000, W * H / 500); i++) {
    const r = rnd() ** 5 * 1.3 + .3; x.globalAlpha = rnd(.85, .12); x.fillStyle = i % 9 ? '#e8efff' : '#f6dfb0';
    x.beginPath(); x.arc(rnd(W), rnd(H), r, 0, TAU); x.fill();
    if (r > 1.25) puff(i % 2 ? silver : gold, rnd(W), rnd(H * .7), r * 5, r * 5, .5);
  }
}
let lastW = 0;
addEventListener('resize', () => { if (innerWidth !== lastW || !tall) { lastW = innerWidth; size(); } }); size();

function scene(t) {
  g.clearRect(0, 0, W, H);
  g.globalAlpha = ease(t, 0, 3); g.drawImage(back, 0, 0, W, H); g.globalAlpha = 1;
  const rise = smooth(t, 2, 6.5);
  const mr = tall ? U * .32 : Math.min(H * .145, W * .11), mx = tall ? W / 2 : W * .17, my = (tall ? U * .38 : mr + H * .035) + (1 - rise) * mr * .18;
  moonSky(t, mx, my, mr);
  if (moon.naturalWidth) { g.globalAlpha = rise; g.shadowColor = '#bcc8ff'; g.shadowBlur = 30 * rise; g.drawImage(moon, mx - mr, my - mr, mr * 2, mr * 2); g.shadowBlur = 0; g.globalAlpha = 1; }
  moonMist(t, mx, my, mr);
  fx.rects = [[mx - mr, my - mr, mr * 2, mr * 2]];
  flies.forEach(([x, y, v, p], i) => {
    const px = x * W + Math.sin(t * .5 + p) * 30, py = ((y - t * v) % 1 + 1) % 1 * H;
    glow(i % 3 ? gold : silver, px, py, 4 + i % 4, ease(t, 6, 5) * (.4 + .35 * Math.sin(t * 2 + p)));
    if (i % 3 === 0) {
      g.save(); g.translate((1 - x) * W + Math.sin(t + p) * 25, (y + t * v * 1.6) % 1 * H); g.rotate(t * .6 + p); g.scale(1, Math.cos(t + p));
      g.globalAlpha = ease(t, 11, 4) * .75; g.drawImage(kinds[i % 9 / 3][1], -6, -9, 12, 16); g.restore();
    }
  });
  const x0 = (W - U) / 2;
  if (tall) {
    portrait(t, x0 + U * .15, U * .76, U * .7, mx, my, mr);
    bouquet(t, W / 2, U * 2.47, U * .27);
  } else {
    const top = mr * 2 + H * .06, w = Math.min((H * .97 - top) * PW / PH, W * .27);
    portrait(t, mx - w / 2, top, w, mx, my, mr);
    bouquet(t, W * .49, H * .46, Math.min(H * .19, W * .11));
  }
  if (box && t >= 18) fx.rects.push(box);
  breeze(t);
}

const lines = document.querySelectorAll('#letter > *');
let start, raf, step = 0, touched;
addEventListener('touchstart', () => touched = true, { passive: true }); addEventListener('wheel', () => touched = true, { passive: true });
/* on phones the view follows the story: bouquet, portrait, then the message */
const tour = [[6, () => U * 2.47 - innerHeight * .45], [18, () => U * .76 - 20], [35, () => document.getElementById('letter').offsetTop - 20]];
function frame(now) {
  const t = still ? 60 : (now - start) / 1000;
  scene(t);
  lines.forEach((el, i) => el.classList.toggle('on', t > 34.5 + i * 2.4));
  if (tall && !still && !touched && step < tour.length && t > tour[step][0]) scrollTo({ top: tour[step++][1](), behavior: 'smooth' });
  if (!still) raf = requestAnimationFrame(frame);
}

/* Original soft instrumental, synthesised so no music file is needed */
let audio, master, muted = false;
/* Your own song: save it as assets/song.mp3. Without it, the built-in music plays. */
const song = new Audio('assets/song.mp3'); song.loop = true; song.volume = .7;
function music() {
  song.play().then(() => audio && audio.close()).catch(() => {});
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  audio = new AC(); master = audio.createGain(); master.gain.value = .5; master.connect(audio.destination);
  const chords = [[50, 57, 62, 66, 69], [47, 54, 59, 62, 66], [43, 50, 55, 59, 62], [45, 52, 57, 61, 64]];
  let n = 0, next = audio.currentTime + .1;
  const note = (m, at, len, vol) => {
    const o = audio.createOscillator(), v = audio.createGain();
    o.frequency.value = 440 * 2 ** ((m - 69) / 12);
    v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(vol, at + .08); v.gain.exponentialRampToValueAtTime(.001, at + len);
    o.connect(v); v.connect(master); o.start(at); o.stop(at + len);
  };
  setInterval(() => {
    while (next < audio.currentTime + .5) {
      const c = chords[(n >> 3) % 4];
      if (n % 8 === 0) note(c[0] - 12, next, 4.5, .12);
      note(c[[0, 1, 2, 3, 4, 3, 2, 1][n % 8]] + 12, next, 2.2, .09);
      n++; next += .5;
    }
  }, 100);
}
const open = document.getElementById('open'), mute = document.getElementById('mute'), replay = document.getElementById('replay');
function play() {
  cancelAnimationFrame(raf); scrollTo(0, 0); step = 0; touched = false; fx.bits = []; fx.trail = []; box = null;
  lines.forEach(el => el.classList.remove('on'));
  start = performance.now(); raf = requestAnimationFrame(frame);
}
open.onclick = () => {
  open.classList.add('gone'); open.disabled = true; mute.hidden = replay.hidden = false;
  music(); play();
};
replay.onclick = play;
wife.onload = () => { build(); if (still && start) play(); };
mute.onclick = () => {
  muted = !muted; song.muted = muted; if (master) master.gain.value = muted ? 0 : .5;
  mute.classList.toggle('off', muted); mute.setAttribute('aria-label', muted ? 'Unmute music' : 'Mute music');
};
