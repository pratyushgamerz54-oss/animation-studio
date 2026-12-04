/* THE REAL ARCHIVE — shared reel engine (9:16, 1080x1920).
   A reel page loads: three.bundle.js, core.js, data/vo.js (aligned voice words), then its scenes.js, which calls REEL(cfg).
   Scenes are anchored to spoken words, so cuts land on the voice. 3D shots use one shared three.js renderer. */
'use strict';
const W = 1080, H = 1920;
const out = document.getElementById('cv').getContext('2d');
let ctx = out, NOW = 0;
const mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const A = mk(), B = mk(), actx = A.getContext('2d'), bctx = B.getContext('2d');
const C = {coal:'#0e0d0c', paper:'#ece3cf', ink:'#1c1814', red:'#d1342b', blood:'#a3211b', amber:'#f2a541', gold:'#e8b84a', saffron:'#ff9933',
  cyan:'#55d6ff', blue:'#2f7bff', green:'#45c46f', white:'#f7f3ea', grey:'#8a8f98', bone:'#ece7dd', steel:'#9aa3ad', yellow:'#ffd23f', pink:'#ff3d8b', violet:'#8b5cff'};
const F = {head:"'Tiro Devanagari Hindi',serif", bold:"'Baloo 2',sans-serif", body:"'Hind',sans-serif", hand:"'Kalam',cursive", mono:"'JetBrains Mono',monospace"};

/* ---------- math ---------- */
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const io = x => { x = clamp(x); return x < .5 ? 4*x*x*x : 1 - Math.pow(-2*x + 2, 3) / 2; };
const eo = x => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
const ei = x => { x = clamp(x); return x * x * x; };
const bk = x => { x = clamp(x); const c = 1.9; return 1 + (c+1)*Math.pow(x-1,3) + c*Math.pow(x-1,2); };
const P = (t, a, d) => clamp((t - a) / d);
const hash = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const num = (v, d = 0) => v.toLocaleString('en-IN', {minimumFractionDigits:d, maximumFractionDigits:d});
const segm = (typeof Intl !== 'undefined' && Intl.Segmenter) ? new Intl.Segmenter('hi', {granularity:'grapheme'}) : null;
const graph = s => segm ? Array.from(segm.segment(s), x => x.segment) : Array.from(s);
const typed = (s, k) => { const g = graph(s); return g.slice(0, Math.round(g.length * clamp(k))).join(''); };
/* speed ramp: fast-slow-fast time remap inside a shot (returns 0..1) */
const ramp = (x, a = .35, b = .65, slow = .25) => { x = clamp(x); const f = s => s < a ? s / a * a : s < b ? a + (s - a) * slow : a + (b - a) * slow + (s - b);
  return f(x) / f(1); };

/* ---------- drawing helpers ---------- */
function T(s, x, y, size, color, o = {}) {
  ctx.save(); ctx.font = `${o.w || 600} ${size}px ${o.f || F.body}`;
  ctx.textAlign = o.a || 'left'; ctx.textBaseline = o.b || 'alphabetic'; ctx.globalAlpha *= (o.al ?? 1);
  if (o.ls) ctx.letterSpacing = o.ls + 'px';
  if (o.stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = o.sw || 10; ctx.strokeStyle = o.stroke; ctx.strokeText(s, x, y); }
  if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = o.gb || 30; }
  ctx.fillStyle = color; ctx.fillText(s, x, y); ctx.restore();
}
function tw(s, size, w = 600, f = F.body) { ctx.save(); ctx.font = `${w} ${size}px ${f}`; const m = ctx.measureText(s).width; ctx.restore(); return m; }
function fitSize(s, size, maxW, w, f) { const m = tw(s, size, w, f); return m > maxW ? size * maxW / m : size; }
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function pop(x, y, k, fn) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const s = bk(k); ctx.scale(s, s); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); }
function slideIn(x, y, k, dx, dy, fn) { if (k <= 0) return; ctx.save(); const e = eo(k); ctx.translate(x + dx * (1 - e), y + dy * (1 - e)); ctx.globalAlpha *= clamp(k * 2.5); fn(); ctx.restore(); }
function shake(t, at, amt = 18, dur = .35) { const k = 1 - P(t, at, dur); if (t < at || k <= 0) return;
  ctx.translate((hash(NOW * 91) - .5) * amt * k, (hash(NOW * 57 + 3) - .5) * amt * k); }
function cover(img, zoom = 1, ox = 0, oy = 0, fx = .5, fy = .5) {
  if (!img) return;
  const s = Math.max(W / img.width, H / img.height) * zoom, w = img.width * s, h = img.height * s;
  ctx.drawImage(img, (W - w) * fx + ox, (H - h) * fy + oy, w, h);
}
/* photo inside a box, cover-fit, with focus point */
function coverBox(img, x, y, w, h, zoom = 1, fx = .5, fy = .5) {
  if (!img) return; ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const s = Math.max(w / img.width, h / img.height) * zoom, iw = img.width * s, ih = img.height * s;
  ctx.drawImage(img, x + (w - iw) * fx, y + (h - ih) * fy, iw, ih); ctx.restore();
}
/* colour-grade the current layer: tint via multiply + lift via screen */
function grade(mulCol, scrCol, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  if (mulCol) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = mulCol; ctx.fillRect(0, 0, W, H); }
  if (scrCol) { ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = scrCol; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}
