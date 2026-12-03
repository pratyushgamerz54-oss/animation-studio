/* Reel 1 — परिसीमन: संसद में 543 से 850 सीटें. Look: deep navy + saffron/gold, dossier and evidence-board details. */
const PAL = {navy0: '#04070f', navy1: '#0b1426', gold: '#f0b44c', saff: '#ff9a3c', bone: '#efe6d4', red: '#d1342b', teal: '#4fd1c5'};
const SOUTH = ['ap', 'tg', 'ka', 'tn', 'kl'];
const SEATS_2024 = {up: 80, mh: 48, wb: 42, br: 40, tn: 39, mp: 29, ka: 28, gj: 26, ap: 25, rj: 25, or: 21, kl: 20, tg: 17, as: 14, jh: 14, pb: 13, ct: 11, hr: 10, dl: 7, jk: 5, ut: 5, hp: 4,
  ar: 2, ga: 2, mn: 2, ml: 2, tr: 2, dn: 1, dd: 1, mz: 1, nl: 1, sk: 1, an: 1, ch: 1, ld: 1, py: 1};

/* ---------- India states: 2D paths ---------- */
const SP = STATES.locations.map(l => ({id: l.id, name: l.name, p: new Path2D(l.path)}));
function states2D(cx, cy, s, style) {      // svg 612x696 centred at (cx,cy), scale s
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-306, -348);
  for (const st of SP) style(st);
  ctx.restore();
}

/* ---------- 3D: shared scene with extruded states + 850 seats ---------- */
let W3 = null;
function build3D() {
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x04070f, 9, 26);
  const camera = new THREE.PerspectiveCamera(38, W / H, .05, 100);
  scene.add(new THREE.HemisphereLight(0x8fb0ff, 0x2a1a0a, 1.3)); const top = new THREE.PointLight(0xffd9a0, 60, 14, 1.6); top.position.set(0, 5, 0); scene.add(top);
  const key = new THREE.DirectionalLight(0xffe2b8, 3.4); key.position.set(-4, 9, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {left: -6, right: 6, top: 6, bottom: -6, near: .5, far: 30}); scene.add(key);
  const rim = new THREE.DirectionalLight(0x4f7dff, 1.4); rim.position.set(5, 3, -6); scene.add(rim);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({color: 0x070b14, roughness: .95}));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -.02; ground.receiveShadow = true; scene.add(ground);
  const gridH = new THREE.GridHelper(40, 80, 0x1c2a48, 0x111a2e); gridH.position.y = -.01; scene.add(gridH);
  // states
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 612 696">${STATES.locations.map(l => `<path id="${l.id}" d="${l.path}"/>`).join('')}</svg>`;
  const data = new THREE.SVGLoader().parse(svg); const states = new THREE.Group(); scene.add(states); const SM = {};
  data.paths.forEach(pth => { const id = pth.userData.node.id; const shapes = THREE.SVGLoader.createShapes(pth);
    const g = new THREE.ExtrudeGeometry(shapes, {depth: 1, bevelEnabled: false, curveSegments: 4});
    g.translate(-306, -348, 0); g.scale(.01, .01, 1); g.rotateX(Math.PI / 2);   // top face at y=0, body down to y=-1
    const mat = new THREE.MeshStandardMaterial({color: 0x1b2742, roughness: .55, metalness: .15, emissive: 0x000000});
    const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true;
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(g, 25), new THREE.LineBasicMaterial({color: 0xf0b44c, transparent: true, opacity: .8}));
    const grp = new THREE.Group(); grp.add(m); grp.add(e); states.add(grp);
    g.computeBoundingBox(); const c = new THREE.Vector3(); g.boundingBox.getCenter(c);
    SM[id] = {grp, m, e, mat, c, h: .12}; });
  // dots sampled inside India (svg coords), for the map -> seats morph
  const tc = mk(612, 696).getContext('2d'); const r = rng(42), pts = [];
  while (pts.length < 850) { const x = r() * 612, y = r() * 696; if (SP.some(s => s.id !== 'an' && s.id !== 'ld' && tc.isPointInPath(s.p, x, y))) pts.push([(x - 306) * .01, (y - 348) * .01]); }
  pts.sort((a, b) => Math.atan2(b[1] + 4, b[0]) - Math.atan2(a[1] + 4, a[0]));
  // hemicycle seats
  const rows = 14, R0 = 1.3, R1 = 4.2, seatPos = []; let tot = 0; const rad = []; for (let i = 0; i < rows; i++) { rad.push(lerp(R0, R1, i / (rows - 1))); tot += rad[i]; }
  let left = 850; rad.forEach((R, i) => { const n = i === rows - 1 ? left : Math.round(850 * R / tot); left -= n;
    for (let j = 0; j < n; j++) { const a = Math.PI * (.04 + .92 * (j + .5) / n); seatPos.push([Math.cos(a) * R, i * .075, -Math.sin(a) * R + 1.6, a, i]); } });
  seatPos.sort((a, b) => b[3] - a[3] || a[4] - b[4]);
  const seatGeo = new THREE.RoundedBoxGeometry(.13, .09, .13, 2, .025);
  const seats = new THREE.InstancedMesh(seatGeo, new THREE.MeshStandardMaterial({color: 0xffffff, roughness: .4, metalness: .2, emissive: 0x221100}), 850);
  seats.castShadow = true; scene.add(seats);
  const dummy = new THREE.Object3D(), col = new THREE.Color();
  W3 = {scene, camera, SM, states, seats, pts, seatPos, dummy, col, ground, gridH, key};
}
/* place the 850 instances: m = morph 0 (map dots) .. 1 (hemicycle); n = how many seats exist; lit(i) -> colour */
function setSeats(m, n, colorFn, scaleK = 1) {
  const {seats, pts, seatPos, dummy, col} = W3;
  for (let i = 0; i < 850; i++) {
    const d = clamp(m * 1.6 - (i / 850) * .6), e = io(d), a = pts[i], s = seatPos[i];
    const x = lerp(a[0], s[0], e), z = lerp(a[1], s[2], e), y = lerp(.04, s[1], e) + Math.sin(e * Math.PI) * 1.2;
    dummy.position.set(x, y, z); dummy.rotation.set(0, e * (s[3] - Math.PI / 2), 0);
    const sc = (i < n ? 1 : 0) * scaleK * lerp(.55, 1, e); dummy.scale.set(sc, sc, sc); dummy.updateMatrix(); seats.setMatrixAt(i, dummy.matrix);
    col.set(colorFn(i, e)); seats.setColorAt(i, col);
  }
  seats.instanceMatrix.needsUpdate = true; if (seats.instanceColor) seats.instanceColor.needsUpdate = true;
}
function statesVisible(v) { W3.states.visible = v; }
function setState(id, h, color, emissive = 0x000000, edgeOp = .8) { const s = W3.SM[id]; if (!s) return; s.grp.position.y = h; s.grp.scale.y = Math.max(.001, h); s.h = h;
  s.mat.color.set(color); s.mat.emissive.set(emissive); s.e.material.opacity = edgeOp; }
