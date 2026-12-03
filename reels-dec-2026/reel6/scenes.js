/* Reel 6 — गगनयान G1 और व्योममित्र. Look: deep-space blue, natural highlights, saffron accents; minimal futuristic type.
   All spacecraft and rockets are our own procedural 3D models (not official CAD); real ISRO/PIB photos are credited. */
const SPC = {blue: '#4aa8ff', deep: '#02040b', saff: '#ff9933', bone: '#eef2f8', steel: '#9fb0c8', green: '#46e08a', red: '#ff5a5f'};
function spaceText(s, x, y, size, col = SPC.bone, o = {}) { T(s, x, y, size, col, {a: 'center', f: F.bold, w: 800, ls: o.ls ?? 2, glow: o.glow || 'rgba(74,168,255,.6)', gb: o.gb ?? 24, ...o}); }
function hudLabel(x, y, tx, ty, s, k, col = SPC.blue) { if (k <= 0) return; const e = eo(k); ctx.save(); ctx.globalAlpha *= clamp(k * 2); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.shadowColor = col; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(lerp(x, tx, e), lerp(y, ty, e)); ctx.lineTo(lerp(x, tx + (tx > x ? 160 : -160), e), lerp(y, ty, e)); ctx.stroke(); ctx.restore();
  T(s, tx + (tx > x ? 10 : -10), ty - 14, 34, '#fff', {a: tx > x ? 'left' : 'right', f: F.bold, w: 800, al: P(k, .5, .5), stroke: 'rgba(0,0,0,.7)', sw: 6}); }

/* ---------- shared 3D world ---------- */
let SW = null;
function earthTexture() {
  const c = mk(4096, 2048), g = c.getContext('2d'); const oc = g.createLinearGradient(0, 0, 0, 2048); oc.addColorStop(0, '#0b2f5c'); oc.addColorStop(.5, '#0e3f78'); oc.addColorStop(1, '#0a2a52'); g.fillStyle = oc; g.fillRect(0, 0, 4096, 2048);
  const X = lo => (lo + 180) / 360 * 4096, Y = la => (90 - la) / 180 * 2048;
  g.beginPath(); for (const p of LAND) { p.forEach(([lo, la], i) => i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la))); g.closePath(); }
  const lg = g.createLinearGradient(0, 0, 0, 2048); lg.addColorStop(0, '#e9eef2'); lg.addColorStop(.12, '#6b7a5a'); lg.addColorStop(.35, '#4f6b3a'); lg.addColorStop(.48, '#9b8a5c'); lg.addColorStop(.6, '#3f6a34'); lg.addColorStop(.85, '#7d8a70'); lg.addColorStop(1, '#f2f5f7');
  g.fillStyle = lg; g.fill();
  const r = rng(11); for (let i = 0; i < 60000; i++) { const x = r() * 4096, y = r() * 2048; g.fillStyle = `rgba(${r() < .5 ? '20,40,20' : '160,150,110'},${r() * .12})`; g.fillRect(x, y, 6, 6); }
  g.beginPath(); for (const p of [INDIA[0]]) { p.forEach(([lo, la], i) => i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la))); g.closePath(); } g.strokeStyle = 'rgba(255,153,51,.0)'; g.stroke();
  return c;
}
function cloudTexture() { const c = mk(2048, 1024), g = c.getContext('2d'), r = rng(21); g.clearRect(0, 0, 2048, 1024);
  for (let i = 0; i < 1400; i++) { const x = r() * 2048, y = 100 + r() * 824, rad = 10 + r() ** 3 * 90; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(255,255,255,${.25 + r() * .35})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rad * 2.2, rad, 0, 0, 7); g.fill(); }
  return c; }