function person(x, y, s, color, al = 1) {
  ctx.save(); ctx.globalAlpha *= al; ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y - s * 1.15, s * .55, 0, 7); ctx.fill();
  rr(x - s * .72, y - s * .45, s * 1.44, s * 1.7, s * .55); ctx.fill(); ctx.restore();
}
function tornPath(x, y, w, h, seed) {
  ctx.beginPath(); const st = 16;
  for (let i = 0; i <= w; i += st) ctx.lineTo(x + i, y + hash(seed + i * .37) * 9);
  for (let j = 0; j <= h; j += st) ctx.lineTo(x + w - hash(seed + 50 + j * .41) * 9, y + j);
  for (let i = w; i >= 0; i -= st) ctx.lineTo(x + i, y + h - hash(seed + 90 + i * .29) * 9);
  for (let j = h; j >= 0; j -= st) ctx.lineTo(x + hash(seed + 130 + j * .33) * 9, y + j);
  ctx.closePath();
}
function clipping(x, y, w, h, rot, seed, k, content, color = C.paper) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= clamp(k * 2); const s = lerp(1.25, 1, eo(k)); ctx.scale(s, s);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
  tornPath(-w / 2, -h / 2, w, h, seed); ctx.fillStyle = color; ctx.fill(); ctx.restore();
  ctx.save(); tornPath(-w / 2, -h / 2, w, h, seed); ctx.clip();
  const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  g.addColorStop(0, 'rgba(140,100,40,0.06)'); g.addColorStop(1, 'rgba(110,70,25,0.28)');
  ctx.fillStyle = g; ctx.fillRect(-w / 2, -h / 2, w, h);
  content(-w / 2, -h / 2, w, h);
  ctx.restore(); ctx.restore();
}
function textBars(x, y, w, h, seed, cols = 2, col = 'rgba(40,32,24,0.45)') {
  const gap = 24, cw = (w - gap * (cols - 1)) / cols;
  for (let c = 0; c < cols; c++) for (let yy = 0; yy < h; yy += 22) {
    const lw = cw * (yy + 22 >= h ? .55 : .82 + hash(seed + c * 31 + yy) * .18);
    ctx.fillStyle = col; ctx.fillRect(x + c * (cw + gap), y + yy, lw, 9);
  }
}
function pin(x, y, col = C.red) {
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 5;
  const g = ctx.createRadialGradient(x - 5, y - 5, 2, x, y, 16); g.addColorStop(0, '#ff8a80'); g.addColorStop(1, col);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.fill(); ctx.restore();
}
function rope(x1, y1, x2, y2, k, col = '#c62828', sag = 40) {
  if (k <= 0) return; k = eo(k);
  const ex = lerp(x1, x2, k), ey = lerp(y1, y2, k), mx = (x1 + ex) / 2, my = (y1 + ey) / 2 + sag * k;
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 4;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke(); ctx.restore();
}
function stamp(text, x, y, rot, k, col = C.red, size = 90) {
  if (k <= 0) return;
  const s = lerp(2.4, 1, eo(k)), a = clamp(k * 4) * .88;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= a;
  const w = tw(text, size, 800, F.bold) + 60, h = size * 1.25;
  ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.lineWidth = 3; ctx.strokeRect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24);
  T(text, 0, size * .36, size, col, {a: 'center', f: F.bold, w: 800});
  ctx.restore();
}
function polaroid(x, y, w, h, rot, img, cap, k, o = {}) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= clamp(k * 2); const s = lerp(1.3, 1, eo(k)); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
  ctx.fillStyle = '#f4f0e6'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
  const pad = 22, ih = h - pad - 90;
  if (typeof img === 'function') { ctx.save(); ctx.beginPath(); ctx.rect(-w / 2 + pad, -h / 2 + pad, w - pad * 2, ih); ctx.clip(); img(-w / 2 + pad, -h / 2 + pad, w - pad * 2, ih); ctx.restore(); }
  else if (img) coverBox(img, -w / 2 + pad, -h / 2 + pad, w - pad * 2, ih, 1, o.fx ?? .5, o.fy ?? .5);
  if (o.bw) { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#888'; ctx.fillRect(-w / 2 + pad, -h / 2 + pad, w - pad * 2, ih); ctx.restore(); }
  T(cap, 0, h / 2 - 32, o.cs || 40, '#2a2420', {a: 'center', f: F.hand, w: 700});
  ctx.restore();
  if (o.pin !== false) pinAt(x, y, w, h, rot);
}
function pinAt(x, y, w, h, rot) { const px = x + Math.sin(rot) * h / 2 * 0, py = y - h / 2 + 18; pin(px - Math.sin(rot) * (h / 2 - 18) * 0, py); }
function flashOver(t, at, d = .35, col = '255,250,235') { const k = 1 - P(t, at, d); if (t >= at && k > 0) { ctx.fillStyle = `rgba(${col},${k})`; ctx.fillRect(0, 0, W, H); } }
function redact(x, y, w, h, k) { if (k <= 0) return; ctx.fillStyle = '#0b0b0b'; ctx.fillRect(x, y, w * eo(k), h); }
function bgChar(top = '#0b0b0e', mid = '#17181d', bot = '#070708') { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(.5, mid); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function glowAt(x, y, r, rgb = '179,38,42', a = .5) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
function haze(n = 7, rgb = '140,140,150', a = .05) { for (let i = 0; i < n; i++) { const x = (hash(i * 3) * W + NOW * 12 * (hash(i) - .5) + W) % W, y = hash(i * 7 + 1) * H; glowAt(x, y, 300 + hash(i + 5) * 300, rgb, a); } }
function dust(col = 'rgba(255,230,190,', n = 50) { for (let i = 0; i < n; i++) { const x = (hash(i) * W + NOW * 9 * (hash(i + 3) - .3)) % W, y = (hash(i + 9) * H - NOW * 14 * hash(i + 4) + H * 4) % H;
  ctx.fillStyle = col + (.15 + hash(i + 2) * .35) + ')'; ctx.fillRect(x, y, 2 + hash(i) * 3, 2 + hash(i) * 3); } }
function vign(a = .75) { const v = ctx.createRadialGradient(W / 2, H * .45, 320, W / 2, H / 2, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); }
function cam(t, d, z0 = 1, z1 = 1.07, ox = 0, oy = 0, cx = W / 2, cy = H / 2) { const k = io(t / d), z = lerp(z0, z1, k); ctx.translate(cx + ox * k, cy + oy * k); ctx.scale(z, z); ctx.translate(-cx, -cy); }
function smooth(pts, closed = true) { const n = pts.length, Pp = i => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))]; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) { const p0 = Pp(i - 1), p1 = Pp(i), p2 = Pp(i + 1), p3 = Pp(i + 2);
    ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]); }
  if (closed) ctx.closePath(); }