function camLook(px, py, pz, tx, ty, tz, fov = 38) { const c = W3.camera; c.fov = fov; c.position.set(px, py, pz); c.lookAt(tx, ty, tz); }
function draw3D(o) { G3.draw(W3.scene, W3.camera, o); }
const seatCol = (i, e) => e > .5 ? '#c9b48a' : '#f0b44c';

/* ---------- small 2D props ---------- */
function goldText(s, x, y, size, o = {}) { T(s, x, y, size, PAL.bone, {a: 'center', f: F.bold, w: 800, glow: 'rgba(240,180,76,.6)', gb: 28, ...o}); }
function dossier(x, y, w, h, rot, k, fn) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= clamp(k * 2); const s = lerp(1.2, 1, eo(k)); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 24; ctx.fillStyle = '#e9dfc6'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
  const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(120,80,30,.25)'); ctx.fillStyle = g; ctx.fillRect(-w / 2, -h / 2, w, h);
  fn(-w / 2, -h / 2, w, h); ctx.restore(); }
function scales(x, y, tilt, k) {      // balance scale
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= clamp(k * 2); ctx.strokeStyle = PAL.gold; ctx.fillStyle = PAL.gold; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -260); ctx.lineTo(0, 260); ctx.stroke(); rr(-120, 250, 240, 26, 8); ctx.fill();
  ctx.rotate(tilt); ctx.beginPath(); ctx.moveTo(-320, -230); ctx.lineTo(320, -230); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -230, 20, 0, 7); ctx.fill();
  for (const sx of [-1, 1]) { ctx.save(); ctx.translate(sx * 300, -230); ctx.rotate(-tilt); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-90, 200); ctx.moveTo(0, 0); ctx.lineTo(90, 200); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 205, 120, 26, 0, 0, Math.PI); ctx.fill(); ctx.restore(); }
  ctx.restore();
}

