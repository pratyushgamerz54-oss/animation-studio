/* Reel 7 — वर्ल्ड कप का टिकट, जो भारत ने लौटा दिया (1950). Story reel, "Archive toons" look:
   stylised 3D (our own toon kit), one moving camera per shot with focus pulls, facts written on props.
   Timing follows the user's own recording (never cut). Symbolic reconstruction; characters are generic. */
const K7 = {cream: '#f6efdc', ink: '#2b1b12', gold: '#ffc44a', red: '#c7372f', teal: '#2e6f73'};
let X = null;   // extra objects made after buildWorld
function extraWorld() {
  const {person, box, M, at, canvasPlane} = TOON;
  const yug = [0, 1].map(i => person({skin: ['#e6b893', '#d9a57e'][i], top: '#b5332e', shorts: '#f2efe6', feet: 'boots', socks: '#f2efe6', number: [8, 11][i], hair: ['#3a2a1d', '#6b4a2e'][i]}));
  yug.forEach(p => { WD.pitch.add(p.root); p.root.visible = false; });
  const indB = person({skin: '#a8714c', top: PAL.indShirt, shorts: PAL.indShort, feet: 'boots', socks: '#1e2a52', number: 5, numCol: '#1e2a52', hair: '#16100c'}); WD.pitch.add(indB.root); indB.root.visible = false;
  const deskBoots = new THREE.Group(); for (const s of [-1, 1]) { const b = M(new THREE.SphereGeometry(.12, 14, 10), '#1d1a17', {out: .01}); b.scale.set(1, .7, 1.8); b.position.set(s * .16, .08, 0); deskBoots.add(b);
    const lace = box(.12, .02, .2, '#d8cfb8', {out: 0}); lace.position.set(s * .16, .16, .02); deskBoots.add(lace); }
  deskBoots.position.set(-.8, 1.19, .05); deskBoots.rotation.y = .4; deskBoots.visible = false; WD.desk.add(deskBoots);
  const help = canvasPlane(.42, .55, 512, paperTex([{t: 'LETTER', y: .12, s: .09, ls: 6}, {t: 'OFFER OF HELP', y: .3, s: .085, f: F.bold, w: 800}, {t: 'TRAVEL COSTS', y: .46, s: .07}, {t: '— ORGANISERS —', y: .62, s: .06}, {t: 'REPLY ?', y: .82, s: .09, c: '#8a2a20', f: F.bold}], {bg: '#f4ecd6', seed: 21}), {toon: true});
  help.visible = false; WD.off.add(help);
  // captain armband
  const band = TOON.cyl(.085, .085, .07, '#e0b04a', {out: .006}, 16); band.position.y = -.12; WD.ind[0].arms[0].add(band);
  X = {yug, indB, deskBoots, help};
}
function resetOffice(mode = 'night') {
  only('office'); const N = mode === 'night', E = mode === 'end';
  if (N) { lightSet({sky: 0x9fb0c8, ground: 0x3a2e24, hemi: .75, key: 0x9fb4d0, ki: .9, kp: [5, 9, 4], kt: [0, 1, -1], rim: 0x7fa6d8, ri: 1.1, lamp: 9, lampPos: [-.95, 2.0, -.85]}); }
  else if (E) { lightSet({sky: 0xffe6b8, ground: 0x5a4430, hemi: .9, key: 0xffd08a, ki: 2.6, kp: [7, 7, -2], kt: [0, 1, -1], rim: 0xffc27a, ri: .6, lamp: 0}); }
  else lightSet({sky: 0xfff0d6, ground: 0x5a4a3a, hemi: 1.0, key: 0xffe2b8, ki: 1.8, kp: [5, 9, 5], kt: [0, 1, -1], rim: 0x9cc4ff, ri: 1.0, lamp: 6, lampPos: [-.95, 2.0, -.85]});
  WD.rainO.visible = !E; WD.outside.visible = true; WD.official.root.visible = !E; WD.clerk.root.visible = !E; WD.kid.root.visible = false; WD.dustP.visible = E; WD.sunBeam.visible = E;
  WD.tgStamp.visible = false; WD.bill.visible = false; WD.admit.visible = false; X.help.visible = false; X.deskBoots.visible = false;
  WD.files.children.forEach((f, i) => f.visible = i < 3); WD.telegram.position.set(0, 1.195, .15); WD.telegram.rotation.set(-Math.PI / 2, 0, 0); WD.telegram.scale.setScalar(1);
  WD.desk.position.set(0, 0, -.6); WD.wcNote.position.set(-3.1, 2.2, -3.44); WD.wcNote.rotation.set(0, 0, .08);
  WD.official.root.position.set(-.1, 0, -1.75); WD.official.root.rotation.set(0, 0, 0); WD.clerk.root.position.set(1.9, 0, .4); WD.clerk.root.rotation.set(0, -.6, 0);
  WD.blades.rotation.y = NOW * 2.6; WD.rainO.userData.update(NOW); setClock(NOW * .02);
}
function setClock(h) { WD.hH.rotation.z = -h * Math.PI * 2 / 12; WD.hM.rotation.z = -h * Math.PI * 2; }
function resetMap() {
  only('map'); lightSet({sky: 0xffe9c8, ground: 0x4a3426, hemi: .8, key: 0xffd9a0, ki: 2.0, kp: [-4, 10, 5], kt: [0, 1, 0], rim: 0x8fb4ff, ri: 1.2, lamp: 0});
  for (const [n, g] of Object.entries(WD.tokens)) { g.rotation.set(0, 0, 0); g.position.y = 1.17; g.userData.lab.material.opacity = 1; g.userData.lab.material.transparent = true; g.visible = true; }
  WD.brazil.scale.setScalar(1); WD.arcMesh.geometry.setDrawRange(0, 0); WD.plane.visible = false; WD.mapHands.root.visible = true;
}
function resetPitch(mode) {
  only('pitch'); const R = mode === 'london', M_ = mode === 'myth', Hs = mode === 'helsinki';
  if (R) lightSet({sky: 0xb8c4d0, ground: 0x34402c, hemi: 1.0, key: 0xdfe6ee, ki: 1.2, kp: [-5, 10, 6], kt: [0, 0, -4], rim: 0xcfe0ff, ri: 1.0});
  else if (M_) lightSet({sky: 0xffe8c0, ground: 0x5a5030, hemi: 1.05, key: 0xffdca0, ki: 2.4, kp: [-6, 9, 6], kt: [0, 0, -3], rim: 0xffe0b0, ri: .8});
  else lightSet({sky: 0xcfe6ff, ground: 0x4a6a30, hemi: 1.1, key: 0xfff2d8, ki: 2.8, kp: [-7, 11, 5], kt: [0, 0, -4], rim: 0xbfd8ff, ri: 1.0});
  WD.rainP.visible = R; WD.puddles.forEach(p => p.visible = R); WD.officer.root.visible = false; WD.bootBox.visible = false; WD.bench.visible = false; X.indB.root.visible = false;
  WD.ind.forEach(p => p.root.visible = !M_ || true); WD.fra.forEach(p => p.root.visible = R); X.yug.forEach(p => p.root.visible = Hs);
  WD.standMat.map = Hs ? WD.crowdH : WD.crowdL; WD.standMat.needsUpdate = true; WD.stands.visible = !M_; WD.board.visible = !M_;
  WD.ind.forEach((p, i) => { p.root.position.set(-2.5 + i * 2.2, 0, -3 - i * .8); p.root.rotation.set(0, .3, 0); p.pose({face: 'neutral'}); });
  WD.fra.forEach((p, i) => { p.root.position.set(1.5 + i * 2.4, 0, -7 - i); p.root.rotation.set(0, -2.6, 0); p.pose({face: 'neutral'}); });
  WD.ball.position.set(0, .17, -4); if (R) WD.rainP.userData.update(NOW);
}
/* ---------- 2D overlays ---------- */
function chapter(txt, k, col = K7.gold) { if (k <= 0) return; slideIn(60, 150, k, -60, 0, () => { const w = tw(txt, 40, 800, F.bold) + 56; rr(0, -46, w, 66, 33); ctx.fillStyle = 'rgba(20,14,10,.72)'; ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(30, -13, 9, 0, 7); ctx.fill(); T(txt, 48, 0, 40, K7.cream, {f: F.bold, w: 800}); }); }
function symb() { T('प्रतीकात्मक 3D', 1032, 1880, 24, 'rgba(240,232,215,.55)', {a: 'right', w: 600, stroke: 'rgba(0,0,0,.5)', sw: 5}); }
function bigWord(s, x, y, size, k, col = K7.cream, o = {}) { pop(x, y, k, () => T(s, 0, 0, size, col, {a: 'center', f: F.bold, w: 800, stroke: 'rgba(30,18,10,.9)', sw: 18, ...o})); }
function card(x, y, w, h, k, fn, rot = 0, bg = K7.cream) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const s = lerp(.6, 1, bk(k)); ctx.scale(s, s); ctx.globalAlpha *= clamp(k * 3);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; rr(-w / 2, -h / 2, w, h, 22); ctx.fillStyle = bg; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 6; ctx.strokeStyle = K7.ink; ctx.stroke(); fn(-w / 2, -h / 2, w, h); ctx.restore(); }
function qmarks(t, k) { if (k <= 0) return; for (let i = 0; i < 3; i++) { const a = P(k, i * .2, .4); pop(300 + i * 240, 560 - i * 40 + Math.sin(NOW * 3 + i) * 12, a, () => T('?', 0, 0, 150, K7.gold, {a: 'center', f: F.bold, w: 800, stroke: K7.ink, sw: 14})); } }
const dof = (bg, fg, mid = 0) => TOON.drawDOF(WD.scene, WD.camera, {bg, fg, mid});
const CB = 'rgba(199,55,47,.95)';

