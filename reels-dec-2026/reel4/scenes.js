/* Reel 4 — अमेरिका में 20 साल की सबसे बड़ी लहर: भारत पर असर. Look: dusk navy, marble white, party colours only as neutral data (blue = Democrats, red = Republicans). */
const U = {navy: '#050a18', blue: '#2f6bff', red: '#e5484d', bone: '#f1ece2', gold: '#e8b84a', steel: '#8b95a7', ink: '#0b1020'};
/* ---------- 3D Capitol (procedural, own model) ---------- */
let CAP3 = null;
function buildCapitol() {
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x0a1230, 18, 70);
  const camera = new THREE.PerspectiveCamera(42, W / H, .1, 200);
  scene.add(new THREE.HemisphereLight(0x7f9cff, 0x1a1008, .9));
  const sun = new THREE.DirectionalLight(0xffc48a, 3.2); sun.position.set(-14, 8, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 60}); scene.add(sun);
  const marble = new THREE.MeshStandardMaterial({color: 0xf2ece0, roughness: .55, metalness: .05});
  const dark = new THREE.MeshStandardMaterial({color: 0x2a3142, roughness: .8});
  const add = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(.5, .5, 1, 24), col = new THREE.CylinderGeometry(.09, .1, 1, 12);
  add(box, marble, 0, .9, 0, 6, 1.8, 3.4); add(box, marble, -6.2, .7, 0, 6.6, 1.4, 2.8); add(box, marble, 6.2, .7, 0, 6.6, 1.4, 2.8);
  add(box, marble, -10, .9, 0, 1.6, 1.8, 3.6); add(box, marble, 10, .9, 0, 1.6, 1.8, 3.6);
  for (const wx of [-6.2, 6.2]) for (let i = 0; i < 18; i++) add(col, marble, wx - 3 + i * .35, .75, 1.5, 1, 1.1, 1);
  for (let i = 0; i < 10; i++) add(col, marble, -1.8 + i * .4, 1.0, 1.85, 1.2, 1.6, 1.2);
  const ped = new THREE.Mesh(new THREE.ConeGeometry(2.4, .7, 4, 1), marble); ped.rotation.y = Math.PI / 4; ped.scale.set(1, 1, .35); ped.position.set(0, 2.15, 1.7); scene.add(ped);
  add(cyl, marble, 0, 2.1, 0, 3.6, .6, 3.6);
  add(cyl, marble, 0, 2.9, 0, 3.0, 1.2, 3.0);
  for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; add(col, marble, Math.cos(a) * 1.62, 3.0, Math.sin(a) * 1.62, 1, 1.3, 1); }
  add(cyl, marble, 0, 3.75, 0, 3.4, .25, 3.4); add(cyl, marble, 0, 4.2, 0, 2.7, .8, 2.7);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.35, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), marble); dome.position.y = 4.55; dome.scale.y = 1.25; dome.castShadow = true; scene.add(dome);
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; const rib = new THREE.Mesh(new THREE.TorusGeometry(1.36, .025, 4, 24, Math.PI / 2), marble); rib.position.y = 4.55; rib.scale.y = 1.25; rib.rotation.y = a; rib.rotation.z = 0; scene.add(rib); }
  add(cyl, marble, 0, 6.35, 0, .55, .7, .55); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; add(col, marble, Math.cos(a) * .3, 6.35, Math.sin(a) * .3, .5, .6, .5); }
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.3, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), marble); cap.position.y = 6.7; scene.add(cap);
  add(new THREE.CylinderGeometry(.04, .07, .8, 8), new THREE.MeshStandardMaterial({color: 0x6b5a40, metalness: .6, roughness: .4}), 0, 7.3, 0);
  // windows glow
  const glow = new THREE.MeshBasicMaterial({color: 0xffd9a0});
  for (const wx of [-6.2, 6.2]) for (let i = 0; i < 16; i++) add(new THREE.PlaneGeometry(.16, .3), glow, wx - 2.8 + i * .37, .55, 1.41);
  // grounds: lawn, mall, reflecting pool, trees
  const g = add(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({color: 0x0f1a12, roughness: 1}), 0, 0, 0); g.rotation.x = -Math.PI / 2;
  const mall = add(new THREE.PlaneGeometry(8, 80), new THREE.MeshStandardMaterial({color: 0x1d2b1a, roughness: 1}), 0, .01, 44); mall.rotation.x = -Math.PI / 2;
  const pool = add(new THREE.PlaneGeometry(5, 5), new THREE.MeshStandardMaterial({color: 0x182a55, roughness: .05, metalness: .9}), 0, .02, 9); pool.rotation.x = -Math.PI / 2;
  const tree = new THREE.SphereGeometry(.6, 8, 6), tmat = new THREE.MeshStandardMaterial({color: 0x13241a, roughness: 1});
  const r = rng(4); for (let i = 0; i < 160; i++) { const x = (r() - .5) * 40, z = 4 + r() * 50; if (Math.abs(x) < 5) continue; add(tree, tmat, x, .5, z, 1, .8 + r() * .6, 1); }
  CAP3 = {scene, camera};
}
function capShot(k, a0, a1, r0, r1, y0, y1, ty = 3) { const a = lerp(a0, a1, k), rr2 = lerp(r0, r1, k); CAP3.camera.position.set(Math.sin(a) * rr2, lerp(y0, y1, k), Math.cos(a) * rr2); CAP3.camera.lookAt(0, ty, 0); G3.draw(CAP3.scene, CAP3.camera, {exposure: 1.05}); }
function duskSky() { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b1433'); g.addColorStop(.45, '#3b2a55'); g.addColorStop(.62, '#d27a4f'); g.addColorStop(1, '#1a1020'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
/* hemicycle of dots */
function hemi(cx, cy, R0, R1, n, nBlue, k, rows) { let tot = 0; const rad = []; for (let i = 0; i < rows; i++) { rad.push(lerp(R0, R1, i / (rows - 1))); tot += rad[i]; }
  const pts = []; let left = n; rad.forEach((R, i) => { const m = i === rows - 1 ? left : Math.round(n * R / tot); left -= m; for (let j = 0; j < m; j++) { const a = Math.PI * (j + .5) / m; pts.push([a, cx - Math.cos(a) * R, cy - Math.sin(a) * R]); } });
  pts.sort((a, b) => a[0] - b[0]); const dot = Math.max(5, (R1 - R0) / rows * .36);
  pts.forEach((p, i) => { const on = i / n < k; ctx.fillStyle = !on ? 'rgba(255,255,255,.12)' : i < nBlue ? U.blue : U.red; ctx.beginPath(); ctx.arc(p[1], p[2], dot, 0, 7); ctx.fill(); }); }
const STATE_NAMES = Object.keys(US);
function usMap(pr, fn) { for (const n of STATE_NAMES) { polyPath(pr, US[n]); fn(n); } }
function card(x, y, w, h, k, col, lines, ico) { slideIn(x, y, k, 0, 120, () => { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 40; rr(-w / 2, -h / 2, w, h, 26); ctx.fillStyle = 'rgba(10,16,34,.92)'; ctx.fill(); ctx.restore();
  rr(-w / 2, -h / 2, w, h, 26); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke(); rr(-w / 2, -h / 2, w, 90, [26, 26, 0, 0]); ctx.fillStyle = col; ctx.fill();
  T(lines[0], 0, -h / 2 + 64, 50, '#fff', {a: 'center', f: F.bold, w: 800}); if (ico) ico(0, -40); lines.slice(1).forEach((l, i) => T(l, 0, h / 2 - 150 + i * 70, 54, U.bone, {a: 'center', f: F.bold, w: 800})); }); }

const S4 = [
/* 0 HOOK: dramatic aerial of the Capitol (3D) */
{ tin: null, noHud: true, sfx: [[0, 'impact_big'], [.1, 'clock', 3.6], [1.8, 'braam']],
  draw(t, d, s) {
    duskSky(); capShot(io(t / d), -.9, -.35, 44, 28, 20, 9, 3.2); vign(.7);
    pop(540, 420, P(t, .2, .35), () => { T(String(Math.round(20 * eo(P(t, .2, 1.2)))) + ' साल में', 0, 0, 110, '#fff', {a: 'center', f: F.bold, w: 800, stroke: 'rgba(0,0,0,.5)', sw: 10}); T('पहली बार', 0, 120, 120, U.gold, {a: 'center', f: F.bold, w: 800, glow: U.gold, gb: 26}); });
    T('US CAPITOL · WASHINGTON D.C.', 540, 1390, 28, 'rgba(241,236,226,.8)', {a: 'center', f: F.mono, w: 700});
  }},
/* 1 the wave */
{ at: 'अमेरिका में', tin: 'whip', sfx: [[.1, 'whoosh'], [.3, 'swell', 1.2], [1.2, 'impact']],
  draw(t, d, s) {
    duskSky(); capShot(.6 + t / d * .3, -.35, .4, 28, 24, 9, 6, 3.2);
    const k = io(P(t, .1, 1.4)), y = lerp(H + 200, 900, k);
    ctx.save(); ctx.globalAlpha = .7; ctx.fillStyle = U.blue; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, y + Math.sin(x * .012 + NOW * 4) * 40); ctx.lineTo(W, H); ctx.closePath(); ctx.fill(); ctx.restore();
    pop(540, 520, P(t, .3, .35), () => T('ऐसी लहर', 0, 0, 160, '#fff', {a: 'center', f: F.bold, w: 800, glow: U.blue, gb: 40, stroke: 'rgba(0,0,0,.4)', sw: 8}));
    vign(.7);
  }},
/* 2 midterms: kinetic type, both houses */
{ at: 'मिडटर्म', tin: 'glitch', src: 'ET EnergyWorld (Emkay Global), नवंबर 2026', sfx: [[.1, 'impact_small'], [.3, 'typing', 1], ['दोनों', 'stamp']],
  draw(t, d, s) {
    bgChar(U.navy, '#0d1838', '#03060f'); haze(4, '47,107,255', .06);
    const words = [['मिडटर्म', 140, 70, U.steel], ['चुनाव', 140, 120, '#fff'], ['डेमोक्रेट्स', 100, 140, U.blue], ['दोनों सदन', 140, 120, U.gold]];
    words.forEach(([w, sz, _, c], i) => slideIn(540, 520 + i * 200, P(t, .1 + i * .35, .3), i % 2 ? 300 : -300, 0, () => T(w, 0, 0, sz, c, {a: 'center', f: F.bold, w: 800, glow: i === 2 ? U.blue : null, gb: 30})));
    stamp('कब्ज़ा', 760, 1300, -.1, P(t, s.w('कब्ज़ा') - .1, .3), U.blue, 80);
    vign(.75);
  }},
/* 3 split screen: Senate 54 / House 238 hemicycles */
{ at: 'सीनेट में', tin: 'wipe', src: 'ET EnergyWorld (Emkay Global)', sfx: [[.1, 'whoosh'], [.3, 'ticks', 1.4], ['54', 'impact'], ['238', 'impact'], ['238', 'coins', .8]],
  draw(t, d, s) {
    bgChar(U.navy, '#0b1430', '#03060f');
    ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(0, 960, W, 4);
    T('सीनेट', 540, 360, 70, '#fff', {a: 'center', f: F.bold, w: 800});
    hemi(540, 860, 150, 380, 100, 54, eo(P(t, .1, Math.max(.6, s.w('54') - .1))), 6);
    pop(540, 820, P(t, s.w('54') - .1, .3), () => { T('54', 0, 0, 120, U.blue, {a: 'center', f: F.bold, w: 800, glow: U.blue, gb: 20}); T('/ 100', 0, 60, 40, U.steel, {a: 'center', f: F.mono, w: 700}); });
    T('हाउस', 540, 1080, 70, '#fff', {a: 'center', f: F.bold, w: 800});
    hemi(540, 1620, 160, 420, 435, 238, eo(P(t, s.w('हाउस') - .2, Math.max(.6, s.w('238') - s.w('हाउस')))), 10);
    pop(540, 1580, P(t, s.w('238') - .1, .3), () => { T('238', 0, 0, 120, U.blue, {a: 'center', f: F.bold, w: 800, glow: U.blue, gb: 20}); T('/ 435', 0, 60, 40, U.steel, {a: 'center', f: F.mono, w: 700}); });
    T('■ डेमोक्रेट्स   ■ रिपब्लिकन', 540, 1880 - 60, 30, U.steel, {a: 'center', w: 600});
  }},
/* 4 states revealed one by one; Texas and Kansas flip */
{ at: 'टेक्सस', tin: 'zoomin', src: 'ET EnergyWorld · नक्शा: US Census (us-atlas)', sfx: [[.1, 'blips'], [.6, 'blips'], [1.1, 'blips'], ['पलट', 'impact'], ['पलट', 'stamp']],
  draw(t, d, s) {
    bgChar(U.navy, '#0a1430', '#03060f');
    const pr = geoProj({cx: 540, cy: 980, scale: 19.5, focus: [-96.5, 38.5], tilt: lerp(.35, .6, t / d), yaw: lerp(-.05, .05, t / d)});
    const fl = P(t, s.w('पलट') - .4, .6);
    STATE_NAMES.forEach((n, i) => { const k = P(t, .05 + hash(i * 1.7) * 1.6, .25); polyPath(pr, US[n]);
      const hot = n === 'Texas' || n === 'Kansas';
      ctx.fillStyle = k <= 0 ? 'rgba(255,255,255,.03)' : hot ? (fl > .5 ? U.blue : '#8a2a2e') : `rgba(139,149,167,${.25 + hash(i) * .2})`; ctx.fill(); ctx.strokeStyle = 'rgba(241,236,226,.5)'; ctx.lineWidth = 1.2; ctx.stroke(); });
    for (const [n, lo, la] of [['टेक्सस', -99, 31.3], ['कंसास', -98.4, 38.5]]) { const [x, y] = pr(lo, la); target(x, y, 34, fl, U.gold, n); }
    pop(540, 380, P(t, .1, .35), () => { T('रिपब्लिकन गढ़ों में भी', 0, 0, 64, '#fff', {a: 'center', f: F.bold, w: 800}); });
    pop(540, 1380, fl, () => T('सीटें पलटीं', 0, 0, 100, U.gold, {a: 'center', f: F.bold, w: 800, glow: U.gold, gb: 20, stroke: 'rgba(0,0,0,.5)', sw: 8}));
    vign(.7);
  }},
/* 5 biggest blow for President Trump: White House photo, crack */
{ at: 'इसे राष्ट्रपति', tin: 'flash', src: 'फ़ोटो: Nishkid64, Public domain (Wikimedia) · विश्लेषण: ET EnergyWorld', sfx: [[.1, 'impact'], ['झटका', 'glitch'], ['झटका', 'impact_big']],
  draw(t, d, s) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); cover(IMG.wh, lerp(1.05, 1.2, t / d), 0, 0, .5, .5); grade('#3a4566', null, .5); ctx.restore();
    const k = P(t, s.w('झटका') - .1, .4); shake(t, s.w('झटका'), 30);
    if (k > 0) { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3; const r = rng(8);
      for (let i = 0; i < 9; i++) { let x = 540, y = 820, a = r() * 6.28; ctx.beginPath(); ctx.moveTo(x, y); for (let j = 0; j < 6 * eo(k); j++) { a += (r() - .5) * .9; x += Math.cos(a) * 70; y += Math.sin(a) * 70; ctx.lineTo(x, y); } ctx.stroke(); } ctx.restore(); }
    vign(.8);
    pop(540, 420, P(t, .2, .35), () => { T('राष्ट्रपति ट्रंप के लिए', 0, 0, 60, '#fff', {a: 'center', f: F.bold, w: 800, stroke: 'rgba(0,0,0,.6)', sw: 10}); T('सबसे बड़ा झटका?', 0, 120, 100, U.red, {a: 'center', f: F.bold, w: 800, stroke: 'rgba(0,0,0,.6)', sw: 10}); });
    T('ऐसा माना जा रहा है', 540, 1320, 40, U.bone, {a: 'center', w: 600, al: P(t, 1, .4), stroke: 'rgba(0,0,0,.6)', sw: 6});
  }},
