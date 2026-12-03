/* Reel 2 — GTA 6: 24 घंटे में 3.8 अरब डॉलर. Look: neon night (magenta / cyan), HUD graphics, speed ramps.
   No official game art, logos or characters: everything here is generic, drawn in code. */
const N = {pink: '#ff3d8b', cyan: '#3df2ff', violet: '#8b5cff', gold: '#ffd166', green: '#5cff9d', ink: '#07030f', bone: '#f4eefc'};
function neonText(s, x, y, size, col = N.pink, o = {}) { T(s, x, y, size, '#fff', {a: 'center', f: F.bold, w: 800, glow: col, gb: 40, ...o}); T(s, x, y, size, '#fff', {a: 'center', f: F.bold, w: 800, glow: col, gb: 12, ...o}); }
function hudPanel(x, y, w, h, col = N.cyan) { ctx.save(); ctx.fillStyle = 'rgba(8,4,22,.72)'; ctx.beginPath(); ctx.moveTo(x + 24, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h - 24); ctx.lineTo(x + w - 24, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x, y + 24); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.shadowColor = col; ctx.shadowBlur = 16; ctx.stroke(); ctx.restore(); }
function sunset(y0 = 1100) { const g = ctx.createLinearGradient(0, 0, 0, y0); g.addColorStop(0, '#0a0320'); g.addColorStop(.6, '#3a0b4a'); g.addColorStop(1, '#ff4f7b'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, y0); }
function retroGrid(t, y0 = 1100, col = 'rgba(255,61,139,.7)') { ctx.fillStyle = '#07030f'; ctx.fillRect(0, y0, W, H - y0); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.shadowColor = N.pink; ctx.shadowBlur = 10;
  for (let i = -12; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 40, y0); ctx.lineTo(540 + i * 260, H); ctx.stroke(); }
  for (let j = 0; j < 14; j++) { const f = ((j + (t * 1.5) % 1) / 14) ** 2, y = y0 + f * (H - y0); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } ctx.restore(); }
function scrollRain(a = .25) { ctx.save(); ctx.strokeStyle = `rgba(170,200,255,${a})`; ctx.lineWidth = 2; for (let i = 0; i < 90; i++) { const x = hash(i) * W, y = (hash(i + 7) * H + NOW * 1900 * (0.7 + hash(i) * .5)) % H; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 40); ctx.stroke(); } ctx.restore(); }
function silhouette(x, y, s, hair, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.ellipse(0, -330, 70, 86, 0, 0, 7); ctx.fill();
  if (hair) { ctx.beginPath(); ctx.ellipse(10, -300, 95, 120, .15, Math.PI * .9, Math.PI * 2.1); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-40, -250); ctx.lineTo(40, -250); ctx.lineTo(60, -200); ctx.quadraticCurveTo(200, -180, 220, 0); ctx.lineTo(-220, 0); ctx.quadraticCurveTo(-200, -180, -60, -200); ctx.closePath(); ctx.fill(); ctx.restore(); }

/* ---------- 3D neon city ---------- */
let CITY = null;
function windowTex(seed, warm) { const c = mk(64, 256), g = c.getContext('2d'), r = rng(seed); g.fillStyle = '#05030c'; g.fillRect(0, 0, 64, 256);
  for (let y = 4; y < 256; y += 10) for (let x = 4; x < 64; x += 10) if (r() < .45) { const cols = warm ? ['#ffd59a', '#ff9f6b', '#fff1c9'] : ['#9fe8ff', '#ff7ab8', '#c8b6ff', '#fff'];
    g.fillStyle = cols[Math.floor(r() * cols.length)]; g.globalAlpha = .4 + r() * .6; g.fillRect(x, y, 6, 6); } return G3.canvasTex(c); }