const S7 = [
/* 0 HOOK 0-8.3: telegram close-up in a rainy 1950 office -> focus pull to the shocked official */
{ tin: null, noHud: true, sfx: [[0, 'wind', 8], [.1, 'swell', 1.4], ['मैच', 'typewriter', 1.2], ['फ़ुटबॉल वर्ल्ड कप', 'impact'], ['मौक़ा', 'swell', 1]],
  draw(t, d, s) { sky('#2a3442', '#120f0d'); resetOffice('night');
    const k = io(t / d), tf = s.w('फ़ुटबॉल वर्ल्ड कप', 3.5);
    camPath([[.15, 1.55, .15], [.35, 1.7, .9], [.9, 2.1, 2.3]], [[0, 1.2, -.45], [0, 1.35, -.9], [-.1, 1.9, -1.6]], k, lerp(26, 34, k));
    const sh = t > tf - .3 ? (t < tf + 1.5 ? 'shock' : 'worried') : 'neutral'; WD.official.pose({face: sh, nod: -.15 + (t > tf ? .1 : 0), armR: [-.5, -.2], armL: [-.5, .2], sweat: t > tf + 1.5});
    WD.clerk.root.position.set(1.6, 0, .2); WD.clerk.pose({face: 'smile', armL: [-1.1, .3]});
    const fp = clamp((t - (tf - .6)) / 1.2); dof(lerp(2, 7, fp), lerp(0, 3, fp), lerp(0, 0, fp));
    chapter('1950', P(t, .3, .5)); symb();
    pop(540, 520, P(t, s.w('बिना') - .1, .35), () => { card(0, 0, 640, 130, 1, (x, y, w, h) => T('बिना एक भी मैच खेले', w / 2 + x, y + 88, 60, K7.ink, {a: 'center', f: F.bold, w: 800})); });
  }},
/* 1 refusal: WITHDRAWN stamp on the telegram */
{ at: 'लेकिन हैरानी', tin: 'match', tr: .4, noHud: true, sfx: [['हैरानी', 'whoosh'], ['मना', 'stamp'], ['मना', 'impact_big']],
  draw(t, d, s) { sky('#2a3442', '#120f0d'); resetOffice('night');
    const tm = s.w('मना', 3); WD.tgStamp.visible = t > tm; if (t > tm) WD.tgStamp.scale.setScalar(lerp(1.6, 1, eo(P(t, tm, .15))));
    const k = io(t / d); look([lerp(.9, 0, k), lerp(2.6, 3.1, k), lerp(1.6, .9, k)], [0, 1.2, -.45], lerp(34, 30, k));
    WD.official.pose({face: t > tm ? 'smug' : 'thinking', armR: t > tm - .4 && t < tm + .3 ? [-1.6, -.2] : [-.4, -.2], armL: [-.3, .2], nod: -.2});
    dof(5, 4); chapter('1950', 1); symb(); shake(t, tm, 16);
    stamp('मना!', 760, 430, -.12, P(t, tm, .25), K7.red, 120);
  }},
/* 2 "और वो देश था भारत": map table, swoop down to the India token */
{ at: 'और वो देश', tin: 'whip', noHud: true, sfx: [['भारत', 'impact'], ['भारत', 'holo']], src: '',
  draw(t, d, s) { sky('#2a2018', '#0e0b09'); resetMap(); WD.mapHands.root.visible = false;
    const k = io(t / d), ti = s.w('भारत', 1.2), g = WD.tokens['भारत'];
    camPath([[-1, 7.5, 5.5], [.8, 5.4, 3.8], [1.8, 4.4, 2.9]], [[0, 1.2, 0], [1.4, 1.2, -.4], [1.9, 1.25, -.5]], k, lerp(44, 38, k));
    g.position.y = 1.17 + Math.max(0, Math.sin(P(t, ti, .5) * Math.PI)) * .3; g.scale.setScalar(1 + eo(P(t, ti, .4)) * .25);
    dof(lerp(1, 5, k), 0); glowAt(540, 980, 420, '255,196,74', .35 * P(t, ti, .4));
    chapter('ग्रुप 10 · क्वालिफ़ाइंग', P(t, .1, .5)); symb();
  }},
/* 3 "साल था 1950": calendar close-up */
{ at: 'साल था', tin: 'zoomin', noHud: true, sfx: [[0, 'paper'], [.4, 'paper'], ['1950', 'impact'], [1.6, 'clock', 2]],
  draw(t, d, s) { sky('#2a3442', '#120f0d'); resetOffice('night');
    const k = io(t / d); look([lerp(-2.0, -2.5, k), lerp(3.0, 3.4, k), lerp(-1.2, -1.9, k)], [-2.4, 3.4, -3.44], lerp(34, 26, k));
    dof(0, 0); const ty = s.w('1950', .8);
    for (let i = 0; i < 4; i++) { const a = P(t, i * .18, .5); if (a > 0 && a < 1) { ctx.save(); ctx.translate(540 + a * 500, 700 - a * 300); ctx.rotate(a * 1.4); ctx.globalAlpha = 1 - a; rr(-260, -340, 520, 680, 8); ctx.fillStyle = K7.cream; ctx.fill(); ctx.restore(); } }
    glowAt(540, 700, 500, '255,196,74', .25 * P(t, ty, .4)); chapter('1950', 1); symb();
  }},
/* 4 Brazil host + the group (map) */
{ at: 'वर्ल्ड कप होने वाला', tin: 'whip', noHud: true, src: 'Scroll · Sports Illustrated', sfx: [['ब्राज़ील', 'impact_small'], ['ब्राज़ील', 'holo'], ['ग्रुप', 'pin'], ['शामिल', 'blips']],
  draw(t, d, s) { sky('#2a2018', '#0e0b09'); resetMap();
    const k = io(t / d), tb = s.w('ब्राज़ील', 1.2), tg = s.w('ग्रुप', 3);
    camPath([[-3.6, 4.4, 4.2], [-1, 5.2, 4.8], [2.2, 4.6, 3.6]], [[-2.37, 1.3, .87], [0, 1.2, .2], [2.3, 1.2, -.3]], k, 38);
    WD.brazil.scale.setScalar(eo(P(t, tb - .1, .4))); WD.mapHands.pose({face: 'thinking', armR: [-1.2, -.2], yaw: lerp(-.4, .4, k)});
    dof(4, 0); const ring = P(t, tg, .5);
    if (ring > 0) { const pts = ['बर्मा', 'फ़िलीपींस', 'इंडोनेशिया', 'भारत']; pts.forEach((n, i) => { const g = WD.tokens[n]; g.scale.setScalar(1 + .15 * Math.max(0, Math.sin((t - tg - i * .2) * 5)) * (t < tg + 2 ? 1 : 0)); }); }
    chapter('ग्रुप 10 · क्वालिफ़ाइंग', 1); symb();
  }},
/* 5 others withdraw one by one; India gets the ticket */
{ at: 'धीरे-धीरे', tin: 'match', tr: .4, noHud: true, src: 'Scroll · Sports Illustrated', sfx: [[.2, 'impact_small'], [1.1, 'impact_small'], [2.0, 'impact_small'], ['टिकट', 'cash'], ['टिकट', 'swell', 1.2]],
  draw(t, d, s) { sky('#2a2018', '#0e0b09'); resetMap();
    const tt = s.w('टिकट', d - 2), k = io(t / d);
    ['बर्मा', 'फ़िलीपींस', 'इंडोनेशिया'].forEach((n, i) => { const g = WD.tokens[n], a = eo(P(t, .2 + i * .9, .5)); g.rotation.z = a * 1.5; g.position.y = 1.17 + Math.sin(a * Math.PI) * .2 - a * .05; g.userData.lab.material.opacity = 1 - a * .85; });
    const ka = P(t, s.w('इस तरह', 3.6), 2.2); WD.arcMesh.geometry.setDrawRange(0, Math.floor(WD.arcMesh.geometry.index.count * eo(ka) / 6) * 6);
    WD.plane.visible = ka > 0 && ka < 1; if (ka > 0) { const p = WD.arc.getPoint(eo(ka)), q = WD.arc.getPoint(Math.min(1, eo(ka) + .01)); WD.plane.position.copy(p); WD.plane.lookAt(q); }
    WD.mapHands.pose({face: t > tt ? 'laugh' : 'shock', armR: t > tt ? [-2.6, -.3] : [-1.0, -.2], armL: t > tt ? [-2.6, .3] : [-.3, .2], jump: t > tt ? Math.abs(Math.sin((t - tt) * 7)) * .12 : 0});
    camPath([[3.4, 3.6, 3.0], [1.5, 5.6, 4.4], [-1.0, 6.4, 4.8]], [[2.5, 1.2, -.2], [.6, 1.2, 0], [-.6, 1.2, .2]], k, lerp(36, 44, k));
    dof(3, 0); chapter('ग्रुप 10 · क्वालिफ़ाइंग', 1); symb();
    const kt = P(t, tt - .1, .45);
    card(540, 560, 760, 300, kt, (x, y, w, h) => { ctx.setLineDash([16, 12]); ctx.strokeStyle = K7.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + w * .72, y + 20); ctx.lineTo(x + w * .72, y + h - 20); ctx.stroke(); ctx.setLineDash([]);
      T('TICKET', x + 40, y + 74, 46, K7.red, {f: F.mono, w: 700, ls: 6}); T('वर्ल्ड कप 1950', x + 40, y + 160, 76, K7.ink, {f: F.bold, w: 800}); T('टीम: भारत', x + 40, y + 240, 52, K7.ink, {f: F.bold, w: 800});
      T('ब्राज़ील', x + w * .86, y + 170, 44, K7.ink, {a: 'center', f: F.bold, w: 800}); }, -.05, '#fff4d2');
  }},