function isoBar(x, y, w, d, h, front, top, side) {
  ctx.fillStyle = front; ctx.fillRect(x, y - h, w, h);
  ctx.fillStyle = top; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x + d, y - h - d * .6); ctx.lineTo(x + w + d, y - h - d * .6); ctx.lineTo(x + w, y - h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = side; ctx.beginPath(); ctx.moveTo(x + w, y); ctx.lineTo(x + w + d, y - d * .6); ctx.lineTo(x + w + d, y - h - d * .6); ctx.lineTo(x + w, y - h); ctx.closePath(); ctx.fill();
}
/* investigative HUD pieces */
function brackets(x, y, w, h, col = 'rgba(255,255,255,.8)', L = 40, lw = 4) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
  ctx.moveTo(x, y + L); ctx.lineTo(x, y); ctx.lineTo(x + L, y); ctx.moveTo(x + w - L, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + L);
  ctx.moveTo(x + w, y + h - L); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - L, y + h); ctx.moveTo(x + L, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x, y + h - L); ctx.stroke(); ctx.restore();
}
function target(x, y, r, k, col = C.red, label) {
  if (k <= 0) return; const e = eo(k), rr2 = r * lerp(2.2, 1, e);
  ctx.save(); ctx.globalAlpha *= clamp(k * 2); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.shadowColor = col; ctx.shadowBlur = 16;
  ctx.beginPath(); ctx.arc(x, y, rr2, 0, 7); ctx.stroke();
  ctx.setLineDash([10, 12]); ctx.lineDashOffset = -NOW * 40; ctx.beginPath(); ctx.arc(x, y, rr2 * 1.35, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  for (const a of [0, 1, 2, 3]) { const c = Math.cos(a * Math.PI / 2), s = Math.sin(a * Math.PI / 2); ctx.beginPath(); ctx.moveTo(x + c * rr2 * .7, y + s * rr2 * .7); ctx.lineTo(x + c * rr2 * 1.15, y + s * rr2 * 1.15); ctx.stroke(); }
  ctx.restore();
  if (label) { T(label, x + rr2 * 1.4 + 10, y - rr2 * .9, 30, col, {f: F.mono, w: 700, al: clamp(k * 2), stroke: 'rgba(0,0,0,.7)', sw: 6}); }
}
function scanlines(a = .08) { ctx.save(); ctx.fillStyle = `rgba(0,0,0,${a})`; for (let y = (NOW * 60) % 6; y < H; y += 6) ctx.fillRect(0, y, W, 2); ctx.restore(); }
function hudText(s, x, y, size = 26, col = 'rgba(210,235,255,.85)', o = {}) { T(s, x, y, size, col, {f: F.mono, w: 700, ...o}); }
function magnifier(x, y, r, zoom, drawFn, k = 1) {
  if (k <= 0) return; const e = eo(k); r *= e;
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
  ctx.translate(x, y); ctx.scale(zoom, zoom); ctx.translate(-x, -y); drawFn(); ctx.restore();
  ctx.save(); ctx.strokeStyle = '#2b2620'; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#8c7a5e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, r + 9, 0, 7); ctx.stroke();
  ctx.lineCap = 'round'; ctx.strokeStyle = '#2b2620'; ctx.lineWidth = 40; ctx.beginPath(); ctx.moveTo(x + r * .75, y + r * .75); ctx.lineTo(x + r * 1.35, y + r * 1.35); ctx.stroke();
  const g = ctx.createRadialGradient(x - r * .4, y - r * .4, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore();
}
/* cork evidence board background */
let CORK = null;
function makeCork() { const c = mk(1080, 1920), g = c.getContext('2d'), r = rng(31);
  g.fillStyle = '#6b4a2b'; g.fillRect(0, 0, 1080, 1920);
  for (let i = 0; i < 26000; i++) { const x = r() * 1080, y = r() * 1920, s = 1 + r() * 3; g.fillStyle = r() < .5 ? `rgba(40,24,10,${.2 + r() * .3})` : `rgba(190,140,80,${.12 + r() * .2})`; g.fillRect(x, y, s, s); }
  const v = g.createRadialGradient(540, 900, 200, 540, 960, 1200); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.75)'); g.fillStyle = v; g.fillRect(0, 0, 1080, 1920);
  return c; }
function corkBg(dark = .35) { if (!CORK) CORK = makeCork(); ctx.drawImage(CORK, 0, 0); ctx.fillStyle = `rgba(0,0,0,${dark})`; ctx.fillRect(0, 0, W, H); }
/* index card / sticky note */
function note(x, y, w, h, rot, k, lines, o = {}) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= clamp(k * 2); const s = lerp(1.3, 1, eo(k)); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12; ctx.fillStyle = o.bg || '#f3e9c6'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
  if (o.ruled) { ctx.strokeStyle = 'rgba(80,120,190,.25)'; ctx.lineWidth = 2; for (let yy = -h / 2 + 60; yy < h / 2; yy += 44) { ctx.beginPath(); ctx.moveTo(-w / 2 + 10, yy); ctx.lineTo(w / 2 - 10, yy); ctx.stroke(); } }
  lines.forEach((l, i) => { const sz = l.size || o.size || 44; T(l.t ?? l, l.x ?? 0, -h / 2 + (o.top || 70) + i * (o.lh || 56), sz, l.c || o.col || '#2a2420', {a: l.a || 'center', f: l.f || o.f || F.hand, w: 700}); });
  ctx.restore();
  pin(x + Math.sin(rot) * h / 2 * .9, y - Math.cos(rot) * h / 2 * .9 + 18, o.pinCol || C.red);
}
/* archival newspaper page */
function newspaper(x, y, w, h, rot, k, o) {
  clipping(x, y, w, h, rot, o.seed || 7, k, (x0, y0, ww, hh) => {
    T(o.mast || 'THE DAILY ARCHIVE', 0, y0 + 74, 56, '#1c1814', {a: 'center', f: F.head, w: 400});
    ctx.fillStyle = '#1c1814'; ctx.fillRect(x0 + 24, y0 + 92, ww - 48, 4); ctx.fillRect(x0 + 24, y0 + 100, ww - 48, 1.5);
    T(o.date || '', x0 + 28, y0 + 128, 22, '#3a3128', {f: F.mono, w: 500}); T(o.price || '', x0 + ww - 28, y0 + 128, 22, '#3a3128', {f: F.mono, w: 500, a: 'right'});
    (o.head || []).forEach((l, i) => T(l, 0, y0 + 210 + i * (o.hs || 78), o.hs || 78, '#14100c', {a: 'center', f: F.head, w: 400}));
    const hy = y0 + 230 + (o.head || []).length * (o.hs || 78);
    if (o.img) { coverBox(o.img, x0 + 28, hy, ww - 56, hh * .34, 1); ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#777'; ctx.fillRect(x0 + 28, hy, ww - 56, hh * .34); ctx.restore(); }
    textBars(x0 + 28, hy + (o.img ? hh * .34 + 20 : 0), ww - 56, hh - (hy - y0) - (o.img ? hh * .34 + 40 : 20), o.seed || 7, 3);
  }, '#e6dcc2');
}
/* number counter text */
function counter(v, x, y, size, col, o = {}) { T(o.fmt ? o.fmt(v) : num(Math.round(v)), x, y, size, col, {a: 'center', f: F.bold, w: 800, ...o}); }
/* 3D-ish bar chart (isometric) with labels */
function barChart(items, x0, y0, w, hmax, k, o = {}) {
  const n = items.length, bw = w / n * .62, gap = w / n, mx = Math.max(...items.map(i => i.v));
  items.forEach((it, i) => { const kk = eo(P(k, i * .12, .6)), h = hmax * it.v / mx * kk, x = x0 + i * gap + (gap - bw) / 2;
    isoBar(x, y0, bw, bw * .35, h, it.c || C.red, it.ct || '#ff7a70', it.cs || '#6e1612');
    if (kk > .05) { T(it.lab, x + bw / 2, y0 + 52, o.ls || 34, C.bone, {a: 'center', f: F.bold, w: 800});
      T(it.txt ?? num(Math.round(it.v * kk)), x + bw / 2 + bw * .17, y0 - h - bw * .35 - 18, o.vs || 44, it.tc || C.bone, {a: 'center', f: F.bold, w: 800, al: kk}); } });
}

/* ---------- geo: generic lon/lat tilted projector, polygons from data/geo.js ---------- */
function geoProj(o) {
  const cy = Math.cos(o.yaw || 0), sy = Math.sin(o.yaw || 0), ct = Math.cos(o.tilt || 0), st = Math.sin(o.tilt || 0);
  const f = o.f || 2600, s = o.scale, fl = o.focus, cosl = Math.cos(fl[1] * Math.PI / 180);
  const pr = (lon, lat, z = 0) => {
    const x = (lon - fl[0]) * cosl * s, y = -(lat - fl[1]) * s, zz = z * s;
    const x1 = x * cy - y * sy, y1 = x * sy + y * cy;
    const p = f / (f - y1 * st - zz * ct);
    return [o.cx + x1 * p, o.cy + (y1 * ct - zz * st) * p, p];
  };
  pr.ct = ct; return pr;
}
function polyPath(pr, polys, z = 0) { ctx.beginPath(); for (const poly of polys) { poly.forEach(([lo, la], i) => { const [x, y] = pr(lo, la, z); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); } }
/* extruded slab for a set of polygons */
function slab(pr, polys, th, top, side0, side1, edge, eb = 22) {
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 26; polyPath(pr, polys, -th); ctx.fillStyle = side0; ctx.fill(); ctx.restore();
  const L = 7; for (let l = 1; l <= L; l++) { polyPath(pr, polys, -th + th * l / L); ctx.fillStyle = l < L ? side1 : side1; ctx.globalAlpha = 1; ctx.fill(); }
  polyPath(pr, polys, 0); ctx.fillStyle = top; ctx.fill();
  if (edge) { ctx.save(); ctx.shadowColor = edge; ctx.shadowBlur = eb; ctx.strokeStyle = edge; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); }
}
function beamPin(pr, lon, lat, h, k, col) {
  if (!(k > 0)) return;
  const [bx, by, s] = pr(lon, lat, 0), [tx, ty] = pr(lon, lat, h * eo(k));
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(bx, by, tx, ty); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.strokeStyle = g; ctx.lineWidth = 7 * s; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke();
  const ph = (NOW * .9 + hash(lon)) % 1; ctx.strokeStyle = col; ctx.globalAlpha = 1 - ph; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(bx, by, (8 + ph * 46) * s, (8 + ph * 46) * s * pr.ct, 0, 0, 7); ctx.stroke();
  ctx.globalAlpha = 1; ctx.shadowColor = col; ctx.shadowBlur = 24; ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(bx, by, 9 * s, 9 * s * pr.ct, 0, 0, 7); ctx.fill();
  ctx.restore(); return [tx, ty];
}
/* glowing dashed route along lon/lat points with moving head */
function route(pr, pts, k, col = C.amber, lw = 6) {
  if (k <= 0) return; const P2 = pts.map(p => pr(p[0], p[1], 0)); let L = 0; const seg = [];
  for (let i = 1; i < P2.length; i++) { const d = Math.hypot(P2[i][0] - P2[i - 1][0], P2[i][1] - P2[i - 1][1]); seg.push(d); L += d; }
  let rem = L * eo(k); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.shadowColor = col; ctx.shadowBlur = 18; ctx.setLineDash([22, 14]); ctx.lineDashOffset = -NOW * 60;
  ctx.beginPath(); ctx.moveTo(P2[0][0], P2[0][1]); let hx = P2[0][0], hy = P2[0][1];
  for (let i = 1; i < P2.length && rem > 0; i++) { const f = Math.min(1, rem / seg[i - 1]); hx = lerp(P2[i - 1][0], P2[i][0], f); hy = lerp(P2[i - 1][1], P2[i][1], f); ctx.lineTo(hx, hy); rem -= seg[i - 1]; }
  ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx, hy, lw * 1.4, 0, 7); ctx.fill(); ctx.restore(); return [hx, hy];
}