function buildCity() {
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x12052a, .028); scene.background = null;
  const camera = new THREE.PerspectiveCamera(55, W / H, .1, 300);
  scene.add(new THREE.HemisphereLight(0x6a4cff, 0x1a0010, .8));
  const moon = new THREE.DirectionalLight(0xff6fb0, 1.2); moon.position.set(-10, 20, -30); scene.add(moon);
  const texs = [windowTex(1), windowTex(2), windowTex(3, true), windowTex(4)];
  const mats = texs.map(t => new THREE.MeshStandardMaterial({color: 0x0c0818, roughness: .5, metalness: .6, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 1.4}));
  const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, .5, 0); const r = rng(9); const towers = [];
  for (let i = -9; i <= 9; i++) for (let j = 0; j < 26; j++) { if (Math.abs(i) < 1) continue; if (r() < .18) continue;
    const h = 2 + r() ** 2.2 * (j > 10 ? 30 : 14) * (Math.abs(i) < 4 ? 1.3 : .8), w = 1.2 + r() * 1.4;
    const m = new THREE.Mesh(box, mats[Math.floor(r() * 4)]); m.scale.set(w, h, w); m.position.set(i * 3.1 + (r() - .5), 0, -j * 3.4 - 2); scene.add(m); towers.push(m);
    if (r() < .22) { const sign = new THREE.Mesh(new THREE.PlaneGeometry(w * .9, .5), new THREE.MeshBasicMaterial({color: [0xff3d8b, 0x3df2ff, 0x8b5cff, 0xffd166][Math.floor(r() * 4)], fog: true}));
      sign.position.set(m.position.x + (i < 0 ? w / 2 + .02 : -w / 2 - .02), h * (.3 + r() * .5), m.position.z); sign.rotation.y = i < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(sign); } }
  const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({color: 0x080410, roughness: .18, metalness: .9})); road.rotation.x = -Math.PI / 2; scene.add(road);
  // palm silhouettes along the avenue
  const palmMat = new THREE.MeshBasicMaterial({color: 0x05010a});
  for (let j = 0; j < 14; j++) for (const sx of [-1, 1]) { const g = new THREE.Group(); const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.08, .14, 5, 6), palmMat); trunk.position.y = 2.5; g.add(trunk);
    for (let k = 0; k < 7; k++) { const leaf = new THREE.Mesh(new THREE.ConeGeometry(.18, 2.2, 4), palmMat); leaf.position.y = 5; leaf.rotation.z = Math.PI / 2.4; leaf.rotation.y = k / 7 * Math.PI * 2; leaf.geometry.translate(0, 1.1, 0); g.add(leaf); }
    g.position.set(sx * 2.2, 0, -j * 7 - 3); g.rotation.z = sx * .05; scene.add(g); }
  // car light streaks
  const cars = []; const cg = new THREE.BoxGeometry(.12, .08, 1.6);
  for (let k = 0; k < 40; k++) { const red = k % 2; const c = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({color: red ? 0xff2244 : 0xfff2d0})); c.position.set(red ? .7 : -.7, .2, -hash(k) * 90); scene.add(c); cars.push([c, red, hash(k + 3)]); }
  CITY = {scene, camera, cars, mats};
}
function cityShot(t, from, to, look, o = {}) {
  const {camera, cars} = CITY; camera.fov = o.fov || 55;
  camera.position.set(lerp(from[0], to[0], t), lerp(from[1], to[1], t), lerp(from[2], to[2], t)); camera.lookAt(look[0], look[1], look[2] - t * (o.lookDz || 0));
  cars.forEach(([c, red, h]) => { c.position.z = ((red ? 1 : -1) * NOW * 22 * (.7 + h * .6) + h * 90) % 90 - 88 * (red ? 0 : 1); if (c.position.z > 2) c.position.z -= 92; if (c.position.z < -92) c.position.z += 92; });
  G3.draw(CITY.scene, camera, {exposure: o.exp || 1.15});
}