function buildSpace() {
  const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(40, W / H, .01, 400);
  const sun = new THREE.DirectionalLight(0xfff4e6, 3.2); sun.position.set(-6, 3, 5); scene.add(sun); scene.add(new THREE.AmbientLight(0x1a2438, .5));
  const earth = new THREE.Mesh(new THREE.SphereGeometry(10, 128, 96), new THREE.MeshStandardMaterial({map: G3.canvasTex(earthTexture()), roughness: .8, metalness: 0}));
  const clouds = new THREE.Mesh(new THREE.SphereGeometry(10.08, 96, 72), new THREE.MeshStandardMaterial({map: G3.canvasTex(cloudTexture()), transparent: true, depthWrite: false}));
  const atm = new THREE.Mesh(new THREE.SphereGeometry(10.5, 64, 48), new THREE.MeshBasicMaterial({color: 0x4aa8ff, transparent: true, opacity: .16, side: THREE.BackSide, blending: THREE.AdditiveBlending}));
  const earthG = new THREE.Group(); earthG.add(earth); earthG.add(clouds); earthG.add(atm); scene.add(earthG);
  const sg = new THREE.BufferGeometry(), sp = []; const r = rng(5); for (let i = 0; i < 4000; i++) { const v = new THREE.Vector3(r() - .5, r() - .5, r() - .5).normalize().multiplyScalar(150 + r() * 50); sp.push(v.x, v.y, v.z); }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); scene.add(new THREE.Points(sg, new THREE.PointsMaterial({color: 0xffffff, size: .35, sizeAttenuation: true})));
  // spacecraft: crew module (lathe) + service module
  const white = new THREE.MeshStandardMaterial({color: 0xe9edf2, roughness: .45, metalness: .25}), foil = new THREE.MeshStandardMaterial({color: 0xc9a14a, roughness: .35, metalness: .85}), dark = new THREE.MeshStandardMaterial({color: 0x23272e, roughness: .5, metalness: .5}), panel = new THREE.MeshStandardMaterial({color: 0x13245a, roughness: .3, metalness: .6, emissive: 0x050a20});
  const craft = new THREE.Group();
  const prof = [[0, -.55], [1.0, -.55], [1.05, -.45], [.42, .75], [.3, .85], [0, .85]].map(p => new THREE.Vector2(p[0], p[1]));
  const cm = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), white.clone()); cm.material.transparent = true; const cmG = new THREE.Group(); cmG.add(cm);
  const shield = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.0, .1, 64), new THREE.MeshStandardMaterial({color: 0x3a2a1e, roughness: .9})); shield.position.y = -.6; cmG.add(shield);
  for (let i = 0; i < 4; i++) { const win = new THREE.Mesh(new THREE.CircleGeometry(.09, 24), new THREE.MeshStandardMaterial({color: 0x0a0f18, metalness: .9, roughness: .1})); const a = i / 4 * Math.PI * 2 + .4; win.position.set(Math.cos(a) * .66, .25, Math.sin(a) * .66); win.lookAt(Math.cos(a) * 3, .9, Math.sin(a) * 3); cmG.add(win); }
  const hatch = new THREE.Mesh(new THREE.CylinderGeometry(.22, .25, .14, 32), dark); hatch.position.y = .9; cmG.add(hatch);
  // interior (visible in cutaway): seats + panels
  const interior = new THREE.Group(); for (let i = 0; i < 3; i++) { const seat = new THREE.Mesh(new THREE.BoxGeometry(.25, .08, .5), new THREE.MeshStandardMaterial({color: 0x2b5cad})); seat.position.set(-.35 + i * .35, -.2, 0); seat.rotation.x = -.4; interior.add(seat); }
  const cons = new THREE.Mesh(new THREE.BoxGeometry(.7, .25, .05), new THREE.MeshStandardMaterial({color: 0x0a0f18, emissive: 0x3aa0ff, emissiveIntensity: 1.2})); cons.position.set(0, .2, -.35); interior.add(cons);
  const robot = new THREE.Group(); const rh = new THREE.Mesh(new THREE.SphereGeometry(.09, 20, 16), white); rh.position.y = .05; const rb = new THREE.Mesh(new THREE.CapsuleGeometry(.07, .14, 4, 12), dark); rb.position.y = -.1; robot.add(rh); robot.add(rb); robot.position.set(0, -.05, .05); interior.add(robot);
  interior.visible = false; cmG.add(interior);
  const sm = new THREE.Group(); const smBody = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 1.5, 64), foil); smBody.position.y = -1.4; sm.add(smBody);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.03, 1.03, .12, 64), white); ring.position.y = -.68; sm.add(ring);
  const noz = new THREE.Mesh(new THREE.CylinderGeometry(.18, .45, .6, 32, 1, true), dark); noz.position.y = -2.45; sm.add(noz);
  for (const sx of [-1, 1]) { const arm = new THREE.Mesh(new THREE.BoxGeometry(.6, .05, .1), white); arm.position.set(sx * 1.3, -1.4, 0); sm.add(arm); const pn = new THREE.Mesh(new THREE.BoxGeometry(1.8, .03, .9), panel); pn.position.set(sx * 2.5, -1.4, 0); sm.add(pn);
    for (let k = 0; k < 6; k++) { const ln = new THREE.Mesh(new THREE.BoxGeometry(.01, .035, .9), white); ln.position.set(sx * (1.6 + k * .3), -1.4, 0); sm.add(ln); } }
  for (let i = 0; i < 8; i++) { const th = new THREE.Mesh(new THREE.ConeGeometry(.05, .14, 12), dark); const a = i / 8 * Math.PI * 2; th.position.set(Math.cos(a) * 1.02, -2.0, Math.sin(a) * 1.02); th.rotation.z = Math.PI; sm.add(th); }
  craft.add(cmG); craft.add(sm); craft.visible = false; scene.add(craft);
  // parachutes
  const chutes = new THREE.Group(); const cmat = new THREE.MeshStandardMaterial({color: 0xff7a1a, roughness: .8, side: THREE.DoubleSide}), cmat2 = new THREE.MeshStandardMaterial({color: 0xf4f4f4, roughness: .8, side: THREE.DoubleSide});
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; const ch = new THREE.Mesh(new THREE.SphereGeometry(1.6, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2.6), i % 2 ? cmat2 : cmat); ch.position.set(Math.cos(a) * 1.5, 6, Math.sin(a) * 1.5); ch.rotation.z = Math.cos(a) * .25; ch.rotation.x = -Math.sin(a) * .25; chutes.add(ch);
    const lg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, .85, 0), ch.position.clone().add(new THREE.Vector3(0, .1, 0))]); chutes.add(new THREE.Line(lg, new THREE.LineBasicMaterial({color: 0xdddddd}))); }
  chutes.visible = false; cmG.add(chutes);
  // ocean
  const ocean = new THREE.Mesh(new THREE.PlaneGeometry(80, 80, 90, 90), new THREE.MeshStandardMaterial({color: 0x0d3a5c, roughness: .25, metalness: .4})); ocean.rotation.x = -Math.PI / 2; ocean.visible = false; scene.add(ocean);
  // rocket (LVM3-like, own model): core + 2 boosters + upper stage + crew escape tower
  const rocket = new THREE.Group(); const rw = new THREE.MeshStandardMaterial({color: 0xf1f1ee, roughness: .5, metalness: .1}), rg = new THREE.MeshStandardMaterial({color: 0x7f8790, roughness: .6});
  const core = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, 9, 48), rw); core.position.y = 4.5; rocket.add(core);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(.63, .63, .35, 48), rg); band.position.y = 6.2; rocket.add(band);
  const us = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, 2.4, 48), rw); us.position.y = 10.2; rocket.add(us);
  const fair = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.7, 0], [.7, 1.2], [.45, 2.2], [.12, 2.7], [0, 2.75]].map(p => new THREE.Vector2(p[0], p[1])), 48), rw); fair.position.y = 11.4; rocket.add(fair);
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(.05, .12, 2.2, 12), rg); tower.position.y = 15.2; rocket.add(tower);
  const twr2 = new THREE.Mesh(new THREE.ConeGeometry(.16, .5, 12), rg); twr2.position.y = 16.5; rocket.add(twr2);
  const nzls = []; for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 8.5, 40), rw); b.position.set(sx * 1.15, 4.6, 0); rocket.add(b);
    const nc = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.4, 40), rw); nc.position.set(sx * 1.15, 9.55, 0); rocket.add(nc);
    const n = new THREE.Mesh(new THREE.CylinderGeometry(.32, .48, .6, 24, 1, true), rg); n.position.set(sx * 1.15, .1, 0); rocket.add(n); nzls.push([sx * 1.15, 0]); }
  nzls.push([0, 0]); rocket.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const flameMat = new THREE.MeshBasicMaterial({color: 0xffd28a, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false});
  const flames = nzls.map(([x]) => { const f = new THREE.Mesh(new THREE.ConeGeometry(.42, 4, 24, 1, true), flameMat); f.rotation.x = Math.PI; f.position.set(x, -2, 0); rocket.add(f); return f; });
  rocket.visible = false; scene.add(rocket);
  // smoke particles
  const smokeN = 900, smG = new THREE.BufferGeometry(), smP = new Float32Array(smokeN * 3); smG.setAttribute('position', new THREE.BufferAttribute(smP, 3));
  const sprite = (() => { const c = mk(128, 128), g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return G3.canvasTex(c); })();
  const smoke = new THREE.Points(smG, new THREE.PointsMaterial({color: 0xd8d4cc, size: 3.2, map: sprite, transparent: true, opacity: .55, depthWrite: false})); smoke.visible = false; scene.add(smoke);
  const fireP = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(400 * 3), 3)), new THREE.PointsMaterial({color: 0xffa040, size: 1.6, map: sprite, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false})); fireP.visible = false; scene.add(fireP);
  const pad = new THREE.Group(); const padBase = new THREE.Mesh(new THREE.BoxGeometry(8, .6, 8), rg); padBase.position.y = -.6; pad.add(padBase);
  const tw = new THREE.Mesh(new THREE.BoxGeometry(1.2, 18, 1.2), new THREE.MeshStandardMaterial({color: 0x8a3b2a, roughness: .7, wireframe: false})); tw.position.set(-3.2, 8.4, 0); pad.add(tw);
  for (let i = 0; i < 12; i++) { const beam = new THREE.Mesh(new THREE.BoxGeometry(1.6, .08, .08), rg); beam.position.set(-3.2, i * 1.5, .62); beam.rotation.z = (i % 2 ? 1 : -1) * .6; pad.add(beam); }
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({color: 0x1a2016, roughness: 1})); ground.rotation.x = -Math.PI / 2; ground.position.y = -.9; pad.add(ground);
  pad.visible = false; scene.add(pad);
  // space station (own concept model)
  const station = new THREE.Group(); for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 2, 32), i % 2 ? foil : white); m.rotation.z = Math.PI / 2; m.position.x = (i - 2) * 2.1; station.add(m); }
  for (const sx of [-4.2, 4.2]) for (const sz of [-1, 1]) { const pn = new THREE.Mesh(new THREE.BoxGeometry(1.4, .03, 3.6), panel); pn.position.set(sx, 0, sz * 2.4); station.add(pn); }
  const trussG = new THREE.Mesh(new THREE.BoxGeometry(.12, .12, 8.4), white); trussG.position.set(-4.2, 0, 0); station.add(trussG); const t2 = trussG.clone(); t2.position.x = 4.2; station.add(t2);
  station.visible = false; scene.add(station);
  SW = {scene, camera, earthG, clouds, craft, cmG, sm, interior, chutes, ocean, rocket, flames, smoke, smP, fireP, pad, station, sun};
}
function only(...names) { for (const n of ['craft', 'ocean', 'rocket', 'smoke', 'fireP', 'pad', 'station']) SW[n].visible = names.includes(n); SW.earthG.visible = names.includes('earth'); }
function look(pos, tgt, fov = 40) { SW.camera.fov = fov; SW.camera.position.set(...pos); SW.camera.lookAt(...tgt); }
function draw3(o = {}) { G3.draw(SW.scene, SW.camera, {exposure: o.exp || 1.1}); }
function waves(t) { const p = SW.ocean.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * .5 + t * 1.6) * .18 + Math.cos(y * .7 + t * 1.2) * .14); } p.needsUpdate = true; SW.ocean.geometry.computeVertexNormals(); }
function smokeSim(t, lift) {   // t = time since ignition
  const P3 = SW.smP, n = P3.length / 3; for (let i = 0; i < n; i++) { const born = hash(i) * Math.max(.01, t), age = t - born, a = hash(i + 3) * 6.28, sp = 2 + hash(i + 5) * 9;
    const y0 = Math.max(0, lift - (t - born) * 0) * 0; const r = Math.min(30, sp * Math.sqrt(age) * 1.6);
    P3[i * 3] = Math.cos(a) * r; P3[i * 3 + 1] = Math.max(-.5, (born / Math.max(.01, t)) * lift * .6 + hash(i + 7) * 2 + age * .3); P3[i * 3 + 2] = Math.sin(a) * r; }
  SW.smoke.geometry.attributes.position.needsUpdate = true;
  const F2 = SW.fireP.geometry.attributes.position.array; for (let i = 0; i < 400; i++) { const k = (NOW * 3 + hash(i)) % 1; F2[i * 3] = (hash(i + 1) - .5) * 1.6 * (1 + k * 2); F2[i * 3 + 1] = lift - 1 - k * 8; F2[i * 3 + 2] = (hash(i + 2) - .5) * 1.6 * (1 + k * 2); }
  SW.fireP.geometry.attributes.position.needsUpdate = true; }

