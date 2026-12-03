/* Reel 3 — ईरान युद्ध की कीमत आपकी जेब ने चुकाई. Look: night satellite / war-room blue with oil-amber and alert red. */
const K = {oil: '#f2a541', red: '#e5484d', sea: '#06121f', land: '#16202c', bone: '#ece7dd', cyan: '#5fd4ff', steel: '#9aa3ad'};
const ME_NAMES = Object.keys(GEO);
const HORMUZ = [56.4, 26.5], MUMBAI = [72.85, 19.0], JAMNAGAR = [69.9, 22.6];
function warRoomBg() { bgChar('#02060c', '#071423', '#010307'); ctx.save(); ctx.strokeStyle = 'rgba(95,212,255,.06)'; ctx.lineWidth = 1; for (let x = 0; x < W; x += 54) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y < H; y += 54) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } ctx.restore(); }
function meMap(pr, o = {}) {
  for (const n of ME_NAMES) { polyPath(pr, GEO[n]); ctx.fillStyle = n === 'Iran' ? (o.iran || '#2a1c1c') : K.land; ctx.fill(); ctx.strokeStyle = n === 'Iran' ? 'rgba(229,72,77,.8)' : 'rgba(95,212,255,.28)'; ctx.lineWidth = n === 'Iran' ? 2.5 : 1.2; ctx.stroke(); }
  polyPath(pr, INDIA); ctx.fillStyle = o.india || '#1d2a1f'; ctx.fill(); ctx.save(); ctx.strokeStyle = K.oil; ctx.lineWidth = 3; ctx.shadowColor = K.oil; ctx.shadowBlur = 16; ctx.stroke(); ctx.restore();
}
function label(pr, lon, lat, s, col = K.bone, size = 30) { const [x, y] = pr(lon, lat); T(s, x, y, size, col, {a: 'center', f: F.bold, w: 800, stroke: 'rgba(0,0,0,.75)', sw: 8}); }
function tanker(x, y, ang, s = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); ctx.fillStyle = '#c9c2b4'; ctx.beginPath(); ctx.moveTo(-34, -9); ctx.lineTo(26, -9); ctx.lineTo(38, 0); ctx.lineTo(26, 9); ctx.lineTo(-34, 9); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7d2a20'; ctx.fillRect(-34, -9, 60, 4); ctx.fillStyle = '#fff'; ctx.fillRect(-30, -6, 10, 12); ctx.restore(); }
function alongRoute(pr, pts, f) { const P2 = pts.map(p => pr(p[0], p[1])); let L = 0; const sg = []; for (let i = 1; i < P2.length; i++) { const d = Math.hypot(P2[i][0] - P2[i - 1][0], P2[i][1] - P2[i - 1][1]); sg.push(d); L += d; }
  let r = L * f; for (let i = 1; i < P2.length; i++) { if (r <= sg[i - 1]) { const k = r / sg[i - 1]; return [lerp(P2[i - 1][0], P2[i][0], k), lerp(P2[i - 1][1], P2[i][1], k), Math.atan2(P2[i][1] - P2[i - 1][1], P2[i][0] - P2[i - 1][0])]; } r -= sg[i - 1]; } return [...P2[P2.length - 1], 0]; }
const ROUTE = [[50.5, 28.5], [53.5, 27.0], [56.3, 26.6], [57.4, 25.6], [60, 24.4], [64, 23.3], [68, 22.6], [69.6, 22.5]];
const ROUTE2 = [[56.3, 26.6], [57.4, 25.6], [61, 23.2], [66, 21], [71, 19.4], [72.7, 18.95]];