const S2 = [
/* 0 HOOK: fast push into a neon city, 24h clock */
{ tin: null, sfx: [[0, 'impact_big'], [.1, 'riser', 1.4], [1.5, 'bassdrop'], [.2, 'clock', 2]], noHud: true,
  draw(t, d, s) {
    sunset(1300); glowAt(540, 1150, 700, '255,79,123', .35);
    cityShot(ramp(t / d, .25, .7, .2), [0, 9, 26], [0, 2.2, -6], [0, 4, -40], {lookDz: 10});
    scrollRain(.12); vign(.75);
    pop(540, 520, P(t, .15, .35), () => { neonText(String(Math.round(24 * eo(P(t, .2, 1.4)))), 0, 40, 300, N.pink); T('घंटे', 0, 150, 80, N.cyan, {a: 'center', f: F.bold, w: 800, glow: N.cyan, gb: 20}); });
    hudText('LAUNCH +00:' + String(Math.floor(t * 9) % 60).padStart(2, '0'), 60, 200, 30, N.cyan);
    shake(t, 1.5, 20);
  }},
/* 1 $3.8 bn counter */
{ at: 'और 3.8', tin: 'glitch', src: 'BBC · Reuters · Variety (Take-Two/Rockstar)', sfx: [[.1, 'coins', 1.6], ['डॉलर', 'impact'], ['डॉलर', 'cash']],
  draw(t, d, s) {
    ctx.fillStyle = N.ink; ctx.fillRect(0, 0, W, H); retroGrid(NOW, 1150); sunset(1150);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,209,102,.9)'; ctx.beginPath(); ctx.arc(540, 1150, 330, Math.PI, 0); ctx.fill(); ctx.restore();
    for (let i = 0; i < 8; i++) { ctx.fillStyle = '#0a0320'; ctx.fillRect(200, 900 + i * 32, 680, 6 + i * 2.2); }
    const v = 3.8 * eo(ramp(P(t, .1, Math.max(.6, s.w('डॉलर') - .1)), .3, .7, .4));
    hudPanel(120, 330, 840, 380, N.gold);
    T('$', 220, 600, 200, N.gold, {a: 'center', f: F.bold, w: 800, glow: N.gold, gb: 30});
    T(v.toFixed(2), 600, 600, 230, '#fff', {a: 'center', f: F.bold, w: 800, glow: N.gold, gb: 40});
    T('अरब डॉलर · पहले 24 घंटे', 540, 680, 40, N.gold, {a: 'center', f: F.body, w: 600});
    for (let i = 0; i < 26; i++) { const x = hash(i) * W, y = ((NOW * 500 * (.5 + hash(i + 2))) + hash(i + 4) * H) % H; T('$', x, y, 40 + hash(i) * 40, 'rgba(92,255,157,.5)', {f: F.bold, w: 800}); }
    vign(.7);
  }},
/* 2 ₹30,000 crore+ */
{ at: 'यानी 30', tin: 'whip', src: 'डॉलर→रुपया अनुमान (~₹85/$)', sfx: [[.1, 'impact_small'], [.3, 'coins', 1.2], [1.2, 'stamp']],
  draw(t, d, s) {
    bgChar('#0b0318', '#1a0730', '#05010c'); haze(5, '255,61,139', .06);
    // stacked note bricks in iso
    const n = Math.round(22 * eo(P(t, .1, 1.6)));
    for (let i = 0; i < n; i++) { const c = i % 6, r = Math.floor(i / 6); isoBar(250 + c * 95 - r * 30, 1200 - r * 80 - (c % 2) * 6, 90, 60, 60, '#2f9e63', '#5cff9d', '#1b5e3a'); }
    pop(540, 520, P(t, .2, .35), () => { T('₹ 30,000', 0, 0, 170, '#fff', {a: 'center', f: F.bold, w: 800, glow: N.green, gb: 30}); T('करोड़ से भी ज़्यादा', 0, 100, 70, N.green, {a: 'center', f: F.bold, w: 800}); });
    stamp('+', 900, 380, .2, P(t, 1.2, .3), N.pink, 120);
    vign(.75);
  }},
