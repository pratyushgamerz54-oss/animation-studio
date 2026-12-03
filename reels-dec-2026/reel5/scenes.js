/* Reel 5 — AI ने छीनीं 1.29 लाख नौकरियाँ? Look: cold office white -> holographic cyan; alert red for job losses, green for new jobs. No company logos, names only. */
const A5 = {cyan: '#40e0ff', blue: '#2b6cff', red: '#ff4d5e', green: '#46e08a', bone: '#eef3f7', steel: '#93a1b5', ink: '#04070d'};
let OFF = null;
function personMesh(mat) { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.CapsuleGeometry(.16, .42, 4, 10), mat); body.position.y = .55; const head = new THREE.Mesh(new THREE.SphereGeometry(.13, 16, 12), mat); head.position.y = 1.02; g.add(body); g.add(head); return g; }
function buildOffice() {
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x050912, 10, 34);
  const camera = new THREE.PerspectiveCamera(50, W / H, .05, 100);
  const hemi = new THREE.HemisphereLight(0xdfe8ff, 0x10141c, 1.1); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(4, 10, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, {left: -12, right: 12, top: 12, bottom: -12}); scene.add(key);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({color: 0x1a1f28, roughness: .35, metalness: .4})); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const grid = new THREE.GridHelper(80, 160, 0x40e0ff, 0x123044); grid.material.transparent = true; grid.material.opacity = 0; grid.position.y = .01; scene.add(grid);
  const deskMat = new THREE.MeshStandardMaterial({color: 0xd8dde4, roughness: .5}), screenMat = new THREE.MeshStandardMaterial({color: 0x0b1018, emissive: 0x9fc4ff, emissiveIntensity: .6});
  const pMat = new THREE.MeshStandardMaterial({color: 0x2a3140, roughness: .7, transparent: true});
  const desks = [], people = [];
  for (let r = 0; r < 7; r++) for (let c = -3; c <= 3; c++) {
    const g = new THREE.Group(); const top = new THREE.Mesh(new THREE.BoxGeometry(1.5, .06, .8), deskMat); top.position.y = .75; top.castShadow = top.receiveShadow = true; g.add(top);
    for (const lx of [-.7, .7]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(.05, .75, .7), deskMat); leg.position.set(lx, .37, 0); g.add(leg); }
    const scr = new THREE.Mesh(new THREE.BoxGeometry(.7, .42, .04), screenMat); scr.position.set(0, 1.05, -.25); g.add(scr);
    g.position.set(c * 2.2, 0, -r * 2.2); scene.add(g); desks.push(g);
    const p = personMesh(pMat.clone()); p.position.set(c * 2.2, 0, -r * 2.2 + .55); p.rotation.y = Math.PI; scene.add(p); people.push(p);
  }
  // robotic arm (own procedural rig): base > shoulder > upper > elbow > fore > wrist > gripper
  const metal = new THREE.MeshStandardMaterial({color: 0xe8ecf2, roughness: .3, metalness: .7}), joint = new THREE.MeshStandardMaterial({color: 0x1d2330, roughness: .4, metalness: .6}), glow = new THREE.MeshBasicMaterial({color: 0x40e0ff});
  const arm = new THREE.Group(); const base = new THREE.Mesh(new THREE.CylinderGeometry(.6, .75, .4, 32), joint); base.position.y = .2; arm.add(base);
  const sh = new THREE.Group(); sh.position.y = .5; arm.add(sh); sh.add(new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .5, 24), metal));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.43, .03, 8, 32), glow); ring.rotation.x = Math.PI / 2; sh.add(ring);
  const up = new THREE.Group(); up.position.y = .2; sh.add(up); const upm = new THREE.Mesh(new THREE.BoxGeometry(.34, 2.0, .34), metal); upm.position.y = 1.0; up.add(upm);
  const el = new THREE.Group(); el.position.y = 2.0; up.add(el); const elj = new THREE.Mesh(new THREE.CylinderGeometry(.26, .26, .46, 24), joint); elj.rotation.z = Math.PI / 2; el.add(elj);
  const fo = new THREE.Group(); el.add(fo); const fom = new THREE.Mesh(new THREE.BoxGeometry(.26, 1.6, .26), metal); fom.position.y = .8; fo.add(fom);
  const wr = new THREE.Group(); wr.position.y = 1.6; fo.add(wr); wr.add(new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 16), joint));
  const fingers = []; for (const sx of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(.06, .4, .14), metal); f.position.set(sx * .12, .3, 0); wr.add(f); fingers.push(f); }
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 8), glow); lamp.position.set(0, .15, .2); wr.add(lamp);
  arm.traverse(o => { if (o.isMesh) o.castShadow = true; }); arm.visible = false; scene.add(arm);
  OFF = {scene, camera, desks, people, grid, screenMat, deskMat, hemi, arm, sh, up, el, fo, wr, fingers, floor};
}
function officeShot(o) {
  const {camera, people, grid, screenMat, deskMat, hemi, floor} = OFF;
  const holo = o.holo || 0;
  people.forEach((p, i) => { const gone = hash(i * 3.7) < (o.gone || 0); const tgt = gone ? 0 : 1; p.visible = tgt > 0 || false; p.children.forEach(m => { m.material.opacity = tgt; m.material.color.set(holo > .5 ? 0x40e0ff : 0x2a3140); m.material.emissive && m.material.emissive.set(holo > .5 ? 0x0a3040 : 0); }); });
  grid.material.opacity = holo * .9; screenMat.emissive.set(holo > .3 ? 0x40e0ff : 0x9fc4ff); screenMat.emissiveIntensity = .6 + holo * 1.2;
  deskMat.color.set(holo > .5 ? 0x18324a : 0xd8dde4); deskMat.emissive = new THREE.Color(holo > .5 ? 0x06243a : 0); floor.material.color.set(holo > .5 ? 0x050b14 : 0x1a1f28);
  hemi.intensity = lerp(1.1, .35, holo); OFF.desks.forEach(d => d.visible = o.desks !== false); OFF.arm.visible = !!o.arm;
  camera.fov = o.fov || 50; camera.position.set(...o.pos); camera.lookAt(...o.look);
  G3.draw(OFF.scene, camera, {exposure: o.exp || 1});
}
function poseArm(t) { const {sh, up, el, wr, fingers} = OFF; sh.rotation.y = Math.sin(t * .9) * .9; up.rotation.z = -.35 + Math.sin(t * 1.3) * .25; el.rotation.z = 1.2 + Math.sin(t * 1.1 + 1) * .35; wr.rotation.z = .4 + Math.sin(t * 1.7) * .3; const g = .12 + Math.abs(Math.sin(t * 2)) * .06; fingers[0].position.x = -g; fingers[1].position.x = g; }
function holoPanel(x, y, w, h, col = A5.cyan, a = .8) { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = 'rgba(8,30,50,.55)'; rr(x, y, w, h, 14); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.shadowColor = col; ctx.shadowBlur = 20; ctx.stroke(); ctx.restore(); }
function profile(x, y, s, mode, k) {   // human head profile (mode 0) -> AI wireframe (mode 1), split by scan k
  const path = () => { ctx.beginPath(); ctx.moveTo(0, -300); ctx.bezierCurveTo(150, -300, 230, -200, 220, -60); ctx.lineTo(270, 20); ctx.lineTo(225, 40); ctx.lineTo(240, 90); ctx.lineTo(215, 110); ctx.lineTo(225, 160); ctx.bezierCurveTo(200, 230, 120, 230, 80, 240); ctx.lineTo(80, 420); ctx.lineTo(-240, 420); ctx.lineTo(-200, 200); ctx.bezierCurveTo(-280, 60, -250, -300, 0, -300); ctx.closePath(); };
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, 800, 400 + 800 * (1 - k) - 400 + 400 - 800 * 0, 0); ctx.restore();
  const cut = lerp(-320, 440, k);
  ctx.save(); ctx.beginPath(); ctx.rect(-400, cut, 800, 900); ctx.clip(); path(); const g = ctx.createLinearGradient(-200, -300, 200, 400); g.addColorStop(0, '#c98d6a'); g.addColorStop(1, '#5b3a2a'); ctx.fillStyle = g; ctx.fill(); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, 800, cut + 400); ctx.clip(); path(); ctx.fillStyle = 'rgba(10,40,70,.8)'; ctx.fill(); ctx.strokeStyle = A5.cyan; ctx.lineWidth = 4; ctx.shadowColor = A5.cyan; ctx.shadowBlur = 20; ctx.stroke(); ctx.clip();
  ctx.lineWidth = 1.5; ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(64,224,255,.5)'; for (let i = -400; i < 500; i += 34) { ctx.beginPath(); ctx.moveTo(-400, i); ctx.lineTo(400, i + Math.sin(i) * 10); ctx.stroke(); ctx.beginPath(); ctx.moveTo(i, -400); ctx.lineTo(i + 20, 500); ctx.stroke(); }
  for (let i = 0; i < 26; i++) { ctx.fillStyle = A5.cyan; ctx.beginPath(); ctx.arc(-150 + hash(i) * 330, -250 + hash(i + 9) * 600, 4, 0, 7); ctx.fill(); } ctx.restore();
  ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.shadowColor = A5.cyan; ctx.shadowBlur = 30; ctx.beginPath(); ctx.moveTo(-400, cut); ctx.lineTo(400, cut); ctx.stroke(); ctx.restore();
  ctx.restore();
}