/* ---------- 3D globe from vector land data ---------- */
let GLB = null;
function buildGlobe() {
  const c = mk(4096, 2048), g = c.getContext('2d'); g.fillStyle = '#0a2440'; g.fillRect(0, 0, 4096, 2048);
  const X = lo => (lo + 180) / 360 * 4096, Y = la => (90 - la) / 180 * 2048;
  const fillPolys = (polys, fill, stroke, lw) => { g.beginPath(); for (const p of polys) { p.forEach(([lo, la], i) => i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la))); g.closePath(); } g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
  fillPolys(LAND, '#3a4a58', 'rgba(150,200,235,.55)', 2);
  for (const n of ME_NAMES) fillPolys(GEO[n], n === 'Iran' ? '#6a2e30' : '#3e4e5c', 'rgba(95,212,255,.5)', 2);
  fillPolys(INDIA, '#4a5a3a', '#f2a541', 4);
  const r = rng(3); g.fillStyle = 'rgba(255,200,120,.8)'; for (let i = 0; i < 9000; i++) { const lo = -180 + r() * 360, la = -60 + r() * 130; const d = g.getImageData(X(lo), Y(la), 1, 1).data; if (d[0] > 20 && r() < .5) { g.globalAlpha = .3 + r() * .7; g.fillRect(X(lo), Y(la), 2, 2); } }
  g.globalAlpha = 1;
  const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(40, W / H, .01, 100);
  const tex = G3.canvasTex(c); tex.anisotropy = 8;
  const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), new THREE.MeshStandardMaterial({map: tex, roughness: .85, metalness: 0, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .7}));
  scene.add(earth);
  const atm = new THREE.Mesh(new THREE.SphereGeometry(1.06, 64, 48), new THREE.MeshBasicMaterial({color: 0x3aa0ff, transparent: true, opacity: .12, side: THREE.BackSide, blending: THREE.AdditiveBlending}));
  scene.add(atm);
  const sun = new THREE.DirectionalLight(0xbcd6ff, 2.2); sun.position.set(-3, 1.5, 2); scene.add(sun); scene.add(new THREE.AmbientLight(0x223344, .6));
  const stars = new THREE.BufferGeometry(), sp = []; const rr2 = rng(5); for (let i = 0; i < 2500; i++) { const v = new THREE.Vector3(rr2() - .5, rr2() - .5, rr2() - .5).normalize().multiplyScalar(40); sp.push(v.x, v.y, v.z); }
  stars.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); scene.add(new THREE.Points(stars, new THREE.PointsMaterial({color: 0xffffff, size: .08})));
  GLB = {scene, camera, earth};
}
/* camera above lon/lat at distance r (globe radius 1) */
function globeShot(lon, lat, r, o = {}) { const {camera, earth} = GLB; earth.rotation.y = 0;
  const L = lon * Math.PI / 180, B = lat * Math.PI / 180, v = new THREE.Vector3(Math.cos(B) * Math.cos(L), Math.sin(B), -Math.cos(B) * Math.sin(L));
  // texture u=0 at lon -180: with rotation -90deg the lon maps as below
  v.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0); camera.position.copy(v.clone().multiplyScalar(r)); camera.up.set(0, 1, 0); camera.lookAt(o.look || new THREE.Vector3(0, 0, 0)); camera.fov = o.fov || 40;
  G3.draw(GLB.scene, camera, {exposure: 1.1}); }

const S3 = [
/* 0 HOOK: satellite view, cinematic zoom into the Middle East */
{ tin: null, noHud: true, src: 'नक्शा: Natural Earth (world-atlas)', sfx: [[0, 'impact_big'], [.2, 'wind', 5], [.5, 'radio', 1.4], [2.6, 'sonar'], [4.6, 'braam']],
  draw(t, d, s) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const k = io(P(t, 0, d)); globeShot(lerp(30, 56, k), lerp(10, 26, k), lerp(5.5, 1.45, k), {fov: 40});
    scanlines(.05);
    brackets(160, 640, 760, 640, `rgba(229,72,77,${P(t, 2.4, .4)})`, 60, 5);
    if (t > 2.6) target(540, 960, 50, P(t, 2.6, .4), K.red, 'HORMUZ');
    hudText('SAT-VIEW · ' + (25 + k * 1.5).toFixed(2) + '°N ' + (40 + k * 16).toFixed(2) + '°E', 60, 300, 28, K.cyan);
    pop(540, 480, P(t, .3, .4), () => T('एक युद्ध…', 0, 0, 110, K.bone, {a: 'center', f: F.head, w: 400, stroke: 'rgba(0,0,0,.6)', sw: 10}));
    pop(540, 1300, P(t, s.w('भारत') - .1, .4), () => { T('जिसमें भारत', 0, 0, 70, K.bone, {a: 'center', f: F.bold, w: 800, stroke: 'rgba(0,0,0,.7)', sw: 10}); T('शामिल ही नहीं था', 0, 90, 80, K.red, {a: 'center', f: F.bold, w: 800, stroke: 'rgba(0,0,0,.7)', sw: 10}); });
  }},