/* 3 SPECIAL: real Miami photo -> neon fictional city scan transition */
{ at: 'ये है', tin: 'flash', src: 'फ़ोटो: Daniel Christensen, CC BY-SA 3.0 (Wikimedia)', sfx: [[.1, 'whoosh'], [.6, 'servo', 1.4], [.6, 'digital'], [2.4, 'glitch'], [2.6, 'impact']],
  draw(t, d, s) {
    const sx = lerp(-80, W + 80, io(P(t, .6, 2.2))), z = lerp(1.0, 1.12, t / d);
    ctx.save(); cover(IMG.miami, z, lerp(140, -140, t / d), 0, .5, .5); grade('#3a3a70', null, .35); ctx.restore();
    // neon version: right of the scan line
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, sx, H); ctx.clip();
    cover(IMG.miami, z, lerp(140, -140, t / d), 0, .5, .5);
    ctx.globalCompositeOperation = 'color'; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7a2cff'); g.addColorStop(.55, '#ff3d8b'); g.addColorStop(1, '#3df2ff'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .35; cover(IMG.miami, z * 1.004, lerp(140, -140, t / d), 0, .5, .5); ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = 'rgba(61,242,255,.25)'; ctx.lineWidth = 1.5; for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.restore();
    ctx.save(); ctx.fillStyle = '#fff'; ctx.shadowColor = N.cyan; ctx.shadowBlur = 40; ctx.fillRect(sx - 3, 0, 6, H); ctx.restore();
    vign(.7);
    T('असली: मियामी', 60, 300, 40, '#fff', {f: F.mono, w: 700, al: 1 - P(t, 2, .4), stroke: 'rgba(0,0,0,.7)', sw: 8});
    pop(540, 520, P(t, 2.5, .35), () => { neonText('GTA 6', 0, 0, 230, N.pink); T('काल्पनिक शहर · वाइस सिटी', 0, 90, 44, N.cyan, {a: 'center', f: F.bold, w: 800, glow: N.cyan, gb: 14}); });
  }},
/* 4 "biggest launch in entertainment history" */
{ at: 'और Rockstar', tin: 'pixel', src: 'Rockstar / Take-Two का बयान', sfx: [[.1, 'impact_small'], [.4, 'typing', 1.2], ['इतिहास', 'braam'], ['लॉन्च', 'stamp']],
  draw(t, d, s) {
    sunset(1100); cityShot(.2 + t / d * .25, [6, 4, 10], [-4, 6, 4], [0, 6, -30]); vign(.6);
    hudPanel(90, 360, 900, 520, N.cyan);
    T('ROCKSTAR के मुताबिक़', 140, 440, 34, N.cyan, {f: F.mono, w: 700});
    const lines = ['मनोरंजन के', 'इतिहास का', 'सबसे बड़ा लॉन्च'];
    lines.forEach((l, i) => slideIn(540, 560 + i * 110, P(t, .3 + i * .35, .35), -200, 0, () => T(l, 0, 0, i === 2 ? 96 : 84, i === 2 ? N.gold : '#fff', {a: 'center', f: F.bold, w: 800, glow: i === 2 ? N.gold : null, gb: 24})));
    stamp('RECORD', 800, 1000, -.15, P(t, s.w('लॉन्च') - .05, .3), N.pink, 80);
  }},
/* 5 records broken: games + films (cards shatter) */
{ at: 'इसने हर', tin: 'glitch', src: 'BBC · Variety', sfx: [[.1, 'impact_small'], ['फ़िल्म', 'glitch'], ['रिकॉर्ड', 'impact'], ['रिकॉर्ड', 'stamp']],
  draw(t, d, s) {
    corkBg(.55); ctx.fillStyle = 'rgba(40,0,60,.35)'; ctx.fillRect(0, 0, W, H);
    const br = P(t, s.w('रिकॉर्ड') - .1, .5);
    [['हर गेम लॉन्च', 'का रिकॉर्ड', 290, 720, -.06, 0], ['किसी भी फ़िल्म की', 'एक दिन की कमाई', 790, 900, .07, s.w('फ़िल्म') - .3]].forEach(([a, b, x, y, r, at], i) => {
      note(x, y, 430, 340, r, P(t, at, .35), [{t: a, size: 42}, {t: b, size: 42}], {top: 120, lh: 64, bg: i ? '#d9f1ff' : '#ffe9f3'});
      if (br > 0) { ctx.save(); ctx.strokeStyle = 'rgba(30,20,30,.85)'; ctx.lineWidth = 3; for (let k = 0; k < 7; k++) { const a2 = k / 7 * 6.28 + i; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a2) * 220 * eo(br), y + Math.sin(a2) * 170 * eo(br)); ctx.stroke(); } ctx.restore(); }
      stamp('टूटा', x, y + 40, r - .2, P(t, s.w('रिकॉर्ड') + i * .2, .3), N.pink, 80); });
    pop(540, 360, P(t, .1, .35), () => neonText('रिकॉर्ड', 0, 0, 120, N.pink));
    vign(.8);
  }},