/* ---------- images ---------- */
const IMG = {};
function loadImages(map) { return Promise.all(Object.entries(map).map(([k, src]) => new Promise(res => { const im = new Image(); im.onload = () => { IMG[k] = im; res(); }; im.onerror = () => { console.warn('img fail', src); res(); }; im.src = src; }))); }
/* halftone / duotone version of an image (collage look). Needs untainted canvas: rendering runs with web security off. */
function halftone(img, cell = 10, ink = '#15110d', paper = '#e9dfc7', w = 1080, h = 1920) {
  const c = mk(w, h), g = c.getContext('2d'); g.fillStyle = paper; g.fillRect(0, 0, w, h);
  try { const sm = mk(Math.ceil(w / cell), Math.ceil(h / cell)), sg = sm.getContext('2d');
    const s = Math.max(sm.width / img.width, sm.height / img.height); sg.drawImage(img, (sm.width - img.width * s) / 2, (sm.height - img.height * s) / 2, img.width * s, img.height * s);
    const d = sg.getImageData(0, 0, sm.width, sm.height).data; g.fillStyle = ink;
    for (let y = 0; y < sm.height; y++) for (let x = 0; x < sm.width; x++) { const i = (y * sm.width + x) * 4, l = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255, r = (1 - l) * cell * .62;
      if (r > .4) { g.beginPath(); g.arc(x * cell + cell / 2, y * cell + cell / 2, r, 0, 7); g.fill(); } }
  } catch (e) { g.drawImage(img, 0, 0, w, h); }
  return c;
}