/* 1 your pocket paid: wallet drains coins */
{ at: 'फिर भी', tin: 'zoomin', sfx: [[.1, 'impact'], [.4, 'coins', 1.6], [2.2, 'heartbeat']],
  draw(t, d, s) {
    bgChar('#0d0a07', '#1a140d', '#060403'); haze(4, '242,165,65', .05); cam(t, d, 1, 1.08, 0, -20);
    // wallet
    ctx.save(); ctx.translate(540, 1000); ctx.rotate(-.05); ctx.fillStyle = '#4a2e1c'; rr(-300, -180, 600, 360, 34); ctx.fill(); ctx.fillStyle = '#5c3a24'; rr(-300, -180, 600, 150, 34); ctx.fill();
    ctx.strokeStyle = '#2b1a0f'; ctx.setLineDash([12, 10]); ctx.lineWidth = 4; rr(-280, -160, 560, 320, 26); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
    for (let i = 0; i < 18; i++) { const f = ((t * .9 + hash(i)) % 1), x = 540 + (hash(i + 3) - .5) * 420, y = 900 - f * 700;
      ctx.save(); ctx.globalAlpha = 1 - f; ctx.translate(x, y); ctx.rotate(f * 6 + i); ctx.fillStyle = '#e8b84a'; ctx.beginPath(); ctx.ellipse(0, 0, 34, 34 * Math.abs(Math.cos(f * 9 + i)), 0, 0, 7); ctx.fill(); ctx.restore();
      if (i % 3 === 0) T('₹', x, y + 14, 40, '#7a5a10', {a: 'center', f: F.bold, w: 800, al: 1 - f}); }
    pop(540, 420, P(t, .1, .4), () => { T('कीमत चुकाई', 0, 0, 100, K.bone, {a: 'center', f: F.bold, w: 800}); T('आपकी जेब ने', 0, 110, 90, K.oil, {a: 'center', f: F.bold, w: 800, glow: K.oil, gb: 20}); });
    vign(.8);
  }},
/* 2 88% imported: India fills with oil */
{ at: 'भारत अपनी', tin: 'wipe', src: 'BusinessLine', sfx: [[.1, 'swell', 1], [.3, 'rise', 2.2], ['88%', 'impact'], ['88%', 'stamp']],
  draw(t, d, s) {
    warRoomBg();
    const pr = geoProj({cx: 540, cy: 1000, scale: 28, focus: [82.5, 22.5], tilt: lerp(.2, .5, t / d)});
    polyPath(pr, INDIA); ctx.fillStyle = '#121c22'; ctx.fill();
    const lv = .88 * eo(P(t, .3, Math.max(.8, s.w('88%') - .2)));
    const [, top] = pr(82, 37), [, bot] = pr(82, 7), yL = lerp(bot, top, lv);
    ctx.save(); polyPath(pr, INDIA); ctx.clip(); const g = ctx.createLinearGradient(0, yL, 0, bot); g.addColorStop(0, '#f2a541'); g.addColorStop(1, '#5a3310'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(0, bot + 50); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, yL + Math.sin(x * .02 + NOW * 3) * 10); ctx.lineTo(W, bot + 50); ctx.closePath(); ctx.fill(); ctx.restore();
    polyPath(pr, INDIA); ctx.save(); ctx.strokeStyle = K.oil; ctx.lineWidth = 4; ctx.shadowColor = K.oil; ctx.shadowBlur = 20; ctx.stroke(); ctx.restore();
    pop(540, 420, P(t, s.w('88%') - .2, .35), () => { T(Math.round(lv / .88 * 88) + '%+', 0, 0, 200, '#fff', {a: 'center', f: F.bold, w: 800, glow: K.oil, gb: 30}); T('पेट्रोलियम आयात', 0, 80, 50, K.oil, {a: 'center', f: F.bold, w: 800}); });
    vign(.75);
  }},