/* 6 pre-orders: 3.25 crore copies */
{ at: 'लॉन्च से', tin: 'zoomin', src: 'BBC · Reuters', sfx: [[.1, 'digital'], [.3, 'ticks', 2], ['बिक', 'impact'], ['बिक', 'cash']],
  draw(t, d, s) {
    bgChar('#060214', '#140733', '#030109'); haze(5, '61,242,255', .05); cam(t, d, 1, 1.06);
    const k = eo(P(t, .2, Math.max(.6, s.w('बिक') - .2)));
    for (let i = 0; i < 40; i++) { const c = i % 8, r = Math.floor(i / 8), on = i / 40 < k; if (!on) continue;
      const x = 150 + c * 100 + (r % 2) * 50, y = 1250 - r * 95; isoBar(x, y, 78, 40, 90, '#1a1033', '#ff3d8b', '#0d0620'); ctx.fillStyle = N.cyan; ctx.fillRect(x + 8, y - 80, 62, 8); }
    hudPanel(110, 330, 860, 360, N.pink);
    T('PRE-ORDER · लॉन्च से पहले', 160, 400, 32, N.pink, {f: F.mono, w: 700});
    T(num(Math.round(32500000 * k)), 540, 560, 132, '#fff', {a: 'center', f: F.bold, w: 800, glow: N.pink, gb: 26});
    T('कॉपियाँ (3 करोड़ 25 लाख)', 540, 640, 42, N.cyan, {a: 'center', w: 600});
    vign(.75);
  }},
/* 7 2013 vs 2026 split screen: GTA 5 vs GTA 6 */
{ at: '13 साल पहले', tin: 'wipe', src: 'Take-Two (2013) · BBC/Reuters (2026)', sfx: [[.1, 'whoosh'], ['पाँच', 'tick'], ['1.15', 'impact_small'], ['कमाए', 'coins', .8]],
  draw(t, d, s) {
    const sp = eo(P(t, .1, .5));
    ctx.fillStyle = '#120a06'; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W / 2 * sp + 2, H); ctx.clip(); bgChar('#2a1e12', '#1a120a', '#0c0805'); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(W / 2, 0, W / 2, H); ctx.clip(); bgChar('#140733', '#0b0320', '#05010c'); ctx.restore();
    ctx.fillStyle = N.pink; ctx.fillRect(W / 2 - 3, 0, 6, H * sp);
    T('2013', 270, 360, 100, '#e8c98f', {a: 'center', f: F.head, w: 400}); T('GTA 5', 270, 450, 60, '#e8c98f', {a: 'center', f: F.bold, w: 800});
    T('2026', 810, 360, 100, '#fff', {a: 'center', f: F.bold, w: 800, glow: N.pink, gb: 20}); T('GTA 6', 810, 450, 60, N.cyan, {a: 'center', f: F.bold, w: 800});
    const k5 = eo(P(t, s.w('1.15') - .4, .9)), k6 = eo(P(t, s.w('कमाए') + .2, 1));
    const base = 1320, sc = 150;
    isoBar(170, base, 200, 60, sc * 1.15 * k5, '#a9824d', '#e8c98f', '#5e4626'); T('$1.15 अरब', 300, base - sc * 1.15 * k5 - 70, 46, '#e8c98f', {a: 'center', f: F.bold, w: 800, al: k5}); T('5 दिन', 270, base + 70, 46, '#e8c98f', {a: 'center', f: F.bold, w: 800, al: k5});
    isoBar(710, base, 200, 60, sc * 3.8 * k6, '#ff3d8b', '#ff9cc4', '#8a1146'); T('$3.8 अरब', 840, base - sc * 3.8 * k6 - 70, 46, '#fff', {a: 'center', f: F.bold, w: 800, al: k6, glow: N.pink, gb: 16}); T('1 दिन', 810, base + 70, 46, N.cyan, {a: 'center', f: F.bold, w: 800, al: k6});
    vign(.7);
  }},