/* ---------- 3D: one shared three.js renderer ---------- */
const G3 = (() => {
  let R = null;
  function renderer() {
    if (R) return R;
    const cv = mk(W, H); R = new THREE.WebGLRenderer({canvas: cv, antialias: true, preserveDrawingBuffer: true, alpha: true});
    R.setPixelRatio(1); R.setSize(W, H, false); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.0;
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; return R;
  }
  /* draw a three.js scene into the current 2D ctx */
  function draw(scene, camera, o = {}) {
    const r = renderer(); r.toneMappingExposure = o.exposure ?? 1; r.setClearColor(0x000000, 0);
    camera.aspect = W / H; camera.updateProjectionMatrix(); r.render(scene, camera);
    ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; ctx.drawImage(r.domElement, 0, 0); ctx.restore();
  }
  function tex(img, o = {}) { const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (o.wrap) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } t.needsUpdate = true; return t; }
  function canvasTex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
  return {renderer, draw, tex, canvasTex};
})();

/* ---------- reel runtime ---------- */
const LEAD = 0.25;                       // video starts LEAD s before the voice
let S = [], starts = [], TOTAL = 60, CAP = [], CFG = {};
const norm = s => s.normalize('NFD').replace(/[\u0964\u0965]/g, '').replace(/[़ँंः]/g, '').replace(/[^ऀ-ॿA-Za-z0-9]/g, '');
/* time (absolute) of the first spoken word of `phrase`, searching from word index `from` */
function findPhrase(phrase, from = 0) {
  const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
  for (let i = from; i < VO.words.length; i++) {
    let ok = true; for (let j = 0; j < toks.length; j++) { const w = VO.words[i + j]; if (!w || norm(w[0]) !== toks[j]) { ok = false; break; } }
    if (ok) return i;
  }
  throw new Error('phrase not found: ' + phrase);
}
const wStart = i => LEAD + VO.words[i][1];
const wEnd = i => LEAD + VO.words[i][2];
function REEL(cfg) {
  CFG = cfg; S = cfg.scenes;
  let wi = 0; const abs = [];
  S.forEach((s, i) => { if (i === 0) { abs.push(0); s._w = 0; return; } const k = findPhrase(s.at, wi); wi = k; s._w = k; abs.push(Math.max(0, wStart(k) - .1)); });
  const voEnd = LEAD + VO.words[VO.words.length - 1][2];
  TOTAL = +(voEnd + (cfg.tail ?? 1.6)).toFixed(2);
  abs.push(TOTAL);
  S.forEach((s, i) => { s.t0 = abs[i]; s.dur = abs[i + 1] - abs[i];
    /* scene-relative time of a phrase inside this scene */
    s.w = (phrase, fallback = 0) => { try { return wStart(findPhrase(phrase, s._w)) - s.t0; } catch (e) { console.warn(e.message); return fallback; } };
    s.we = phrase => { const toks = phrase.split(/\s+/).filter(Boolean).length; const k = findPhrase(phrase, s._w); return wEnd(k + toks - 1) - s.t0; }; });
  starts = S.map(s => s.t0);
  /* captions: script words grouped into short chunks; lines listed in cfg.noCap get none */
  CAP = []; const noCap = new Set(cfg.noCap || []);
  const byLine = {}; VO.words.forEach((w, i) => { (byLine[w[3]] = byLine[w[3]] || []).push(i); });
  for (const [ln, idx] of Object.entries(byLine)) { if (noCap.has(+ln)) continue;
    let chunk = []; const flush = () => { if (chunk.length) CAP.push(chunk); chunk = []; };
    idx.forEach((i, j) => { chunk.push(i); const w = VO.words[i][0], len = chunk.map(c => VO.words[c][0]).join(' ').length;
      if (/[,…?।.!:]$/.test(w) || len > (cfg.capLen || 16) || chunk.length >= (cfg.capMax || 4)) flush(); });
    flush(); }
  CAP = CAP.map((ch, j) => { const s0 = wStart(ch[0]) - .06, nx = CAP[j + 1]; let e = wEnd(ch[ch.length - 1]) + .25;
    if (nx) e = Math.min(e + .4, wStart(nx[0]) - .06); return {s: s0, e, w: ch}; });
  if (window.__doc) { window.__doc.total = TOTAL; window.__doc.sfx = buildSfx(); }
}
const HL = /[0-9०-९%$₹]|करोड़|लाख|हज़ार|अरब|डॉलर|प्रतिशत/;
function captions(g) {
  const c = CAP.find(c => g >= c.s && g < c.e); if (!c) return;
  const y = CFG.capY || 1480, words = c.w.map(i => VO.words[i][0].replace(/[…]/g, ''));
  const size = CFG.capSize || 78, sp = 22; let widths = words.map(w => tw(w, size, 800, F.bold)), total = widths.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  const sc = Math.min(1, 960 / total); const k = P(g, c.s, .16);
  ctx.save(); ctx.translate(540, y); ctx.scale(sc * lerp(.85, 1, eo(k)), sc * lerp(.85, 1, eo(k))); ctx.globalAlpha = clamp(k * 3);
  let x = -total / 2;
  words.forEach((w, j) => { const i = c.w[j], on = g >= wStart(i) - .05, cur = on && (j === words.length - 1 || g < wStart(c.w[j + 1]) - .05);
    const hl = HL.test(w), col = hl ? (CFG.hl || C.yellow) : '#f6f1e7';
    ctx.save(); ctx.translate(x + widths[j] / 2, 0); const s = cur ? 1.1 : 1; ctx.scale(s, s);
    if (cur) { rr(-widths[j] / 2 - 12, -size * .78, widths[j] + 24, size * 1.08, 12); ctx.fillStyle = CFG.capBox || 'rgba(209,52,43,.92)'; ctx.fill(); }
    T(w, 0, 0, size, cur ? '#fff' : col, {a: 'center', f: F.bold, w: 800, stroke: cur ? null : 'rgba(0,0,0,.85)', sw: 14, al: on ? 1 : .55});
    ctx.restore(); x += widths[j] + sp; });
  ctx.restore();
}