const S6 = [
/* 0 OPENING 0-5s: black, Earth fades in, slow push-in */
{ tin: null, noHud: true, sfx: [[0, 'wind', 5], [.2, 'swell', 3], [2.8, 'impact']],
  draw(t, d, s) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    only('earth'); SW.earthG.rotation.y = -1.9 + NOW * .02; SW.clouds.rotation.y = NOW * .01;
    const k = io(t / d); look([0, 3, lerp(62, 34, k)], [0, lerp(0, 2, k), 0], 38);
    ctx.save(); ctx.globalAlpha = P(t, .2, 2.2); draw3({exp: 1.2}); ctx.restore();
    pop(540, 360, P(t, 1.2, .5), () => spaceText('एक रोबोट…', 0, 0, 100));
    pop(540, 470, P(t, s.w('पहले') - .1, .4), () => { T('जो भारत के अंतरिक्ष यात्रियों से', 0, 0, 44, SPC.steel, {a: 'center', w: 600}); spaceText('पहले अंतरिक्ष जाएगा', 0, 80, 70, SPC.saff, {glow: 'rgba(255,153,51,.5)'}); });
  }},
/* 1 name: Vyommitra — face lights up in the dark (real ISRO photo) */
{ at: 'नाम है', tin: 'iris', src: 'फ़ोटो: ISRO (GODL-India), Wikimedia', sfx: [[0, 'holo'], [.4, 'heartbeat'], ['व्योममित्र', 'impact'], ['व्योममित्र', 'digital']],
  draw(t, d, s) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const lk = eo(P(t, .1, 1.4)); ctx.save(); ctx.globalAlpha = lk; cover(IMG.vyom, lerp(1.35, 1.15, t / d), 0, 60, .5, .25); grade('#5a6c90', null, .3); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'destination-in'; const g = ctx.createRadialGradient(540, 700, 100, 540, 800, lerp(200, 1100, lk)); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
    brackets(220, 380, 640, 760, `rgba(74,168,255,${lk})`, 50, 4); hudText('ID: HUMANOID · VYOMMITRA', 240, 1180, 28, SPC.blue);
    pop(540, 1130, P(t, s.w('व्योममित्र') - .1, .35), () => spaceText('व्योममित्र', 0, 0, 140, '#fff', {glow: 'rgba(255,153,51,.7)'}));
  }},