/* 6 MID HOOK (no captions): India <-> US line on a dark world map */
{ at: 'लेकिन असली', tin: 'glitch', noHud: true, sfx: [[0, 'impact_big'], [.2, 'clock', 3.6], [.5, 'heartbeat'], [1.5, 'heartbeat'], ['भारत', 'sonar']],
  draw(t, d, s) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const pr = geoProj({cx: 540, cy: 1000, scale: 4.4, focus: [-10, 25], tilt: .3});
    polyPath(pr, LAND); ctx.fillStyle = '#0c1326'; ctx.fill(); ctx.strokeStyle = 'rgba(139,149,167,.3)'; ctx.lineWidth = 1; ctx.stroke();
    polyPath(pr, INDIA); ctx.fillStyle = '#3a2a10'; ctx.fill(); ctx.strokeStyle = U.gold; ctx.lineWidth = 2; ctx.stroke();
    const a = pr(-77, 38.9), b = pr(77.2, 28.6), k = eo(P(t, s.w('भारत') - .3, 1.2));
    ctx.save(); ctx.strokeStyle = U.gold; ctx.lineWidth = 5; ctx.shadowColor = U.gold; ctx.shadowBlur = 20; ctx.beginPath(); ctx.moveTo(a[0], a[1]);
    for (let i = 1; i <= 40 * k; i++) { const f = i / 40, x = lerp(a[0], b[0], f), y = lerp(a[1], b[1], f) - Math.sin(f * Math.PI) * 300; ctx.lineTo(x, y); } ctx.stroke(); ctx.restore();
    pop(540, 400, P(t, .1, .35), () => T('असली सवाल…', 0, 0, 96, '#fff', {a: 'center', f: F.head, w: 400}));
    pop(540, 1400, P(t, s.w('भारत') - .1, .35), () => { T('भारत के लिए', 0, 0, 80, U.gold, {a: 'center', f: F.bold, w: 800}); T('इसका मतलब क्या?', 0, 110, 90, '#fff', {a: 'center', f: F.bold, w: 800}); });
  }},