/* ---------- transitions ---------- */
const TR = .5;
const sceneAt = g => { for (let i = 0; i < S.length; i++) if (g < starts[i] + S[i].dur) return i; return S.length - 1; };
let SCENE_I = 0;
function drawScene(i, t, c) { ctx = c; SCENE_I = i; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  c.clearRect(0, 0, W, H); NOWS = t; S[i].draw(clamp(t, 0, S[i].dur), S[i].dur, S[i]); c.restore(); }
let NOWS = 0;
function composite(type, k) {
  ctx = out; const e = io(k);
  if (type === 'flash') { out.drawImage(k < .5 ? A : B, 0, 0); out.fillStyle = `rgba(255,248,230,${1 - Math.abs(k - .5) * 2})`; out.fillRect(0, 0, W, H); }
  else if (type === 'cut') { out.drawImage(k < .5 ? A : B, 0, 0); }
  else if (type === 'whip' || type === 'whipup') {   // fast pan: each shot drawn once, opaque, smeared along the move (never two see-through copies = no ghosting)
    const vert = type === 'whipup', off = e * (vert ? H : W), blur = Math.sin(k * Math.PI), tmp = composite._w || (composite._w = mk(W, H)), tg = tmp.getContext('2d');
    const sw = vert ? W : Math.max(8, Math.round(W * (1 - .95 * blur))), sh = vert ? Math.max(8, Math.round(H * (1 - .95 * blur))) : H;
    const sm = (img, x, y) => { tg.clearRect(0, 0, W, H); tg.drawImage(img, 0, 0, sw, sh); out.drawImage(tmp, 0, 0, sw, sh, x, y, W, H); };
    if (vert) { sm(A, 0, off); sm(B, 0, -H + off); } else { sm(A, -off, 0); sm(B, W - off, 0); } }
  else if (type === 'tear') { out.drawImage(A, 0, 0); const y0 = lerp(H + 60, -60, e); out.save(); out.beginPath(); out.moveTo(0, H);
    for (let x = 0; x <= W; x += 30) out.lineTo(x, y0 + (hash(x) - .5) * 70 + Math.sin(x * .01) * 30); out.lineTo(W, H); out.closePath();
    out.save(); out.clip(); out.drawImage(B, 0, 0); out.restore(); out.strokeStyle = '#efe6d2'; out.lineWidth = 14; out.stroke(); out.restore(); }
  else if (type === 'glitch') { const fr = Math.floor(NOW * 30), n = 28, sh = H / n;
    for (let j = 0; j < n; j++) { const src = hash(fr * .7 + j * 3.3) < e ? B : A, dx = (hash(fr + j) - .5) * 160 * Math.sin(k * Math.PI);
      out.drawImage(src, 0, j * sh, W, sh, dx, j * sh, W, sh); }
    out.globalCompositeOperation = 'lighter'; out.fillStyle = `rgba(255,0,60,${.25 * Math.sin(k * Math.PI)})`; out.fillRect(0, 0, W, H);
    out.globalAlpha = .5 * Math.sin(k * Math.PI); out.drawImage(e < .5 ? A : B, 14, 0); out.globalAlpha = 1; out.globalCompositeOperation = 'source-over'; }
  else if (type === 'burn') { out.drawImage(A, 0, 0); out.globalAlpha = e; out.drawImage(B, 0, 0); out.globalAlpha = 1;
    const g = out.createRadialGradient(W * .7, H * .3, 10, W * .7, H * .3, 1400); g.addColorStop(0, `rgba(255,170,60,${Math.sin(k * Math.PI)})`); g.addColorStop(1, 'rgba(255,60,0,0)');
    out.globalCompositeOperation = 'lighter'; out.fillStyle = g; out.fillRect(0, 0, W, H); out.globalCompositeOperation = 'source-over'; }
  else if (type === 'wipe') { out.drawImage(A, 0, 0); const x = lerp(-700, W + 700, e); out.save(); out.beginPath(); out.moveTo(x - 600, H); out.lineTo(x + 600, 0); out.lineTo(-W, 0); out.lineTo(-W, H); out.closePath();
    out.save(); out.clip(); out.drawImage(B, 0, 0); out.restore(); out.strokeStyle = CFG.accent || C.red; out.lineWidth = 24; out.beginPath(); out.moveTo(x - 600, H); out.lineTo(x + 600, 0); out.stroke(); out.restore(); }
  else if (type === 'iris') { out.drawImage(A, 0, 0); out.save(); out.beginPath(); out.arc(W / 2, H / 2, lerp(0, 1150, e), 0, 7); out.clip(); out.drawImage(B, 0, 0); out.restore();
    out.strokeStyle = `rgba(255,255,255,${Math.sin(k * Math.PI) * .7})`; out.lineWidth = 10; out.beginPath(); out.arc(W / 2, H / 2, lerp(0, 1150, e), 0, 7); out.stroke(); }
  else if (type === 'pixel') { const src = k < .5 ? A : B, s = Math.max(1, Math.round(Math.sin(k * Math.PI) * 48)), sw = Math.ceil(W / s), sh = Math.ceil(H / s);
    const tmp = composite._t || (composite._t = mk(W, H)), tg = tmp.getContext('2d'); tg.imageSmoothingEnabled = true; tg.clearRect(0, 0, W, H); tg.drawImage(src, 0, 0, sw, sh);
    out.imageSmoothingEnabled = false; out.drawImage(tmp, 0, 0, sw, sh, 0, 0, W, H); out.imageSmoothingEnabled = true; }
  else if (type === 'push') { out.drawImage(A, 0, -e * H * .35); out.fillStyle = `rgba(0,0,0,${e * .6})`; out.fillRect(0, 0, W, H); out.drawImage(B, 0, H - e * H); }
  else if (type === 'zoomout') { out.drawImage(B, 0, 0); const s = lerp(1, .2, e); out.globalAlpha = 1 - e; out.drawImage(A, W / 2 - W * s / 2, H / 2 - H * s / 2, W * s, H * s); out.globalAlpha = 1; }
  else if (type === 'zoomin' || type === 'lens') { const e2 = io(k);
    out.drawImage(B, W / 2 - W * lerp(.82, 1, e2) / 2, H / 2 - H * lerp(.82, 1, e2) / 2, W * lerp(.82, 1, e2), H * lerp(.82, 1, e2));
    for (let j = 0; j < 4; j++) { const s = lerp(1, 3.4, e2) * (1 + j * .06); out.globalAlpha = (1 - e2) * (j ? .18 : 1); out.drawImage(A, W / 2 - W * s / 2, H / 2 - H * s / 2, W * s, H * s); }
    out.globalAlpha = 1; out.fillStyle = type === 'lens' ? `rgba(255,255,255,${Math.sin(k * Math.PI) * .35})` : `rgba(0,0,0,${Math.sin(k * Math.PI) * .5})`; out.fillRect(0, 0, W, H); }
  else if (type === 'match') { out.drawImage(A, 0, 0); out.globalAlpha = e; out.drawImage(B, 0, 0); out.globalAlpha = 1; }
  else out.drawImage(B, 0, 0);
}
function overlay(g, i) {
  ctx = out;
  const s = S[i];
  if (!s.noHud) { ctx.save(); ctx.globalAlpha = .9;
    rr(48, 104, 270, 50, 6); ctx.fillStyle = CFG.accent || C.red; ctx.fill(); T(CFG.tag || 'EXPLAINED', 183, 139, 26, '#fff', {a: 'center', f: F.mono, w: 700});
    T('केस फ़ाइल #' + String(CFG.file || 1).padStart(2, '0'), 1032, 139, 26, '#f2eadb', {a: 'right', f: F.mono, w: 500, stroke: 'rgba(0,0,0,.6)', sw: 6});
    if (Math.floor(g * 1.6) % 2) { ctx.fillStyle = '#e53935'; ctx.beginPath(); ctx.arc(64, 196, 9, 0, 7); ctx.fill(); }
    const tc = `${String(Math.floor(g / 60)).padStart(2, '0')}:${String(Math.floor(g % 60)).padStart(2, '0')}:${String(Math.floor(g * 30 % 30)).padStart(2, '0')}`;
    T('REC ' + tc, 82, 205, 24, 'rgba(240,235,225,.8)', {f: F.mono, w: 500, stroke: 'rgba(0,0,0,.6)', sw: 5});
    ctx.restore(); }
  if (s.src) T('स्रोत: ' + s.src, 540, 1880, 24, 'rgba(225,225,230,.62)', {a: 'center', w: 500, stroke: 'rgba(0,0,0,.6)', sw: 5});
  captions(g);
  const v = out.createRadialGradient(W / 2, H / 2, 520, W / 2, H / 2, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)');
  out.fillStyle = v; out.fillRect(0, 0, W, H);
  const fr = Math.floor(g * 30); out.save(); out.globalCompositeOperation = 'overlay'; out.globalAlpha = .15;
  const gx = -hash(fr) * 200, gy = -hash(fr + 1) * 300; out.drawImage(GRAIN[fr % 4], gx, gy, W + 200, H + 300); out.restore();
  if (hash(fr * 1.3) > .78) { out.fillStyle = 'rgba(255,245,225,.05)'; out.fillRect(hash(fr * 2.1) * W, 0, 2, H); }
  if (CFG.tint) { out.fillStyle = CFG.tint; out.fillRect(0, 0, W, H); }
}
const GRAIN = [];
function makeGrain() { for (let k = 0; k < 4; k++) { const c = mk(540, 960), g = c.getContext('2d'), im = g.createImageData(540, 960), r = rng(100 + k);
  for (let i = 0; i < im.data.length; i += 4) { const v = r() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); GRAIN.push(c); } }