const S5 = [
/* 0 HOOK: an ordinary office (real photo), then the counter */
{ tin: null, noHud: true, src: 'फ़ोटो: Loominade, CC0 (Wikimedia)', sfx: [[0, 'impact_big'], [.2, 'typing', 3], [2.2, 'notif'], [3.2, 'braam']],
  draw(t, d, s) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); cover(IMG.office, lerp(1.05, 1.25, t / d), lerp(60, -60, t / d), 0, .5, .5); grade('#8fa3b8', null, .35); ctx.restore();
    const fk = P(t, 2.4, 1.2); if (hash(Math.floor(NOW * 12)) > .7 && fk > 0) { ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(0, 0, W, H); }
    ctx.fillStyle = `rgba(0,0,0,${.35 + fk * .3})`; ctx.fillRect(0, 0, W, H);
    pop(540, 420, P(t, .2, .35), () => { T('सितंबर 2026 तक', 0, -70, 50, A5.steel, {a: 'center', f: F.mono, w: 700}); T(String(Math.round(296 * eo(P(t, .3, 1.4)))), 0, 90, 190, '#fff', {a: 'center', f: F.bold, w: 800, stroke: 'rgba(0,0,0,.5)', sw: 10}); T('टेक कंपनियाँ', 0, 180, 70, A5.cyan, {a: 'center', f: F.bold, w: 800}); });
  }},