/* 7 first: Iran-war fatigue -> settlement pressure -> cheaper oil */
{ at: 'पहला', tin: 'push', src: 'ET EnergyWorld (Emkay Global)', sfx: [[.1, 'impact_small'], [.3, 'paper'], ['समझौते', 'swell', 1], ['तेल', 'stamp']],
  draw(t, d, s) {
    corkBg(.5); cam(t, d, 1, 1.05);
    note(540, 380, 300, 150, -.03, P(t, 0, .3), [{t: '#1', size: 90, f: F.bold, c: U.red}], {top: 105});
    card(540, 900, 820, 760, P(t, .2, .4), U.gold, ['पहला असर', 'समझौते का दबाव', 'तेल सस्ता?'], (x, y) => {
      ctx.save(); ctx.translate(x, y - 120); ctx.fillStyle = '#5a3a14'; rr(-90, -120, 180, 240, 20); ctx.fill(); ctx.strokeStyle = U.gold; ctx.lineWidth = 6; for (const yy of [-60, 60]) { ctx.beginPath(); ctx.moveTo(-90, yy); ctx.lineTo(90, yy); ctx.stroke(); }
      const k = eo(P(t, s.w('तेल') - .3, .6)); ctx.fillStyle = '#7ee0a0'; ctx.beginPath(); ctx.moveTo(150, -60 + 80 * k); ctx.lineTo(210, -60 + 80 * k); ctx.lineTo(180, 0 + 80 * k); ctx.closePath(); ctx.fill(); ctx.fillRect(170, -150 + 80 * k, 20, 100); ctx.restore(); });
    vign(.8);
  }},