/* 2 MISSION INTRO: Gaganyaan spacecraft reveal, 3D orbit + HUD highlights */
{ at: 'इसरो प्रमुख', tin: 'zoomin', src: 'Economic Times · Business Today', sfx: [[.1, 'swell', 1.6], [.4, 'servo', 2], [1.6, 'holo'], [2.6, 'holo'], ['G1', 'impact']],
  draw(t, d, s) {
    ctx.fillStyle = SPC.deep; ctx.fillRect(0, 0, W, H);
    only('craft', 'earth'); SW.cmG.position.set(0, 0, 0); SW.sm.position.set(0, 0, 0); SW.interior.visible = false; SW.chutes.visible = false; SW.craft.position.set(0, 0, 0); SW.craft.rotation.set(.15, NOW * .25, 0);
    SW.earthG.position.set(0, -26, -20); SW.earthG.rotation.y = NOW * .02;
    const a = lerp(-1, .6, io(t / d)); look([Math.sin(a) * 9.5, lerp(3, 1, t / d), Math.cos(a) * 9.5], [0, -.6, 0], 42); draw3({exp: 1.15});
    hudLabel(560, 760, 820, 560, 'क्रू मॉड्यूल', P(t, 1.4, .6)); hudLabel(560, 1080, 240, 1240, 'सर्विस मॉड्यूल', P(t, 2.4, .6), SPC.saff);
    pop(540, 330, P(t, .3, .4), () => { spaceText('गगनयान', 0, 0, 120, '#fff', {ls: 6}); T('G1 · मानवरहित पहली उड़ान', 0, 70, 40, SPC.blue, {a: 'center', f: F.bold, w: 800}); });
    slideIn(540, 1660, P(t, 3.4, .4), 0, 60, () => { rr(-380, -60, 760, 120, 18); ctx.fillStyle = 'rgba(8,14,30,.85)'; ctx.fill(); ctx.strokeStyle = SPC.blue; ctx.lineWidth = 2; ctx.stroke(); T('दिसंबर 2026 · श्रीहरिकोटा', 0, 18, 50, '#fff', {a: 'center', f: F.bold, w: 800}); });
    scanlines(.04);
  }},