const S1 = [
/* 0 HOOK: Parliament exterior, camera pushes in and goes inside the Lok Sabha */
{ tin: null, src: 'PIB / भारत सरकार (GODL-India)', sfx: [[0, 'impact_big'], [.2, 'clock', 4], [1.6, 'braam'], ['850', 'impact'], ['850', 'riser', 1.2]],
  draw(t, d, s) {
    const tin = s.w('850') - .3, inK = P(t, d - 2.1, 1.6);
    bgChar(PAL.navy0, '#0a1222', PAL.navy0);
    ctx.save(); ctx.globalAlpha = 1 - io(inK); const z = lerp(1.05, 1.9, io(P(t, 0, d))); cover(IMG.parl_ext, z, 0, -40 * io(t / d), .5, .55); grade('#3a4a80', null, .55); grade(null, 'rgba(255,140,40,.12)'); ctx.restore();
    if (inK > 0) { ctx.save(); ctx.globalAlpha = io(inK); cover(IMG.ls_in, lerp(1.6, 1.15, eo(inK)), 0, 0); grade('#46507a', null, .4); grade(null, 'rgba(255,150,60,.1)'); ctx.restore(); }
    vign(.85); dust('rgba(255,215,160,', 40);
    const k = P(t, .3, .4), v = t < tin ? 543 : lerp(543, 850, eo(P(t, tin, 1.1)));
    pop(540, 520, k, () => {
      T('लोकसभा की सीटें', 0, -150, 48, PAL.gold, {a: 'center', f: F.bold, w: 800, ls: 2});
      goldText(num(Math.round(v)), 0, 30, 230, {stroke: 'rgba(0,0,0,.6)', sw: 12});
      if (t > tin) { const k2 = P(t, tin, .4); T('543', -300, -60, 70, 'rgba(239,230,212,.6)', {a: 'center', f: F.bold, w: 800, al: k2});
        ctx.save(); ctx.globalAlpha = k2; ctx.strokeStyle = PAL.red; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-360, -80); ctx.lineTo(-240, -84); ctx.stroke(); ctx.restore();
        T('+307', 300, -60, 66, PAL.saff, {a: 'center', f: F.bold, w: 800, al: k2, glow: PAL.saff, gb: 20}); }
    });
    shake(t, tin + .9, 22);
  }},
/* 1 map dots fly into 850 parliament seats (special effect) */
{ at: 'ये भारत', tin: 'zoomin', src: 'Al Jazeera · BBC', sfx: [[.1, 'swell', 1.2], [.9, 'rise', 1.6], [2.6, 'impact'], [3.0, 'stamp']],
  draw(t, d, s) {
    bgChar('#03050b', '#0a1324', '#020308'); glowAt(540, 900, 900, '240,180,76', .12);
    statesVisible(true); for (const st of SP) setState(st.id, .05 + .02 * hash(st.id.length), 0x16223b, 0x000000, .55 * (1 - P(t, 1.2, 1)));
    const m = io(P(t, .7, 2.4));
    W3.states.position.y = -m * .6; W3.states.scale.set(1, 1, 1);
    setSeats(m, 850, (i, e) => e > .6 ? (hash(i) < .5 ? '#d9b26a' : '#c99f55') : '#ffcf7a', 1);
    W3.seats.visible = true;
    const k = io(t / d); camLook(0, lerp(13.5, 8.5, k), lerp(.6, 14.5, k), 0, 0, lerp(.3, -.4, k), 46);
    draw3D({exposure: 1.1});
    pop(540, 330, P(t, 2.4, .4), () => { T('भारत के लोकतंत्र का', 0, -40, 54, PAL.bone, {a: 'center', f: F.bold, w: 800}); goldText('सबसे बड़ा बदलाव?', 0, 60, 96); });
    stamp('850 सीटें', 800, 1260, -.12, P(t, 3.0, .3), PAL.saff, 70);
    vign(.7);
  }},