/* 3 Strait of Hormuz: tanker route to India, tension pulses */
{ at: 'ईरान युद्ध', tin: 'zoomin', src: 'नक्शा: Natural Earth', sfx: [[.1, 'sonar'], [.3, 'radio', 1.6], ['होर्मुज़', 'alarm', .8], ['होर्मुज़', 'impact'], [2.8, 'radio', 1]],
  draw(t, d, s) {
    warRoomBg();
    const zk = io(P(t, d - 1.6, 1.6));
    const pr = geoProj({cx: 540, cy: 980, scale: lerp(36, 120, zk), focus: [lerp(62, HORMUZ[0], zk), lerp(24.5, HORMUZ[1], zk)], tilt: lerp(.5, .25, zk), yaw: lerp(-.08, 0, t / d)});
    meMap(pr, {iran: `rgb(${Math.round(42 + 30 * (Math.sin(NOW * 5) * .5 + .5))},28,28)`});
    route(pr, ROUTE, P(t, .4, 2.2), K.oil, 5); route(pr, ROUTE2, P(t, .7, 2.2), K.oil, 5);
    for (let i = 0; i < 4; i++) { const [x, y, a] = alongRoute(pr, i % 2 ? ROUTE : ROUTE2, (NOW * .05 + i * .25) % 1); tanker(x, y, a, lerp(.9, 1.8, zk)); }
    const [hx, hy] = pr(...HORMUZ); const pk = (NOW * .8) % 1;
    ctx.save(); ctx.strokeStyle = K.red; ctx.globalAlpha = 1 - pk; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(hx, hy, 20 + pk * 160, 0, 7); ctx.stroke(); ctx.restore();
    target(hx, hy, 40, P(t, s.w('होर्मुज़') - .1, .4), K.red, 'होर्मुज़');
    label(pr, 54, 32.5, 'ईरान', '#ff9d9f', 40); label(pr, 78.5, 22, 'भारत', K.oil, 44); label(pr, 45, 24, 'सऊदी अरब', K.steel, 28);
    T('तेल का रास्ता', 540, 360, 70, K.bone, {a: 'center', f: F.bold, w: 800, stroke: 'rgba(0,0,0,.6)', sw: 10});
    scanlines(.05); vign(.7);
  }},
/* 4 match cut: animated map -> real ISS night photo of the strait */
{ at: 'तनाव', tin: 'match', tr: .35, src: 'फ़ोटो: NASA / ISS Expedition 46 (Public domain)', sfx: [[0, 'impact'], [.1, 'shutter'], [.5, 'radio', 1.2]],
  draw(t, d, s) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    cover(IMG.hormuz_night || IMG.hormuz_modis, lerp(1.25, 1.1, eo(t / d)), 0, 0, .5, .5); grade('#5a6a90', null, .25);
    brackets(90, 300, 900, 1120, 'rgba(255,255,255,.7)', 70, 5); hudText('ISS · होर्मुज़ जलडमरूमध्य · रात', 120, 1390, 28, '#fff');
    if (Math.floor(NOW * 2) % 2) { ctx.fillStyle = K.red; ctx.beginPath(); ctx.arc(130, 340, 10, 0, 7); ctx.fill(); }
    pop(540, 580, P(t, .2, .4), () => T('तनाव', 0, 0, 160, '#fff', {a: 'center', f: F.bold, w: 800, glow: K.red, gb: 40, stroke: 'rgba(0,0,0,.5)', sw: 10}));
    vign(.75);
  }},
