/* Reel 7 world: 1950 office, map table, 1948 London pitch (rain), 1952 Helsinki pitch, end office.
   All models are our own stylised toon models ("Archive toons"), built in code. Symbolic reconstruction, no real likenesses. */
let WD = null;
const PAL = {wood: '#7a4f33', woodD: '#4f3221', wall: '#b7c7a2', wainscot: '#6d4a33', paper: '#efe5c9', grass: '#5d9a3e', grassD: '#4b8533', sky: '#9cc6e8',
  red: '#c7372f', ink: '#2b1b12', gold: '#e2b23f', blueFr: '#2b4ea6', yugo: '#c23a35', indShirt: '#f1ede2', indShort: '#1e2a52'};

function paperTex(lines, o = {}) {
  return (g, w, h) => { g.fillStyle = o.bg || PAL.paper; g.fillRect(0, 0, w, h);
    const r = rng(o.seed || 3); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(120,90,50,${r() * .06})`; g.fillRect(r() * w, r() * h, 3, 3); }
    g.strokeStyle = 'rgba(80,55,30,.35)'; g.lineWidth = 4; g.strokeRect(10, 10, w - 20, h - 20);
    lines.forEach(l => TOON.gtext(g, l.t, l.x ?? w / 2, l.y * h, l.s * w, l.c || '#2b2118', {f: l.f || F.mono, w: l.w || 700, a: l.a || 'center', ls: l.ls})); };
}
function woodTex(w, h, base = PAL.wood, seed = 1) {
  const c = mk(w, h), g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
  const pl = h / 8; for (let i = 0; i < 8; i++) { g.fillStyle = TOON.shade(base, (r() - .5) * .18); g.fillRect(0, i * pl, w, pl - 3); g.fillStyle = 'rgba(40,22,12,.5)'; g.fillRect(0, i * pl + pl - 3, w, 3);
    for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(40,22,12,.5)'; g.fillRect(r() * w, i * pl, 3, pl - 3); } }
  for (let i = 0; i < 400; i++) { g.strokeStyle = `rgba(50,28,14,${r() * .12})`; g.lineWidth = 1; const y = r() * h; g.beginPath(); g.moveTo(r() * w, y); g.lineTo(r() * w, y + (r() - .5) * 4); g.stroke(); }
  const t = G3.canvasTex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function grassTex() {
  const c = mk(1024, 1024), g = c.getContext('2d'); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? PAL.grass : PAL.grassD; g.fillRect(0, i * 128, 1024, 128); }
  const r = rng(9); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < .5 ? '30,70,20' : '150,200,90'},${r() * .18})`; g.fillRect(r() * 1024, r() * 1024, 3, 6); }
  const t = G3.canvasTex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function crowdTex(seed, cols) {
  const c = mk(1024, 256), g = c.getContext('2d'); g.fillStyle = '#3b3530'; g.fillRect(0, 0, 1024, 256); const r = rng(seed);
  for (let row = 0; row < 6; row++) for (let i = 0; i < 70; i++) { const x = i * 14.6 + (row % 2) * 7 + r() * 4, y = 30 + row * 38; g.fillStyle = cols[Math.floor(r() * cols.length)];
    g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.fillRect(x - 6, y + 5, 12, 14); g.fillStyle = '#d9a983'; g.beginPath(); g.arc(x, y - 1, 4, 0, 7); g.fill(); }
  const t = G3.canvasTex(c); t.wrapS = THREE.RepeatWrapping; return t;
}
function ballTex() { const c = mk(256, 128), g = c.getContext('2d'); g.fillStyle = '#c98b4a'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#6b4320'; g.lineWidth = 3;
  for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 128); g.stroke(); } for (const y of [42, 86]) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } return G3.canvasTex(c); }