/* 2 the bill: dossier with stamp and two-thirds dial */
{ at: 'लोकसभा ने', tin: 'whip', src: 'News On AIR / DD News', sfx: [[.1, 'paper'], [.3, 'typewriter', 1.6], ['दो-तिहाई', 'pulse', 1.2], ['पास', 'stamp']],
  draw(t, d, s) {
    corkBg(.45); cam(t, d, 1.02, 1.1, 0, -30);
    const k1 = P(t, 0, .4), tw1 = P(t, .3, 1.6), dk = P(t, s.w('दो-तिहाई') - .1, 1.0), st = P(t, s.w('पास') - .05, .3);
    dossier(540, 860, 820, 1080, -.03, k1, (x, y, w, h) => {
      T('भारत सरकार · विधेयक', x + 50, y + 80, 30, '#5b4a35', {f: F.mono, w: 700});
      ctx.fillStyle = '#3b2f22'; ctx.fillRect(x + 50, y + 100, w - 100, 3);
      T(typed('संविधान', tw1 * 3), x + 50, y + 200, 70, '#1d1610', {f: F.head, w: 400});
      T(typed('(132वाँ संशोधन) विधेयक', tw1 * 1.5 - .3), x + 50, y + 290, 60, '#1d1610', {f: F.head, w: 400});
      textBars(x + 50, y + 340, w - 100, 180, 4, 1, 'rgba(40,32,24,.35)');
      T('लोकसभा', x + 50, y + 600, 44, '#3b2f22', {f: F.bold, w: 800});
      // two-thirds dial
      const cx = x + w - 200, cy = y + 650; ctx.lineWidth = 34; ctx.strokeStyle = 'rgba(60,45,30,.2)'; ctx.beginPath(); ctx.arc(cx, cy, 110, 0, 7); ctx.stroke();
      ctx.strokeStyle = PAL.red; ctx.beginPath(); ctx.arc(cx, cy, 110, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (2 / 3) * eo(dk)); ctx.stroke();
      T('2/3', cx, cy + 22, 64, '#1d1610', {a: 'center', f: F.bold, w: 800, al: dk});
      T('बहुमत', x + 50, y + 670, 44, '#3b2f22', {f: F.bold, w: 800, al: dk});
      textBars(x + 50, y + 820, w - 100, 160, 9, 2, 'rgba(40,32,24,.3)');
    });
    stamp('पास ✓', 700, 1240, -.18, st, '#1f7a3a', 110);
    magnifier(380, 640, 150, 1.7, () => { dossier(540, 860, 820, 1080, -.03, 1, (x, y, w, h) => { T('संविधान', x + 50, y + 200, 70, '#1d1610', {f: F.head, w: 400}); T('(132वाँ संशोधन) विधेयक', x + 50, y + 290, 60, '#1d1610', {f: F.head, w: 400}); }); }, P(t, 1.2, .5) * (1 - P(t, 3.4, .4)));
    vign(.8);
  }},
/* 3 next stop: Rajya Sabha — evidence board, red string */
{ at: 'अब नज़र', tin: 'tear', src: 'News On AIR / DD News', sfx: [[.1, 'pin'], [.4, 'string'], [.7, 'pin'], [1.0, 'heartbeat']],
  draw(t, d, s) {
    corkBg(.4); cam(t, d, 1.0, 1.08);
    polaroid(300, 760, 440, 520, -.06, IMG.ls_in2 || IMG.ls_in, 'लोकसभा ✓', P(t, 0, .4), {fx: .5});
    note(780, 1120, 420, 380, .05, P(t, .5, .4), [{t: 'राज्यसभा', size: 66, c: '#2a2420'}, {t: '?', size: 160, c: PAL.red, f: F.bold}], {top: 90, lh: 150});
    rope(300, 520, 780, 950, P(t, .3, .7));
    stamp('अगला पड़ाव', 700, 600, .1, P(t, 1.0, .3), PAL.red, 60);
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; const sp = ctx.createRadialGradient(780, 1100, 120, 780, 1100, 760); sp.addColorStop(0, 'rgba(255,255,255,1)'); sp.addColorStop(1, 'rgba(40,40,60,1)');
    ctx.globalAlpha = P(t, .9, .6); ctx.fillStyle = sp; ctx.fillRect(0, 0, W, H); ctx.restore();
    vign(.8);
  }},
/* 4 women's reservation 33%: seats light up in 3D */
{ at: 'इसके साथ', tin: 'iris', src: 'Al Jazeera', sfx: [[.1, 'holo'], [.4, 'rise', 2], ['33%', 'impact'], ['33%', 'coins', 1.2]],
  draw(t, d, s) {
    bgChar('#05060d', '#0c1020', '#030409'); statesVisible(false); W3.seats.visible = true;
    const lit = P(t, s.w('33%') - 1.0, 1.6), nLit = Math.round(850 * .333 * eo(lit));
    const order = i => hash(i * 7.3);
    setSeats(1, 850, (i) => order(i) < (nLit / 850) ? '#ff9a3c' : '#2a3350', 1);
    const k = io(t / d); camLook(Math.sin(lerp(-.5, .3, k)) * 12.5, lerp(5.5, 7, k), Math.cos(lerp(-.5, .3, k)) * 12.5 + 1.6, 0, .3, -.6, 46);
    draw3D({exposure: 1.15});
    pop(540, 360, P(t, .2, .4), () => { T('महिलाओं को आरक्षण', 0, -40, 56, PAL.bone, {a: 'center', f: F.bold, w: 800}); T('लोकसभा + विधानसभाएँ', 0, 20, 36, PAL.gold, {a: 'center', f: F.body, w: 600}); });
    pop(540, 640, P(t, s.w('33%') - .1, .4), () => T(Math.round(33 * eo(lit)) + '%', 0, 0, 220, PAL.saff, {a: 'center', f: F.bold, w: 800, glow: 'rgba(255,154,60,.8)', gb: 40, stroke: 'rgba(0,0,0,.5)', sw: 10}));
    vign(.75);
  }},