/* 6 "एक कहानी आपने शायद सुनी होगी": storybook myth version opens (sepia pitch) */
{ at: 'लेकिन भारत के वर्ल्ड कप में न', tin: 'tear', noHud: true, sfx: [['कहानी', 'paper'], ['सुनी', 'swell', 1.2]],
  draw(t, d, s) { sky('#e9d2a6', '#b99a66'); resetPitch('myth');
    WD.ind.forEach((p, i) => { p.root.visible = i === 1; }); const pl = WD.ind[1]; pl.root.position.set(-1.1, 0, -2.4); pl.root.rotation.y = .9;
    const o = WD.officer; o.root.visible = true; const k = io(t / d); o.root.position.set(lerp(5, 1.3, eo(P(t, .5, d - 1))), 0, -2.6); o.root.rotation.y = -1.2; o.pose({walk: t < d - .5 ? t * 7 : null, face: 'smug', armR: [-1.0, -.2], armL: [-1.0, .2]});
    WD.bootBox.visible = true; WD.bootBox.position.set(o.root.position.x - .55, 1.05, -2.4); WD.bootBox.rotation.y = -1.2; WD.lid.rotation.x = 0;
    pl.pose({face: 'neutral'});
    camPath([[-4, 1.8, 3.5], [-2.4, 1.8, 3.4], [-.4, 1.8, 3.6]], [[0, 1.4, -2.4], [-.2, 1.4, -2.5], [-.1, 1.3, -2.5]], k, 36);
    dof(5, 0); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(214,176,120,.55)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    chapter('मशहूर कहानी', P(t, .2, .5), '#e0b04a'); T('प्रतीकात्मक किरदार', 1032, 1840, 24, 'rgba(60,40,20,.7)', {a: 'right', w: 600}); symb();
  }},