function scoreboard(title, a, b, sa, sb, o = {}) {
  const sb_ = TOON.canvasPlane(4.2, 2.1, 1024, (g, w, h) => { g.fillStyle = o.bg || '#1d2a22'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9b27a'; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20);
    TOON.gtext(g, title, w / 2, h * .16, 58, '#f2e6c4', {f: F.mono, ls: 4});
    TOON.gtext(g, a, w * .27, h * .38, 70, '#f2e6c4', {f: F.bold}); TOON.gtext(g, b, w * .73, h * .38, 70, '#f2e6c4', {f: F.bold});
    for (const [x, v] of [[.27, sa], [.73, sb]]) { g.fillStyle = '#0d1410'; g.fillRect(w * x - 120, h * .5, 240, h * .4); TOON.gtext(g, String(v), w * x, h * .71, 200, '#ffd65a', {f: F.bold}); }
    TOON.gtext(g, '–', w / 2, h * .7, 120, '#f2e6c4'); });
  return sb_;
}
function setScore(plane, title, a, b, sa, sb, bg) {
  const c = plane.userData.canvas, g = c.getContext('2d'), w = c.width, h = c.height;
  g.fillStyle = bg || '#1d2a22'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9b27a'; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20);
  TOON.gtext(g, title, w / 2, h * .16, 58, '#f2e6c4', {f: F.mono, ls: 4});
  TOON.gtext(g, a, w * .27, h * .38, a.length > 10 ? 56 : 70, '#f2e6c4', {f: F.bold}); TOON.gtext(g, b, w * .73, h * .38, 70, '#f2e6c4', {f: F.bold});
  for (const [x, v] of [[.27, sa], [.73, sb]]) { g.fillStyle = '#0d1410'; g.fillRect(w * x - 130, h * .5, 260, h * .4); TOON.gtext(g, String(v), w * x, h * .71, 200, '#ffd65a', {f: F.bold}); }
  TOON.gtext(g, '–', w / 2, h * .7, 120, '#f2e6c4'); plane.userData.tex.needsUpdate = true;
}