function render(g) {
  NOW = g; const i = sceneAt(g);
  let k = -1; for (let j = 1; j < S.length; j++) { const tr = S[j].tr ?? TR; if (g >= starts[j] - tr / 2 && g < starts[j] + tr / 2) { k = j; break; } }
  if (k > 0 && S[k].tin && S[k].tin !== 'none') { const tr = S[k].tr ?? TR; drawScene(k - 1, g - starts[k - 1], actx); drawScene(k, g - starts[k], bctx); composite(S[k].tin, (g - starts[k] + tr / 2) / tr); }
  else { drawScene(i, g - starts[i], actx); ctx = out; out.drawImage(A, 0, 0); }
  overlay(g, i);
}
function buildSfx() {
  const L = [];
  S.forEach((s, i) => { (s.sfx || []).forEach(([t, type, dur]) => { const tt = typeof t === 'string' ? s.w(t) : t; L.push({t: +(s.t0 + tt).toFixed(3), type, dur: dur || 0}); });
    if (i > 0 && s.tin && s.tin !== 'none' && s.tin !== 'cut') L.push({t: +(s.t0 - .3).toFixed(3), type: {glitch: 'glitch', pixel: 'glitch', flash: 'impact_small', match: 'swell', tear: 'paper', burn: 'whoosh'}[s.tin] || 'whoosh', dur: 0}); });
  return L.sort((a, b) => a.t - b.t);
}