/* 1 office turns into an AI space; people vanish as the counter climbs */
{ at: '1 लाख', tin: 'glitch', src: 'India Today (1,29,488 · 296 कंपनियाँ)', sfx: [[.1, 'glitch'], [.3, 'ticks', 2.4], [1.2, 'digital'], [2.6, 'alarm', .8], [2.9, 'impact']],
  draw(t, d, s) {
    bgChar('#0b0f16', '#101826', '#05070b');
    const k = eo(P(t, .1, 2.6)); officeShot({gone: k * .55, holo: P(t, 1.2, 1.2), pos: [lerp(0, 2, t / d), lerp(4.2, 6, t / d), lerp(6, 5, t / d)], look: [0, .6, -5]});
    vign(.7);
    hudText('HEADCOUNT SCAN', 70, 300, 30, A5.cyan);
    pop(540, 520, P(t, .1, .35), () => { T(num(Math.round(129488 * k)), 0, 0, 170, A5.red, {a: 'center', f: F.bold, w: 800, glow: A5.red, gb: 30, stroke: 'rgba(0,0,0,.5)', sw: 8}); T('नौकरियाँ गईं', 0, 100, 70, '#fff', {a: 'center', f: F.bold, w: 800, stroke: 'rgba(0,0,0,.5)', sw: 8}); });
  }},