/* 5 today: only 14% — 543 seats, few lit, investigative highlight */
{ at: 'अभी लोकसभा', tin: 'glitch', src: 'Al Jazeera', sfx: [[.1, 'glitch'], [.3, 'sonar'], ['14', 'impact'], ['14', 'stamp']],
  draw(t, d, s) {
    bgChar('#05060d', '#0c1020', '#030409'); statesVisible(false);
    setSeats(1, 543, (i) => hash(i * 3.1) < .14 * eo(P(t, .3, 1.6)) ? '#ffd27a' : '#1f2742', 1);
    const k = io(t / d); camLook(lerp(-4, 3, k), lerp(9.5, 8, k), lerp(10.5, 9.5, k), 0, 0, -.6, 44);
    draw3D({exposure: 1.1});
    brackets(140, 1080, 800, 300, 'rgba(255,210,122,.8)');
    hudText('SCAN: LOK SABHA 2024', 160, 1430, 28, 'rgba(255,210,122,.9)');
    pop(540, 420, P(t, s.w('14') - .2, .35), () => { T('आज लोकसभा में महिलाएँ', 0, -150, 50, PAL.bone, {a: 'center', f: F.bold, w: 800});
      T('सिर्फ़ 14%', 0, 0, 150, '#ffd27a', {a: 'center', f: F.bold, w: 800, glow: 'rgba(255,210,122,.7)', gb: 30}); });
    stamp('543 में से ~76', 540, 700, -.06, P(t, s.w('14') + .5, .3), PAL.red, 60);
    scanlines(.07); vign(.75);
  }},
/* 6 new boundaries from Census 2011: states pull apart and lock back (3D) */
{ at: 'नई सीमाएँ', tin: 'zoomin', src: 'Al Jazeera', sfx: [[.1, 'servo', .8], [.5, 'whoosh'], ['2011', 'stamp'], [2.4, 'servo', .6], [3.2, 'impact_small']],
  draw(t, d, s) {
    bgChar('#03050b', '#0b1426', '#020308'); W3.seats.visible = false; statesVisible(true);
    const sep = Math.sin(clamp(P(t, .3, 3.2)) * Math.PI);
    for (const st of SP) { const h = .12 + (SEATS_2024[st.id] || 1) / 80 * .9 * eo(P(t, .2, 1.4));
      setState(st.id, h, SOUTH.includes(st.id) ? 0x2a3550 : 0x1f2b47, 0x000000, .9);
      const c = W3.SM[st.id]; if (c) { c.grp.position.x = c.c.x * sep * .18; c.grp.position.z = c.c.z * sep * .18; } }
    W3.states.position.y = 0;
    const k = io(t / d); camLook(Math.sin(lerp(.6, -.2, k)) * 11.5, lerp(10, 8.5, k), Math.cos(lerp(.6, -.2, k)) * 11.5, 0, 0, .2, 46);
    draw3D({exposure: 1.2});
    pop(540, 330, P(t, .2, .4), () => { T('नई सीमाएँ', 0, 0, 92, PAL.bone, {a: 'center', f: F.bold, w: 800}); T('ऊँचाई = आज की सीटें', 0, 60, 32, PAL.gold, {a: 'center', f: F.mono, w: 700}); });
    stamp('जनगणना 2011', 540, 1340, -.08, P(t, s.w('2011') - .05, .3), PAL.saff, 76);
    vign(.75);
  }},