/* 8 3x in one day — speed ramp punch */
{ at: 'GTA 6 ने एक', tin: 'flash', src: 'BBC · Reuters', sfx: [[.1, 'riser', 1.2], ['तीन', 'impact_big'], ['तीन', 'bassdrop']],
  draw(t, d, s) {
    sunset(1250); cityShot(ramp(t / d, .3, .6, .15), [0, 30, 10], [0, 3, -10], [0, 0, -40]); vign(.65);
    const k = P(t, s.w('तीन') - .15, .3);
    pop(540, 640, k, () => { neonText('3x', 0, 0, 360, N.pink); T('एक ही दिन में', 0, 130, 70, N.cyan, {a: 'center', f: F.bold, w: 800, glow: N.cyan, gb: 18}); });
    shake(t, s.w('तीन'), 30);
  }},
/* 9 MID HOOK (no captions): why this madness? mystery glitch */
{ at: 'लेकिन सबसे', tin: 'glitch', noHud: true, sfx: [[0, 'impact_big'], [.3, 'heartbeat'], [1.2, 'heartbeat'], [2.0, 'glitch'], [2.2, 'heartbeat']],
  draw(t, d, s) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const fl = hash(Math.floor(NOW * 14)) > .85 ? .4 : 1;
    ctx.save(); ctx.globalAlpha = .25 * fl; cover(IMG.miami, 1.3, 0, 0); ctx.globalCompositeOperation = 'color'; ctx.fillStyle = '#ff3d8b'; ctx.fillRect(0, 0, W, H); ctx.restore();
    pop(540, 700, P(t, .1, .4), () => T('सबसे बड़ा सवाल…', 0, 0, 80, '#fff', {a: 'center', f: F.head, w: 400}));
    const k = P(t, s.w('इतना') - .1, .35);
    pop(540, 1000, k, () => { ctx.save(); ctx.translate((hash(Math.floor(NOW * 20)) - .5) * 20 * fl, 0); neonText('इतना पागलपन', 0, 0, 104, N.pink); neonText('क्यों?', 0, 170, 180, N.cyan); ctx.restore(); });
    for (let i = 0; i < 6; i++) { const y = hash(Math.floor(NOW * 12) + i) * H; ctx.fillStyle = 'rgba(61,242,255,.15)'; ctx.fillRect(0, y, W, 6 + hash(i) * 20); }
    scanlines(.1);
  }},
/* 10 13-year wait: calendar years flip 2013 -> 2026 */
{ at: '13 साल का', tin: 'zoomin', sfx: [[.1, 'ticks', 1.6], [1.6, 'impact']],
  draw(t, d, s) {
    bgChar('#0b0318', '#1c0838', '#05010c'); retroGrid(NOW * .5, 1300, 'rgba(139,92,255,.5)');
    const yr = Math.round(lerp(2013, 2026, eo(P(t, .1, 1.5))));
    hudPanel(240, 520, 600, 520, N.violet); ctx.fillStyle = N.pink; ctx.fillRect(240, 520, 600, 100);
    T('इंतज़ार', 540, 595, 54, '#fff', {a: 'center', f: F.bold, w: 800});
    T(String(yr), 540, 880, 220, '#fff', {a: 'center', f: F.bold, w: 800, glow: N.violet, gb: 30});
    pop(540, 1180, P(t, 1.5, .3), () => T('13 साल', 0, 0, 100, N.gold, {a: 'center', f: F.bold, w: 800, glow: N.gold, gb: 20}));
    vign(.7);
  }},