/* 8 second: fewer sudden tariff shocks — shock meter needle drops */
{ at: 'दूसरा', tin: 'push', src: 'ET EnergyWorld (Emkay Global)', sfx: [[.1, 'impact_small'], [.3, 'servo', 1.2], ['डर', 'pulse', 1]],
  draw(t, d, s) {
    corkBg(.5); cam(t, d, 1, 1.05);
    note(540, 380, 300, 150, .03, P(t, 0, .3), [{t: '#2', size: 90, f: F.bold, c: U.red}], {top: 105});
    card(540, 900, 820, 760, P(t, .2, .4), U.blue, ['दूसरा असर', 'टैरिफ़ झटकों का', 'डर कम'], (x, y) => {
      ctx.save(); ctx.translate(x, y - 40); ctx.lineWidth = 26; const segs = [['#3fbf74', Math.PI, Math.PI * 1.33], [U.gold, Math.PI * 1.33, Math.PI * 1.66], [U.red, Math.PI * 1.66, Math.PI * 2]];
      for (const [c, a0, a1] of segs) { ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(0, 0, 190, a0, a1); ctx.stroke(); }
      const a = lerp(Math.PI * 1.88, Math.PI * 1.15, eo(P(t, .6, 1.6))) + Math.sin(NOW * 9) * .02; ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 170, Math.sin(a) * 170); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 18, 0, 7); ctx.fill(); T('झटका मीटर', 0, 60, 34, U.steel, {a: 'center', f: F.mono, w: 700}); ctx.restore(); });
    vign(.8);
  }},