/* 7 frozen till 2051: timeline with lock, clock */
{ at: 'और राज्यों', tin: 'push', src: 'Al Jazeera', sfx: [[.1, 'clock', 3], ['2051', 'impact'], ['फ़्रीज़', 'stamp']],
  draw(t, d, s) {
    bgChar('#060912', '#0e1830', '#04060c'); haze(5, '120,160,255', .05);
    const y = 980, x0 = 120, x1 = 960, k = eo(P(t, .1, 1.6));
    ctx.strokeStyle = 'rgba(240,180,76,.35)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(lerp(x0, x1, k), y); ctx.stroke();
    [['2011', 0, 'जनगणना'], ['2026', .3, 'आज'], ['2051', 1, 'फ़्रीज़ तक']].forEach(([yr, f, lab], i) => { const kk = P(t, .2 + f * 1.4, .35), x = lerp(x0, x1, f);
      pop(x, y, kk, () => { ctx.fillStyle = i === 2 ? PAL.saff : PAL.gold; ctx.beginPath(); ctx.arc(0, 0, 18, 0, 7); ctx.fill(); T(yr, 0, -50, 70, PAL.bone, {a: 'center', f: F.bold, w: 800}); T(lab, 0, 80, 38, PAL.gold, {a: 'center', w: 600}); }); });
    // ice / lock over the bar
    const lk = P(t, s.w('फ़्रीज़') - .2, .4);
    pop(540, 700, lk, () => { ctx.fillStyle = 'rgba(160,210,255,.15)'; rr(-170, -30, 340, 260, 30); ctx.fill(); ctx.strokeStyle = '#9fd6ff'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, -30, 90, Math.PI, 0); ctx.stroke();
      rr(-130, -30, 260, 200, 24); ctx.fillStyle = '#9fd6ff'; ctx.fill(); T('🔒', 0, 110, 90, '#0b1426', {a: 'center'}); });
    goldText('राज्यों की सीटें फ़्रीज़', 540, 1320, 70, {al: lk});
    // ticking clock
    ctx.save(); ctx.translate(880, 360); ctx.strokeStyle = PAL.bone; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 70, 0, 7); ctx.stroke();
    ctx.rotate(Math.floor(NOW * 2) * Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -56); ctx.stroke(); ctx.restore();
    vign(.75);
  }},
/* 8 MID HOOK (no captions): the real debate is on the map — darkness, spotlight, magnifier */
{ at: 'लेकिन असली', tin: 'glitch', noHud: true, sfx: [[0, 'impact_big'], [.2, 'heartbeat'], [1.1, 'heartbeat'], [1.9, 'heartbeat'], [.6, 'sonar']],
  draw(t, d, s) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const lx = 540 + Math.sin(t * 1.4) * 220, ly = 1000 + Math.cos(t * 1.1) * 260;
    ctx.save(); const sp = ctx.createRadialGradient(lx, ly, 40, lx, ly, 420); sp.addColorStop(0, 'rgba(255,255,255,1)'); sp.addColorStop(1, 'rgba(255,255,255,0)');
    states2D(540, 1000, 1.55, st => { ctx.fillStyle = '#1b2440'; ctx.fill(st.p); ctx.strokeStyle = 'rgba(240,180,76,.9)'; ctx.lineWidth = 1.2; ctx.stroke(st.p); });
    ctx.globalCompositeOperation = 'destination-in'; ctx.fillStyle = sp; ctx.fillRect(0, 0, W, H); ctx.restore();
    magnifier(lx, ly, 170, 1.8, () => states2D(540, 1000, 1.55, st => { ctx.fillStyle = '#26345c'; ctx.fill(st.p); ctx.strokeStyle = PAL.saff; ctx.lineWidth = 1.6; ctx.stroke(st.p); }), P(t, .3, .5));
    pop(540, 360, P(t, .1, .4), () => T('लेकिन असली बहस…', 0, 0, 84, PAL.bone, {a: 'center', f: F.head, w: 400}));
    pop(540, 520, P(t, s.w('नक्शे') - .1, .4), () => T('नक्शे पर है', 0, 0, 120, PAL.saff, {a: 'center', f: F.bold, w: 800, glow: 'rgba(255,154,60,.8)', gb: 36}));
  }},
/* 9 government's case: one person, one vote, one value */
{ at: 'सरकार कहती', tin: 'flash', src: 'BBC', sfx: [[.1, 'impact_small'], ['व्यक्ति', 'stamp'], ['वोट', 'stamp'], ['मूल्य', 'stamp']],
  draw(t, d, s) {
    bgChar('#08101f', '#101c36', '#060a14'); haze(4, '240,180,76', .05); cam(t, d, 1.0, 1.05);
    rr(300, 250, 480, 70, 35); ctx.fillStyle = 'rgba(79,209,197,.18)'; ctx.fill(); T('सरकार का पक्ष', 540, 300, 40, PAL.teal, {a: 'center', f: F.bold, w: 800});
    [['एक व्यक्ति', 'व्यक्ति', '👤'], ['एक वोट', 'वोट', '🗳'], ['एक मूल्य', 'मूल्य', '⚖']].forEach(([lab, w, ic], i) => { const kk = P(t, s.w(w) - .35, .35), y = 560 + i * 300;
      slideIn(540, y, kk, i % 2 ? 400 : -400, 0, () => { rr(-400, -110, 800, 220, 26); ctx.fillStyle = 'rgba(12,20,40,.85)'; ctx.fill(); ctx.strokeStyle = PAL.gold; ctx.lineWidth = 4; ctx.stroke();
        T(ic, -300, 40, 110, PAL.gold, {a: 'center'}); T(lab, 60, 34, 92, PAL.bone, {a: 'center', f: F.bold, w: 800}); }); });
    vign(.75);
  }},
