/* THE LAST 10 — shared character rig + sheet builder (CH02–CH10).
   Style: cinematic 2D, 7-head proportions, clean line art, one-step cel shading (light from top-left).
   Everything is plain SVG so every part can be exported separately for animation. */
(function () {
const LINE = '#2b2321';
const HEAD = 100;                     // 1 head = 100 units; figures are 7 heads tall
const HEAD_Y = -650;                  // head centre (top of skull at -702, chin at -602)
let UID = 0;

/* ---------- colour helpers ---------- */
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mixc = (a, b, t) => toHex(hx(a).map((v, i) => v + (hx(b)[i] - v) * t));
const shadow = c => mixc(mixc(c, '#2c2440', .28), '#000000', .1);   // cool, slightly violet shadow
const light = c => mixc(c, '#ffffff', .22);

/* ---------- geometry ---------- */
const f = n => +n.toFixed(1);
function smooth(pts, closed = true) {
  const n = pts.length, P = i => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const c1 = p1[2] ? p1 : [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = p2[2] ? p2 : [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return closed ? d + 'Z' : d;
}
const arcPts = (cx, cy, r, a0, a1, n = 8) => Array.from({length: n + 1}, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const mirror = pts => pts.map(p => [-p[0], p[1], p[2]]).reverse();
const sym = half => half.concat(mirror(half));          // half = right side from top to bottom
const mapP = (pts, fn) => pts.map(p => { const q = fn(p[0], p[1]); return [q[0], q[1], p[2]]; });
const T = (pts, dx, dy, sx = 1, sy = 1) => mapP(pts, (x, y) => [x * sx + dx, y * sy + dy]);
function limb(a, b, w1, w2) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const p1 = [a[0] + nx * w1, a[1] + ny * w1], p2 = [b[0] + nx * w2, b[1] + ny * w2], p3 = [b[0] - nx * w2, b[1] - ny * w2], p4 = [a[0] - nx * w1, a[1] - ny * w1];
  return `M${f(p1[0])} ${f(p1[1])}L${f(p2[0])} ${f(p2[1])}A${f(w2)} ${f(w2)} 0 0 0 ${f(p3[0])} ${f(p3[1])}L${f(p4[0])} ${f(p4[1])}A${f(w1)} ${f(w1)} 0 0 0 ${f(p1[0])} ${f(p1[1])}Z`;
}
const lerpP = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/* ---------- drawing primitives ---------- */
function cel(d, base, o = {}) {
  const id = 'k' + (UID++), off = o.off || [-7, -5], sh = o.shadow || shadow(base);
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${sh}"/>` +
    `<g clip-path="url(#${id})"><path d="${d}" fill="${base}" transform="translate(${off[0]} ${off[1]})"/></g>` +
    (o.noLine ? '' : `<path d="${d}" fill="none" stroke="${o.line || LINE}" stroke-width="${o.sw || 3}" stroke-linejoin="round" stroke-linecap="round"/>`);
}
const flat = (d, fill, sw = 3, stroke = LINE) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
const ln = (d, sw = 2, c = LINE, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const circ = (x, y, r, fill, sw = 2.5, stroke = LINE) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const ell = (x, y, rx, ry, fill, sw = 2.5, rot = 0) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" stroke="${LINE}" stroke-width="${sw}" transform="rotate(${rot} ${f(x)} ${f(y)})"/>`;
const g = (inner, tr = '') => `<g${tr ? ` transform="${tr}"` : ''}>${inner}</g>`;
const rectP = (x, y, w, h, r = 4) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
const txt = (s, x, y, size, fill = LINE, o = {}) => `<text x="${x}" y="${y}" font-family="${o.font || 'Inter, Arial, sans-serif'}" font-size="${size}" font-weight="${o.w || 500}" fill="${fill}" text-anchor="${o.a || 'start'}" ${o.ls ? `letter-spacing="${o.ls}"` : ''}>${s}</text>`;

/* =====================================================================
   HEAD
   ===================================================================== */
function headOutline(view, ch) {
  const fem = ch.fem, chin = fem ? 45 : 49, jw = fem ? 34 : 38;
  if (view === 'front' || view === 'back')
    return smooth([...arcPts(0, -10, 42, 180, 360, 10), [42, 4], [jw, 24], [fem ? 20 : 25, 40], [0, chin], [fem ? -20 : -25, 40], [-jw, 24], [-42, 4]]);
  if (view === 'q')
    return smooth([...arcPts(-3, -10, 42, 175, 350, 10), [43, -2], [42, 12], [36, 27], [24, 40], [13, chin - 1], [0, chin - 3], [-16, 38], [-30, 24], [-40, 8]]);
  return smooth([...arcPts(-6, -10, 42, 140, 318, 10), [33, -30], [36, -17, 1], [34, -9], [38, -1], [45, 8, 1], [37, 13, 1], [38, 19], [36, 23, 1], [38, 28], [33, 34], [34, chin - 6], [24, chin], [8, chin - 2], [-8, 38], [-22, 30]]);
}
const FACE = { // feature anchors per view (head-local)
  front: {eyes: [[-16, 2, 1], [16, 2, 1]], nose: [0, 14], mouth: [0, 30, 1], brows: [[-16, -11, 1], [16, -11, 1]]},
  q: {eyes: [[-5, 2, .68], [24, 2, .95]], nose: [31, 14], mouth: [18, 30, .82], brows: [[-5, -11, .7], [24, -11, .95]]},
  side: {eyes: [[28, 2, .5]], nose: null, mouth: [33, 27, .4], brows: [[28, -11, .55]]}
};
/* expression presets */
const EXPR = {
  neutral: {brow: [0, 0], browY: 0, open: 1, pupil: [0, 0], mouth: 'neutral'},
  happy: {brow: [-4, -4], browY: -4, open: .55, smileEyes: 1, pupil: [0, 0], mouth: 'smile', blush: 1},
  surprised: {brow: [-10, -10], browY: -9, open: 1.25, pupil: [0, 0], small: 1, mouth: 'o'},
  angry: {brow: [16, 16], browY: 3, open: .8, lid: 12, pupil: [0, 0], mouth: 'angry'},
  sad: {brow: [-14, -14], browY: -2, open: .75, pupil: [0, 3], mouth: 'frown', tear: 0},
  analytical: {brow: [8, -12], browY: -2, open: .85, pupil: [5, -2], mouth: 'think'},
  smirk: {brow: [6, -10], browY: 0, open: .7, lid: 4, pupil: [2, 0], mouth: 'smirk'},
  concerned: {brow: [-12, -12], browY: -3, open: 1, pupil: [-2, 1], mouth: 'worried'},
  calmfocus: {brow: [4, 4], browY: 2, open: .62, lid: 2, pupil: [0, 0], mouth: 'neutral'},
  curious: {brow: [0, -14], browY: -4, open: 1.1, pupil: [4, -3], mouth: 'smallO'},
  commanding: {brow: [18, 18], browY: 4, open: .85, lid: 10, pupil: [0, 0], mouth: 'shout'},
  excited: {brow: [-8, -8], browY: -8, open: 1.2, pupil: [0, -1], sparkle: 1, mouth: 'grin', blush: 1},
  fascinated: {brow: [-8, -6], browY: -7, open: 1.15, pupil: [0, -2], sparkle: 1, mouth: 'softsmile'},
  stern: {brow: [12, 12], browY: 4, open: .75, lid: 6, pupil: [0, 0], mouth: 'tight'}
};
function eye(x, y, s, e, ch, side) {
  const rx = 8.5 * s * (ch.fem ? 1.05 : 1), ry = 6.4 * (ch.fem ? 1.08 : 1) * (e.open || 1), id = 'e' + (UID++);
  if (e.smileEyes) return ln(`M${x - rx} ${y + 2}Q${x} ${y - 7} ${x + rx} ${y + 2}`, 3.2) + ln(`M${x - rx * .7} ${y + 6}Q${x} ${y + 3} ${x + rx * .7} ${y + 6}`, 1.6, mixc(ch.skin, LINE, .45));
  if (side) {
    const p = `M${x - 4} ${y - 5}Q${x + 2} ${y - 6} ${x + 5} ${y - 1}Q${x + 2} ${y + 4} ${x - 4} ${y + 4}Z`;
    return flat(p, '#fffdf8', 1.5) + circ(x + 1.5, y - .5, 2.6, ch.eye, 0) + ln(`M${x - 5} ${y - 5.5}Q${x + 2} ${y - 7.5} ${x + 6} ${y - 1}`, 3) + (ch.fem ? ln(`M${x + 5} ${y - 2}l4 -3`, 2) : '');
  }
  const lid = e.lid || 0, sgn = x < 0 ? 1 : -1;             // lid slants down toward the nose for anger
  const ly1 = y - ry - 1 + lid * .5 * (sgn > 0 ? 0 : 1), ly2 = y - ry - 1 + lid * .5 * (sgn > 0 ? 1 : 0);
  const clip = `<clipPath id="${id}"><path d="M${x - rx - 2} ${ly1}L${x + rx + 2} ${ly2}L${x + rx + 2} ${y + ry + 3}L${x - rx - 2} ${y + ry + 3}Z"/></clipPath>`;
  const ir = (e.small ? 3.2 : 4.6) * Math.max(.75, s), px = x + (e.pupil[0] || 0) * s, py = y + (e.pupil[1] || 0) + .5;
  let o = clip + `<g clip-path="url(#${id})"><ellipse cx="${x}" cy="${y}" rx="${f(rx)}" ry="${f(ry)}" fill="#fffdf8"/>` +
    `<circle cx="${f(px)}" cy="${f(py)}" r="${f(ir)}" fill="${ch.eye}"/><circle cx="${f(px)}" cy="${f(py)}" r="${f(ir * .5)}" fill="#141012"/>` +
    `<circle cx="${f(px - ir * .35)}" cy="${f(py - ir * .4)}" r="${f(ir * .32)}" fill="#fff"/>` + (e.sparkle ? `<circle cx="${f(px + ir * .4)}" cy="${f(py + ir * .3)}" r="${f(ir * .18)}" fill="#fff"/>` : '') + `</g>`;
  o += ln(`M${x - rx - 1} ${f((ly1 + y - ry) / 2 + .5)}Q${x} ${f(Math.min(ly1, ly2) - 3)} ${x + rx + 1} ${f((ly2 + y - ry) / 2 + .5)}`, 3.4);
  o += ln(`M${x - rx * .65} ${f(y + ry + 1.2)}Q${x} ${f(y + ry + 3)} ${x + rx * .65} ${f(y + ry + 1.2)}`, 1.3, mixc(ch.skin, LINE, .5));
  if (ch.fem) o += ln(`M${x + (x < 0 ? -rx : rx)} ${f(y - ry * .6)}l${x < 0 ? -4 : 4} -3`, 2.2);
  return o;
}
function brow(x, y, s, ang, dy, ch, side) {
  const w = 10 * s, a = (x < 0 ? 1 : -1) * ang * Math.PI / 180, t = ch.browW || 3.6;
  const p1 = [x - w * Math.cos(a), y + dy - w * Math.sin(a)], p2 = [x + w * Math.cos(a), y + dy + w * Math.sin(a)];
  if (side) return ln(`M${f(x - 6)} ${f(y + dy + 1)}Q${x} ${f(y + dy - 3)} ${f(x + 6)} ${f(y + dy)}`, t + .6, ch.browC || ch.hair);
  return ln(`M${f(p1[0])} ${f(p1[1])}Q${x} ${f((p1[1] + p2[1]) / 2 - 3)} ${f(p2[0])} ${f(p2[1])}`, t + 1, ch.browC || ch.hair);
}
/* mouths: used by the face and by the mouth chart */
function mouth(type, x, y, s, ch) {
  const w = 9 * s, L = ch.lip, IN = '#5c2330', TE = '#fbf7ee', TO = '#c9606a', o = [];
  const shape = (d, fill = IN) => o.push(flat(d, fill, 2.2));
  switch (type) {
    case 'neutral': o.push(ln(`M${x - w} ${y}Q${x} ${y + 2} ${x + w} ${y}`, 2.6)); break;
    case 'tight': o.push(ln(`M${x - w} ${y + 1}L${x + w} ${y + 1}`, 3)); break;
    case 'smile': shape(`M${x - w * 1.25} ${y - 2}Q${x} ${y + 1} ${x + w * 1.25} ${y - 2}Q${x + w * .9} ${y + 11} ${x} ${y + 12}Q${x - w * .9} ${y + 11} ${x - w * 1.25} ${y - 2}Z`);
      o.push(`<path d="M${x - w} ${y - 1}Q${x} ${y + 2} ${x + w} ${y - 1}L${x + w * .8} ${y + 3}Q${x} ${y + 5} ${x - w * .8} ${y + 3}Z" fill="${TE}"/>`); break;
    case 'grin': shape(`M${x - w * 1.5} ${y - 4}Q${x} ${y} ${x + w * 1.5} ${y - 4}Q${x + w * 1.2} ${y + 14} ${x} ${y + 15}Q${x - w * 1.2} ${y + 14} ${x - w * 1.5} ${y - 4}Z`);
      o.push(`<path d="M${x - w * 1.25} ${y - 2}Q${x} ${y + 2} ${x + w * 1.25} ${y - 2}L${x + w} ${y + 4}Q${x} ${y + 6} ${x - w} ${y + 4}Z" fill="${TE}"/><path d="M${x - w * .6} ${y + 12}Q${x} ${y + 7} ${x + w * .6} ${y + 12}Z" fill="${TO}"/>`); break;
    case 'softsmile': o.push(ln(`M${x - w * 1.1} ${y - 2}Q${x} ${y + 6} ${x + w * 1.1} ${y - 2}`, 2.8)); break;
    case 'smirk': o.push(ln(`M${x - w} ${y + 2}Q${x} ${y + 3} ${x + w * 1.1} ${y - 4}`, 2.8)); o.push(ln(`M${x + w * 1.1} ${y - 4}l2 -1`, 2)); break;
    case 'frown': o.push(ln(`M${x - w} ${y + 4}Q${x} ${y - 3} ${x + w} ${y + 4}`, 2.8)); break;
    case 'worried': o.push(ln(`M${x - w} ${y + 2}Q${x - w * .5} ${y - 1} ${x} ${y + 1}Q${x + w * .5} ${y + 3} ${x + w} ${y}`, 2.6)); break;
    case 'think': o.push(ln(`M${x - w * .5} ${y + 1}Q${x + w * .2} ${y + 3} ${x + w * .9} ${y - 1}`, 2.6)); break;
    case 'o': shape(`M${x} ${y - 6}C${x + 7} ${y - 6} ${x + 7} ${y + 10} ${x} ${y + 10}C${x - 7} ${y + 10} ${x - 7} ${y - 6} ${x} ${y - 6}Z`); break;
    case 'smallO': shape(`M${x + 2} ${y - 3}C${x + 6} ${y - 3} ${x + 6} ${y + 5} ${x + 2} ${y + 5}C${x - 2} ${y + 5} ${x - 2} ${y - 3} ${x + 2} ${y - 3}Z`); break;
    case 'angry': shape(`M${x - w * 1.2} ${y + 2}Q${x} ${y - 4} ${x + w * 1.2} ${y + 2}L${x + w} ${y + 9}Q${x} ${y + 6} ${x - w} ${y + 9}Z`);
      o.push(`<path d="M${x - w} ${y + 1.5}Q${x} ${y - 2.5} ${x + w} ${y + 1.5}L${x + w * .9} ${y + 5}Q${x} ${y + 3} ${x - w * .9} ${y + 5}Z" fill="${TE}"/>`); break;
    case 'shout': shape(`M${x - w * 1.2} ${y - 1}Q${x} ${y - 5} ${x + w * 1.2} ${y - 1}Q${x + w} ${y + 16} ${x} ${y + 17}Q${x - w} ${y + 16} ${x - w * 1.2} ${y - 1}Z`);
      o.push(`<path d="M${x - w} ${y - 1}Q${x} ${y - 4} ${x + w} ${y - 1}L${x + w * .9} ${y + 2}Q${x} ${y} ${x - w * .9} ${y + 2}Z" fill="${TE}"/><path d="M${x - w * .6} ${y + 14}Q${x} ${y + 9} ${x + w * .6} ${y + 14}Z" fill="${TO}"/>`); break;
    /* mouth-chart phonemes */
    case 'A': shape(`M${x - w * 1.2} ${y - 2}Q${x} ${y - 6} ${x + w * 1.2} ${y - 2}Q${x + w} ${y + 16} ${x} ${y + 17}Q${x - w} ${y + 16} ${x - w * 1.2} ${y - 2}Z`);
      o.push(`<path d="M${x - w} ${y - 2}Q${x} ${y - 5} ${x + w} ${y - 2}L${x + w * .8} ${y + 1}Q${x} ${y - 1} ${x - w * .8} ${y + 1}Z" fill="${TE}"/><path d="M${x - w * .7} ${y + 14}Q${x} ${y + 8} ${x + w * .7} ${y + 14}Z" fill="${TO}"/>`); break;
    case 'E': shape(`M${x - w * 1.4} ${y - 1}Q${x} ${y - 4} ${x + w * 1.4} ${y - 1}Q${x + w} ${y + 8} ${x} ${y + 8}Q${x - w} ${y + 8} ${x - w * 1.4} ${y - 1}Z`);
      o.push(`<path d="M${x - w * 1.1} ${y - 1}Q${x} ${y - 3} ${x + w * 1.1} ${y - 1}L${x + w} ${y + 2.5}L${x - w} ${y + 2.5}Z" fill="${TE}"/>`); break;
    case 'O': shape(`M${x} ${y - 7}C${x + 9} ${y - 7} ${x + 9} ${y + 12} ${x} ${y + 12}C${x - 9} ${y + 12} ${x - 9} ${y - 7} ${x} ${y - 7}Z`); break;
    case 'U': shape(`M${x} ${y - 3}C${x + 5} ${y - 3} ${x + 5} ${y + 6} ${x} ${y + 6}C${x - 5} ${y + 6} ${x - 5} ${y - 3} ${x} ${y - 3}Z`); o.push(ln(`M${x - 7} ${y - 4}Q${x} ${y - 8} ${x + 7} ${y - 4}`, 1.6, mixc(L, LINE, .4))); break;
    case 'CDG': shape(`M${x - w * 1.2} ${y - 1}Q${x} ${y - 3} ${x + w * 1.2} ${y - 1}Q${x} ${y + 7} ${x - w * 1.2} ${y - 1}Z`);
      o.push(`<path d="M${x - w} ${y - .5}L${x + w} ${y - .5}L${x + w * .8} ${y + 3}L${x - w * .8} ${y + 3}Z" fill="${TE}"/>`); o.push(ln(`M${x - w * .9} ${y + 1.2}L${x + w * .9} ${y + 1.2}`, 1, '#c9bfb2')); break;
    case 'FV': shape(`M${x - w} ${y - 1}Q${x} ${y - 4} ${x + w} ${y - 1}Q${x} ${y + 6} ${x - w} ${y - 1}Z`);
      o.push(`<path d="M${x - w * .8} ${y - 1}L${x + w * .8} ${y - 1}L${x + w * .7} ${y + 2}L${x - w * .7} ${y + 2}Z" fill="${TE}"/>`); o.push(ln(`M${x - w} ${y + 4}Q${x} ${y + 7} ${x + w} ${y + 4}`, 2.4)); break;
    case 'L': shape(`M${x - w} ${y - 1}Q${x} ${y - 4} ${x + w} ${y - 1}Q${x + w * .8} ${y + 11} ${x} ${y + 11}Q${x - w * .8} ${y + 11} ${x - w} ${y - 1}Z`);
      o.push(`<path d="M${x - w * .8} ${y - 1}Q${x} ${y - 3} ${x + w * .8} ${y - 1}L${x + w * .6} ${y + 2}L${x - w * .6} ${y + 2}Z" fill="${TE}"/><path d="M${x - 4} ${y + 2}Q${x} ${y - 2} ${x + 4} ${y + 2}L${x + 3} ${y + 7}L${x - 3} ${y + 7}Z" fill="${TO}"/>`); break;
    case 'MBP': o.push(ln(`M${x - w} ${y}Q${x} ${y + 1} ${x + w} ${y}`, 3.2)); o.push(ln(`M${x - w * .6} ${y + 5}Q${x} ${y + 7} ${x + w * .6} ${y + 5}`, 1.4, mixc(L, LINE, .4))); break;
    case 'rest': o.push(ln(`M${x - w * .9} ${y}Q${x} ${y + 2.5} ${x + w * .9} ${y}`, 2.4)); break;
  }
  return o.join('');
}
/* ---------- hair ---------- */
function fringePts(type) {
  return {
    side: [[40, -6], [34, -16], [22, -24], [6, -28], [-10, -36], [-26, -42], [-40, -34]],
    sidebang: [[40, -10], [30, -20], [14, -24], [0, -30], [-14, -36], [-30, -38], [-40, -26]],
    part: [[40, -20], [28, -32], [12, -38], [2, -40, 1], [-4, -36], [-20, -40], [-38, -26]],
    messy: [[40, -14], [33, -26, 1], [26, -18, 1], [17, -32, 1], [9, -20, 1], [0, -34, 1], [-8, -22, 1], [-18, -34, 1], [-26, -22, 1], [-34, -30, 1], [-40, -18]],
    curly: [[40, -18], [28, -26], [12, -28], [-4, -28], [-20, -27], [-34, -24], [-40, -16]],
    buzz: [[40, -24], [26, -36], [10, -40], [-10, -40], [-26, -36], [-40, -24]],
    recede: [[40, -26], [30, -36], [18, -34], [6, -40], [-6, -40], [-18, -34], [-30, -36], [-40, -26]],
    center: [[40, -12], [26, -26], [10, -36], [0, -34, 1], [-10, -36], [-26, -26], [-40, -12]],
    swept: [[40, -22], [26, -34], [8, -40], [-10, -40], [-28, -34], [-40, -22]]
  }[type];
}
function hairOuterFront(H) {                 // outer silhouette (front), left-bottom → over top → right-bottom
  const w = 42 + H.width, top = 52 + H.top;
  const pts = []; for (let i = 0; i <= 12; i++) { const a = Math.PI + Math.PI * i / 12; pts.push([Math.cos(a) * w, -10 + Math.sin(a) * (top - 10) * (1 + .0)]); }
  const bot = [[w + H.flare, H.len], [w * .86, H.len + 6]];
  return [[-w * .86, H.len + 6], [-w - H.flare, H.len], ...pts, ...bot];
}
function hairCapFront(H) {                   // the hair drawn over the face (outer + inner hairline)
  const w = 42 + H.width, inner = [];
  const sideIn = Math.min(H.len, H.coverSide ?? -2);
  inner.push([38, sideIn + 4]);
  inner.push(...fringePts(H.fringe));
  inner.push([-38, sideIn + 4]);
  const outer = hairOuterFront(H).filter(p => p[1] < sideIn + 8);
  return [[-w - H.flare * .5, sideIn + 6], ...outer.slice(1, -1), [w + H.flare * .5, sideIn + 6], ...inner];
}
function curlify(d, pts, color, r = 9) { // curly bumps along an outline
  let o = ''; for (let i = 0; i < pts.length; i += 1) o += circ(pts[i][0], pts[i][1], r * (.8 + ((i * 37) % 10) / 25), color, 2.6);
  return o;
}
function hairLayers(ch, view) {             // returns {back, front}
  const H = ch.hairStyle, C = ch.hair, back = [], front = [];
  const q = (x, y) => [x * .92 - 6, y], qf = (x, y) => [x * .82 + 9, y];
  if (view === 'front' || view === 'q') {
    let outer = hairOuterFront(H), cap = hairCapFront(H);
    if (view === 'q') { outer = mapP(outer, q); cap = cap.map((p, i) => { const fn = i >= cap.length - fringePts(H.fringe).length - 2 ? qf : q; const r = fn(p[0], p[1]); return [r[0], r[1], p[2]]; }); }
    if (H.tail === 'pony' && view === 'q') back.push(cel(smooth([[-34, -44], [-50, -30], [-62, 10], [-58, 52], [-46, 78, 1], [-48, 40], [-44, 6], [-30, -30]]), C, {off: [-6, -4]}));
    if (H.tail === 'bun' && view === 'q') back.push(cel(smooth(arcPts(-44, 6, 15, 0, 360, 10).slice(0, -1)), C));
    if (H.curly) back.push(curlify('', outer.filter((p, i) => i % 1 === 0), C, 11));
    back.push(cel(smooth(outer), C, {off: [-8, -5], noLine: !!H.curly}));
    if (H.curly) { front.push(curlify('', cap.slice(0, cap.length - fringePts(H.fringe).length - 2).filter((p, i) => i % 2 === 0), C, 10)); }
    front.push(cel(smooth(cap), C, {off: [-6, -5], noLine: !!H.curly}));
    if (H.curly) { const fp = fringePts(H.fringe).map(p => view === 'q' ? [...qf(p[0], p[1])] : p); front.push(fp.map((p, i) => circ(p[0], p[1] + 4, 8 + (i % 2) * 2, C, 2.4)).join('')); }
    // strand lines
    const strands = H.strands || [[10, -44, 20, -30], [-14, -46, -6, -32], [28, -36, 34, -22]];
    strands.forEach(s => { let a = [s[0], s[1]], b = [s[2], s[3]]; if (view === 'q') { a = q(...a); b = q(...b); } front.push(ln(`M${f(a[0])} ${f(a[1])}Q${f((a[0] + b[0]) / 2 + 4)} ${f((a[1] + b[1]) / 2)} ${f(b[0])} ${f(b[1])}`, 1.8, shadow(C))); });
    if (H.grey) front.push(ln(view === 'q' ? 'M40 -20Q42 -8 40 0' : 'M39 -20Q41 -8 39 0M-39 -20Q-41 -8 -39 0', 5, H.grey));
    return {back: back.join(''), front: front.join('')};
  }
  if (view === 'side') {
    const w = H.width, len = H.len, top = H.top;
    const outer = [[30 + (H.recede || 0), -36], ...arcPts(-6, -10, 42 + w, -60, -180, 9).map(p => [p[0], p[1] - (top * Math.sin(-Math.atan2(p[1] + 10, p[0] + 6)) > 0 ? top * .6 : 0)]),
      [-48 - w, len * .4], [-42 - w * .6, len], [-24, len + 4], [-12, Math.min(len, 6)], [-14, -8], [2, -14], [10, -6], [16, -18], [22, -28]];
    if (H.tail === 'pony') back.push(cel(smooth([[-36, -40], [-56, -34], [-70, -6], [-66, 36], [-56, 74, 1], [-58, 30], [-52, -4], [-38, -22]]), C, {off: [-6, -4]}));
    if (H.tail === 'bun') back.push(cel(smooth(arcPts(-50, 6, 15, 0, 360, 10).slice(0, -1)), C));
    if (H.curly) front.push(curlify('', outer.slice(1, 10), C, 11));
    front.push(cel(smooth(outer), C, {off: [-6, -5], noLine: !!H.curly}));
    if (H.tail === 'pony') front.push(flat(rectP(-44, -38, 10, 14, 3), H.tie || '#2b2b2b', 2));
    if (H.tail === 'bun') front.push(ln('M-40 -2Q-44 6 -40 14', 3, H.tie || '#2b2b2b'));
    front.push(ln('M4 -40Q-14 -34 -30 -14', 1.8, shadow(C)) + ln('M-6 -50Q-26 -42 -38 -22', 1.8, shadow(C)));
    if (H.grey) front.push(ln('M4 -12Q-2 -20 4 -26', 5, H.grey));
    return {back: back.join(''), front: front.join('')};
  }
  // back view: one big mass
  const outer = hairOuterFront(H), w = 42 + H.width;
  const nape = H.len < 10 ? [[w * .8, 18], [w * .4, 28], [0, 30], [-w * .4, 28], [-w * .8, 18]] : [[w * .86, H.len + 6], [0, H.len + 10], [-w * .86, H.len + 6]];
  const shape = [...outer.slice(1, -1), ...(H.len < 10 ? nape : [[w + H.flare, H.len], ...nape, [-w - H.flare, H.len]])];
  if (H.curly) front.push(curlify('', shape, C, 11));
  front.push(cel(smooth(shape), C, {off: [-8, -6], noLine: !!H.curly}));
  if (H.tail === 'pony') front.push(cel(smooth([[-10, -40], [10, -40], [12, 0], [6, 50], [0, 80, 1], [-6, 50], [-12, 0]]), C) + flat(rectP(-9, -44, 18, 10, 3), H.tie || '#2b2b2b', 2));
  if (H.tail === 'bun') front.push(cel(smooth(arcPts(0, 8, 17, 0, 360, 10).slice(0, -1)), C) + ln('M-14 -6Q0 -10 14 -6', 3, H.tie || '#2b2b2b'));
  front.push(ln('M0 -58Q4 -20 0 10', 1.8, shadow(C)) + ln('M-24 -48Q-28 -16 -24 14', 1.8, shadow(C)) + ln('M24 -48Q28 -16 24 14', 1.8, shadow(C)));
  if (H.grey) front.push(ln('M-40 -16Q-42 0 -38 12M40 -16Q42 0 38 12', 6, H.grey));
  return {back: '', front: front.join('')};
}
/* ---------- full head ---------- */
function head(ch, view, exprName = 'neutral') {
  const e = EXPR[exprName], o = [], skin = ch.skin, hair = hairLayers(ch, view);
  o.push(hair.back);
  if (view === 'front') o.push(cel(smooth([[-44, -6], [-49, -2], [-50, 8], [-46, 14], [-41, 12]]), skin, {off: [-2, -2]}), cel(smooth([[44, -6], [49, -2], [50, 8], [46, 14], [41, 12]]), skin, {off: [-2, -2]}));
  o.push(cel(headOutline(view, ch), skin, {off: view === 'back' ? [-8, -6] : [-9, -6]}));
  if (view !== 'back') {
    const F = FACE[view], side = view === 'side';
    if (view === 'q') o.push(cel(smooth([[-34, -6], [-40, -2], [-41, 8], [-37, 14], [-32, 12], [-30, 2]]), skin, {off: [-2, -2]}));
    if (side) o.push(cel(smooth([[-8, -8], [-2, -10], [2, -2], [0, 10], [-6, 14], [-10, 6]]), skin, {off: [-2, -2]}), ln('M-5 -4Q-1 2 -4 8', 1.6));
    if (e.blush) F.eyes.forEach(p => o.push(`<ellipse cx="${p[0]}" cy="${p[1] + 13}" rx="${8 * p[2]}" ry="3.5" fill="#e8838a" opacity=".35"/>`));
    if (ch.freckles && view !== 'side') F.eyes.forEach(p => [[-4, 14], [0, 16], [4, 14]].forEach(d => o.push(`<circle cx="${p[0] + d[0] * p[2]}" cy="${p[1] + d[1]}" r="1.1" fill="${shadow(skin)}"/>`)));
    if (ch.beard) o.push(beard(ch, view));
    if (ch.stubble && !ch.beard) o.push(`<path d="${view === 'front' ? 'M-30 24Q-20 44 0 47Q20 44 30 24Q20 32 0 34Q-20 32 -30 24Z' : view === 'q' ? 'M-20 26Q-6 44 13 46Q30 40 36 26Q24 34 10 34Q-6 34 -20 26Z' : 'M10 26Q20 40 33 42L32 30Q22 32 10 26Z'}" fill="${ch.hair}" opacity=".22"/>`);
    F.eyes.forEach(p => o.push(eye(p[0], p[1], p[2], e, ch, side)));
    F.brows.forEach((p, i) => o.push(brow(p[0], p[1], p[2], e.brow[F.brows.length === 2 ? i : 1], e.browY, ch, side)));
    if (F.nose) o.push(view === 'front' ? ln('M1 8Q4 15 3 18Q0 20 -3 18', 2, mixc(skin, LINE, .55)) : ln('M33 4Q38 13 37 17Q33 19 29 17', 2.2, mixc(skin, LINE, .55)));
    const m = F.mouth; o.push(mouth(e.mouth, m[0], m[1], m[2], ch));
    if (ch.glasses) o.push(glasses(ch, view));
    if (ch.mole && view === 'front') o.push(`<circle cx="${ch.mole[0]}" cy="${ch.mole[1]}" r="1.6" fill="${LINE}"/>`);
    if (ch.lines && view === 'front') o.push(ln('M-14 -26Q0 -29 14 -26M-10 -20Q0 -22 10 -20', 1.4, mixc(skin, LINE, .45)) + ln('M-31 6Q-29 10 -31 13M31 6Q29 10 31 13', 1.3, mixc(skin, LINE, .45)));
    if (ch.lines && view === 'q') o.push(ln('M0 -26Q12 -29 26 -26', 1.4, mixc(skin, LINE, .45)));
    if (ch.scar && view !== 'side') o.push(ln(view === 'front' ? 'M22 -20L28 -8' : 'M30 -20L36 -8', 2, mixc(skin, '#8a4a4a', .5)));
  }
  o.push(hair.front);
  if (ch.earpiece && view !== 'front') o.push(view === 'side' ? flat('M-6 0Q-2 -2 0 4Q-2 10 -6 8Z', '#1d1d22', 2) + ln('M-6 8Q-10 30 -6 48', 2, '#1d1d22') : view === 'back' ? flat('M42 -2Q48 0 46 8Q42 10 40 6Z', '#1d1d22', 2) + ln('M44 8Q48 30 40 46', 2, '#1d1d22') : flat('M-36 -2Q-31 0 -32 8Q-36 10 -38 6Z', '#1d1d22', 2));
  if (ch.earpiece && view === 'front') o.push(flat('M-44 0Q-40 -2 -40 4Q-41 10 -45 8Z', '#1d1d22', 2) + ln('M-44 8Q-46 30 -38 48', 2, '#1d1d22'));
  return o.join('');
}
function beard(ch, view) {
  const c = ch.beardC || ch.hair;
  if (view === 'front') return cel(smooth([[-42, -4], [-41, 16], [-32, 38], [-14, 54], [0, 57], [14, 54], [32, 38], [41, 16], [42, -4], [37, 2], [33, 14], [22, 21], [10, 22], [0, 20, 1], [-10, 22], [-22, 21], [-33, 14], [-37, 2]]), c, {off: [-4, -4]}) +
    ln('M-14 22Q0 17 14 22', 4, shadow(c));
  if (view === 'q') return cel(smooth([[-34, 0], [-30, 22], [-16, 40], [4, 52], [16, 52], [32, 42], [42, 22], [43, 6], [38, 12], [32, 18], [22, 22], [14, 21, 1], [6, 22], [-6, 20], [-24, 12]]), c, {off: [-4, -4]});
  return cel(smooth([[-8, 4], [0, 26], [14, 42], [30, 50], [38, 40], [38, 28], [34, 24], [36, 18], [30, 20], [20, 22], [8, 12]]), c, {off: [-4, -4]});
}
function glasses(ch, view) {
  const c = ch.glassesC || '#2a2a30', lens = 'rgba(200,230,255,.18)';
  if (view === 'front') return [-16, 16].map(x => flat(rectP(x - 12, -6, 24, 17, 6), lens, 3, c)).join('') + ln('M-4 0Q0 -3 4 0', 3, c) + ln('M-28 -2L-42 -4M28 -2L42 -4', 3, c);
  if (view === 'q') return flat(rectP(-13, -6, 16, 16, 5), lens, 3, c) + flat(rectP(13, -6, 23, 17, 6), lens, 3, c) + ln('M3 0Q8 -3 13 0', 3, c) + ln('M-13 -2L-34 -3', 3, c);
  return flat('M22 -6L33 -6L33 9L23 9Z', lens, 3, c) + ln('M23 -2L-6 -2', 3, c);
}

/* =====================================================================
   BODY  (figure coords: feet at y=0, up is negative)
   ===================================================================== */
function sk(ch) { const b = ch.build; return {sw: b.sw * 1.25, ww: b.ww * 1.22, hw: b.hw * 1.2, arm: b.arm * 1.32, leg: b.leg * 1.32}; }
function shoe(ch, x, view, far) {
  const c = far ? shadow(ch.shoes) : ch.shoes, sole = ch.sole || mixc(ch.shoes, '#000', .45);
  if (view === 'side') return cel(smooth([[x - 16, -38], [x + 8, -36], [x + 28, -18], [x + 42, -8], [x + 42, 0, 1], [x - 18, 0, 1], [x - 20, -16]]), c) + flat(`M${x - 18} -5L${x + 42} -5L${x + 42} 0L${x - 18} 0Z`, sole, 2.5);
  if (view === 'q') return cel(smooth([[x - 14, -38], [x + 14, -38], [x + 26, -14], [x + 28, 0, 1], [x - 16, 0, 1], [x - 20, -14]]), c) + flat(`M${x - 16} -5L${x + 28} -5L${x + 28} 0L${x - 16} 0Z`, sole, 2.5);
  return cel(smooth([[x - 15, -38], [x + 15, -38], [x + 20, -12], [x + 18, 0, 1], [x - 18, 0, 1], [x - 20, -12]]), c) + flat(`M${x - 18} -5L${x + 18} -5L${x + 18} 0L${x - 18} 0Z`, sole, 2.5);
}
function handShape(ch, at, dir, s = 1, far) {        // relaxed hand hanging at side; dir: 1 = right side
  const [x, y] = at, c = far ? shadow(ch.skinHand || ch.skin) : (ch.skinHand || ch.skin);
  const p = smooth([[x - 10 * s, y - 2], [x + 10 * s, y - 2], [x + 12 * s, y + 20], [x + 8 * s, y + 40], [x, y + 44], [x - 8 * s, y + 40], [x - 12 * s, y + 20]]);
  const th = smooth([[x - dir * 8 * s, y + 6], [x - dir * 16 * s, y + 18], [x - dir * 14 * s, y + 30], [x - dir * 8 * s, y + 22]]);
  return cel(th, c, {off: [-2, -2], sw: 2.5}) + cel(p, c, {off: [-4, -3], sw: 2.5}) + ln(`M${x - 4 * s} ${y + 26}L${x - 4 * s} ${y + 38}M${x + 3 * s} ${y + 26}L${x + 3 * s} ${y + 39}`, 1.4, mixc(c, LINE, .5));
}
function torsoPts(ch, view) {
  const {sw, ww, hw} = sk(ch), hem = ch.hem ?? -350;
  if (view === 'front' || view === 'back') return sym([[14, -584], [sw - 8, -575], [sw, -556], [sw - 9, -500], [ww, -440], [hw + 4, -380], [hw + 3, hem + 2, 1]]).map((p, i, a) => p);
  if (view === 'q') return [[-12, -584], [-(sw * .72) + 6, -574], [-(sw * .72), -556], [-(sw * .72) + 8, -500], [-ww * .74, -440], [-hw * .76 - 2, -380], [-hw * .76 - 2, hem + 2, 1], [hw * .92 + 6, hem + 2, 1], [hw * .92 + 6, -380], [ww * .92 + 6, -440], [sw * .92 - 2, -500], [sw * .92 + 6, -556], [sw * .92, -575], [16, -584]];
  const bust = ch.fem ? [[30, -540], [34, -515], [27, -488]] : [[30, -540], [32, -510], [27, -480]];
  return [[-12, -586], [-24, -568], [-29, -524], [-25, -460], [-29, -390], [-28, hem + 2, 1], [28, hem + 2, 1], [27, -400], [24, -452], ...bust.reverse(), [26, -566], [12, -586]].map(p => p);
}
function figure(ch, view) {
  const {sw, ww, hw, arm, leg} = sk(ch), o = [], J = ch.jacket, P = ch.pants, IN = ch.inner;
  const scl = ch.scale || 1;
  /* legs */
  const legs = view === 'side' ? [[-6, 1], [4, 0]] : view === 'q' ? [[-hw * .36, 1], [hw * .5, 0]] : [[-hw * .5, 0], [hw * .5, 0]];
  const back = view === 'back';
  legs.forEach(([x, far]) => {
    const kx = x + (view === 'side' ? 5 : 0), c = far ? shadow(P) : P;
    o.push(cel(limb([x, -372], [kx, -190], leg, leg * .74), c, {off: [-6, -3]}));
    o.push(cel(limb([kx, -190], [x, -36], leg * .74, leg * .56), c, {off: [-5, -3]}));
    if (ch.pantsStyle === 'cargo' && !far) o.push(flat(rectP(x + (view === 'side' ? -10 : x < 0 ? -leg - 1 : leg - 15), -300, 16, 34, 3), shadow(P), 2));
    if (ch.pantsStyle === 'jeans' && !far && !back) o.push(ln(`M${x + leg * .3} -362L${x + leg * .25} -60`, 1.4, light(P), 'stroke-dasharray="4 4"'));
    if (ch.boots) o.push(cel(limb([x, -86], [x, -36], leg * .64, leg * .62), far ? shadow(ch.shoes) : ch.shoes, {off: [-4, -2]}));
    o.push(shoe(ch, x - (view === 'side' ? 6 : 0), view, far));
  });
  /* pelvis */
  if (view === 'side') o.push(cel(smooth([[-28, -400], [26, -400], [26, -350], [10, -335], [-26, -345]]), P, {off: [-6, -4]}));
  else o.push(cel(smooth(view === 'q' ? [[-hw * .78, -398], [hw * .94 + 6, -398], [hw * .94 + 8, -362], [hw * .3, -330, 1], [-hw * .1, -338], [-hw * .8, -360]] : [[-hw - 2, -398], [hw + 2, -398], [hw + 4, -362], [6, -334, 1], [-6, -334, 1], [-hw - 4, -362]]), P, {off: [-7, -4]}));
  /* far arm (behind body) */
  const armDef = side => {
    // returns shoulder, elbow, wrist for a side (1 right, -1 left)
    if (view === 'side') return [[-2, -558], [2, -448], [10, -345]];
    const k = view === 'q' ? (side > 0 ? .92 : .72) : 1, sh = side * (sw * k - 10) + (view === 'q' ? (side > 0 ? 8 : 2) : 0);
    return [[sh, -558], [sh + side * 14, -448], [sh + side * 18, -344]];
  };
  const drawArm = (side, far) => {
    const [s, e, w] = armDef(side), c = far ? shadow(J) : J;
    let a = cel(limb(s, e, arm, arm * .82), c, {off: [-5, -3]}) + cel(limb(e, w, arm * .82, arm * .72), c, {off: [-5, -3]});
    if (ch.cuff) { const cw = lerpP(e, w, .82); a += cel(limb(cw, [w[0], w[1] + 4], arm * .78, arm * .78), far ? shadow(ch.cuff) : ch.cuff, {off: [-3, -2], sw: 2.5}); }
    if (ch.rolled) { const cw = lerpP(e, w, .25); a = cel(limb(s, e, arm, arm * .82), c, {off: [-5, -3]}) + cel(limb(e, w, arm * .7, arm * .6), far ? shadow(ch.skin) : ch.skin, {off: [-4, -3]}) + cel(limb(lerpP(e, cw, -.2), cw, arm * .92, arm * .92), c, {off: [-3, -2]}); }
    if (ch.gloves) a += cel(limb([w[0], w[1] - 6], [w[0], w[1] + 4], arm * .7, arm * .7), ch.gloves, {sw: 2.5});
    a += handShape(ch, [w[0], w[1] + 2], side, 1, far);
    if (ch.watch && side === (view === 'back' ? 1 : -1) && view === 'front') a += flat(rectP(w[0] - 9, w[1] - 14, 18, 9, 2), ch.watch, 2);
    return a;
  };
  if (view === 'q') o.push(drawArm(-1, true));
  /* hood / back pack behind torso */
  if (ch.top === 'hoodie' && view !== 'back') o.push(cel(view === 'side' ? smooth([[-14, -600], [-36, -596], [-46, -566], [-34, -548], [-10, -570]]) : smooth([[-34, -566], [-30, -604], [0, -614], [30, -604], [34, -566], [0, -578]]), shadow(J)));
  if (ch.pack && view !== 'back') o.push(cel(view === 'side' ? smooth([[-26, -560], [-62, -556], [-70, -420], [-60, -390], [-28, -396]]) : smooth([[-sw + 4, -560], [sw - 4, -560], [sw - 2, -420], [-sw + 2, -420]]), ch.pack, {off: [-6, -4]}));
  /* torso */
  o.push(cel(smooth(torsoPts(ch, view)), J, {off: [-10, -6]}));
  o.push(torsoDetails(ch, view));
  /* belt-level accessories */
  o.push(beltLayer(ch, view));
  /* near arms */
  if (view === 'front' || view === 'back') { o.push(drawArm(-1, false), drawArm(1, false)); }
  else o.push(drawArm(1, false));
  /* neck + collar + head */
  const neck = view === 'side' ? smooth([[-12, -620], [12, -620], [14, -576], [-12, -576]]) : smooth([[-12, -615], [12, -615], [13, -576], [-13, -576]]);
  o.push(collarLayer(ch, view, 'under'));
  o.push(cel(neck, ch.skin, {off: [-4, -3]}));
  o.push(collarLayer(ch, view, 'over'));
  o.push(g(head(ch, view, 'neutral'), `translate(0 ${HEAD_Y})`));
  o.push(neckAcc(ch, view));
  return g(o.join(''), scl !== 1 ? `scale(${scl})` : '');
}
/* ---------- outfit layers ---------- */
function collarLayer(ch, view, layer) {
  const J = ch.jacket, o = [];
  const c = ch.collar;
  if (layer === 'under') {
    if (view === 'back') { if (c === 'rib' || c === 'mandarin') o.push(cel(smooth([[-26, -584], [26, -584], [22, -600], [-22, -600]]), c === 'rib' ? ch.trim || shadow(J) : J)); return o.join(''); }
    if (ch.inner && view !== 'side' && ch.innerNeck) o.push(cel(smooth(view === 'q' ? [[-8, -600], [24, -600], [26, -578], [-10, -578]] : [[-16, -602], [16, -602], [17, -578], [-17, -578]]), ch.inner, {off: [-3, -2]}));
    return o.join('');
  }
  if (view === 'back') { if (ch.top === 'hoodie') o.push(cel(smooth([[-36, -572], [-32, -610], [0, -620], [32, -610], [36, -572], [0, -556]]), J) + ln('M0 -618L0 -560', 2, shadow(J))); return o.join(''); }
  const dx = view === 'q' ? 9 : 0;
  if (c === 'lapel' && view !== 'side') o.push(cel(smooth([[-16 + dx, -586], [-30 + dx * .6, -578], [-18 + dx, -520], [-4 + dx, -470, 1]]), J, {off: [-3, -2]}) + cel(smooth([[16 + dx, -586], [32 + dx, -578], [20 + dx, -520], [4 + dx, -470, 1]]), J, {off: [-3, -2]}));
  if (c === 'rib') o.push(cel(view === 'side' ? smooth([[-14, -588], [14, -592], [16, -580], [-14, -576]]) : smooth([[-24 + dx, -584], [24 + dx, -584], [20 + dx, -598], [-20 + dx, -598]]), ch.trim || shadow(J), {off: [-2, -2], sw: 2.5}));
  if (c === 'shirt' && view !== 'side') o.push(cel(smooth([[-2 + dx, -580], [-24 + dx, -596], [-28 + dx, -572], [-10 + dx, -560, 1]]), ch.collarC || J, {off: [-2, -2]}) + cel(smooth([[2 + dx, -580], [24 + dx, -596], [28 + dx, -572], [10 + dx, -560, 1]]), ch.collarC || J, {off: [-2, -2]}));
  if (c === 'mandarin') o.push(cel(view === 'side' ? smooth([[-14, -596], [16, -600], [16, -580], [-14, -578]]) : smooth([[-22 + dx, -580], [22 + dx, -580], [20 + dx, -600], [-20 + dx, -600]]), J, {off: [-2, -2]}));
  if (ch.top === 'hoodie' && view !== 'side') o.push(ln(`M${-8 + dx} -578L${-10 + dx} -520M${8 + dx} -578L${10 + dx} -526`, 2.4, ch.trim || '#e8e8e8') + circ(-10 + dx, -518, 2.6, ch.trim || '#e8e8e8', 1.5) + circ(10 + dx, -524, 2.6, ch.trim || '#e8e8e8', 1.5));
  return o.join('');
}
function torsoDetails(ch, view) {
  const J = ch.jacket, sh = shadow(J), {sw, ww, hw} = sk(ch), o = [], hem = ch.hem ?? -350;
  const dx = view === 'q' ? 9 : 0;
  if (view === 'back') {
    o.push(ln(`M0 -580L0 ${hem + 4}`, 1.6, sh));
    if (ch.top === 'flight') o.push(flat(rectP(-34, -470, 68, 26, 4), ch.trim, 2) + flat(rectP(-hw - 3, hem - 22, (hw + 3) * 2, 22, 3), ch.trim, 2.5));
    if (ch.backText) o.push(flat(rectP(-48, -540, 96, 30, 3), ch.backTextBg || '#e9e4d4', 2) + txt(ch.backText, 0, -518, 18, ch.backTextC || LINE, {a: 'middle', w: 800, font: 'Oswald, Arial Narrow, sans-serif', ls: 2}));
    if (ch.top === 'hoodie') o.push(flat(rectP(-hw - 3, hem - 18, (hw + 3) * 2, 18, 3), sh, 2.5));
    if (ch.pack) o.push(cel(smooth([[-sw + 6, -556], [sw - 6, -556], [sw - 2, -424], [-sw + 2, -424]]), ch.pack, {off: [-8, -5]}) + flat(rectP(-sw + 16, -470, (sw - 16) * 2, 40, 6), shadow(ch.pack), 2) + ln(`M${-sw + 14} -520L${sw - 14} -520`, 3, mixc(ch.pack, '#000', .4)));
    if (ch.top === 'uniform') o.push(ln('M-30 -560Q0 -548 30 -560', 2, sh));
    return o.join('');
  }
  if (view === 'side') {
    if (ch.top === 'hoodie') o.push(flat('M-22 -396Q4 -404 20 -398L20 -360L-22 -356Z', sh, 2));
    if (ch.top === 'flight') o.push(flat(rectP(-28, hem - 20, 56, 20, 3), ch.trim, 2.5) + circ(-2, -500, 9, ch.patch || '#d8c27a', 2));
    if (ch.top === 'uniform') o.push(flat(rectP(-20, -580, 30, 8, 2), shadow(J), 2) + flat(rectP(6, -526, 18, 20, 3), ch.badge || '#c9a54a', 2));
    if (ch.pockets) o.push(flat(rectP(6, -500, 18, 22, 3), sh, 2) + flat(rectP(-12, -420, 26, 30, 3), sh, 2));
    if (ch.pack) o.push(ln('M14 -578Q6 -500 2 -420', 7, shadow(ch.pack)));
    return o.join('');
  }
  const open = ch.open;
  if (open) {
    const innerPts = view === 'q' ? [[-6 + dx, -584], [22 + dx, -584], [18 + dx, -470], [14 + dx, hem + 4], [-4 + dx, hem + 4], [-8 + dx, -470]] : [[-16, -584], [16, -584], [14, -470], [12, hem + 4], [-12, hem + 4], [-14, -470]];
    o.push(cel(smooth(innerPts), ch.inner, {off: [-4, -3]}));
    if (ch.innerPrint) o.push(ch.innerPrint(dx));
    o.push(ln(`M${-14 + dx} -560L${-12 + dx} ${hem + 4}`, 2.5) + ln(`M${14 + dx + (view === 'q' ? 8 : 0)} -560L${12 + dx + (view === 'q' ? 4 : 0)} ${hem + 4}`, 2.5));
  } else if (ch.top !== 'hoodie') {
    o.push(ln(`M${dx} -582L${dx} ${hem + 3}`, 2.2, sh));
    if (ch.top === 'uniform') for (let y = -560; y > hem + 20; y -= 44) o.push(circ(dx + 6, y, 3.4, ch.button || '#9a9a9a', 1.5));
    else o.push(flat(rectP(dx - 3, -584, 6, 12, 2), '#c7c7c7', 1.5));
  }
  if (ch.top === 'hoodie') o.push(cel(smooth([[-hw * .62 + dx, -440], [hw * .62 + dx, -440], [hw * .8 + dx, -386], [-hw * .8 + dx, -386]]), J, {off: [-3, -3]}) + flat(rectP(-hw - 3 + dx * .5, hem - 18, (hw + 3) * 2 + (view === 'q' ? 10 : 0), 18, 3), sh, 2.5));
  if (ch.top === 'flight' || ch.top === 'bomber') o.push(flat(rectP(-hw - 4 + dx * .4, hem - 20, (hw + 4) * 2 + (view === 'q' ? 10 : 0), 20, 3), ch.trim || sh, 2.5));
  if (ch.pockets) {
    const px = view === 'q' ? [-22 + dx * .5, 40 + dx] : [-38, 38];
    px.forEach((x, i) => o.push(cel(rectP(x - 16, -520, 32, 34, 3), J, {off: [-2, -2], sw: 2.2}) + ln(`M${x - 16} -510L${x + 16} -510`, 2, sh)));
    if (ch.hipPockets) px.forEach(x => o.push(flat(rectP(x - 18, -418, 36, 38, 3), sh, 2.2)));
  }
  if (ch.top === 'flight') {
    const L = view === 'q' ? [-18 + dx * .4, -500] : [-38, -500], R = view === 'q' ? [44 + dx, -506] : [38, -506];
    o.push(circ(L[0], L[1], 15, ch.patch || '#d8c27a', 2.4) + circ(L[0], L[1], 9, '#24345e', 1.6) + `<path d="M${L[0] - 6} ${L[1] + 3}L${L[0]} ${L[1] - 7}L${L[0] + 6} ${L[1] + 3}Z" fill="#f3efe4"/>`);
    o.push(flat(rectP(R[0] - 18, R[1] - 8, 36, 16, 2), '#f3efe4', 2) + txt(ch.nameTag || '', R[0], R[1] + 4, 9, LINE, {a: 'middle', w: 700}));
    if (ch.sleevePatch) o.push(flat(rectP(view === 'q' ? sw * .92 + 6 : sw + 2, -540, 14, 18, 2), ch.sleevePatch, 2));
  }
  if (ch.top === 'uniform') {
    o.push(flat(rectP((view === 'q' ? 30 : 26) + dx * .3, -530, 22, 26, 4), ch.badge, 2) + `<path d="M${37 + (view === 'q' ? 4 : 0) + dx * .3} -524l4 7h-8z" fill="${shadow(ch.badge)}"/>`);
    o.push(flat(rectP(-sw + 6 + dx * .3, -582, 34, 9, 2), shadow(J), 2) + flat(rectP(sw - 40 + dx, -582, 34, 9, 2), shadow(J), 2));
    o.push(flat(rectP(-44 + dx * .3, -528, 30, 9, 2), '#d9d3c3', 1.6) + txt('SECURITY', -29 + dx * .3, -521, 6.5, LINE, {a: 'middle', w: 800}));
  }
  if (ch.lanyard && view !== 'side') o.push(ln(`M${-12 + dx} -582L${-2 + dx} -470M${12 + dx} -582L${2 + dx} -470`, 3, ch.lanyard) + flat(rectP(-14 + dx, -470, 28, 36, 3), '#f3f6f8', 2) + flat(rectP(-9 + dx, -464, 18, 12, 2), ch.lanyard, 1.5) + ln(`M${-9 + dx} -444h18M${-9 + dx} -438h12`, 1.4, '#9aa'));
  if (ch.strap && view !== 'side') o.push(ln(view === 'q' ? `M${sw * .9} -576L${-hw * .6} -380` : `M${sw - 12} -578L${-hw + 4} -380`, 8, ch.strap) + ln(view === 'q' ? `M${sw * .9} -576L${-hw * .6} -380` : `M${sw - 12} -578L${-hw + 4} -380`, 1.4, light(ch.strap), 'stroke-dasharray="3 5"'));
  if (ch.pack && view !== 'side') o.push(ln(`M${-sw + 16 + dx * .3} -574Q${-sw + 18} -500 ${-sw + 22 + dx * .3} -430M${sw - 16 + dx} -574Q${sw - 18} -500 ${sw - 22 + dx} -430`, 8, shadow(ch.pack)) + flat(rectP(-sw + 14 + dx * .3, -520, 14, 22, 3), '#1f2a1f', 1.8));
  return o.join('');
}
function beltLayer(ch, view) {
  const o = [], {hw} = sk(ch);
  if (!ch.belt) return '';
  const y = -400, B = ch.belt;
  if (view === 'side') o.push(flat(rectP(-30, y - 4, 58, 13, 2), B.c, 2.2));
  else o.push(flat(rectP(view === 'q' ? -hw * .8 - 2 : -hw - 3, y - 4, view === 'q' ? hw * 1.74 + 10 : hw * 2 + 6, 13, 2), B.c, 2.2) + (view !== 'back' ? flat(rectP((view === 'q' ? 9 : 0) - 8, y - 6, 16, 17, 2), B.buckle || '#c9c2ae', 2) : ''));
  if (B.pouches) {
    const xs = view === 'side' ? [-14, 12] : view === 'q' ? [-hw * .6, hw * .7] : view === 'back' ? [-hw * .6, hw * .6] : [-hw * .7, hw * .7];
    xs.forEach((x, i) => o.push(cel(rectP(x - 13, y + 6, 26, 34, 4), B.pouch || '#7a5332', {off: [-3, -2], sw: 2.2}) + ln(`M${x - 13} ${y + 16}H${x + 13}`, 1.8, shadow(B.pouch || '#7a5332'))));
    if (B.tools && view !== 'back') { const x = xs[1]; o.push(ln(`M${x + 4} ${y + 6}L${x + 10} ${y - 18}`, 4, '#8b9096') + circ(x + 11, y - 21, 5, 'none', 3, '#8b9096') + ln(`M${x - 6} ${y + 6}L${x - 9} ${y - 14}`, 4, '#d4a42a') + flat(rectP(x - 12, y - 20, 6, 8, 1), '#c43f2f', 1.5)); }
  }
  if (B.hammer && view !== 'back') { const x = view === 'side' ? 18 : view === 'q' ? hw * .8 : hw * .72; o.push(ln(`M${x} ${y + 8}L${x + 2} ${y + 70}`, 6, '#7c5b3b') + flat(rectP(x - 12, y + 2, 26, 10, 2), '#8e949c', 2)); }
  if (B.radio && view !== 'back') { const x = view === 'side' ? -16 : view === 'q' ? -hw * .55 : -hw * .7; o.push(flat(rectP(x - 9, y + 6, 18, 30, 3), '#1c1c20', 2) + ln(`M${x + 5} ${y + 6}L${x + 5} ${y - 12}`, 3, '#1c1c20')); }
  if (B.torch && view !== 'back') { const x = view === 'side' ? 8 : view === 'q' ? hw * .7 : hw * .7; o.push(flat(rectP(x - 5, y + 6, 10, 34, 3), '#3a3a40', 2)); }
  return o.join('');
}
function neckAcc(ch, view) {
  const o = [];
  if (ch.stethoscope && view !== 'back') {
    const c = ch.stethoscope;
    if (view === 'side') o.push(ln('M-10 -584Q4 -560 16 -540', 4, c));
    else { const dx = view === 'q' ? 9 : 0; o.push(ln(`M${-22 + dx} -588Q${-30 + dx} -540 ${-18 + dx} -500M${22 + dx} -588Q${32 + dx} -540 ${18 + dx} -508`, 4, c) + circ(18 + dx, -500, 7, '#c8ccd2', 2.2) + ln(`M${-18 + dx} -500L${-16 + dx} -490`, 3, '#c8ccd2')); }
  }
  if (ch.headphones && view !== 'back') {
    const c = ch.headphones;
    if (view === 'side') o.push(ln('M-20 -592Q0 -560 22 -592', 6, c) + ell(-2, -574, 13, 15, c, 2.5));
    else { const dx = view === 'q' ? 8 : 0; o.push(ln(`M${-30 + dx} -584Q${dx} -556 ${30 + dx} -584`, 6, c) + ell(-30 + dx, -584, 12, 15, c, 2.5, -10) + ell(32 + dx, -584, 12, 15, c, 2.5, 10) + ell(32 + dx, -584, 6, 8, ch.accent || '#39d0ff', 1.5, 10)); }
  }
  if (ch.headphones && view === 'back') o.push(ln('M-30 -590Q0 -604 30 -590', 6, ch.headphones));
  if (ch.camera && view !== 'back') {
    const hw = sk(ch).hw, pos = view === 'side' ? [10, -420] : view === 'q' ? [-hw * .55, -404] : [-sk(ch).hw + 6, -392];
    o.push(cameraIcon(pos[0], pos[1], .8));
  }
  if (ch.loupe && view !== 'back') { const dx = view === 'q' ? 9 : 0; if (view !== 'side') o.push(ln(`M${-10 + dx} -582Q${dx} -520 ${dx + 2} -506`, 1.6, '#3a3a3a') + circ(dx + 2, -500, 7, '#c9cdd2', 2) + circ(dx + 2, -500, 4, '#9fd3e6', 1)); }
  if (ch.dogtag && view === 'front') o.push(ln('M-10 -584Q0 -556 10 -584', 1.4, '#9a9a9a') + flat(rectP(-5, -560, 10, 14, 3), '#b9bcc0', 1.5));
  if (ch.rope && view !== 'back') { const dx = view === 'q' ? 9 : 0; if (view !== 'side') o.push(`<ellipse cx="${-sk(ch).sw + 30 + dx * .4}" cy="-536" rx="20" ry="30" fill="none" stroke="#b8925a" stroke-width="6" transform="rotate(-25 ${-sk(ch).sw + 30} -536)"/>`); }
  return o.join('');
}
function collarBust(ch) {
  const J = ch.jacket;
  return cel(smooth([[-70, 120], [-60, 84], [-24, 70], [0, 76], [24, 70], [60, 84], [70, 120]]), J, {off: [-6, -4]}) +
    (ch.inner ? cel(smooth([[-16, 70], [16, 70], [12, 120], [-12, 120]]), ch.inner, {off: [-3, -2]}) : '') +
    (ch.top === 'hoodie' ? cel(smooth([[-42, 84], [-36, 62], [0, 58], [36, 62], [42, 84], [0, 74]]), shadow(J)) : '');
}
function cameraIcon(x, y, s) {
  return g(cel(rectP(-30, -18, 60, 38, 6), '#2f3237', {off: [-3, -3]}) + flat(rectP(-20, -26, 20, 10, 2), '#2f3237', 2) + circ(4, 2, 14, '#4a4f57', 2.5) + circ(4, 2, 8, '#1a2a3a', 2) + circ(1, -1, 2.5, '#9fd3ff', 0) + flat(rectP(18, -14, 8, 5, 1), '#c43f2f', 1.2), `translate(${x} ${y}) scale(${s})`);
}

/* =====================================================================
   HANDS (gesture panel) — local: wrist at (0,0), fingers up (negative y)
   ===================================================================== */
function finger(x, y, len, ang, w, c) { const a = ang * Math.PI / 180, e = [x + Math.sin(a) * len, y - Math.cos(a) * len]; return cel(limb([x, y], e, w, w * .9), c, {off: [-2, -2], sw: 2.6}); }
function gesture(ch, type) {
  const c = ch.skinHand || ch.skin, sleeve = ch.jacket, o = [], palm = smooth([[-22, -6], [22, -6], [25, -30], [22, -54], [-20, -56], [-25, -30]]);
  const knuckles = (xs, y = -56) => xs.map(x => cel(smooth([[x - 6, y + 6], [x - 6, y - 4], [x, y - 9], [x + 6, y - 4], [x + 6, y + 6]]), c, {off: [-2, -2], sw: 2.6})).join('');
  o.push(cel(limb([0, 22], [0, 4], 21, 21), ch.cuff || sleeve, {off: [-4, -3]}));
  if (ch.gloves) o.push(cel(limb([0, 6], [0, -4], 21, 21), ch.gloves));
  if (type === 'open') {
    [[-15, -54, 30, -12], [-5, -56, 36, -4], [6, -56, 35, 4], [16, -52, 28, 12]].forEach(([x, y, l, a]) => o.push(finger(x, y, l, a, 5.4, c)));
    o.push(cel(palm, c, {off: [-4, -3]}));
    o.push(finger(-22, -18, 26, -58, 6.2, c));
    o.push(ln('M-10 -26Q0 -18 12 -28', 1.6, mixc(c, LINE, .5)));
  } else if (type === 'point') {
    o.push(cel(palm, c, {off: [-4, -3]}));
    o.push(finger(-12, -54, 42, -4, 5.6, c));
    o.push(knuckles([-1, 9, 18], -54));
    o.push(cel(smooth([[-24, -20], [-14, -36], [2, -40], [6, -34], [-6, -28], [-18, -12]]), c, {off: [-2, -2], sw: 2.6}));
  } else if (type === 'fist') {
    o.push(cel(smooth([[-24, -6], [24, -6], [27, -30], [24, -58], [-22, -60], [-27, -30]]), c, {off: [-4, -3]}));
    o.push(knuckles([-15, -5, 6, 16], -58));
    [-10, 1, 12].forEach(x => o.push(ln(`M${x} -50L${x} -36`, 1.6, mixc(c, LINE, .5))));
    o.push(cel(smooth([[-26, -26], [-10, -40], [10, -38], [12, -30], [-6, -26], [-22, -12]]), c, {off: [-2, -2], sw: 2.6}));
  } else if (type === 'thumbs') {
    o.push(cel(smooth([[-22, -6], [22, -6], [26, -22], [24, -48], [-20, -50], [-24, -22]]), c, {off: [-4, -3]}));
    [-46, -36, -26, -16].forEach(y => o.push(cel(smooth([[18, y - 5], [30, y - 5], [32, y + 4], [18, y + 5]]), c, {off: [-2, -2], sw: 2.4})));
    o.push(finger(-12, -46, 40, -6, 7.5, c));
  } else if (type === 'peace') {
    o.push(finger(-12, -54, 40, -14, 5.4, c), finger(0, -56, 42, 8, 5.4, c));
    o.push(cel(palm, c, {off: [-4, -3]}));
    o.push(knuckles([11, 19], -52));
    o.push(cel(smooth([[-24, -20], [-10, -34], [8, -40], [14, -32], [-4, -26], [-18, -12]]), c, {off: [-2, -2], sw: 2.6}));
  } else if (type === 'halt') {
    [[-15, -54, 32, -4], [-5, -56, 37, -1], [6, -56, 36, 2], [16, -52, 29, 5]].forEach(([x, y, l, a]) => o.push(finger(x, y, l, a, 5.6, c)));
    o.push(cel(palm, c, {off: [-4, -3]}));
    o.push(finger(-22, -16, 24, -40, 6.4, c));
    o.push(ln('M-14 -24Q0 -14 14 -26M-6 -44Q2 -36 12 -44', 1.6, mixc(c, LINE, .5)));
  } else if (type.startsWith('hold')) {
    const item = type.split(':')[1];
    o.push(cel(palm, c, {off: [-4, -3]}));
    if (item === 'tablet') o.push(g(cel(rectP(-36, -70, 72, 50, 6), '#2b2f36') + flat(rectP(-30, -64, 60, 38, 3), '#7fd6e8', 2) + ln('M-22 -40l10 -10 8 6 14 -14', 2.2, '#1d5b6e'), 'rotate(-12)'));
    if (item === 'camera') o.push(cameraIcon(0, -48, 1.05));
    if (item === 'rock') o.push(cel(smooth([[-26, -54], [-8, -74], [16, -72], [30, -56], [22, -40], [-14, -38]]), '#9b8873') + ln('M-10 -62l12 6 10 -8M-2 -48l14 -2', 1.8, '#6e5d4a'));
    if (item === 'wrench') o.push(ln('M-8 -40L22 -96', 8, '#8b9096') + circ(24, -100, 10, 'none', 6, '#8b9096'));
    if (item === 'bandage') o.push(cel(smooth(arcPts(0, -50, 22, 0, 360, 10).slice(0, -1)), '#f4f1ea') + circ(0, -50, 7, '#d9d2c3', 2) + ln('M14 -36L40 -20', 10, '#f4f1ea'));
    if (item === 'radio') o.push(cel(rectP(-18, -88, 36, 64, 5), '#1c1c20') + flat(rectP(-12, -80, 24, 16, 2), '#7ce0a5', 1.5) + ln('M10 -88L10 -116', 4, '#1c1c20'));
    if (item === 'flashlight') o.push(g(`<path d="M-13 -86L-34 -112L34 -112L13 -86Z" fill="#fff3b0" opacity=".45"/>` + cel(rectP(-11, -78, 22, 56, 5), '#3a3a40') + flat(rectP(-14, -88, 28, 12, 3), '#5a5a62', 2), 'rotate(38) translate(0 18)'));
    [[-15, -46], [-5, -44], [6, -44], [16, -46]].forEach(([x, y]) => o.push(cel(smooth([[x - 5.5, y + 8], [x - 6, y - 4], [x, y - 9], [x + 6, y - 4], [x + 5.5, y + 8]]), c, {off: [-2, -2], sw: 2.4})));
    o.push(finger(-22, -18, 24, -30, 6.2, c));
  }
  return o.join('');
}

/* =====================================================================
   SHEET
   ===================================================================== */
const SHEET_W = 2400, SHEET_H = 3500;
function panel(x, y, w, h, title, sub) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="#fbf8f2" stroke="#d9d1c3" stroke-width="2"/>` +
    txt(title, x + 32, y + 52, 30, '#2b2321', {w: 700, font: 'Oswald, Arial Narrow, sans-serif', ls: 1.5}) + (sub ? txt(sub, x + 32, y + 84, 20, '#8a7f72') : '');
}
function sheet(ch) {
  const A = ch.accentUI, o = [];
  o.push(`<rect width="${SHEET_W}" height="${SHEET_H}" fill="#efe9de"/>`);
  /* header */
  o.push(`<rect x="0" y="0" width="${SHEET_W}" height="250" fill="#221c1a"/><rect x="0" y="246" width="${SHEET_W}" height="8" fill="${A}"/>`);
  o.push(txt(ch.id, 70, 110, 64, A, {w: 700, font: 'Oswald, Arial Narrow, sans-serif', ls: 4}));
  o.push(txt(ch.name.toUpperCase(), 70, 200, 92, '#f6f1e7', {w: 700, font: 'Oswald, Arial Narrow, sans-serif', ls: 3}));
  o.push(txt(`AGE ${ch.age}  ·  ${ch.role.toUpperCase()}`, 860, 120, 34, '#f6f1e7', {w: 600, ls: 2}));
  o.push(txt(ch.traits, 860, 168, 28, '#c9bfae'));
  o.push(txt(ch.silhouette, 860, 210, 22, '#9d9384'));
  o.push(txt('THE LAST 10 · CHARACTER DESIGN PROPOSAL', SHEET_W - 70, 70, 22, '#9d9384', {a: 'end', ls: 3, w: 600}));
  o.push(txt('Series style ref: CH01 Aarav direction — 7-head, clean line, cel shade', SHEET_W - 70, 104, 20, '#9d9384', {a: 'end'}));
  o.push(txt('v01 · proposal · not final', SHEET_W - 70, 136, 20, A, {a: 'end', w: 600}));
  /* turnaround */
  const TY = 290, TH = 1100;
  o.push(panel(40, TY, SHEET_W - 80, TH, 'TURNAROUND', 'Front · 3/4 · Side · Back  —  height guide in heads (7-head proportion)'));
  const base = TY + TH - 70, S = 1.16, SH = S * (ch.scale || 1);
  for (let i = 0; i <= 7; i++) { const y = base - i * HEAD * SH; o.push(`<line x1="150" x2="${SHEET_W - 90}" y1="${y}" y2="${y}" stroke="#d9d1c3" stroke-width="1.5" stroke-dasharray="${i ? '6 8' : '0'}"/>` + txt(String(i), 110, y + 8, 22, '#a59a8b', {a: 'middle', w: 600})); }
  [['FRONT', 'front'], ['3/4', 'q'], ['SIDE', 'side'], ['BACK', 'back']].forEach(([lab, v], i) => {
    const cx = 400 + i * 540;
    o.push(`<ellipse cx="${cx}" cy="${base + 4}" rx="110" ry="16" fill="#000" opacity=".08"/>`);
    o.push(g(figure(ch, v), `translate(${cx} ${base}) scale(${S})`));
    o.push(txt(lab, cx, base + 50, 24, '#6e6458', {a: 'middle', w: 700, ls: 3}));
  });
  /* expressions */
  const EY = TY + TH + 30, EH = 820;
  o.push(panel(40, EY, 1420, EH, 'EXPRESSIONS', 'Six key expressions · last one is the personality signature'));
  ch.expressions.forEach(([name, label], i) => {
    const cx = 40 + 240 + (i % 3) * 450, cy = EY + 270 + Math.floor(i / 3) * 360;
    o.push(`<clipPath id="ex${ch.id}${i}"><circle cx="${cx}" cy="${cy}" r="150"/></clipPath>`);
    o.push(`<g clip-path="url(#ex${ch.id}${i})"><circle cx="${cx}" cy="${cy}" r="150" fill="${i === 5 ? mixc(A, '#ffffff', .82) : '#f3ede3'}"/>` + g(cel(smooth([[-16, 46], [16, 46], [18, 90], [-18, 90]]), ch.skin, {off: [-3, -2]}) + collarBust(ch) + head(ch, 'front', name), `translate(${cx} ${cy - 18}) scale(2.3)`) + `</g>`);
    o.push(`<circle cx="${cx}" cy="${cy}" r="150" fill="none" stroke="#d9d1c3" stroke-width="2"/>`);
    o.push(txt(label.toUpperCase(), cx, cy + 184, 22, i === 5 ? A : '#6e6458', {a: 'middle', w: 700, ls: 2}));
  });
  /* hands */
  o.push(panel(1490, EY, SHEET_W - 1530, EH, 'HAND GESTURES', '4 key poses · 4-finger stylisation is NOT used (5 fingers)'));
  ch.gestures.forEach(([type, label], i) => {
    const cx = 1490 + 220 + (i % 2) * 430, cy = EY + 330 + Math.floor(i / 2) * 330;
    o.push(g(gesture(ch, type), `translate(${cx} ${cy}) scale(2.3)`));
    o.push(txt(label.toUpperCase(), cx, cy + 134, 21, '#6e6458', {a: 'middle', w: 700, ls: 2}));
  });
  /* outfit + palette */
  const OY = EY + EH + 30, OH = 600;
  o.push(panel(40, OY, 1420, OH, 'OUTFIT & ACCESSORIES', 'Callouts — materials and construction notes'));
  ch.callouts.forEach((c, i) => {
    const cx = 40 + 180 + i * 330, cy = OY + 280;
    o.push(circ(cx, cy, 120, '#f3ede3', 0));
    o.push(g(c.draw(ch), `translate(${cx} ${cy}) scale(${c.s || 1})`));
    o.push(txt(c.title.toUpperCase(), cx, cy + 170, 22, '#2b2321', {a: 'middle', w: 700, ls: 1.5}));
    c.notes.forEach((n, k) => o.push(txt(n, cx, cy + 202 + k * 26, 18, '#7b7064', {a: 'middle'})));
  });
  o.push(panel(1490, OY, SHEET_W - 1530, OH, 'COLOUR PALETTE', 'Base / shadow (cel) — hex for ink & paint'));
  const pal = ch.palette || [['Skin', ch.skin], ['Hair', ch.hair], ['Eyes', ch.eye], ['Lips', ch.lip], ['Jacket / top', ch.jacket],
    [ch.inner ? 'Inner layer' : 'Trim', ch.inner || ch.trim || ch.cuff || shadow(ch.jacket)], ['Trousers', ch.pants], ['Footwear', ch.shoes],
    ['Signature accent', ch.accent || ch.trim || ch.badge || ch.lanyard || ch.patch || ch.accentUI], ['Line art', LINE]];
  pal.forEach(([name, hex], i) => {
    const col = i % 2, row = Math.floor(i / 2), x = 1530 + col * 420, y = OY + 120 + row * 78;
    o.push(`<rect x="${x}" y="${y}" width="64" height="56" rx="8" fill="${hex}" stroke="#2b2321" stroke-width="2"/><rect x="${x + 70}" y="${y}" width="40" height="56" rx="8" fill="${shadow(hex)}" stroke="#2b2321" stroke-width="2"/>`);
    o.push(txt(name, x + 126, y + 24, 20, '#2b2321', {w: 600}) + txt(`${hex.toUpperCase()}  /  ${shadow(hex).toUpperCase()}`, x + 126, y + 48, 16, '#8a7f72', {font: 'JetBrains Mono, monospace'}));
  });
  /* parts + mouth chart */
  const PY = OY + OH + 30, PH = SHEET_H - PY - 40;
  o.push(panel(40, PY, 1420, PH, 'ANIMATION-READY PARTS', 'Separated layers · ✛ = pivot · exported as individual SVGs'));
  o.push(`<g id="parts-slot" data-x="70" data-y="${PY + 110}" data-w="1360" data-h="${PH - 140}"></g>`);
  o.push(panel(1490, PY, SHEET_W - 1530, PH, 'MOUTH CHART', 'Lip-sync set (Preston Blair style)'));
  ['A', 'E', 'O', 'U', 'CDG', 'FV', 'L', 'MBP', 'rest'].forEach((m, i) => {
    const cx = 1490 + 160 + (i % 3) * 290, cy = PY + 170 + Math.floor(i / 3) * 132;
    const lower = ch.beard ? `<g opacity=".55">${beard(ch, 'front')}</g>` : '';
    o.push(`<clipPath id="mc${ch.id}${i}"><rect x="${cx - 120}" y="${cy - 52}" width="240" height="96" rx="48"/></clipPath>`);
    o.push(`<g clip-path="url(#mc${ch.id}${i})"><rect x="${cx - 120}" y="${cy - 52}" width="240" height="96" fill="${ch.skin}"/>${g(lower + mouth(m, 0, 30, 1, ch), `translate(${cx} ${cy - 30 * 3.6 - 10}) scale(3.6)`)}</g>`);
    o.push(`<rect x="${cx - 120}" y="${cy - 52}" width="240" height="96" rx="48" fill="none" stroke="#2b2321" stroke-width="2.5"/>`);
    o.push(txt({A: 'A · I', E: 'E', O: 'O', U: 'U · W', CDG: 'C D G K N S T', FV: 'F · V', L: 'L · TH', MBP: 'M B P', rest: 'REST'}[m], cx, cy + 70, 17, '#6e6458', {a: 'middle', w: 700, ls: 1}));
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SHEET_W} ${SHEET_H}" width="${SHEET_W}" height="${SHEET_H}">${o.join('')}</svg>`;
}
/* ---------- separated parts (front view) ---------- */
function parts(ch) {
  const {sw, ww, hw, arm, leg} = sk(ch), J = ch.jacket, P = ch.pants, L = [];
  const sh = [sw - 10, -558], el = [sw + 4, -448], wr = [sw + 8, -344];
  const add = (name, svg, pivot) => L.push({name, svg, pivot});
  const hair = hairLayers(ch, 'front');
  add('hair_back', hair.back, [0, HEAD_Y]);
  add('head', g(cel(headOutline('front', ch), ch.skin, {off: [-9, -6]}) + (ch.beard ? beard(ch, 'front') : ''), `translate(0 ${HEAD_Y})`), [0, HEAD_Y + 48]);
  add('hair_front', g(hair.front, `translate(0 ${HEAD_Y})`), [0, HEAD_Y - 20]);
  const e = EXPR.neutral;
  add('eye_L', g(eye(-16, 2, 1, e, ch), `translate(0 ${HEAD_Y})`), [-16, HEAD_Y + 2]);
  add('eye_R', g(eye(16, 2, 1, e, ch), `translate(0 ${HEAD_Y})`), [16, HEAD_Y + 2]);
  add('brow_L', g(brow(-16, -11, 1, 0, 0, ch), `translate(0 ${HEAD_Y})`), [-16, HEAD_Y - 11]);
  add('mouth (chart)', g(mouth('neutral', 0, 30, 1, ch), `translate(0 ${HEAD_Y})`), [0, HEAD_Y + 30]);
  if (ch.glasses) add('glasses', g(glasses(ch, 'front'), `translate(0 ${HEAD_Y})`), [0, HEAD_Y]);
  add('torso', cel(smooth(torsoPts(ch, 'front')), J, {off: [-10, -6]}) + torsoDetails(ch, 'front') + collarLayer(ch, 'front', 'over'), [0, -380]);
  add('pelvis', cel(smooth([[-hw - 2, -398], [hw + 2, -398], [hw + 4, -362], [6, -334, 1], [-6, -334, 1], [-hw - 4, -362]]), P, {off: [-7, -4]}) + beltLayer(ch, 'front'), [0, -380]);
  add('upper_arm', cel(limb(sh, el, arm, arm * .82), J, {off: [-5, -3]}), sh);
  add('forearm', (ch.rolled ? cel(limb(el, wr, arm * .7, arm * .6), ch.skin, {off: [-4, -3]}) : cel(limb(el, wr, arm * .82, arm * .72), J, {off: [-5, -3]})) + (ch.cuff ? cel(limb(lerpP(el, wr, .82), [wr[0], wr[1] + 4], arm * .78, arm * .78), ch.cuff, {off: [-3, -2], sw: 2.5}) : ''), el);
  add('hand', handShape(ch, [wr[0], wr[1] + 2], 1, 1), wr);
  const lx = hw * .5;
  add('thigh', cel(limb([lx, -372], [lx, -190], leg, leg * .74), P, {off: [-6, -3]}), [lx, -372]);
  add('shin', cel(limb([lx, -190], [lx, -36], leg * .74, leg * .56), P, {off: [-5, -3]}) + (ch.boots ? cel(limb([lx, -86], [lx, -36], leg * .64, leg * .62), ch.shoes, {off: [-4, -2]}) : ''), [lx, -190]);
  add('foot', shoe(ch, lx, 'front'), [lx, -36]);
  const accs = neckAcc(ch, 'front'); if (accs) add('accessory', accs, [0, -560]);
  return L;
}
window.RIG = {sheet, parts, figure, head, gesture, mouth, cameraIcon, shadow, light, mixc, cel, flat, ln, circ, ell, rectP, smooth, arcPts, limb, txt, g, glasses, LINE, HEAD_Y, EXPR};
})();