/* 2 company-wise bars */
{ at: 'Amazon', tin: 'wipe', src: 'India Today', sfx: [[.1, 'impact_small'], ['Dell', 'impact_small'], ['Meta', 'impact_small'], [.3, 'rise', 3]],
  draw(t, d, s) {
    bgChar('#05080f', '#0c1322', '#030509'); haze(4, '64,224,255', .04);
    const k = P(t, 0, d - .3), items = [{lab: 'Amazon', v: 16000, at: 0}, {lab: 'Dell', v: 11000, at: s.w('Dell') - .2}, {lab: 'Meta', v: 8000, at: s.w('Meta') - .2}];
    items.forEach((it, i) => { const kk = eo(P(t, it.at, .7)), x = 160 + i * 280, h = 640 * it.v / 16000 * kk; isoBar(x, 1300, 180, 70, h, '#c23040', '#ff6a78', '#6e1620');
      if (kk > .05) { T(it.lab, x + 90, 1370, 50, '#fff', {a: 'center', f: F.bold, w: 800}); T(num(Math.round(it.v * kk)), x + 125, 1300 - h - 70, 54, '#fff', {a: 'center', f: F.bold, w: 800}); T(i ? 'करीब' : '', x + 125, 1300 - h - 130, 30, A5.steel, {a: 'center', w: 600}); } });
    T('छँटनी · कंपनी-वार', 540, 300, 56, A5.bone, {a: 'center', f: F.bold, w: 800});
    vign(.75);
  }},
/* 3 SAP considering ~10,000 cuts — dossier on board, "विचाराधीन" */
{ at: 'और अब', tin: 'tear', src: 'India Today', sfx: [[.1, 'paper'], [.4, 'pin'], ['SAP', 'typewriter', .8], ['10', 'stamp']],
  draw(t, d, s) {
    corkBg(.5);
    note(540, 850, 760, 760, -.03, P(t, .1, .4), [{t: 'यूरोप की सबसे बड़ी', size: 50}, {t: 'टेक कंपनी', size: 50}, {t: 'SAP', size: 150, f: F.bold, c: '#0b3d91'}, {t: '~10,000 नौकरियाँ', size: 60, c: A5.red, f: F.bold}], {top: 130, lh: 150, ruled: true});
    stamp('विचाराधीन', 760, 1230, -.14, P(t, s.w('10') + .1, .3), A5.red, 70);
    magnifier(300, 640, 120, 1.6, () => note(540, 850, 760, 760, -.03, 1, [{t: 'यूरोप की सबसे बड़ी', size: 50}], {top: 130, lh: 150, ruled: true}), P(t, .8, .5));
    vign(.8);
  }},
/* 4 the reason? AI — glitch reveal */
{ at: 'वजह', tin: 'glitch', sfx: [[0, 'impact_big'], [.1, 'glitch'], ['AI', 'bassdrop'], ['AI', 'holo']],
  draw(t, d, s) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); scanlines(.1);
    T('वजह?', 540, 640, 120, '#fff', {a: 'center', f: F.bold, w: 800});
    const k = P(t, s.w('AI') - .1, .3); const j = (hash(Math.floor(NOW * 24)) - .5) * 30 * (1 - k);
    pop(540 + j, 1040, k, () => { T('AI', -8, 0, 400, '#ff2a6d', {a: 'center', f: F.bold, w: 800, al: .7}); T('AI', 8, 0, 400, '#00f0ff', {a: 'center', f: F.bold, w: 800, al: .7}); T('AI', 0, 0, 400, '#fff', {a: 'center', f: F.bold, w: 800, glow: A5.cyan, gb: 40}); });
  }},
/* 5 billions into AI: robot arm (3D) */
{ at: 'कंपनियाँ AI', tin: 'zoomin', src: 'India Today', sfx: [[.1, 'servo', 1.4], [1.6, 'servo', 1], [.5, 'coins', 1.2], ['अरबों', 'impact']],
  draw(t, d, s) {
    bgChar('#03070d', '#081422', '#020407'); poseArm(NOW * 1.3);
    officeShot({gone: .7, holo: 1, arm: true, desks: false, pos: [Math.sin(t * .3) * 10, 3.2, Math.cos(t * .3) * 10], look: [0, 2.2, 0], exp: 1.3});
    holoPanel(140, 300, 800, 260);
    T('AI में निवेश', 540, 390, 50, A5.cyan, {a: 'center', f: F.bold, w: 800}); T('$ अरबों', 540, 500, 110, '#fff', {a: 'center', f: F.bold, w: 800, glow: A5.cyan, gb: 24, al: P(t, s.w('अरबों') - .2, .3)});
    vign(.7);
  }},