/* 10 South India 129 -> 195, share stays about equal (3D south rises) */
{ at: 'और दक्षिण', tin: 'zoomin', src: 'BBC · सीटें: चुनाव आयोग (2024)', sfx: [[.1, 'rise', 1.6], ['195', 'impact'], ['195', 'coins', 1], ['हिस्सा', 'pulse', 1.2]],
  draw(t, d, s) {
    bgChar('#03050b', '#0b1426', '#020308'); W3.seats.visible = false; statesVisible(true);
    const up = eo(P(t, s.w('195') - .6, 1.2));
    for (const st of SP) { const isS = SOUTH.includes(st.id), h = isS ? lerp(.35, .9, up) : .12; setState(st.id, h, isS ? 0xff9a3c : 0x18223a, isS ? 0x3a1a00 : 0x000000, isS ? .95 : .35);
      const c = W3.SM[st.id]; if (c) { c.grp.position.x = 0; c.grp.position.z = 0; } }
    const k = io(t / d); camLook(lerp(3.5, 1.5, k), lerp(7.5, 6, k), lerp(9, 9.5, k), .2, 0, lerp(1.2, 1.9, k), 44);
    draw3D({exposure: 1.2});
    const v = lerp(129, 195, up);
    pop(540, 360, P(t, .2, .4), () => { T('दक्षिण भारत की सीटें', 0, -100, 52, PAL.bone, {a: 'center', f: F.bold, w: 800}); goldText(String(Math.round(v)), 0, 60, 190, {stroke: 'rgba(0,0,0,.6)', sw: 10}); });
    T('आंध्र · तेलंगाना · कर्नाटक · तमिलनाडु · केरल', 540, 560, 30, 'rgba(239,230,212,.75)', {a: 'center', w: 600});
    const sh = P(t, s.w('हिस्सा') - .3, .5);
    slideIn(540, 1300, sh, 0, 80, () => { rr(-420, -80, 840, 200, 24); ctx.fillStyle = 'rgba(8,12,24,.88)'; ctx.fill(); ctx.strokeStyle = PAL.gold; ctx.lineWidth = 3; ctx.stroke();
      T('आज 129/543 = 23.8%', 0, -10, 46, PAL.bone, {a: 'center', f: F.mono, w: 700}); T('नया 195/850 = 22.9%', 0, 60, 46, PAL.saff, {a: 'center', f: F.mono, w: 700}); T('≈ बराबर हिस्सा (सरकार का दावा)', 0, 150, 34, PAL.gold, {a: 'center', w: 600}); });
    vign(.7);
  }},
/* 11 opposition's fear: boundaries shifting — red lines wobble on the map, evidence strings */
{ at: 'विपक्ष को', tin: 'wipe', src: 'BBC', sfx: [[.1, 'impact_small'], [.4, 'glitch'], [1.2, 'string'], [2.0, 'string'], [2.8, 'heartbeat']],
  draw(t, d, s) {
    corkBg(.5); cam(t, d, 1.0, 1.07);
    rr(310, 250, 460, 70, 35); ctx.fillStyle = 'rgba(209,52,43,.25)'; ctx.fill(); T('विपक्ष की चिंता', 540, 300, 40, '#ff8a80', {a: 'center', f: F.bold, w: 800});
    clipping(540, 860, 860, 900, -.02, 12, P(t, 0, .4), (x, y, w, h) => {
      ctx.save(); ctx.translate(x + w / 2, y + h / 2 + 10); ctx.scale(1.18, 1.18); ctx.translate(-306, -348);
      for (const st of SP) { ctx.fillStyle = '#d9cdb0'; ctx.fill(st.p); }
      ctx.lineWidth = 1.8; const wob = P(t, .3, 2);
      for (const st of SP) { ctx.save(); ctx.translate(Math.sin(NOW * 3 + st.id.charCodeAt(0)) * 4 * wob, Math.cos(NOW * 2.6 + st.id.charCodeAt(1)) * 4 * wob);
        ctx.strokeStyle = `rgba(190,30,30,${.4 + .5 * wob})`; ctx.setLineDash([6, 5]); ctx.stroke(st.p); ctx.restore(); }
      ctx.restore();
    });
    note(240, 1290, 360, 220, -.08, P(t, .9, .4), [{t: 'सीमा बदली?', size: 46}, {t: 'फ़ायदा किसे?', size: 46, c: PAL.red}], {top: 80, lh: 70});
    note(820, 1310, 340, 200, .07, P(t, 1.6, .4), [{t: 'चुनावी', size: 46}, {t: 'नक्शा', size: 46, c: PAL.red}], {top: 80, lh: 64});
    rope(240, 1190, 540, 980, P(t, 1.1, .6)); rope(820, 1220, 600, 1100, P(t, 1.8, .6));
    target(560, 1000, 70, P(t, 2.2, .5), PAL.red, 'जाँच');
    vign(.8);
  }},