/* 11 Florida -> fictional Leonida map comparison */
{ at: 'फ़्लोरिडा', tin: 'iris', src: 'नक्शा: US Census (us-atlas)', sfx: [[.1, 'sonar'], [.6, 'servo', 1], ['लियोनिडा', 'holo'], ['लियोनिडा', 'impact_small']],
  draw(t, d, s) {
    bgChar('#050214', '#0b0428', '#020108'); haze(5, '61,242,255', .05);
    const pr = geoProj({cx: 560, cy: 960, scale: 120, focus: [-83.3, 27.8], tilt: lerp(.2, .75, io(t / d)), yaw: lerp(-.1, .15, t / d)});
    const m = P(t, s.w('लियोनिडा') - .4, .8);
    ctx.save(); polyPath(pr, FL); ctx.fillStyle = `rgba(${Math.round(lerp(40, 40, m))},${Math.round(lerp(60, 10, m))},${Math.round(lerp(90, 60, m))},.9)`; ctx.fill();
    ctx.strokeStyle = m > .5 ? N.pink : N.cyan; ctx.lineWidth = 4; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 24; ctx.stroke(); ctx.restore();
    if (m > 0) { ctx.save(); polyPath(pr, FL); ctx.clip(); ctx.globalAlpha = m; ctx.strokeStyle = 'rgba(255,61,139,.35)'; ctx.lineWidth = 2; for (let x = 0; x < W; x += 36) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 300, H); ctx.stroke(); } ctx.restore(); }
    const mia = pr(-80.19, 25.76); target(mia[0], mia[1], 30, P(t, .5, .4), m > .5 ? N.pink : N.cyan, m > .5 ? 'VICE CITY' : 'MIAMI');
    T(m > .5 ? 'लियोनिडा (काल्पनिक)' : 'फ़्लोरिडा (असली)', 540, 380, 70, '#fff', {a: 'center', f: F.bold, w: 800, glow: m > .5 ? N.pink : N.cyan, gb: 20});
    T('खुली दुनिया', 540, 460, 40, N.gold, {a: 'center', w: 600});
    scanlines(.06); vign(.7);
  }},
/* 12 new characters: two silhouette case files */
{ at: 'और नए', tin: 'tear', src: 'Rockstar (ट्रेलर में घोषित नाम)', sfx: [[.1, 'paper'], ['लूसिया', 'pin'], ['जेसन', 'pin'], [1.6, 'string']],
  draw(t, d, s) {
    corkBg(.5); ctx.fillStyle = 'rgba(60,0,60,.3)'; ctx.fillRect(0, 0, W, H);
    [['लूसिया', 300, -.05, true, s.w('लूसिया') - .4, N.pink], ['जेसन', 780, .06, false, s.w('जेसन') - .4, N.cyan]].forEach(([nm, x, r, hair, at, col]) => {
      const k = P(t, at, .35); if (k <= 0) return; ctx.save(); ctx.translate(x, 860); ctx.rotate(r); ctx.globalAlpha = clamp(k * 2); const sc = lerp(1.3, 1, eo(k)); ctx.scale(sc, sc);
      ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 30; ctx.fillStyle = '#f4f0e6'; ctx.fillRect(-210, -300, 420, 560); ctx.shadowColor = 'transparent';
      const g = ctx.createLinearGradient(0, -280, 0, 160); g.addColorStop(0, '#1a0733'); g.addColorStop(1, col); ctx.fillStyle = g; ctx.fillRect(-190, -280, 380, 430);
      silhouette(0, 150, .8, hair, '#07030f'); T('?', 0, -40, 160, 'rgba(255,255,255,.25)', {a: 'center', f: F.bold, w: 800});
      T(nm, 0, 225, 62, '#2a2420', {a: 'center', f: F.hand, w: 700}); ctx.restore(); pin(x, 580); });
    rope(300, 580, 780, 580, P(t, 1.5, .6), N.pink, 60);
    stamp('नए किरदार', 540, 1290, -.06, P(t, .2, .3), N.pink, 70);
    vign(.8);
  }},
/* 13 212 GB download bar */
{ at: '212', tin: 'pixel', src: 'BBC · Reuters', sfx: [[.1, 'digital'], [.2, 'ticks', 2.4], [2.2, 'beep']],
  draw(t, d, s) {
    bgChar('#03020a', '#0b0620', '#020106'); haze(4, '92,255,157', .04);
    const k = eo(P(t, .1, 2.2)); hudPanel(100, 620, 880, 420, N.green);
    T('DOWNLOADING…', 150, 700, 34, N.green, {f: F.mono, w: 700});
    T(Math.round(212 * k) + ' GB', 540, 880, 170, '#fff', {a: 'center', f: F.bold, w: 800, glow: N.green, gb: 30});
    rr(150, 940, 780, 40, 20); ctx.fillStyle = 'rgba(92,255,157,.15)'; ctx.fill(); rr(150, 940, 780 * k, 40, 20); ctx.fillStyle = N.green; ctx.fill();
    T('फ़ाइल का साइज़', 540, 560, 54, '#fff', {a: 'center', f: F.bold, w: 800});
    vign(.7);
  }},