/* 7 FIFA asks for boots; player wants to play barefoot */
{ at: 'कहा जाता है', tin: 'match', tr: .4, noHud: true, sfx: [['FIFA', 'impact_small'], ['जूते', 'paper'], ['नंगे', 'whoosh'], ['नंगे', 'impact']],
  draw(t, d, s) { sky('#e9d2a6', '#b99a66'); resetPitch('myth'); WD.ind.forEach((p, i) => { p.root.visible = i === 1; });
    const pl = WD.ind[1]; pl.root.position.set(-1.1, 0, -2.4); pl.root.rotation.y = .9; const o = WD.officer; o.root.visible = true; o.root.position.set(1.3, 0, -2.6); o.root.rotation.y = -1.2;
    const tj = s.w('जूते', 2.5), tn = s.w('नंगे पैर', 5.5);
    WD.bootBox.visible = true; WD.bootBox.position.set(lerp(.75, .25, eo(P(t, tj, .6))), 1.05, -2.45); WD.bootBox.rotation.y = -1.2; WD.lid.rotation.x = -eo(P(t, tj + .3, .5)) * 1.6;
    o.pose({face: 'smug', armR: [-1.0, -.2], armL: [-1.0, .2], mouth: TOON.talk(t, s.w('FIFA', 1), tj + 1.2), nod: -.05});
    const no = t > tn - .2; pl.pose({face: no ? 'proud' : 'thinking', ...(no ? TOON.CROSS : {}), yaw: no ? Math.sin(t * 9) * .35 * (t < tn + 1.4 ? 1 : 0) : 0});
    const k = io(t / d); if (t < tn - .3) camPath([[-.4, 1.8, 3.6], [.2, 1.8, 2.4]], [[-.1, 1.3, -2.5], [.1, 1.25, -2.5]], io(P(t, 0, tn - .3)), 34);
    else camPath([[-1.6, .6, 0], [-1.4, .45, -.9]], [[-1.1, .2, -2.4], [-1.1, .15, -2.4]], io(P(t, tn - .3, d - tn)), 30);
    const fpull = P(t, tn - .3, .8); dof(lerp(5, 8, fpull), 0); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(214,176,120,.55)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    chapter('मशहूर कहानी', 1, '#e0b04a'); symb();
    bigWord('नंगे पैर?', 540, 560, 130, P(t, tn, .35), K7.cream);
  }},