/* 6 cost cuts: team shrinks */
{ at: 'और खर्च', tin: 'whip', src: 'India Today', sfx: [[.1, 'impact_small'], [.6, 'pin'], [1.0, 'pin'], [1.4, 'pin'], [1.8, 'pin'], [2.2, 'stamp']],
  draw(t, d, s) {
    bgChar('#0a0d14', '#121a28', '#05070b'); cam(t, d, 1, 1.05);
    const gone = Math.floor(6 * eo(P(t, .4, 2)));
    for (let i = 0; i < 10; i++) { const x = 160 + (i % 5) * 190, y = 900 + Math.floor(i / 5) * 300, out = i >= 10 - gone; person(x, y, 62, out ? 'rgba(255,77,94,.25)' : '#d7dee8', 1);
      if (out) { ctx.strokeStyle = A5.red; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 50, y - 120); ctx.lineTo(x + 50, y); ctx.stroke(); } }
    pop(540, 420, P(t, .1, .35), () => { T('खर्च बचाने के लिए', 0, 0, 60, A5.bone, {a: 'center', f: F.bold, w: 800}); T('टीमें छोटी', 0, 110, 110, A5.red, {a: 'center', f: F.bold, w: 800}); });
    stamp('प्रतीकात्मक', 840, 1400, .1, P(t, 2.2, .3), A5.steel, 40);
    vign(.75);
  }},
/* 7 MID HOOK (no captions): human -> AI match cut (scan line) */
{ at: 'लेकिन असली', tin: 'flash', noHud: true, sfx: [[0, 'impact_big'], [.3, 'heartbeat'], [.4, 'servo', 2], [1.4, 'heartbeat'], ['छीन', 'glitch']],
  draw(t, d, s) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); glowAt(540, 1000, 600, '64,224,255', .12);
    profile(500, 1050, 1.25, 0, io(P(t, .3, d - .6)));
    pop(540, 330, P(t, .1, .35), () => T('असली सवाल…', 0, 0, 90, '#fff', {a: 'center', f: F.head, w: 400}));
    pop(540, 1650, P(t, s.w('क्या') - .1, .35), () => { T('क्या AI सिर्फ़', 0, 0, 70, '#fff', {a: 'center', f: F.bold, w: 800}); T('नौकरियाँ छीन रहा है?', 0, 90, 76, A5.cyan, {a: 'center', f: F.bold, w: 800, glow: A5.cyan, gb: 20}); });
  }},
/* 8 No: new AI jobs in India — map nodes light green */
{ at: 'नहीं', tin: 'iris', src: 'TechGig (AI हायरिंग रिपोर्ट्स)', sfx: [[0, 'impact'], [.4, 'blips'], [1.2, 'blips'], [2.0, 'swell', 1.2]],
  draw(t, d, s) {
    bgChar('#03080a', '#08161a', '#020405');
    const pr = geoProj({cx: 540, cy: 1020, scale: 26, focus: [82.5, 22.5], tilt: .5, yaw: Math.sin(NOW * .3) * .05});
    polyPath(pr, INDIA); ctx.fillStyle = '#0d2420'; ctx.fill(); ctx.save(); ctx.strokeStyle = A5.green; ctx.lineWidth = 3; ctx.shadowColor = A5.green; ctx.shadowBlur = 16; ctx.stroke(); ctx.restore();
    const hubs = [[77.59, 12.97], [78.49, 17.39], [73.86, 18.52], [72.88, 19.08], [77.21, 28.61], [80.27, 13.08], [88.36, 22.57], [77.03, 28.46], [72.57, 23.02], [76.3, 10]];
    hubs.forEach((h, i) => beamPin(pr, h[0], h[1], 2.5 + hash(i) * 2, P(t, .4 + i * .15, .4), A5.green));
    pop(540, 360, P(t, .05, .3), () => T('नहीं।', 0, 0, 140, '#fff', {a: 'center', f: F.bold, w: 800}));
    pop(540, 520, P(t, 1.0, .35), () => T('AI से लाखों नई नौकरियाँ भी', 0, 0, 58, A5.green, {a: 'center', f: F.bold, w: 800, glow: A5.green, gb: 16}));
    vign(.75);
  }},