/* 9 third: cheap oil + weaker dollar -> relief for rupee and RBI (seesaw) */
{ at: 'तीसरा', tin: 'push', src: 'ET EnergyWorld (Emkay Global)', sfx: [[.1, 'impact_small'], ['डॉलर', 'whoosh'], ['रुपये', 'swell', 1], ['राहत', 'impact']],
  draw(t, d, s) {
    corkBg(.5); cam(t, d, 1, 1.05);
    note(540, 380, 300, 150, -.03, P(t, 0, .3), [{t: '#3', size: 90, f: F.bold, c: U.red}], {top: 105});
    card(540, 900, 820, 760, P(t, .2, .4), '#3fbf74', ['तीसरा असर', 'रुपये और RBI को', 'राहत की साँस'], (x, y) => {
      const tilt = lerp(0, -.28, eo(P(t, s.w('डॉलर') - .2, 1.2))); ctx.save(); ctx.translate(x, y - 60); ctx.fillStyle = U.steel; ctx.beginPath(); ctx.moveTo(-40, 90); ctx.lineTo(40, 90); ctx.lineTo(0, 10); ctx.closePath(); ctx.fill();
      ctx.rotate(tilt); ctx.fillStyle = '#d9d2c2'; ctx.fillRect(-300, -6, 600, 16);
      T('$', 230, -30, 110, '#7aa2ff', {a: 'center', f: F.bold, w: 800}); T('₹', -230, -30, 110, U.gold, {a: 'center', f: F.bold, w: 800, glow: U.gold, gb: 20}); ctx.restore(); });
    vign(.8);
  }},