/* 3 but reports: may slip to February 2027 — timeline flag */
{ at: 'हालाँकि', tin: 'glitch', src: 'India Today (रिपोर्ट)', sfx: [[.1, 'glitch'], [.3, 'paper'], ['फ़रवरी', 'stamp'], ['फ़रवरी', 'impact_small']],
  draw(t, d, s) {
    corkBg(.55); ctx.fillStyle = 'rgba(0,20,60,.3)'; ctx.fillRect(0, 0, W, H);
    note(300, 760, 400, 360, -.05, P(t, .1, .35), [{t: 'ISRO प्रमुख', size: 44}, {t: 'दिसंबर', size: 70, f: F.bold}, {t: '2026', size: 70, f: F.bold}], {top: 90, lh: 90});
    note(780, 1000, 420, 380, .06, P(t, s.w('फ़रवरी') - .4, .35), [{t: 'कुछ रिपोर्ट्स', size: 44}, {t: 'फ़रवरी', size: 70, f: F.bold, c: SPC.red}, {t: '2027?', size: 70, f: F.bold, c: SPC.red}], {top: 90, lh: 90, bg: '#ffe3df'});
    rope(300, 600, 780, 840, P(t, s.w('फ़रवरी') - .2, .6));
    stamp('तारीख़ खिसकेगी?', 540, 1360, -.08, P(t, s.w('खिसकने') - .1, .3), SPC.red, 66);
    vign(.8);
  }},