/* 9 survey: 72% want to change careers */
{ at: 'फिर भी', tin: 'pixel', src: 'Business Standard (सर्वे)', sfx: [[.1, 'impact_small'], [.3, 'ticks', 2], ['72%', 'impact'], ['72%', 'stamp']],
  draw(t, d, s) {
    bgChar('#070a12', '#0f1626', '#04060b');
    const k = eo(P(t, .3, Math.max(.8, s.w('72%') - .1)));
    for (let i = 0; i < 100; i++) { const x = 140 + (i % 10) * 89, y = 700 + Math.floor(i / 10) * 82, on = i < 72 * k; person(x, y, 22, on ? A5.cyan : 'rgba(147,161,181,.35)'); }
    pop(540, 420, P(t, s.w('72%') - .1, .35), () => { T('72%', 0, 0, 200, '#fff', {a: 'center', f: F.bold, w: 800, glow: A5.cyan, gb: 30}); T('भारतीय टेक कर्मचारी करियर बदलना चाहते', 0, 90, 40, A5.cyan, {a: 'center', f: F.bold, w: 800}); });
    vign(.75);
  }},
/* 10 END: two paths — threat or opportunity */
{ at: 'क्या AI', tin: 'zoomin', sfx: [[0, 'impact_big'], [.3, 'swell', 1.5], ['मौक़ा', 'holo'], ['कमेंट', 'impact_small']],
  draw(t, d, s) {
    bgChar('#03050a', '#0a1020', '#020306'); cam(t, d, 1, 1.05);
    ctx.save(); ctx.fillStyle = '#1a2030'; ctx.beginPath(); ctx.moveTo(470, H); ctx.lineTo(610, H); ctx.lineTo(560, 1250); ctx.lineTo(520, 1250); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 70; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,77,94,.55)'; ctx.beginPath(); ctx.moveTo(540, 1260); ctx.quadraticCurveTo(420, 1100, 230, 900); ctx.stroke();
    ctx.strokeStyle = 'rgba(70,224,138,.55)'; ctx.beginPath(); ctx.moveTo(540, 1260); ctx.quadraticCurveTo(660, 1100, 850, 900); ctx.stroke(); ctx.restore();
    T('ख़तरा', 230, 830, 80, A5.red, {a: 'center', f: F.bold, w: 800, glow: A5.red, gb: 20}); T('मौक़ा', 850, 830, 80, A5.green, {a: 'center', f: F.bold, w: 800, glow: A5.green, gb: 20, al: P(t, s.w('मौक़ा') - .2, .3)});
    person(540, 1500, 50, '#d7dee8');
    pop(540, 400, P(t, .15, .35), () => { T('क्या AI आपकी नौकरी के लिए', 0, 0, 58, '#fff', {a: 'center', f: F.bold, w: 800}); T('ख़तरा है… या मौक़ा?', 0, 100, 84, A5.cyan, {a: 'center', f: F.bold, w: 800, glow: A5.cyan, gb: 20}); });
    pop(540, 1700, P(t, s.w('कमेंट') - .2, .3), () => { rr(-320, -56, 640, 112, 56); ctx.fillStyle = A5.blue; ctx.fill(); T('कमेंट में बताइए ↓', 0, 20, 58, '#fff', {a: 'center', f: F.bold, w: 800}); });
    vign(.8);
  }},
];
REEL({scenes: S5, file: 5, tag: 'TECH FILE', accent: '#2b6cff', hl: '#40e0ff', capBox: 'rgba(43,108,255,.95)', noCap: [5, 8], mid: [7], poster: 4,
  images: {office: 'assets/office.jpg'}});
startPlayer(() => { buildOffice(); });