/* 14 launch night: internet traffic spikes across countries */
{ at: 'लॉन्च की रात', tin: 'zoomin', src: 'BBC · Reuters', sfx: [[.1, 'sonar'], [.4, 'blips'], [1.2, 'blips'], [2.0, 'alarm', 1], [2.6, 'impact']],
  draw(t, d, s) {
    bgChar('#02030c', '#060a1e', '#010208');
    const pr = geoProj({cx: 540, cy: 980, scale: 5.6, focus: [10, 25], tilt: .55, yaw: Math.sin(NOW * .15) * .1});
    polyPath(pr, LAND); ctx.fillStyle = '#121a36'; ctx.fill(); ctx.strokeStyle = 'rgba(61,242,255,.4)'; ctx.lineWidth = 1.5; ctx.stroke();
    const spots = [[-80, 26], [-74, 40.7], [-118, 34], [-0.1, 51.5], [2.3, 48.8], [13.4, 52.5], [77.2, 28.6], [72.9, 19], [139.7, 35.7], [-46.6, -23.5], [151.2, -33.9], [55.3, 25.2], [37.6, 55.7], [126.9, 37.5]];
    spots.forEach((p, i) => beamPin(pr, p[0], p[1], 3 + hash(i) * 5 + Math.sin(NOW * 6 + i) * .8, P(t, .2 + i * .1, .4), i % 2 ? N.pink : N.cyan));
    pop(540, 340, P(t, .1, .35), () => { T('इंटरनेट ट्रैफ़िक', 0, 0, 80, '#fff', {a: 'center', f: F.bold, w: 800, glow: N.cyan, gb: 18}); T('कई देशों में रिकॉर्ड टूटे', 0, 80, 50, N.pink, {a: 'center', f: F.bold, w: 800}); });
    vign(.7);
  }},
/* 15 online multiplayer still to come */
{ at: 'और ऑनलाइन', tin: 'glitch', sfx: [[.1, 'holo'], [.5, 'digital'], [1.4, 'stamp']],
  draw(t, d, s) {
    sunset(1200); cityShot(.6 + t / d * .2, [-3, 3, 2], [3, 3.5, -4], [0, 5, -30]); vign(.7);
    hudPanel(160, 560, 760, 360, N.cyan);
    ctx.save(); ctx.translate(540, 680); ctx.rotate(NOW * 4); ctx.strokeStyle = N.cyan; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 50, 0, 4.5); ctx.stroke(); ctx.restore();
    T('ONLINE MULTIPLAYER', 540, 820, 46, '#fff', {a: 'center', f: F.mono, w: 700});
    T('अभी आना बाकी है', 540, 880, 44, N.gold, {a: 'center', f: F.bold, w: 800});
    stamp('COMING SOON', 540, 1060, -.08, P(t, 1.3, .3), N.pink, 64);
  }},
/* 16 END question (no captions) */
{ at: 'क्या आपने', tin: 'flash', sfx: [[0, 'impact_big'], [.3, 'swell', 1.5], ['कमेंट', 'impact_small']],
  draw(t, d, s) {
    sunset(1250); cityShot(io(t / d) * .5, [0, 12, 30], [0, 5, 8], [0, 6, -40]); vign(.7);
    pop(540, 500, P(t, .15, .35), () => { neonText('क्या आपने', 0, -90, 90, N.cyan); neonText('GTA 6 खेला?', 0, 40, 120, N.pink); });
    pop(540, 840, P(t, s.w('या'), .35), () => T('या अभी भी इंतज़ार है?', 0, 0, 64, '#fff', {a: 'center', f: F.bold, w: 800, stroke: 'rgba(0,0,0,.6)', sw: 10}));
    pop(540, 1650, P(t, s.w('कमेंट') - .2, .3), () => { rr(-320, -56, 640, 112, 56); ctx.fillStyle = N.pink; ctx.fill(); T('कमेंट में बताइए ↓', 0, 20, 58, '#fff', {a: 'center', f: F.bold, w: 800}); });
  }},
];
REEL({scenes: S2, file: 2, tag: 'GAMING FILE', accent: '#ff3d8b', hl: '#3df2ff', capBox: 'rgba(255,61,139,.95)', noCap: [5, 8], mid: [9], poster: 3,
  images: {miami: 'assets/miami.jpg'}});
startPlayer(() => { buildCity(); });