/* 8 MID HOOK: freeze, "सच्चाई कुछ और थी" — MYTH stamp */
{ at: 'सुनने में', tin: 'match', tr: .3, noHud: true, sfx: [[0, 'whoosh'], ['सच्चाई', 'braam'], ['सच्चाई', 'impact_big'], ['और थी', 'glitch']],
  draw(t, d, s) { sky('#e9d2a6', '#b99a66'); resetPitch('myth'); WD.ind.forEach((p, i) => { p.root.visible = i === 1; });
    const pl = WD.ind[1]; pl.root.position.set(-1.1, 0, -2.4); pl.root.rotation.y = .9; pl.pose({face: 'proud', ...TOON.CROSS}); const o = WD.officer; o.root.visible = true; o.root.position.set(1.3, 0, -2.6); o.root.rotation.y = -1.2; o.pose({face: 'shock', armR: [-1, -.2], armL: [-1, .2]});
    WD.bootBox.visible = true; WD.bootBox.position.set(.25, 1.05, -2.45); WD.bootBox.rotation.y = -1.2; WD.lid.rotation.x = -1.6;
    const ts = s.w('सच्चाई', 3.2), k = io(t / d); look([lerp(-.3, .2, k), 1.7, lerp(4.6, 5.6, k)], [.1, 1.3, -2.5], 34);
    dof(5, 0); const de = P(t, ts, .6); ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${de})`; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(214,176,120,.55)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    if (t > ts) { ctx.fillStyle = `rgba(10,8,6,${.35 * de})`; ctx.fillRect(0, 0, W, H); }
    chapter('मशहूर कहानी', 1, '#e0b04a'); symb();
    stamp('मिथक?', 540, 640, -.1, P(t, ts, .25), K7.red, 150); shake(t, ts, 20);
    bigWord('सच्चाई कुछ और', 540, 860, 92, P(t, ts + .3, .35), K7.gold);
  }},
/* 9 LONDON 1948: rain, barefoot players walk out, against France */
{ at: 'दरअसल', tin: 'glitch', noHud: true, src: 'Olympics.com · FFF', sfx: [[0, 'wind', 6], ['1948', 'impact'], ['लंदन', 'crowd', 4], ['नंगे', 'whoosh'], ['उतरे', 'impact_small']],
  draw(t, d, s) { sky('#7d8a96', '#4b5560'); resetPitch('london');
    const k = io(t / d), tn = s.w('नंगे पैर', 4.5);
    WD.ind.forEach((p, i) => { p.root.position.set(-6 + i * 1.6 + eo(P(t, .3, d)) * 5, 0, -3.5 - i * .5); p.root.rotation.y = 1.4; p.pose({walk: t * 6 + i, face: 'proud', swing: .5}); });
    WD.fra.forEach((p, i) => { p.root.position.set(3 + i * 2, 0, -8 - i); p.pose({face: 'smug'}); });
    if (t < tn - .2) camPath([[-8, 6, 9], [-5, 3.2, 4.2]], [[0, 2, -8], [-3, 1.2, -3.8]], io(P(t, 0, tn - .2)), lerp(40, 34, P(t, 0, tn)));
    else { const pf = io(P(t, tn - .2, 2.2)); const fx = WD.ind[1].root.position.x; look([fx + lerp(-1.6, -1.2, pf), lerp(.45, .6, pf), lerp(-2.6, -2.2, pf)], [fx + .3, .25, -4.0], 34); }
    dof(lerp(3, 6, P(t, tn - .2, .8)), 6); chapter('लंदन ओलंपिक · 1948', P(t, .2, .5), '#9cc6e8'); symb();
    bigWord('1948', 540, 520, 170, P(t, s.w('1948', .4), .35) * (t < tn ? 1 : 1 - P(t, tn, .3)), K7.cream);
  }},
/* 10 tough match: France 2-1 India on the scoreboard */
{ at: 'और उन्होंने', tin: 'match', tr: .4, noHud: true, src: 'Olympics.com: 31 जुलाई 1948, फ़्रांस 2–1 भारत', sfx: [[.3, 'whoosh'], [1.2, 'impact_small'], ['टक्कर', 'impact'], ['टक्कर', 'crowd', 2.5]],
  draw(t, d, s) { sky('#7d8a96', '#4b5560'); resetPitch('london');
    const k = io(t / d), tk = s.w('टक्कर', 3);
    WD.ind.forEach((p, i) => { p.root.position.set(-1.5 + i * 1.3 + Math.sin(t * 2 + i) * .4, 0, -5 - i * .7); p.root.rotation.y = .4; p.pose({walk: t * 9 + i * 2, face: 'angry', swing: .7}); });
    WD.fra.forEach((p, i) => { p.root.position.set(1.8 + i * 1.5 - Math.sin(t * 2 + i) * .5, 0, -6.5 - i * .6); p.root.rotation.y = -1.9; p.pose({walk: t * 9 + i, face: 'angry', swing: .7}); });
    WD.ball.position.set(Math.sin(t * 2.4) * 1.4, .17 + Math.abs(Math.sin(t * 4.8)) * .5, -5.6); WD.ball.rotation.x = t * 8;
    const sc = Math.min(2, Math.floor(P(t, 1, tk - 1) * 2.99)), si = t > tk - .4 ? 1 : 0; if (WD.board.userData.last !== sc + ':' + si) { setScore(WD.board, 'LONDON 1948 · OLYMPICS', 'FRANCE', 'INDIA', sc, si); WD.board.userData.last = sc + ':' + si; }
    camPath([[-3, 2.2, 1.5], [1, 3.2, 1.2], [7, 4.6, -9.5]], [[0, 1, -5.6], [1.5, 1.6, -6], [10, 5.4, -17]], k, lerp(36, 30, k));
    dof(lerp(5, 2, k), 6); chapter('लंदन ओलंपिक · 1948', 1, '#9cc6e8'); symb();
  }},
/* 11 the captain's line: "ये फ़ुटबॉल है, बूट बॉल नहीं" */
{ at: 'उस दौर में', tin: 'whip', noHud: true, src: 'कप्तान तालिमेरेन आओ का कथन, Olympics.com', sfx: [[.2, 'swell', 1], ['ये फ़ुटबॉल है', 'impact'], ['नहीं', 'impact_small'], ['नहीं', 'crowd', 2]],
  draw(t, d, s) { sky('#7d8a96', '#4b5560'); resetPitch('london');
    const c = WD.ind[0], tq = s.w('ये फ़ुटबॉल है', 3.6), te = s.we('नहीं') + .2;
    c.root.position.set(-.6, 0, -3.2); c.root.rotation.y = .15; WD.ind.forEach((p, i) => { if (i) { p.root.position.set(-2.4 + i * 3, 0, -5.2); p.root.rotation.y = .1; p.pose({face: 'laugh', walk: null}); } });
    c.pose({face: t > tq ? (t > te ? 'laugh' : 'proud') : 'smile', mouth: TOON.talk(t, tq, te), armR: t > tq ? [-1.9, -.4] : [-.2, -.1], armL: [-.2, .1], nod: -.05});
    const k = io(t / d); look([lerp(.9, .2, k), lerp(2.2, 2.0, k), lerp(1.6, .9, k)], [-.6, 1.9, -3.2], lerp(30, 26, k));
    dof(7, 8); chapter('लंदन ओलंपिक · 1948', 1, '#9cc6e8'); symb(); T('कप्तान', 540, 300, 40, K7.gold, {a: 'center', f: F.bold, w: 800, al: P(t, .3, .4), stroke: 'rgba(0,0,0,.7)', sw: 8});
    card(540, 520, 820, 250, P(t, tq, .4), (x, y, w, h) => { T('“It’s football,', x + w / 2, y + 100, 62, K7.ink, {a: 'center', f: F.hand, w: 700}); T('not bootball.”', x + w / 2, y + 180, 62, K7.red, {a: 'center', f: F.hand, w: 700}); }, -.03);
  }},
/* 12 back to 1950: so why didn't the team go? */
{ at: 'तो फिर सवाल', tin: 'lens', noHud: true, sfx: [[0, 'wind', 6], [.3, 'clock', 5.5], ['क्यों', 'impact']],
  draw(t, d, s) { sky('#2a3442', '#120f0d'); resetOffice('day');
    const k = io(t / d), tq = s.w('क्यों', 5); setClock(10 + t * .05);
    WD.official.pose({face: t > tq ? 'worried' : 'thinking', armR: [-1.9, -.5], armL: [-.3, .2], headTilt: Math.sin(t * 1.5) * .1, sweat: t > tq});
    camPath([[2.8, 3.8, 4.6], [1.2, 2.6, 2.4], [.4, 2.2, 1.2]], [[0, 1.8, -1.6], [-.1, 1.9, -1.7], [-.1, 1.95, -1.75]], k, lerp(40, 30, k));
    dof(lerp(2, 6, k), 4); chapter('1950', 1); symb(); qmarks(t, P(t, tq - .2, 1.2));
  }},
/* 13 the cost: about ₹1 lakh */
{ at: 'सबसे बड़ी', tin: 'match', tr: .4, noHud: true, src: 'The Bridge · Scroll (ख़र्च का अनुमान अलग-अलग बताया गया है)', sfx: [['ख़र्च', 'paper'], ['एक लाख', 'cash'], ['एक लाख', 'impact']],
  draw(t, d, s) { sky('#2a3442', '#120f0d'); resetOffice('day');
    const tk = s.w('ख़र्च', 3), tl = s.w('एक लाख', 4.5); WD.bill.visible = t > tk - .3; WD.bill.position.set(-.55, 1.197 + (1 - eo(P(t, tk - .3, .5))) * .6, .32);
    WD.official.pose({face: t > tl ? 'shock' : 'worried', armR: [-.7, -.2], armL: [-.7, .2], nod: -.35, sweat: t > tl});
    const k = io(t / d); camPath([[-.2, 3.2, .8], [-.45, 2.4, .5]], [[-.5, 1.2, -.3], [-.55, 1.2, -.28]], k, lerp(36, 28, k));
    dof(4, 0); chapter('1950', 1); symb();
    bigWord('≈ ₹1,00,000', 540, 560, 130, P(t, tl, .35), K7.gold); T('अनुमान', 540, 650, 44, K7.cream, {a: 'center', f: F.bold, w: 800, al: P(t, tl + .2, .3), stroke: 'rgba(0,0,0,.8)', sw: 8});
  }},
/* 14 help offered, but no firm decision: files pile up, clock spins */
{ at: 'मदद की', tin: 'whip', noHud: true, src: 'The Bridge · Scroll', sfx: [[.2, 'paper'], ['फ़ेडरेशन', 'ticks', 3], ['पक्का', 'clock', 2]],
  draw(t, d, s) { sky('#2a3442', '#120f0d'); resetOffice('day');
    const tf = s.w('फ़ेडरेशन', 2.2), n = Math.floor(3 + 11 * eo(P(t, tf, d - tf - .2))); WD.files.children.forEach((f, i) => f.visible = i < n); setClock(10 + eo(P(t, tf, d - tf)) * 40);
    X.help.visible = true; const hk = eo(P(t, .1, 1.2)); X.help.position.set(lerp(2.2, .5, hk), lerp(1.8, 1.6, hk), lerp(.6, -.2, hk)); X.help.rotation.set(-.3, -.4, 0);
    WD.clerk.root.position.set(lerp(2.6, 1.3, hk), 0, .2); WD.clerk.root.rotation.y = -1.3; WD.clerk.pose({walk: hk < 1 ? t * 7 : null, face: 'smile', armL: [-1.3, .3]});
    WD.official.pose({face: 'worried', yaw: Math.sin(t * 2.2) * .5, armR: [-.6, -.3], armL: [-.6, .3], sweat: true});
    const k = io(t / d); camPath([[3.4, 2.4, 3.2], [2.2, 3.2, 2.6], [-.2, 3.0, 2.8]], [[.6, 1.7, -.5], [.2, 1.9, -1.2], [.4, 1.7, -.8]], k, 36);
    dof(4, 6); chapter('1950', 1); symb();
    card(540, 520, 700, 150, P(t, s.w('पक्का', 3.5), .4), (x, y, w, h) => T('फ़ैसला: ?', x + w / 2, y + 100, 74, K7.red, {a: 'center', f: F.bold, w: 800}), .04);
  }},
/* 15 preparation questions; Olympics mattered more than the World Cup */
{ at: 'टीम की तैयारी', tin: 'match', tr: .4, noHud: true, src: 'AIFF का कारण: टीम चयन, कम प्रैक्टिस · Khel Now · The Bridge', sfx: [['तैयारी', 'paper'], ['ओलंपिक', 'swell', 1], ['ओलंपिक', 'impact_small'], ['ज़्यादा', 'whoosh'], ['अहमियत', 'impact']],
  draw(t, d, s) { sky('#2a3442', '#120f0d'); resetOffice('day');
    const to = s.w('ओलंपिक को', 3.5), tz = s.w('ज़्यादा', 5);
    const fall = eo(P(t, tz, 1)); WD.wcNote.position.set(-3.1, 2.2 - fall * 2.0, -3.44 + fall * .4); WD.wcNote.rotation.set(fall * -1.2, 0, .08 + fall * 1.4);
    WD.official.root.position.set(-2.4, 0, -2.0); WD.official.root.rotation.y = -.5; WD.official.pose({face: t > to ? 'smile' : 'thinking', armR: t > to ? [-2.0, -.3] : [-.3, -.2], yaw: -.4});
    const k = io(t / d); camPath([[-.6, 2.8, 2.6], [-2.8, 3.2, 1.4], [-3.6, 3.0, .8]], [[-2.4, 2.4, -2.4], [-3.8, 2.8, -3.4], [-3.9, 2.7, -3.4]], k, lerp(38, 32, k));
    if (t > to) glowAt(lerp(700, 420, k), 760, 520, '255,196,74', .3 * P(t, to, .5));
    dof(lerp(1, 3, k), 5); chapter('1950', 1); symb();
    card(540, 1180, 820, 140, P(t, .3, .4) * (1 - P(t, to - .2, .3)), (x, y, w, h) => T('टीम चयन? प्रैक्टिस कम?', x + w / 2, y + 94, 60, K7.ink, {a: 'center', f: F.bold, w: 800}), -.03);
    bigWord('ओलंपिक  >  वर्ल्ड कप', 540, 520, 96, P(t, tz, .4), K7.gold);
  }},
/* 16 HELSINKI 1952: 10-1 */
{ at: 'और फिर आया', tin: 'zoomin', noHud: true, src: 'Olympedia: 15 जुलाई 1952, यूगोस्लाविया 10–1 भारत', sfx: [['1952', 'impact'], ['हेलसिंकी', 'crowd', 3], ['10-1', 'ticks', 1.4], ['हरा', 'impact_big']],
  draw(t, d, s) { sky('#8ec4f0', '#e8f2fa'); resetPitch('helsinki');
    const t10 = s.w('10-1', 4.5), n = Math.min(10, Math.floor(P(t, t10 - .6, 1.4) * 10.99));
    if (WD.board.userData.last !== 'h' + n) { setScore(WD.board, 'HELSINKI 1952 · OLYMPICS', 'YUGOSLAVIA', 'INDIA', n, t > t10 - .6 ? 1 : 0, '#22304a'); WD.board.userData.last = 'h' + n; }
    X.yug.forEach((p, i) => { p.root.position.set(-1 + i * 2.2, 0, -6 - i); p.root.rotation.y = .2; p.pose({face: t > t10 ? 'laugh' : 'smile', jump: t > t10 ? Math.abs(Math.sin((t - t10) * 6 + i)) * .2 : 0, armR: t > t10 ? [-2.6, -.3] : [0, -.1], armL: t > t10 ? [-2.6, .3] : [0, .1]}); });
    WD.ind.forEach((p, i) => { p.root.position.set(-3 + i * 1.8, 0, -3.4 - i * .3); p.root.rotation.y = .5; p.pose({face: t > t10 ? 'sad' : 'worried', nod: t > t10 ? .35 : 0}); });
    const k = io(t / d); if (t < t10 - .8) camPath([[-7, 3, 6], [-2, 2.4, 2]], [[2, 2.4, -10], [5, 4, -14]], io(P(t, 0, t10 - .8)), 36);
    else { const kk = io(P(t, t10 - .8, 1.6)); look([lerp(-2, 6.4, kk), lerp(2.4, 5.4, kk), lerp(2, -11.4, kk)], [lerp(5, 10, kk), lerp(4, 5.5, kk), lerp(-14, -17, kk)], lerp(36, 30, kk)); }
    dof(3, 6); chapter('हेलसिंकी ओलंपिक · 1952', P(t, .2, .5), '#8ec4f0'); symb(); shake(t, t10 + .8, 14);
  }},
/* 17 after this, boots taken seriously */
{ at: 'इसके बाद', tin: 'whip', noHud: true, src: 'NewsClick · ESPN', sfx: [[.4, 'paper'], ['जूते', 'impact_small'], ['जूते', 'shutter'], ['गंभीरता', 'swell', 1.2]],
  draw(t, d, s) { sky('#8ec4f0', '#e8f2fa'); resetPitch('helsinki'); X.yug.forEach(p => p.root.visible = false); WD.board.visible = true;
    WD.bench.visible = true; WD.bench.position.set(0, 0, 1); WD.bootBox.visible = true; WD.bootBox.position.set(-.5, .66, 1); WD.bootBox.rotation.y = 0;
    const tj = s.w('जूते', 2); WD.lid.rotation.x = -eo(P(t, tj - .3, .7)) * 1.9;
    WD.ind.forEach((p, i) => { p.root.visible = i === 2; }); const pl = WD.ind[2]; pl.root.position.set(1.2, 0, 1.6); pl.root.rotation.y = -.7; pl.pose({face: t > tj ? 'thinking' : 'sad', armL: [-.9, .3]});
    X.indB.root.visible = t > d * .55; X.indB.root.position.set(lerp(-4, -1.8, eo(P(t, d * .55, 1.2))), 0, 2.2); X.indB.root.rotation.y = 1.2; X.indB.pose({walk: t * 7, face: 'proud'});
    const k = io(t / d); camPath([[-2.6, 1.6, 4.6], [-1.2, 1.4, 4.2], [.4, 2.0, 6.4]], [[-.5, .8, 1], [-.4, .8, 1.2], [-.4, 1.1, 1.4]], k, lerp(34, 40, k));
    if (t > tj) glowAt(lerp(560, 520, k), lerp(1020, 1000, k), 300, '255,220,150', .35 * P(t, tj, .6));
    dof(lerp(6, 4, k), 0); chapter('हेलसिंकी के बाद', 1, '#8ec4f0'); symb();
  }},
/* 18 "लेकिन एक बात आज भी रह गई": the empty office, years later */
{ at: 'लेकिन एक बात', tin: 'burn', tr: .8, noHud: true, sfx: [[0, 'swell', 1.4], [.4, 'clock', 2.4]],
  draw(t, d, s) { sky('#5a4530', '#1d140e'); resetOffice('end'); X.deskBoots.visible = false;
    const k = io(t / d); camPath([[3.4, 3.6, 4.4], [1.6, 2.8, 2.2]], [[0, 1.6, -1.2], [0, 1.3, -.6]], k, 36);
    const pos = WD.dustP.geometry.attributes.position; for (let i = 0; i < pos.count; i++) pos.setY(i, (hash(i + 1) * 5 + NOW * .05 * (.5 + hash(i))) % 5); pos.needsUpdate = true;
    dof(3, 6); chapter('आज', P(t, .2, .5), '#e8b84a'); symb();
  }},
/* 19 boots came, the chance never returned */
{ at: 'जूते तो', tin: 'match', tr: .5, noHud: true, sfx: [['आ गए', 'impact_small'], ['वापस', 'swell', 1.2], ['नहीं आया', 'impact_big']],
  draw(t, d, s) { sky('#5a4530', '#1d140e'); resetOffice('end'); X.deskBoots.visible = true;
    const tv = s.w('नहीं आया', 5), k = io(t / d);
    camPath([[-1.5, 1.6, .9], [-.6, 1.65, 1.0], [.3, 1.8, .8]], [[-.8, 1.3, -.55], [-.3, 1.25, -.5], [0, 1.2, -.45]], k, lerp(30, 26, k));
    const fp = P(t, s.w('लेकिन', 2.5), 1.2); dof(lerp(2, 5, fp), lerp(0, 6, fp), lerp(0, 0, fp));
    if (t > tv) { ctx.fillStyle = `rgba(0,0,0,${.35 * P(t, tv, 1)})`; ctx.fillRect(0, 0, W, H); }
    chapter('आज', 1, '#e8b84a'); symb();
    bigWord('मौक़ा फिर नहीं आया', 540, 560, 92, P(t, tv, .4), K7.cream);
  }},
/* 20 END QUESTION: a kid today picks up the old telegram */
{ at: 'आपको क्या', tin: 'match', tr: .5, noHud: true, sfx: [[.2, 'paper'], ['कब', 'impact'], ['कब', 'swell', 1]],
  draw(t, d, s) { sky('#5a4530', '#1d140e'); resetOffice('end'); X.deskBoots.visible = true;
    const kd = WD.kid; kd.root.visible = true; const kw = eo(P(t, 0, 1.6)); kd.root.position.set(lerp(2.8, .9, kw), 0, .35); kd.root.rotation.y = lerp(-1.4, -.2, kw);
    const tp = 1.8, lift = eo(P(t, tp, 1)); kd.pose({walk: kw < 1 ? t * 7 : null, face: lift > .5 ? 'thinking' : 'neutral', armR: [lerp(0, -1.4, lift), -.2], armL: [lerp(0, -1.4, lift), .2], nod: .1});
    WD.telegram.position.set(lerp(0, .85, lift), lerp(1.195, 1.12, lift), lerp(.15, 1.3, lift)); WD.telegram.rotation.set(lerp(-Math.PI / 2, -.9, lift), lerp(0, -.15, lift), 0); WD.telegram.scale.setScalar(lerp(1, .8, lift));
    const k = io(t / d); camPath([[-.4, 2.3, 3.8], [.0, 2.2, 3.3]], [[.7, 1.55, .3], [.85, 1.6, .4]], k, lerp(36, 33, k));
    dof(4, 0); chapter('आज', 1, '#e8b84a'); symb();
    card(540, 520, 860, 170, P(t, s.w('कब', 3.5), .4), (x, y, w, h) => T('अगला वर्ल्ड कप कब?', x + w / 2, y + 112, 84, K7.ink, {a: 'center', f: F.bold, w: 800}), -.03, '#fff4d2');
  }},
/* 21 END CARD */
{ at: 'अपनी राय', tin: 'iris', noHud: true, sfx: [[0, 'whoosh'], [.4, 'impact_small'], [1.2, 'pin']],
  draw(t, d, s) { sky('#1d140e', '#0b0806'); resetOffice('end'); X.deskBoots.visible = true; WD.kid.root.visible = false;
    look([0, 3.2, 2.2], [0, 1.2, -.45], 34); dof(7, 0, 4); ctx.fillStyle = 'rgba(10,6,4,.55)'; ctx.fillRect(0, 0, W, H);
    card(540, 760, 900, 420, P(t, .1, .45), (x, y, w, h) => { T('आपको क्या लगता है?', x + w / 2, y + 110, 64, K7.ink, {a: 'center', f: F.bold, w: 800}); T('भारत अगला वर्ल्ड कप', x + w / 2, y + 210, 70, K7.red, {a: 'center', f: F.bold, w: 800});
      T('कब खेलेगा?', x + w / 2, y + 300, 70, K7.red, {a: 'center', f: F.bold, w: 800}); T('👇 कमेंट में बताइए', x + w / 2, y + 380, 44, K7.ink, {a: 'center', f: F.bold, w: 800}); }, -.02, '#fff4d2');
    pop(540, 1120, P(t, .8, .4), () => { rr(-260, -50, 520, 92, 46); ctx.fillStyle = K7.red; ctx.fill(); T('फ़ॉलो करें', 0, 16, 48, '#fff', {a: 'center', f: F.bold, w: 800}); });
    T('The Real Archive', 540, 1230, 40, 'rgba(246,239,220,.85)', {a: 'center', f: F.mono, w: 700, al: P(t, 1, .4)});
  }},
];
REEL({scenes: S7, file: 7, tag: 'STORY', accent: K7.red, hl: '#ffd65a', capBox: CB, capMax: 2, capLen: 12, capSize: 84, capY: 1500, mid: [8], climax: [16, 17], poster: 3.5, tail: 1.8});
startPlayer(() => { buildWorld(); extraWorld(); });