/* 4 TECHNOLOGY: cutaway — Vyommitra checks cabin, life support, alerts */
{ at: 'व्योममित्र केबिन', tin: 'zoomin', src: 'Business Today', sfx: [[.1, 'servo', 1.2], ['केबिन', 'holo'], ['लाइफ़', 'holo'], ['अलर्ट', 'beep'], ['अलर्ट', 'alarm', .6]],
  draw(t, d, s) {
    ctx.fillStyle = SPC.deep; ctx.fillRect(0, 0, W, H);
    only('craft'); SW.interior.visible = true; SW.chutes.visible = false;
    const ex = eo(P(t, .2, 1.2)); SW.cmG.position.set(0, ex * 1.6, 0); SW.sm.position.set(0, -ex * 1.2, 0); SW.craft.rotation.set(0, lerp(.6, -.2, t / d), 0); SW.craft.position.set(0, 0, 0);
    SW.cmG.children[0].material.opacity = lerp(1, .28, P(t, .6, .8));
    look([0, lerp(2.5, 2.2, t / d), lerp(8.5, 6.8, t / d)], [0, .9, 0], 42); draw3({exp: 1.2});
    SW.cmG.children[0].material.opacity = 1;
    const items = [['केबिन', 'केबिन'], ['लाइफ़ सपोर्ट', 'लाइफ़'], ['अलर्ट सिस्टम', 'अलर्ट']];
    items.forEach(([lab, w], i) => { const k = P(t, s.w(w) - .2, .4); slideIn(540, 1060 + i * 112, k, 300, 0, () => { rr(-330, -48, 660, 96, 14); ctx.fillStyle = 'rgba(8,16,34,.9)'; ctx.fill(); ctx.strokeStyle = i === 2 ? SPC.red : SPC.green; ctx.lineWidth = 3; ctx.stroke();
      T((i === 2 && Math.floor(NOW * 3) % 2 ? '⚠ ' : '✓ ') + lab, -290, 18, 46, '#fff', {f: F.bold, w: 800}); T('CHECK', 300, 16, 30, i === 2 ? SPC.red : SPC.green, {a: 'right', f: F.mono, w: 700}); }); });
    T('एक्सप्लोडेड व्यू · प्रतीकात्मक 3D मॉडल', 540, 330, 34, SPC.steel, {a: 'center', w: 600}); scanlines(.04);
  }},
/* 5 parachutes -> splashdown in the Bay of Bengal */
{ at: 'फिर कैप्सूल', tin: 'whipup', src: 'Business Today', sfx: [[.1, 'wind', 3.5], [1.2, 'whoosh'], ['बंगाल', 'impact'], ['उतरेगा', 'swell', .8]],
  draw(t, d, s) {
    const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#4f86c6'); sky.addColorStop(.6, '#a9c9e6'); sky.addColorStop(1, '#dfe9f2'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    only('craft', 'ocean'); SW.interior.visible = false; SW.sm.position.set(0, -50, 0); SW.chutes.visible = true; SW.ocean.position.set(0, 0, 0);
    const fall = io(P(t, 0, d - .6)); const y = lerp(16, .35, fall); SW.craft.position.set(0, y, 0); SW.cmG.position.set(0, 0, 0); SW.craft.rotation.set(Math.sin(NOW * 1.3) * .05, NOW * .1, Math.cos(NOW) * .05);
    waves(NOW); look([10, y + 3, 17], [0, y + 3.6, 0], 50); draw3({exp: 1.0});
    const sp = P(t, s.w('उतरेगा') - .3, .8); if (sp > 0) { ctx.save(); ctx.globalAlpha = (1 - sp) * .9; ctx.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { const a = hash(i) * 3.14, r = 60 + sp * 320 * hash(i + 3); ctx.beginPath(); ctx.arc(540 + Math.cos(a) * r * (hash(i) < .5 ? -1 : 1), 1180 - Math.sin(a) * r * .6, 6 + hash(i) * 10, 0, 7); ctx.fill(); } ctx.restore(); }
    pop(540, 360, P(t, .2, .35), () => { spaceText('पैराशूट', 0, 0, 90, '#fff', {glow: 'rgba(0,0,0,.4)'}); T('बंगाल की खाड़ी में स्प्लैशडाउन', 0, 70, 44, '#0b2a4a', {a: 'center', f: F.bold, w: 800}); });
  }},