/* 5 everything costlier: four price cards on a board */
{ at: 'कच्चा तेल', tin: 'tear', src: 'BusinessLine', sfx: [[.1, 'pin'], ['गैस', 'pin'], ['खाद', 'pin'], ['खाने', 'pin'], ['महँगे', 'stamp'], ['महँगे', 'impact']],
  draw(t, d, s) {
    corkBg(.5);
    [['कच्चा तेल', '🛢', 'कच्चा', 300, 640, -.05], ['गैस', '🔥', 'गैस', 780, 660, .06], ['खाद', '🌾', 'खाद', 300, 1110, .05], ['खाने का तेल', '🫙', 'खाने', 780, 1120, -.06]].forEach(([n, ic, w, x, y, r]) => {
      const k = P(t, s.w(w) - .2, .35); note(x, y, 400, 380, r, k, [{t: ic, size: 120, f: F.body}, {t: n, size: 52}, {t: '▲ महँगा', size: 46, c: K.red, f: F.bold}], {top: 130, lh: 100}); });
    rope(300, 470, 780, 490, P(t, 1.2, .6)); rope(300, 940, 780, 950, P(t, 1.6, .6)); rope(300, 470, 300, 940, P(t, 2, .5));
    stamp('सब महँगे', 540, 1420, -.08, P(t, s.w('महँगे') - .1, .3), K.red, 90);
    vign(.8);
  }},
/* 6 oil import bill +24%: ledger + rising bar */
{ at: 'इस वित्त', tin: 'push', src: 'ET EnergyWorld / Emkay', sfx: [[.1, 'paper'], [.4, 'typewriter', 1.2], ['24%', 'impact'], ['24%', 'rise', .8]],
  draw(t, d, s) {
    bgChar('#0b0a08', '#171410', '#060504'); cam(t, d, 1.02, 1.08);
    dossier(540, 880, 840, 1000, -.02, P(t, 0, .35), (x, y, w, h) => {
      T('तेल आयात बिल', x + 50, y + 100, 66, '#1d1610', {f: F.head, w: 400}); T('इस वित्त वर्ष', x + 50, y + 160, 36, '#5b4a35', {f: F.mono, w: 700});
      ctx.fillStyle = '#3b2f22'; ctx.fillRect(x + 50, y + 190, w - 100, 3);
      const k = eo(P(t, .6, 1.4)); const bx = x + 140, by = y + h - 140;
      ctx.fillStyle = '#8a7d66'; ctx.fillRect(bx, by - 380, 200, 380); T('पिछला साल', bx + 100, by + 60, 34, '#3b2f22', {a: 'center', f: F.bold, w: 800});
      ctx.fillStyle = '#b8401f'; ctx.fillRect(bx + 320, by - 380 * (1 + .24 * k), 200, 380 * (1 + .24 * k)); T('इस साल', bx + 420, by + 60, 34, '#3b2f22', {a: 'center', f: F.bold, w: 800});
      ctx.strokeStyle = '#b8401f'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(bx, by - 380); ctx.lineTo(bx + 520, by - 380); ctx.stroke(); ctx.setLineDash([]);
    });
    pop(780, 500, P(t, s.w('24%') - .1, .35), () => T('+24%', 0, 0, 150, K.red, {a: 'center', f: F.bold, w: 800, stroke: '#fff', sw: 8}));
    T('* लगभग · ग्राफ़ प्रतीकात्मक', 540, 1440, 26, 'rgba(236,231,221,.6)', {a: 'center', w: 500});
    vign(.8);
  }},
/* 7 March 2026: foreign investors pull $13.6 bn */
{ at: 'और सिर्फ़', tin: 'glitch', src: 'BusinessLine', sfx: [[.1, 'whoosh'], [.3, 'coins', 2], ['13.6', 'impact'], ['13.6', 'cash']],
  draw(t, d, s) {
    warRoomBg();
    const pr = geoProj({cx: 540, cy: 1050, scale: 26, focus: [80, 22], tilt: .55, yaw: Math.sin(NOW * .3) * .06});
    polyPath(pr, INDIA); ctx.fillStyle = '#1b2433'; ctx.fill(); ctx.save(); ctx.strokeStyle = K.oil; ctx.lineWidth = 3; ctx.shadowColor = K.oil; ctx.shadowBlur = 14; ctx.stroke(); ctx.restore();
    const [cx, cy] = pr(78, 21);
    for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (hash(i) - .5) * 2.4, f = (t * .6 + hash(i + 7)) % 1, r = 60 + f * 700;
      ctx.save(); ctx.globalAlpha = (1 - f) * P(t, .2, .4); ctx.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = '#5cbf7a'; rr(-30, -16, 60, 32, 4); ctx.fill(); T('$', 0, 11, 28, '#123', {a: 'center', f: F.bold, w: 800}); ctx.restore(); }
    hudPanel3(110, 300, 860, 380);
    T('मार्च 2026', 540, 380, 50, K.cyan, {a: 'center', f: F.mono, w: 700});
    const v = 13.6 * eo(P(t, .3, Math.max(.6, s.w('13.6') - .2)));
    T('$' + v.toFixed(1) + ' अरब', 540, 540, 140, '#fff', {a: 'center', f: F.bold, w: 800, glow: K.red, gb: 26});
    T('विदेशी निवेशकों ने निकाले', 540, 630, 44, K.bone, {a: 'center', w: 600});
    vign(.75);
  }},