/* ---------- player ---------- */
let G = 0, playing = false, started = false, last = 0, stopped = false;
window.__doc = {total: 60, sfx: [], render, stop: () => { stopped = true; }, ready: false, mid: () => (CFG.mid || []).map(x => S[x] ? [S[x].t0, S[x].t0 + S[x].dur] : 0), climax: () => CFG.climax ? [S[CFG.climax[0]].t0, S[CFG.climax[1]].t0 + S[CFG.climax[1]].dur] : null};
function startPlayer(init) {
  const aud = document.getElementById('aud'), btn = document.getElementById('play'), timeEl = document.getElementById('time');
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function setPlay(p) { playing = p; started = true; btn.textContent = p ? '⏸ रोकें' : '▶ चलाएँ'; try { if (p) { aud.currentTime = G; aud.play().catch(() => {}); } else aud.pause(); } catch (e) {} }
  btn.onclick = () => { if (G >= TOTAL - .05) G = 0; setPlay(!playing); };
  document.getElementById('restart').onclick = () => { G = 0; setPlay(true); };
  function loop(now) { if (stopped) return; const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    if (playing) { G += dt; if (G >= TOTAL) { G = TOTAL - .001; setPlay(false); } }
    if (window.__doc.ready) render(started ? G : (CFG.poster ?? 1.5)); timeEl.textContent = `${fmt(G)} / ${fmt(TOTAL)}`; requestAnimationFrame(loop); }
  const fonts = ["800 40px 'Baloo 2'", "600 40px 'Baloo 2'", "500 40px 'Hind'", "600 40px 'Hind'", "700 40px 'Kalam'", "400 40px 'Tiro Devanagari Hindi'", "700 20px 'JetBrains Mono'", "500 20px 'JetBrains Mono'"];
  Promise.all(fonts.map(f => document.fonts.load(f, 'भारत 01'))).catch(() => {})
    .then(() => loadImages(CFG.images || {}))
    .then(() => { makeGrain(); return init ? init() : null; })
    .then(() => { window.__doc.ready = true; })
    .catch(e => { console.error(e); window.__doc.error = String(e); });
  requestAnimationFrame(loop);
}