/* 6 MID HOOK (no captions): why so late? */
{ at: 'लेकिन ये', tin: 'flash', noHud: true, sfx: [[0, 'impact_big'], [.2, 'heartbeat'], [1.0, 'heartbeat'], [.4, 'clock', 1.8]],
  draw(t, d, s) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); dust('rgba(180,210,255,', 50);
    ctx.save(); ctx.translate(540, 900); ctx.strokeStyle = SPC.steel; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 220, 0, 7); ctx.stroke();
    ctx.rotate(NOW * 3); ctx.strokeStyle = SPC.red; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -180); ctx.stroke(); ctx.restore();
    pop(540, 1330, P(t, .1, .35), () => { T('ये मिशन', 0, 0, 80, '#fff', {a: 'center', f: F.head, w: 400}); T('इतना लेट क्यों?', 0, 130, 110, SPC.red, {a: 'center', f: F.bold, w: 800, glow: SPC.red, gb: 26}); });
  }},
/* 7 delay investigation: timeline 2022 -> Covid -> human-rating, astronauts (real PIB photo) */
{ at: 'पहला लक्ष्य', tin: 'tear', src: 'Business Today · फ़ोटो: PIB (GODL-India)', sfx: [[.1, 'paper'], ['2022', 'stamp'], ['कोरोना', 'stamp'], ['इंसानों', 'pin'], [5, 'string']],
  draw(t, d, s) {
    corkBg(.5); cam(t, d, 1, 1.05);
    const ys = [470, 660, 860]; [['2022', 'पहला लक्ष्य', '2022'], ['कोरोना', 'काम रुका', 'कोरोना'], ['ह्यूमन-रेटिंग', 'हर सिस्टम इंसानों के लिए सुरक्षित', 'इंसानों']].forEach(([a, b, w], i) => {
      const k = P(t, s.w(w) - .3, .35); note(i % 2 ? 760 : 320, ys[i], i === 2 ? 560 : 420, 200, (i - 1) * .04, k, [{t: a, size: 56, f: F.bold, c: i === 1 ? SPC.red : '#2a2420'}, {t: b, size: 34}], {top: 75, lh: 70}); });
    rope(320, 390, 760, 580, P(t, s.w('कोरोना') - .1, .5)); rope(760, 580, 320, 780, P(t, s.w('इंसानों') - .1, .5));
    polaroid(540, 1150, 700, 330, -.02, IMG.crew, 'गगनयान के अंतरिक्ष यात्री (प्रशिक्षण)', P(t, s.w('इंसानों') + .2, .4), {cs: 34, fy: .4});
    stamp('देरी', 860, 380, .14, P(t, 1.2, .3), SPC.red, 80);
    vign(.8);
  }},
/* 8 budget ₹20,193 crore + space station 2035 (3D) */
{ at: 'बजट', tin: 'zoomin', src: 'Business Today', sfx: [[.1, 'coins', 1.4], ['20,193', 'impact'], ['2035', 'swell', 1.2], ['स्टेशन', 'holo']],
  draw(t, d, s) {
    ctx.fillStyle = SPC.deep; ctx.fillRect(0, 0, W, H);
    const st = P(t, s.w('2035') - .5, 1.0);
    only('earth', 'station'); SW.earthG.position.set(0, -15, -16); SW.earthG.rotation.y = NOW * .03 + 1; SW.station.position.set(0, 0, 0); SW.station.rotation.set(.4, NOW * .15, .1);
    const a = lerp(.4, -.3, t / d); look([Math.sin(a) * 18, 4, Math.cos(a) * 18], [0, -1, 0], 44);
    ctx.save(); ctx.globalAlpha = .25 + .75 * st; draw3({exp: 1.15}); ctx.restore();
    const v = 20193 * eo(P(t, .1, Math.max(.6, s.w('20,193') - .1)));
    pop(540, 360, P(t, .1, .35) * (1 - st * .0), () => { T('बजट', 0, -90, 44, SPC.steel, {a: 'center', f: F.mono, w: 700}); spaceText('₹' + num(Math.round(v)) + ' करोड़', 0, 20, 100, '#fff'); });
    slideIn(540, 1640, st, 0, 80, () => { spaceText('2035', 0, 0, 150, SPC.saff, {glow: 'rgba(255,153,51,.6)'}); T('भारत का अपना स्पेस स्टेशन', 0, 80, 50, '#fff', {a: 'center', f: F.bold, w: 800}); });
  }},