function buildWorld() {
  const {M, box, cyl, sph, at, canvasPlane, person, layer, mat} = TOON;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, W / H, .05, 300);
  const hemi = new THREE.HemisphereLight(0xfff2dc, 0x5a4a3a, 1.1); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffe2b8, 2.4); key.position.set(-6, 10, 7); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {left: -12, right: 12, top: 12, bottom: -12, near: .5, far: 60}); key.shadow.bias = -.0006; key.shadow.normalBias = .02; scene.add(key); scene.add(key.target);
  const rim = new THREE.DirectionalLight(0x9cc4ff, 1.3); rim.position.set(6, 6, -8); scene.add(rim);
  const lamp = new THREE.PointLight(0xffc477, 0, 9, 1.6); scene.add(lamp);
  const L = {};

  /* ---------------- OFFICE (1950) ---------------- */
  const off = new THREE.Group(); L.office = off; scene.add(off);
  const floorT = woodTex(1024, 1024, '#7a4f33', 2); floorT.repeat.set(3, 3);
  const floor = M(new THREE.BoxGeometry(14, .2, 10), null, {material: mat(0xffffff, {map: floorT}), out: 0}); floor.position.y = -.1; off.add(floor);
  const wallM = mat(PAL.wall), wain = mat(PAL.wainscot);
  const back = M(new THREE.BoxGeometry(14, 7, .3), null, {material: wallM, out: 0}); back.position.set(0, 3.5, -3.6); off.add(back);
  const wb = M(new THREE.BoxGeometry(14, 1.3, .34), null, {material: wain, out: 0}); wb.position.set(0, .65, -3.55); off.add(wb);
  const side = M(new THREE.BoxGeometry(.3, 7, 10), null, {material: wallM, out: 0}); side.position.set(-6.2, 3.5, 1); off.add(side);
  // window with rain + city outside (BG layer)
  const win = new THREE.Group(); win.position.set(2.6, 3.2, -3.42); off.add(win);
  for (const [w, h, x, y] of [[2.6, .16, 0, 1.25], [2.6, .16, 0, -1.25], [.16, 2.6, -1.22, 0], [.16, 2.6, 1.22, 0], [.08, 2.4, 0, 0], [2.4, .08, 0, .2]]) { const b = box(w, h, .2, '#e8dfc8', {out: .012}); b.position.set(x, y, 0); win.add(b); }
  const sill = box(2.9, .12, .45, '#e8dfc8'); sill.position.set(0, -1.33, .15); win.add(sill);
  const outside = new THREE.Group(); outside.position.set(2.6, 0, -8); off.add(outside);
  const skyP = new THREE.Mesh(new THREE.PlaneGeometry(30, 16), new THREE.MeshBasicMaterial({color: 0x51657a})); skyP.position.set(0, 5, -4); outside.add(skyP);
  for (let i = 0; i < 9; i++) { const h = 3 + hash(i) * 5, b = box(1.4 + hash(i + 2), h, 1.5, ['#6c6f78', '#7c7466', '#5d6470'][i % 3], {out: 0}); b.position.set(-6 + i * 1.6, h / 2 - .5, -1 - hash(i + 5) * 2); outside.add(b);
    for (let k = 0; k < 4; k++) { const wl = new THREE.Mesh(new THREE.PlaneGeometry(.25, .35), new THREE.MeshBasicMaterial({color: hash(i * 9 + k) > .5 ? 0xffd28a : 0x39404a})); wl.position.set(b.position.x - .3 + (k % 2) * .6, 1 + Math.floor(k / 2) * 1.2, b.position.z + .76); outside.add(wl); } }
  const rainO = TOON.rain(500, 9, 9, 4); rainO.position.set(0, 0, 2); outside.add(rainO);
  layer(outside, TOON.BG);
  // desk
  const desk = new THREE.Group(); desk.position.set(0, 0, -.6); off.add(desk);
  const dTop = box(3.2, .14, 1.5, PAL.woodD); dTop.position.y = 1.12; desk.add(dTop);
  for (const sx of [-1, 1]) { const ped = box(.9, 1.05, 1.36, PAL.woodD); ped.position.set(sx * 1.05, .53, 0); desk.add(ped);
    for (let k = 0; k < 3; k++) { const dr = box(.8, .26, .03, '#5f3e28', {out: .006}); dr.position.set(sx * 1.05, .22 + k * .3, .69); desk.add(dr); const kn = sph(.03, '#d6b26a', {out: 0}); kn.position.set(sx * 1.05, .22 + k * .3, .72); desk.add(kn); } }
  const lampG = new THREE.Group(); lampG.position.set(-1.15, 1.19, -.3); desk.add(lampG);
  lampG.add(at(cyl(.16, .2, .06, '#2a2a28'), 0, 0, 0)); lampG.add(at(cyl(.025, .025, .7, '#c9a348', {out: .008}), 0, .35, 0));
  const shadeM = M(new THREE.CylinderGeometry(.12, .3, .28, 24, 1, true), '#2f6b4f', {mo: {side: THREE.DoubleSide}}); shadeM.position.set(.12, .7, .05); shadeM.rotation.z = -.5; lampG.add(shadeM);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 10), new THREE.MeshBasicMaterial({color: 0xfff1c4})); bulb.position.set(.18, .62, .05); lampG.add(bulb);
  // phone
  const phone = new THREE.Group(); phone.position.set(1.15, 1.19, -.2); desk.add(phone);
  phone.add(at(box(.36, .14, .3, '#1c1a18'), 0, .07, 0)); phone.add(at(cyl(.09, .09, .02, '#d8d2c4', {out: .005}), 0, .15, .02)); phone.add(at(box(.42, .07, .1, '#1c1a18'), 0, .2, -.06));
  // telegram (on desk) + admit card + bill
  const telegram = canvasPlane(.62, .44, 768, paperTex([{t: 'TELEGRAM', y: .14, s: .1, ls: 8}, {t: '— FIFA · RIO DE JANEIRO —', y: .3, s: .055}, {t: 'WORLD CUP 1950', y: .5, s: .085, f: F.bold, w: 800},
    {t: 'INDIA QUALIFIED', y: .66, s: .075, c: '#8a2a20', f: F.bold, w: 800}, {t: 'PLEASE CONFIRM PARTICIPATION', y: .82, s: .05}], {bg: '#efe2b8', seed: 5}), {toon: true});
  telegram.rotation.x = -Math.PI / 2; telegram.position.set(0, 1.195, .15); desk.add(telegram);
  const tgStamp = canvasPlane(.5, .18, 512, (g, w, h) => { g.strokeStyle = '#b3261e'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16); TOON.gtext(g, 'WITHDRAWN', w / 2, h / 2 + 4, 104, '#b3261e', {f: F.bold}); }, {transparent: true});
  tgStamp.rotation.set(-Math.PI / 2, 0, .2); tgStamp.position.set(.05, 1.2, .18); tgStamp.visible = false; desk.add(tgStamp);
  const bill = canvasPlane(.42, .56, 512, paperTex([{t: 'TRAVEL ESTIMATE', y: .12, s: .085, ls: 3}, {t: 'CALCUTTA → RIO', y: .27, s: .07}, {t: 'SHIP · TEAM · STAFF', y: .4, s: .06},
    {t: '≈ ₹1,00,000', y: .64, s: .15, c: '#8a2a20', f: F.bold, w: 800}, {t: '(अनुमान)', y: .8, s: .075, f: F.body}], {bg: '#f3ead2', seed: 8}), {toon: true});
  bill.rotation.set(-Math.PI / 2, 0, -.25); bill.position.set(-.6, 1.197, .3); bill.visible = false; desk.add(bill);
  const admit = canvasPlane(.5, .34, 512, paperTex([{t: 'ADMIT CARD', y: .2, s: .12, f: F.bold, w: 800, ls: 4}, {t: 'FINAL EXAM', y: .48, s: .1, c: '#8a2a20', f: F.bold, w: 800}, {t: 'ROLL NO. 1950', y: .74, s: .07}], {bg: '#f7f1df', seed: 12}), {toon: true});
  admit.visible = false; off.add(admit);
  // files stack (grows)
  const files = new THREE.Group(); files.position.set(.7, 1.19, -.25); desk.add(files);
  for (let i = 0; i < 14; i++) { const f = box(.5, .07, .36, ['#c9a46a', '#a8834f', '#d8c08a', '#8f6b44'][i % 4], {out: .006}); f.position.set((hash(i) - .5) * .05, .04 + i * .072, (hash(i + 3) - .5) * .05); f.rotation.y = (hash(i + 9) - .5) * .3; f.visible = i < 3; files.add(f); }
  // wall calendar, clock, posters
  const cal = canvasPlane(.9, 1.2, 512, paperTex([{t: 'CALENDAR', y: .1, s: .08, ls: 4}, {t: '1950', y: .36, s: .3, f: F.bold, w: 800, c: '#8a2a20'}, {t: 'JUNE', y: .62, s: .12, f: F.bold}, {t: '· · · · · · ·', y: .78, s: .08}], {bg: '#f2ead6'}), {toon: true});
  cal.position.set(-2.4, 3.4, -3.44); off.add(cal);
  const clock = new THREE.Group(); clock.position.set(-.6, 4.4, -3.4); off.add(clock);
  const cf = TOON.cyl(.42, .42, .08, '#5b3a26', null, 40); cf.rotation.x = Math.PI / 2; clock.add(cf);
  const face = canvasPlane(.72, .72, 256, (g, w, h) => { g.fillStyle = '#f3ecd8'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.fillStyle = '#2b1b12'; g.fillRect(w / 2 + Math.sin(a) * 100 - 4, h / 2 - Math.cos(a) * 100 - 8, 8, 16); } }, {transparent: true});
  face.position.z = .05; clock.add(face);
  const hH = box(.05, .2, .02, '#1b1410', {out: 0}), hM = box(.035, .3, .02, '#1b1410', {out: 0}); hH.geometry.translate(0, .1, 0); hM.geometry.translate(0, .15, 0); hH.position.z = .07; hM.position.z = .075; clock.add(hH); clock.add(hM);
  const poster = canvasPlane(1.3, 1.8, 512, (g, w, h) => { g.fillStyle = '#1e3a5f'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8b84a'; g.fillRect(0, h * .62, w, h * .06);
    TOON.gtext(g, 'OLYMPIC', w / 2, h * .2, 96, '#f2e6c4', {f: F.bold, ls: 6}); TOON.gtext(g, 'GAMES', w / 2, h * .32, 96, '#f2e6c4', {f: F.bold, ls: 6});
    TOON.gtext(g, '1952', w / 2, h * .48, 130, '#e8b84a', {f: F.bold}); TOON.gtext(g, 'HELSINKI', w / 2, h * .78, 70, '#f2e6c4', {f: F.mono, ls: 6}); }, {toon: true});
  poster.position.set(-4.4, 3.3, -3.44); off.add(poster);
  const wcNote = canvasPlane(.7, .5, 512, paperTex([{t: 'WORLD CUP', y: .3, s: .12, f: F.bold, w: 800}, {t: 'BRAZIL 1950', y: .55, s: .1}, {t: '?', y: .8, s: .14, c: '#8a2a20'}], {bg: '#f5efd9'}), {toon: true});
  wcNote.position.set(-3.1, 2.2, -3.44); wcNote.rotation.z = .08; off.add(wcNote);
  // ceiling fan
  const fan = new THREE.Group(); fan.position.set(0, 6.2, 0); off.add(fan); fan.add(at(cyl(.03, .03, .8, '#2b2420', {out: .006}), 0, .4, 0)); fan.add(at(cyl(.16, .16, .14, '#2b2420'), 0, 0, 0));
  const blades = new THREE.Group(); fan.add(blades); for (let i = 0; i < 3; i++) { const b = box(1.3, .03, .22, '#5b3a26', {out: .008}); b.position.x = .75; const p = new THREE.Group(); p.rotation.y = i * 2.094; p.add(b); blades.add(p); }
  // dust motes for the end
  // people
  const official = person({skin: '#b98058', top: '#6b5640', style: 'suit', tie: '#7a2a22', pants: '#4a3b2e', glasses: true, mustache: true, hair: '#1a1410', browCol: '#1a1410'});
  at(official.root, -.1, 0, -1.75, 0, 0, 0); off.add(official.root);
  const chair = new THREE.Group(); chair.position.set(-.1, 0, -1.9); off.add(chair); chair.add(at(box(.8, .1, .7, '#4a2f1f'), 0, .78, 0)); chair.add(at(box(.8, 1.1, .1, '#4a2f1f'), 0, 1.35, -.33));
  for (const [x, z] of [[-.33, -.28], [.33, -.28], [-.33, .28], [.33, .28]]) chair.add(at(cyl(.035, .035, .78, '#3b2618', {out: .006}), x, .39, z));
  const clerk = person({skin: '#a8714c', top: '#efe9dc', style: 'kurta', pants: '#e6dfcf', hair: '#16100c'});
  at(clerk.root, 1.9, 0, .4, 0, -.6, 0); off.add(clerk.root);
  const kid = person({skin: '#b07a52', top: '#e0574b', pants: '#33506e', hair: '#18110c', scale: .8, feet: 'shoes'}); kid.root.visible = false; off.add(kid.root);
  const dustP = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({length: 600}, (_, i) => [(hash(i) - .5) * 6, hash(i + 1) * 5, (hash(i + 2) - .5) * 4]).flat(), 3)),
    new THREE.PointsMaterial({color: 0xfff0c8, size: .035, transparent: true, opacity: .7})); dustP.visible = false; off.add(dustP);
  const sunBeam = new THREE.Mesh(new THREE.CylinderGeometry(.6, 1.6, 7, 24, 1, true), new THREE.MeshBasicMaterial({color: 0xffe1a0, transparent: true, opacity: .12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide}));
  sunBeam.position.set(2.2, 2.6, -1.6); sunBeam.rotation.set(.5, 0, -.35); sunBeam.visible = false; off.add(sunBeam);

  /* ---------------- MAP TABLE ---------------- */
  const mapG = new THREE.Group(); L.map = mapG; scene.add(mapG);
  const lon0 = -100, lon1 = 160, lat0 = -45, lat1 = 60, MW = 8, MH = MW * (lat1 - lat0) / (lon1 - lon0) * 1.25;
  const mapC = (lo, la) => [(lo - lon0) / (lon1 - lon0) * MW - MW / 2, -((la - lat0) / (lat1 - lat0) * MH - MH / 2)];
  const mapPlane = canvasPlane(MW, MH, 2048, (g, w, h) => { g.fillStyle = '#7fa7b5'; g.fillRect(0, 0, w, h); const r = rng(4);
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(40,70,90,${r() * .08})`; g.fillRect(r() * w, r() * h, 4, 4); }
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; for (let lo = -90; lo <= 150; lo += 30) { const x = (lo - lon0) / (lon1 - lon0) * w; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let la = -30; la <= 60; la += 30) { const y = (1 - (la - lat0) / (lat1 - lat0)) * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.beginPath(); for (const p of LAND) { p.forEach(([lo, la], i) => { const x = (lo - lon0) / (lon1 - lon0) * w, y = (1 - (la - lat0) / (lat1 - lat0)) * h; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); }
    g.fillStyle = '#e7d7a8'; g.fill(); g.strokeStyle = '#8b6a3e'; g.lineWidth = 3; g.stroke();
    g.fillStyle = 'rgba(120,80,40,.12)'; g.fillRect(0, 0, w, h); }, {toon: true});
  mapPlane.rotation.x = -Math.PI / 2; mapPlane.position.y = 1.16; mapG.add(mapPlane);
  const mtab = box(MW + .5, .14, MH + .5, PAL.woodD); mtab.position.y = 1.06; mapG.add(mtab);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mapG.add(at(box(.25, 1, .25, PAL.woodD), x * (MW / 2 - .2), .5, z * (MH / 2 - .2)));
  const mapFloor = M(new THREE.BoxGeometry(30, .2, 30), null, {material: mat(0xffffff, {map: floorT}), out: 0}); mapFloor.position.y = -.1; mapG.add(mapFloor);
  const tokens = {};
  const tok = (name, lo, la, col) => { const g = new THREE.Group(); const [x, z] = mapC(lo, la); g.position.set(x, 1.17, z);
    const d = cyl(.26, .28, .14, col, {out: .012}, 32); d.position.y = .07; g.add(d);
    const lab = canvasPlane(1.3, .4, 512, (gg, w, h) => { gg.fillStyle = '#f6efdc'; gg.beginPath(); gg.roundRect(6, 6, w - 12, h - 12, 30); gg.fill(); gg.strokeStyle = '#2b1b12'; gg.lineWidth = 8; gg.stroke(); TOON.gtext(gg, name, w / 2, h / 2 + 6, 92, '#2b1b12', {f: F.bold}); }, {transparent: true});
    lab.position.set(0, .75, 0); g.add(lab); g.userData.lab = lab; mapG.add(g); tokens[name] = g; return g; };
  tok('भारत', 80, 22, '#e08a2c'); tok('बर्मा', 96, 21, '#8a8f98'); tok('फ़िलीपींस', 122, 13, '#8a8f98'); tok('इंडोनेशिया', 113, -2, '#8a8f98');
  const brazil = (() => { const g = new THREE.Group(); const [x, z] = mapC(-47, -15); g.position.set(x, 1.17, z); const s = cyl(.2, .2, .5, '#2e8b57', {out: .012}); s.position.y = .25; g.add(s);
    const lab = canvasPlane(1.5, .42, 512, (gg, w, h) => { gg.fillStyle = '#ffd65a'; gg.beginPath(); gg.roundRect(6, 6, w - 12, h - 12, 30); gg.fill(); gg.strokeStyle = '#2b1b12'; gg.lineWidth = 8; gg.stroke(); TOON.gtext(gg, 'ब्राज़ील 1950', w / 2, h / 2 + 6, 84, '#2b1b12', {f: F.bold}); }, {transparent: true});
    lab.position.set(0, .95, 0); g.add(lab); g.userData.lab = lab; mapG.add(g); return g; })();
  const [ix, iz] = mapC(80, 22), [bx, bz] = mapC(-47, -15);
  const arc = new THREE.QuadraticBezierCurve3(new THREE.Vector3(ix, 1.3, iz), new THREE.Vector3((ix + bx) / 2, 3.2, (iz + bz) / 2), new THREE.Vector3(bx, 1.5, bz));
  const arcMesh = new THREE.Mesh(new THREE.TubeGeometry(arc, 80, .045, 8), new THREE.MeshBasicMaterial({color: 0xffc44a})); mapG.add(arcMesh);
  const plane = new THREE.Group(); const pp = TOON.box(.36, .05, .5, '#f6efdc', {out: .008}); plane.add(pp); const pw = TOON.box(.9, .02, .18, '#f6efdc', {out: .008}); pw.position.z = .03; plane.add(pw); mapG.add(plane);
  const mapHands = person({skin: '#b98058', top: '#6b5640', style: 'suit', glasses: true, mustache: true, pants: '#4a3b2e'}); at(mapHands.root, ix + 1.6, 0, iz + 3.4, 0, -.5, 0); mapG.add(mapHands.root);

  /* ---------------- PITCH (myth / London 1948 / Helsinki 1952) ---------------- */
  const pitch = new THREE.Group(); L.pitch = pitch; scene.add(pitch);
  const gT = grassTex(); gT.repeat.set(4, 4);
  const grass = M(new THREE.BoxGeometry(70, .2, 70), null, {material: mat(0xffffff, {map: gT}), out: 0}); grass.position.y = -.1; pitch.add(grass);
  const lineM = new THREE.MeshBasicMaterial({color: 0xf4f1e6});
  for (const [w, d, x, z] of [[.12, 26, -9, 0], [18, .12, 0, -13], [18, .12, 0, 3], [7, .12, 0, -8], [.12, 5, -3.5, -10.5], [.12, 5, 3.5, -10.5]]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lineM); l.rotation.x = -Math.PI / 2; l.position.set(x, .012, z); pitch.add(l); }
  const goal = new THREE.Group(); goal.position.set(0, 0, -13); pitch.add(goal);
  for (const x of [-3.2, 3.2]) goal.add(at(cyl(.08, .08, 2.6, '#f4f1e6', {out: .01}), x, 1.3, 0)); goal.add(at(TOON.M(new THREE.CylinderGeometry(.08, .08, 6.5, 12), '#f4f1e6', {out: .01}), 0, 2.6, 0, 0, 0, Math.PI / 2));
  const net = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.6, 16, 8), new THREE.MeshBasicMaterial({color: 0xffffff, wireframe: true, transparent: true, opacity: .35})); net.position.set(0, 1.3, -1); goal.add(net);
  const stands = new THREE.Group(); pitch.add(stands);
  const crowdL = crowdTex(3, ['#3a4d7a', '#6b2c2c', '#d8d0b8', '#2e4a35', '#4a4a4a']), crowdH = crowdTex(8, ['#f2e9d0', '#3f6fb5', '#e0b04a', '#d8d8d8', '#9c2f2f']);
  const standMat = new THREE.MeshToonMaterial({gradientMap: (TOON.mat('#fff').gradientMap), map: crowdL});
  for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(40, 1.4, 1.6), standMat); s.position.set(0, .7 + i * 1.3, -20 - i * 1.4); stands.add(s); }
  const roof = TOON.box(42, .3, 6, '#5a5550', {out: 0}); roof.position.set(0, 6, -22); stands.add(roof);
  for (let i = 0; i < 6; i++) stands.add(at(TOON.cyl(.15, .15, 6, '#5a5550', {out: 0}), -18 + i * 7.2, 3, -19.4));
  layer(stands, TOON.BG);
  const board = scoreboard('LONDON 1948 · OLYMPICS', 'FRANCE', 'INDIA', 0, 0); board.position.set(10, 5.5, -17); board.rotation.y = -.3; pitch.add(board);
  const boardPost = TOON.box(.3, 4.5, .3, '#3a3530'); boardPost.position.set(10, 2.2, -17.1); pitch.add(boardPost); layer(boardPost, TOON.BG);
  const rainP = TOON.rain(1600, 26, 12, 22); rainP.position.set(0, 0, -6); pitch.add(rainP);
  const puddles = []; for (let i = 0; i < 7; i++) { const p = new THREE.Mesh(new THREE.CircleGeometry(.6 + hash(i) * .8, 24), new THREE.MeshBasicMaterial({color: 0x6f8a8f, transparent: true, opacity: .45})); p.rotation.x = -Math.PI / 2; p.position.set((hash(i + 1) - .5) * 14, .015, -2 - hash(i + 4) * 10); p.scale.y = .6; pitch.add(p); puddles.push(p); }
  const ball = M(new THREE.SphereGeometry(.17, 24, 16), null, {material: mat(0xffffff, {map: ballTex()}), out: .012}); ball.position.set(0, .17, -4); pitch.add(ball);
  const ind = [0, 1, 2].map(i => person({skin: ['#a8714c', '#b98058', '#9c6643'][i], top: PAL.indShirt, shorts: PAL.indShort, feet: 'bare', number: [5, 9, 7][i], numCol: '#1e2a52', hair: '#16100c', scale: 1}));
  ind.forEach((p, i) => { at(p.root, -2.5 + i * 2.2, 0, -3 - i * .8, 0, .3, 0); pitch.add(p.root); });
  const fra = [0, 1].map(i => person({skin: ['#e2b48f', '#d9a57e'][i], top: PAL.blueFr, shorts: '#f2efe6', feet: 'boots', socks: '#c7372f', number: [4, 10][i], numCol: '#fff', hair: ['#6b4423', '#2a1d14'][i]}));
  fra.forEach((p, i) => { at(p.root, 1.5 + i * 2.4, 0, -7 - i, 0, -2.6, 0); pitch.add(p.root); });
  const officer = person({skin: '#e0b28c', top: '#26324a', style: 'coat', tie: '#8a2a20', pants: '#26324a', hat: 'trilby', hatCol: '#3b342c', mustache: true, hair: '#4a3626'});
  pitch.add(officer.root); officer.root.visible = false;
  const bootBox = new THREE.Group(); const bb = TOON.box(.8, .35, .5, '#c8a26a'); bb.position.y = .175; bootBox.add(bb); const lid = TOON.box(.84, .06, .54, '#b38a54'); lid.geometry.translate(0, 0, .27); lid.position.set(0, .38, -.27); bootBox.add(lid);
  const bootsIn = new THREE.Group(); for (const s of [-1, 1]) { const b = TOON.M(new THREE.SphereGeometry(.12, 14, 10), '#1d1a17', {out: .01}); b.scale.set(1, .7, 1.7); b.position.set(s * .17, .36, 0); bootsIn.add(b); } bootBox.add(bootsIn);
  const boxLab = TOON.canvasPlane(.7, .22, 512, (g, w, h) => { g.fillStyle = '#f2e6c4'; g.fillRect(0, 0, w, h); TOON.gtext(g, 'FOOTBALL BOOTS', w / 2, h / 2 + 4, 66, '#2b1b12', {f: F.mono, ls: 3}); }, {toon: true}); boxLab.position.set(0, .2, .253); bootBox.add(boxLab);
  pitch.add(bootBox); bootBox.visible = false;
  const bench = new THREE.Group(); bench.add(at(TOON.box(3, .12, .6, PAL.woodD), 0, .6, 0)); for (const x of [-1.3, 1.3]) bench.add(at(TOON.box(.12, .6, .5, PAL.woodD), x, .3, 0)); bench.visible = false; pitch.add(bench);

  [off, mapG, pitch].forEach(g => g.traverse(o => { if (o.isMesh && o.material && o.material.isMeshBasicMaterial && !o.material.transparent) o.castShadow = false; }));
  TOON.lightsAll(scene);
  WD = {scene, camera, hemi, key, rim, lamp, L, off, desk, telegram, tgStamp, bill, admit, files, cal, clock, hH, hM, poster, wcNote, blades, official, clerk, kid, dustP, sunBeam, rainO, outside, chair,
    mapG, tokens, brazil, arc, arcMesh, plane, mapHands, mapC, pitch, board, rainP, puddles, ball, ind, fra, officer, bootBox, lid, bench, stands, standMat, crowdL, crowdH, grass, goal, lampG};
}
function only(name) { for (const k of Object.keys(WD.L)) WD.L[k].visible = k === name; }
function look(pos, tgt, fov = 36) { WD.camera.fov = fov; WD.camera.position.set(...pos); WD.camera.lookAt(...tgt); }
/* camera along points (Catmull-Rom), k in 0..1 */
function camPath(pts, tgts, k, fov = 36) { const c1 = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), c2 = new THREE.CatmullRomCurve3(tgts.map(p => new THREE.Vector3(...p)));
  const p = c1.getPoint(clamp(k)), q = c2.getPoint(clamp(k)); WD.camera.fov = fov; WD.camera.position.copy(p); WD.camera.lookAt(q); }
function lightSet(o) { const {hemi, key, rim, lamp} = WD; hemi.color.set(o.sky || 0xfff2dc); hemi.groundColor.set(o.ground || 0x5a4a3a); hemi.intensity = o.hemi ?? 1.1;
  key.color.set(o.key || 0xffe2b8); key.intensity = o.ki ?? 2.4; key.position.set(...(o.kp || [-6, 10, 7])); key.target.position.set(...(o.kt || [0, 0, 0]));
  rim.color.set(o.rim || 0x9cc4ff); rim.intensity = o.ri ?? 1.3; lamp.intensity = o.lamp ?? 0; if (o.lampPos) lamp.position.set(...o.lampPos); }
function sky(top, bot, glow) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); if (glow) glowAt(W * .7, H * .2, 900, glow, .35); }