/* 12 commission's order cannot be challenged in court */
{ at: 'और आयोग', tin: 'tear', src: 'BBC', sfx: [[.1, 'paper'], [.5, 'typewriter', 1], ['चुनौती', 'stamp'], ['चुनौती', 'impact']],
  draw(t, d, s) {
    bgChar('#0a0908', '#16130f', '#060504'); haze(4, '240,180,76', .04); cam(t, d, 1.04, 1.0);
    // court pillars
    ctx.save(); ctx.globalAlpha = .9; const cx = 540, by = 1060; ctx.fillStyle = '#2a2520';
    ctx.beginPath(); ctx.moveTo(cx - 380, 560); ctx.lineTo(cx, 400); ctx.lineTo(cx + 380, 560); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 5; i++) { const x = cx - 300 + i * 150; const g = ctx.createLinearGradient(x - 40, 0, x + 40, 0); g.addColorStop(0, '#1b1814'); g.addColorStop(.5, '#4a4136'); g.addColorStop(1, '#1b1814'); ctx.fillStyle = g; ctx.fillRect(x - 38, 580, 76, by - 580); }
    ctx.fillStyle = '#2a2520'; ctx.fillRect(cx - 400, by, 800, 40); ctx.restore();
    T('अदालत', 540, 525, 50, PAL.bone, {a: 'center', f: F.head, w: 400});
    dossier(540, 1260, 760, 330, .03, P(t, .2, .4), (x, y, w, h) => { T('परिसीमन आयोग · आदेश', x + 40, y + 70, 40, '#1d1610', {f: F.bold, w: 800}); textBars(x + 40, y + 110, w - 80, 120, 21, 2); T('अंतिम', x + w - 60, y + h - 40, 40, PAL.red, {a: 'right', f: F.bold, w: 800}); });
    const k = P(t, s.w('चुनौती') - .1, .35);
    ctx.save(); ctx.globalAlpha = clamp(k * 2); ctx.strokeStyle = PAL.red; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(540, 800, 300 * eo(k), 0, 7); ctx.moveTo(540 - 212 * eo(k), 800 - 212 * eo(k)); ctx.lineTo(540 + 212 * eo(k), 800 + 212 * eo(k)); ctx.stroke(); ctx.restore();
    stamp('चुनौती नहीं', 540, 290, -.08, k, PAL.red, 90);
    vign(.8);
  }},
/* 13 END question (no captions): balance scale, comment CTA */
{ at: 'आपके हिसाब', tin: 'zoomin', src: '', sfx: [[0, 'impact_big'], [.4, 'swell', 1.5], [2.5, 'heartbeat'], [3.4, 'heartbeat'], ['कमेंट', 'impact_small']],
  draw(t, d, s) {
    bgChar('#03050b', '#0a1324', '#020308'); glowAt(540, 1050, 800, '240,180,76', .16);
    ctx.save(); cam(t, d, 1, 1.06, 0, 20); scales(540, 1100, Math.sin(NOW * 1.4) * .12, P(t, .1, .4));
    T('मज़बूत', 240, 1420, 54, '#7ee0a0', {a: 'center', f: F.bold, w: 800}); T('या नहीं?', 840, 1420, 54, '#ff8a80', {a: 'center', f: F.bold, w: 800}); ctx.restore();
    pop(540, 400, P(t, .2, .4), () => { T('आपके हिसाब से', 0, -80, 60, PAL.bone, {a: 'center', f: F.bold, w: 800}); goldText('लोकतंत्र मज़बूत होगा?', 0, 40, 86); });
    pop(540, 1650, P(t, s.w('कमेंट') - .2, .3), () => { rr(-320, -56, 640, 112, 56); ctx.fillStyle = PAL.red; ctx.fill(); T('कमेंट में बताइए ↓', 0, 20, 58, '#fff', {a: 'center', f: F.bold, w: 800}); });
    vign(.8);
  }},
];

REEL({scenes: S1, file: 1, tag: 'EXPLAINED', accent: '#c8602a', hl: '#ffd27a', capBox: 'rgba(200,96,42,.95)', noCap: [4, 7], mid: [8], poster: 4.5,
  images: {parl_ext: 'assets/parl_ext.jpg', ls_in: 'assets/ls_in.jpg', ls_in2: 'assets/ls_in2.jpg'}});
startPlayer(() => { build3D(); });