/* 9 CLIMAX: rocket ignition, lift-off, camera follows, crescendo */
{ at: 'अगर क्रू', tin: 'flash', src: 'Business Today · प्रतीकात्मक 3D रॉकेट', sfx: [[.1, 'clock', 1.2], [1.2, 'ignite'], [1.3, 'rumble', 5.5], [1.4, 'impact_big'], ['चौथा', 'timpani'], ['चौथा', 'braam']],
  draw(t, d, s) {
    const ig = 1.2, lt = Math.max(0, t - ig - .6), lift = .6 * lt * lt;
    const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#0b1a3a'); sky.addColorStop(.7, lerp(0, 1, P(t, ig, .3)) ? '#ff9a50' : '#304a70'); sky.addColorStop(1, '#ffcf8a'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    only('rocket', 'pad', 'smoke', 'fireP'); SW.rocket.position.set(0, lift, 0);
    SW.flames.forEach((f, i) => { const on = t > ig; f.visible = on; f.scale.set(1 + Math.sin(NOW * 40 + i) * .08, on ? lerp(.3, 1.6, P(t, ig, .6)) : .01, 1 + Math.cos(NOW * 37 + i) * .08); });
    SW.smoke.visible = SW.fireP.visible = t > ig; if (t > ig) smokeSim(t - ig, lift);
    const camY = lerp(6, lift + 8, P(t, ig + 1.2, 3)); const shakeA = t > ig ? (1 - P(t, ig + 3, 2)) * .15 : 0;
    look([14 + (hash(NOW * 60) - .5) * shakeA * 4, camY + (hash(NOW * 70) - .5) * shakeA * 4, 26], [0, lerp(8, lift + 9, P(t, ig + 1, 3)), 0], 44); draw3({exp: 1.1});
    if (t > ig) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowAt(540, 1400 - lift * 20, 700, '255,180,90', .35 * (1 - P(t, ig + 3, 3))); ctx.restore(); }
    T(t < ig ? 'T−' + Math.max(0, Math.ceil((ig - t) * 3)) : 'LIFT-OFF', 540, 330, 70, '#fff', {a: 'center', f: F.mono, w: 700, glow: SPC.saff, gb: 20});
    const k4 = P(t, s.w('चौथा') - .2, .4);
    slideIn(540, 560, k4, 0, 60, () => { rr(-420, -150, 840, 300, 26); ctx.fillStyle = 'rgba(5,10,24,.82)'; ctx.fill(); ctx.strokeStyle = SPC.saff; ctx.lineWidth = 3; ctx.stroke();
      T('अपने रॉकेट से इंसान भेजने वाला', 0, -70, 40, SPC.steel, {a: 'center', w: 600}); spaceText('दुनिया का चौथा देश', 0, 20, 76, '#fff', {glow: 'rgba(255,153,51,.6)'}); T('रूस · अमेरिका · चीन · भारत?', 0, 100, 40, SPC.saff, {a: 'center', f: F.bold, w: 800}); });
    shake(t, ig + .2, 26, 1.6);
  }},
/* 10 END: spacecraft above Earth, camera pulls back, title + question (no captions) */
{ at: 'आपके हिसाब', tin: 'lens', sfx: [[0, 'impact_big'], [.3, 'swell', 2], ['कमेंट', 'impact_small']],
  draw(t, d, s) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    only('earth', 'craft'); SW.interior.visible = false; SW.chutes.visible = false; SW.cmG.position.set(0, 0, 0); SW.sm.position.set(0, 0, 0);
    SW.earthG.position.set(0, -12.5, 0); SW.earthG.rotation.y = NOW * .03 + 2; SW.craft.position.set(0, 0, 0); SW.craft.rotation.set(.3, NOW * .2, .2); SW.craft.scale.setScalar(.25);
    const k = io(t / d); look([lerp(1.5, 6, k), lerp(.6, 4, k), lerp(3, 14, k)], [0, lerp(0, -2, k), 0], 42); draw3({exp: 1.2}); SW.craft.scale.setScalar(1);
    pop(540, 330, P(t, .2, .4), () => { spaceText('गगनयान', 0, 0, 150, '#fff', {ls: 10, glow: 'rgba(255,153,51,.6)'}); T('G A G A N Y A A N', 0, 60, 32, SPC.steel, {a: 'center', f: F.mono, w: 700}); });
    pop(540, 1380, P(t, .8, .4), () => { T('भारतीय अंतरिक्ष यात्री', 0, 0, 60, '#fff', {a: 'center', f: F.bold, w: 800}); T('कब उड़ान भरेंगे?', 0, 90, 84, SPC.saff, {a: 'center', f: F.bold, w: 800, glow: 'rgba(255,153,51,.6)', gb: 20}); });
    pop(540, 1700, P(t, s.w('कमेंट') - .2, .3), () => { rr(-320, -56, 640, 112, 56); ctx.fillStyle = '#c86a1e'; ctx.fill(); T('कमेंट में बताइए ↓', 0, 20, 58, '#fff', {a: 'center', f: F.bold, w: 800}); });
  }},
];
REEL({scenes: S6, file: 6, tag: 'SPACE FILE', accent: '#c86a1e', hl: '#ffb366', capBox: 'rgba(200,106,30,.95)', noCap: [4, 8], mid: [6], climax: [8, 9], poster: 2,
  images: {vyom: 'assets/vyom.jpg', crew: 'assets/crew.jpg'}});
startPlayer(() => { buildSpace(); });