/* 8 rupee under pressure: vise squeezing ₹ + falling ticker */
{ at: 'रुपया', tin: 'whip', src: 'BusinessLine', sfx: [[.1, 'servo', 1.4], [1.2, 'impact_small'], [.4, 'pulse', 1.6]],
  draw(t, d, s) {
    bgChar('#0c0707', '#1a0e0e', '#050303'); haze(4, '229,72,77', .05);
    const sq = eo(P(t, .1, 1.6)), gap = lerp(300, 150, sq);
    T('₹', 540, 1080, 340 * lerp(1, .82, sq), K.oil, {a: 'center', f: F.bold, w: 800, glow: K.oil, gb: 30});
    for (const sx of [-1, 1]) { ctx.save(); ctx.translate(540 + sx * (gap + 60), 960); ctx.fillStyle = '#4b4f57'; rr(-60, -220, 120, 440, 14); ctx.fill(); ctx.fillStyle = '#2b2e33'; ctx.fillRect(-60 * sx - (sx > 0 ? 0 : -0), -30, sx * 300, 60); ctx.restore(); }
    // ticker
    ctx.save(); ctx.strokeStyle = K.red; ctx.lineWidth = 6; ctx.shadowColor = K.red; ctx.shadowBlur = 14; ctx.beginPath();
    for (let i = 0; i <= 60; i++) { const x = 100 + i * 14.6, y = 1460 + i * 3 * eo(P(t, .2, 2)) + Math.sin(i * .9) * 14; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
    pop(540, 420, P(t, .2, .35), () => T('रुपया दबाव में', 0, 0, 100, K.bone, {a: 'center', f: F.bold, w: 800}));
    vign(.8);
  }},
/* 9 MID HOOK (no captions): 1991 archival newspaper, then "not this time" */
{ at: 'लेकिन इस', tin: 'burn', noHud: true, sfx: [[0, 'impact_big'], [.2, 'paper'], [.6, 'heartbeat'], ['1991', 'braam'], [3.4, 'stamp']],
  draw(t, d, s) {
    ctx.fillStyle = '#0a0806'; ctx.fillRect(0, 0, W, H); dust('rgba(255,230,190,', 60); cam(t, d, 1.08, 1.0);
    newspaper(540, 960, 860, 1240, -.03, P(t, .1, .5), {mast: 'THE DAILY ARCHIVE', date: '1991', price: 'प्रतीकात्मक पुनर्निर्माण', head: ['भुगतान संकट', 'विदेशी मुद्रा', 'लगभग ख़त्म'], hs: 84, seed: 19});
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(160,110,50,.35)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    pop(540, 260, P(t, .1, .4), () => T('लेकिन इस बार…', 0, 0, 84, K.bone, {a: 'center', f: F.head, w: 400, stroke: 'rgba(0,0,0,.6)', sw: 10}));
    stamp('1991 जैसा नहीं', 540, 1300, -.12, P(t, s.w('नहीं') - .1, .3), K.red, 96);
  }},
/* 10 forex reserves shield */
{ at: 'मज़बूत', tin: 'flash', src: 'BusinessLine', sfx: [[.1, 'holo'], [.3, 'swell', 1.2], [1.4, 'impact'], [1.6, 'radio', .6]],
  draw(t, d, s) {
    warRoomBg();
    const pr = geoProj({cx: 540, cy: 1050, scale: 27, focus: [82, 22], tilt: .45});
    polyPath(pr, INDIA); ctx.fillStyle = '#1b2a24'; ctx.fill(); ctx.save(); ctx.strokeStyle = K.oil; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    const k = eo(P(t, .2, 1.2));
    ctx.save(); ctx.globalAlpha = .9 * k; ctx.strokeStyle = K.cyan; ctx.lineWidth = 8; ctx.shadowColor = K.cyan; ctx.shadowBlur = 40; ctx.beginPath(); ctx.ellipse(540, 1040, 470 * k, 560 * k, 0, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke();
    ctx.globalAlpha = .12 * k; ctx.fillStyle = K.cyan; ctx.beginPath(); ctx.ellipse(540, 1040, 470 * k, 560 * k, 0, Math.PI, Math.PI * 2); ctx.fill(); ctx.restore();
    for (let i = 0; i < 6; i++) { const a = Math.PI + .3 + i * .45, f = (NOW * .7 + i * .3) % 1; const x = 540 + Math.cos(a) * 1100 * (1 - f) , y = 1040 + Math.sin(a) * 900 * (1 - f); if (f > .62) continue; T('⚡', x, y, 60, K.red, {a: 'center', al: .8}); }
    pop(540, 360, P(t, .2, .35), () => { T('विदेशी मुद्रा भंडार', 0, 0, 80, '#fff', {a: 'center', f: F.bold, w: 800, glow: K.cyan, gb: 20}); T('बना ढाल', 0, 90, 64, K.cyan, {a: 'center', f: F.bold, w: 800}); });
    vign(.75);
  }},
/* 11 hope of ceasefire: diplomacy table (neutral) */
{ at: 'अब युद्ध', tin: 'iris', src: 'ET EnergyWorld / Emkay', sfx: [[.1, 'swell', 1.2], [.6, 'radio', 1], [1.5, 'impact_small']],
  draw(t, d, s) {
    bgChar('#0b0d12', '#151a24', '#05060a'); glowAt(540, 700, 600, '255,240,210', .18); cam(t, d, 1.0, 1.08, 0, -20);
    ctx.fillStyle = '#2a2018'; ctx.beginPath(); ctx.ellipse(540, 1150, 440, 120, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#3a2c20'; ctx.beginPath(); ctx.ellipse(540, 1130, 440, 110, 0, 0, 7); ctx.fill();
    person(200, 1080, 70, '#07080b'); person(880, 1080, 70, '#07080b');
    for (const x of [380, 700]) { ctx.fillStyle = '#e9e2d0'; ctx.fillRect(x - 40, 1100, 80, 50); }
    ctx.save(); ctx.strokeStyle = '#e9e2d0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(540, 1000); ctx.lineTo(540, 1110); ctx.stroke(); ctx.restore();
    pop(540, 420, P(t, .2, .35), () => { T('युद्ध थमने की', 0, 0, 80, K.bone, {a: 'center', f: F.bold, w: 800}); T('उम्मीद', 0, 110, 110, '#9be7b0', {a: 'center', f: F.bold, w: 800, glow: '#4fbf74', gb: 24}); });
    T('प्रतीकात्मक दृश्य', 540, 1300, 26, 'rgba(236,231,221,.55)', {a: 'center', w: 500});
    vign(.8);
  }},
/* 12 Brent down 19% to ~$95 */
{ at: 'और ब्रेंट', tin: 'pixel', src: 'ET EnergyWorld / Emkay', sfx: [[.1, 'digital'], [.3, 'ticks', 2], ['19%', 'impact'], ['95', 'cash']],
  draw(t, d, s) {
    warRoomBg(); hudPanel3(80, 520, 920, 760);
    const k = eo(P(t, .2, 2.4)), pts = [];
    for (let i = 0; i <= 40; i++) { const f = i / 40; const peak = .35; let v = f < peak ? .4 + .6 * Math.pow(f / peak, 1.4) : 1 - .19 * ((f - peak) / (1 - peak)) ** .8; pts.push([140 + f * 800, 1200 - (v - .3) * 900 + Math.sin(i * 1.7) * 8]); }
    const n = Math.floor(pts.length * k); ctx.save(); ctx.strokeStyle = K.oil; ctx.lineWidth = 7; ctx.shadowColor = K.oil; ctx.shadowBlur = 16; ctx.beginPath(); pts.slice(0, Math.max(2, n)).forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.restore();
    const pk = pts[14]; if (n > 14) { target(pk[0], pk[1], 26, 1, K.red); T('अक्टूबर का शिखर', pk[0], pk[1] - 60, 34, K.red, {a: 'center', f: F.bold, w: 800}); }
    T('ब्रेंट कच्चा तेल', 140, 600, 44, K.bone, {f: F.bold, w: 800}); T('ग्राफ़ प्रतीकात्मक', 940, 600, 24, K.steel, {a: 'right', w: 500});
    pop(780, 820, P(t, s.w('19%') - .1, .35), () => T('−19%', 0, 0, 130, '#7ee0a0', {a: 'center', f: F.bold, w: 800, glow: '#2f9e63', gb: 20}));
    pop(540, 420, P(t, s.w('95') - .2, .35), () => T('~$95', 0, 0, 160, '#fff', {a: 'center', f: F.bold, w: 800, glow: K.oil, gb: 30}));
    vign(.7);
  }},
/* 13 END question (no captions): petrol pump meter */
{ at: 'क्या आपको', tin: 'zoomin', sfx: [[0, 'impact_big'], [.3, 'ticks', 2.4], ['कमेंट', 'impact_small']],
  draw(t, d, s) {
    bgChar('#0b0906', '#17120c', '#050403'); glowAt(540, 900, 700, '242,165,65', .16); cam(t, d, 1, 1.05);
    ctx.save(); ctx.translate(540, 1000); ctx.fillStyle = '#c23a2a'; rr(-230, -380, 460, 760, 40); ctx.fill(); ctx.fillStyle = '#1b1b1d'; rr(-180, -300, 360, 260, 18); ctx.fill();
    const v = (100 + Math.sin(NOW * 2.2) * 8).toFixed(2); T('₹ ' + v, 0, -150, 76, '#7ef2a0', {a: 'center', f: F.mono, w: 700, glow: '#2f9e63', gb: 16}); T('प्रति लीटर ?', 0, -80, 30, '#9aa3ad', {a: 'center', w: 500});
    ctx.fillStyle = '#e9e2d0'; rr(-160, 20, 320, 120, 14); ctx.fill(); T('पेट्रोल', 0, 100, 60, '#c23a2a', {a: 'center', f: F.bold, w: 800});
    ctx.strokeStyle = '#111'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(230, -100); ctx.quadraticCurveTo(360, 0, 320, 300); ctx.stroke(); ctx.restore();
    pop(540, 380, P(t, .15, .35), () => { T('क्या पेट्रोल', 0, -50, 80, K.bone, {a: 'center', f: F.bold, w: 800}); T('अब सस्ता होगा?', 0, 60, 96, K.oil, {a: 'center', f: F.bold, w: 800, glow: K.oil, gb: 24}); });
    pop(540, 1650, P(t, s.w('कमेंट') - .2, .3), () => { rr(-320, -56, 640, 112, 56); ctx.fillStyle = K.red; ctx.fill(); T('कमेंट में बताइए ↓', 0, 20, 58, '#fff', {a: 'center', f: F.bold, w: 800}); });
    vign(.8);
  }},
];
function hudPanel3(x, y, w, h) { ctx.save(); ctx.fillStyle = 'rgba(4,12,22,.75)'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = 'rgba(95,212,255,.6)'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h); ctx.restore(); brackets(x - 10, y - 10, w + 20, h + 20, K.cyan, 40, 4); }
function dossier(x, y, w, h, rot, k, fn) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= clamp(k * 2); const sc = lerp(1.2, 1, eo(k)); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 24; ctx.fillStyle = '#e9dfc6'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent'; fn(-w / 2, -h / 2, w, h); ctx.restore(); }
REEL({scenes: S3, file: 3, tag: 'WAR ROOM', accent: '#b8401f', hl: '#f2a541', capBox: 'rgba(184,64,31,.95)', noCap: [5, 8], mid: [9], poster: 3,
  images: {hormuz_night: 'assets/hormuz_night.jpg', hormuz_modis: 'assets/hormuz_modis.jpg'}});
startPlayer(() => { buildGlobe(); });