/* 10 END question (no captions) */
{ at: 'क्या ये', tin: 'zoomin', sfx: [[0, 'impact_big'], [.3, 'clock', 3], ['कमेंट', 'impact_small']],
  draw(t, d, s) {
    duskSky(); capShot(io(t / d), .4, .9, 30, 42, 6, 16, 3.2); vign(.75);
    pop(540, 420, P(t, .15, .35), () => { T('क्या ये बदलाव', 0, -60, 84, '#fff', {a: 'center', f: F.bold, w: 800, stroke: 'rgba(0,0,0,.5)', sw: 10}); T('भारत के लिए', 0, 60, 84, U.gold, {a: 'center', f: F.bold, w: 800, stroke: 'rgba(0,0,0,.5)', sw: 10}); T('अच्छी ख़बर है?', 0, 180, 96, '#fff', {a: 'center', f: F.bold, w: 800, glow: U.gold, gb: 20}); });
    pop(540, 1650, P(t, s.w('कमेंट') - .2, .3), () => { rr(-320, -56, 640, 112, 56); ctx.fillStyle = U.red; ctx.fill(); T('कमेंट में बताइए ↓', 0, 20, 58, '#fff', {a: 'center', f: F.bold, w: 800}); });
  }},
];
REEL({scenes: S4, file: 4, tag: 'WORLD FILE', accent: '#2f6bff', hl: '#e8b84a', capBox: 'rgba(47,107,255,.95)', noCap: [4, 8], mid: [6], poster: 2,
  images: {wh: 'assets/wh.jpg'}});
startPlayer(() => { buildCapitol(); });
