/* reel 8 set file: map (owned by its set agent)
   War-room / map room, 1950, at group offset [0,0,300]. A big wooden table with a raised 3D world map
   (painted canvas sea, continents as raised paper-on-wood pieces), tokens on India, Brazil, Burma, Philippines, Indonesia.
   Map coords (local to the set group): x = (lon - 25) * .0125, z = -(lat - 10) * .0125, sea top at y = MAP_Y.
   WD.P.map = {table, board, tokens: {india, brazil, burma, philippines, indonesia}, ticket, plane, lamp, at(lon, lat, up), Y}
   - tokens.*: Group at the disc's base (rotate .rotation.x/.z to tip over, move .position.y to rise);
     .userData.top = top-face material (raise .emissiveIntensity to glow), tokens.brazil.userData.ring = green/yellow ring group.
   - plane: paper plane Group (nose along +z), ticket: printed ticket card Group lying flat; both start hidden (visible = false).
   - at(lon, lat, up): world-space Vector3 of a map point (for camera paths / the plane arc). */
SETS.map = {at: [0, 0, 300], env: {sun: [-7, 13, 3], int: 2.0, col: 0xffd49a, hemi: .75, fog: 0x2a1d13, near: 9, far: 34, area: 7},
  assets: ['globe_1', 'chair_2', 'crate_1', 'pendulum_clock_1', 'door_2', 'typewriter_2', 'table_1'],
  build(g) {
  const M = new THREE.Group(); M.position.set(0, 0, 300); g.add(M);
  const T = THREE, X = CINE.TEX, tm = CINE.texMat, R = i => hash(i * 2.731 + .19);
  const tex = cv => { const t = G3.canvasTex(cv); t.anisotropy = 8; return t; };
  const std = (o) => new T.MeshStandardMaterial(Object.assign({roughness: .9}, o));
  const mesh = (geo, mat, x, y, z, par = M) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; };

  /* ---------- room shell: plank floor, plaster walls with wood wainscot, beamed ceiling ---------- */
  const RW = 9.6, Z0 = -4.2, Z1 = 5.5;                                  // room x: -RW/2..RW/2, z: Z0 (back wall)..Z1 (open front)
  const fl = new T.Mesh(new T.PlaneGeometry(RW, Z1 - Z0), tm(X.planks('#6e4528', '#7d5130'), RW, Z1 - Z0, 1.3)); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, (Z0 + Z1) / 2); fl.receiveShadow = true; M.add(fl);
  const pl = X.plaster('#d9c39a', '#b99a6c'), wain = X.planks('#5a3a22', '#664229', 512, 8);
  const wall = (w, x, z, ry) => { const m = new T.Mesh(new T.BoxGeometry(w, 4.4, .2), tm(pl, w, 4.4, 2.5)); m.position.set(x, 2.2, z); m.rotation.y = ry; m.receiveShadow = m.castShadow = true; M.add(m);
    const d = new T.Mesh(new T.BoxGeometry(w, 1.05, .05), tm(wain, w, 1.05, .9)); d.position.set(x, .525, z); d.rotation.y = ry; d.translateZ(.12); d.receiveShadow = true; M.add(d);
    const r = new T.Mesh(new T.BoxGeometry(w, .08, .1), std({color: 0x4a2e1a})); r.position.set(x, 1.07, z); r.rotation.y = ry; r.translateZ(.14); M.add(r);
    const sk = new T.Mesh(new T.BoxGeometry(w, .14, .06), std({color: 0x3a2414})); sk.position.set(x, .07, z); sk.rotation.y = ry; sk.translateZ(.16); M.add(sk);
    const cr = new T.Mesh(new T.BoxGeometry(w, .12, .1), std({color: 0xcbb48c})); cr.position.set(x, 4.32, z); cr.rotation.y = ry; cr.translateZ(.14); M.add(cr); };
  wall(RW, 0, Z0, 0); wall(Z1 - Z0, -RW / 2, (Z0 + Z1) / 2, Math.PI / 2); wall(Z1 - Z0, RW / 2, (Z0 + Z1) / 2, -Math.PI / 2);
  box(M, RW, .16, Z1 - Z0, '#c9b590', 0, 4.48, (Z0 + Z1) / 2, {cast: false, map: tm(pl, RW, Z1 - Z0, 3).map});
  for (let i = 0; i < 5; i++) box(M, .22, .26, Z1 - Z0, '#4b2f1b', -3.6 + i * 1.8, 4.27, (Z0 + Z1) / 2, {cast: false, map: tm(wain, .22, Z1 - Z0, 1).map});   // beams
  // rug under the table
  { const cv = mk(512, 384), c = cv.getContext('2d'); c.fillStyle = '#7a2b22'; c.fillRect(0, 0, 512, 384); c.strokeStyle = '#d9a75a'; c.lineWidth = 10; c.strokeRect(22, 22, 468, 340);
    c.strokeStyle = '#2b3d5a'; c.lineWidth = 16; c.strokeRect(44, 44, 424, 296); c.fillStyle = '#c98a42';
    for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { c.save(); c.translate(80 + i * 44, 80 + j * 45); c.rotate(Math.PI / 4); c.fillRect(-9, -9, 18, 18); c.restore(); }
    c.fillStyle = '#2b3d5a'; c.beginPath(); c.ellipse(256, 192, 90, 60, 0, 0, 7); c.fill(); c.fillStyle = '#d9a75a'; c.beginPath(); c.ellipse(256, 192, 50, 32, 0, 0, 7); c.fill();
    for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(${R(i) > .5 ? '255,230,200' : '20,10,5'},.08)`; c.fillRect(R(i * 3) * 512, R(i * 7) * 384, 3, 3); }
    const r = new T.Mesh(new T.PlaneGeometry(6.4, 4.4), std({map: tex(cv), roughness: 1})); r.rotation.x = -Math.PI / 2; r.position.set(0, .006, .2); r.receiveShadow = true; M.add(r); }

  /* ---------- the map table ---------- */
  const TW = 4.9, TD = 2.9, TY = .9, MAP_Y = TY + .06;                 // table top at TY, painted sea surface at MAP_Y
  const table = new T.Group(); M.add(table);
  const oak = X.planks('#7a4a26', '#8a5730', 512, 7);
  mesh(new T.BoxGeometry(TW, .08, TD), tm(oak, TW, TD, 1.1, {r: .55}), 0, TY - .04, 0, table);
  mesh(new T.BoxGeometry(TW - .2, .16, TD - .2), std({color: 0x4c2e18}), 0, TY - .16, 0, table);                       // apron
  const legG = new T.CylinderGeometry(.075, .055, TY - .08, 12), legM = std({color: 0x4a2c17, roughness: .6});
  [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1]].forEach(([a, b]) => { mesh(legG, legM, a * (TW / 2 - .25), (TY - .08) / 2, b * (TD / 2 - .25), table);
    mesh(new T.SphereGeometry(.1, 12, 8), legM, a * (TW / 2 - .25), TY * .45, b * (TD / 2 - .25), table); });
  const frM = tm(X.planks('#5c3519', '#6a3f1f', 512, 4), 1, 1, .5, {r: .5});
  [[TW, .1, 0, -TD / 2 + .05], [TW, .1, 0, TD / 2 - .05]].forEach(([w, d, x, z]) => mesh(new T.BoxGeometry(w, .07, d), frM, x, TY + .035, z, table));   // raised map frame
  [[-TW / 2 + .05], [TW / 2 - .05]].forEach(([x]) => mesh(new T.BoxGeometry(.1, .07, TD), frM, x, TY + .035, 0, table));
  const MW = TW - .2, MD = TD - .2, S = .0125, lx = lon => (lon - 25) * S, lz = lat => -(lat - 10) * S;
  // painted sea: blue canvas with graticule, waves, labels, compass rose, degree border
  { const PX = 4096, PY = Math.round(PX * MD / MW), cv = mk(PX, PY), c = cv.getContext('2d'), k = PX / MW, toPx = (lon, lat) => [(lx(lon) + MW / 2) * k, (lz(lat) + MD / 2) * k];
    const gr = c.createRadialGradient(PX / 2, PY / 2, PY * .2, PX / 2, PY / 2, PX * .62); gr.addColorStop(0, '#4a8ab4'); gr.addColorStop(1, '#1f4a6c'); c.fillStyle = gr; c.fillRect(0, 0, PX, PY);
    for (let i = 0; i < 9000; i++) { c.strokeStyle = `rgba(${R(i) > .5 ? '200,230,240' : '20,50,80'},${.06 + R(i * 2) * .1})`; c.lineWidth = 2 + R(i * 5) * 6; const x = R(i * 3) * PX, y = R(i * 7) * PY;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 20 + R(i) * 40, y + (R(i * 9) - .5) * 8); c.stroke(); }                                  // brush strokes
    c.strokeStyle = 'rgba(235,245,250,.28)'; c.lineWidth = 3; for (let i = 0; i < 900; i++) { const x = R(i * 11) * PX, y = R(i * 13) * PY; c.beginPath(); c.arc(x, y, 9, Math.PI * 1.1, Math.PI * 1.9); c.arc(x + 18, y, 9, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }   // wave marks
    c.strokeStyle = 'rgba(240,228,200,.35)'; c.lineWidth = 2; c.setLineDash([10, 8]);
    for (let lon = -150; lon <= 200; lon += 30) { const [x] = toPx(lon, 0); c.beginPath(); c.moveTo(x, 0); c.lineTo(x, PY); c.stroke(); }
    for (let lat = -80; lat <= 90; lat += 20) { const [, y] = toPx(0, lat); c.beginPath(); c.moveTo(0, y); c.lineTo(PX, y); c.stroke(); }
    c.setLineDash([]); c.strokeStyle = 'rgba(240,200,120,.6)'; c.lineWidth = 3; [0, 23.4, -23.4].forEach(lat => { const [, y] = toPx(0, lat); c.setLineDash(lat ? [4, 10] : []); c.beginPath(); c.moveTo(0, y); c.lineTo(PX, y); c.stroke(); }); c.setLineDash([]);
    c.fillStyle = '#efe2c0'; c.fillRect(0, 0, PX, 26); c.fillRect(0, PY - 26, PX, 26); c.fillRect(0, 0, 26, PY); c.fillRect(PX - 26, 0, 26, PY);
    c.fillStyle = '#2a1d12'; for (let i = 0; i < PX; i += 36) { c.fillRect(i, (i / 36) % 2 ? 0 : 13, 36, 13); c.fillRect(i, PY - ((i / 36) % 2 ? 26 : 13), 36, 13); }
    for (let j = 0; j < PY; j += 36) { c.fillRect((j / 36) % 2 ? 0 : 13, j, 13, 36); c.fillRect(PX - ((j / 36) % 2 ? 26 : 13), j, 13, 36); }
    c.font = 'italic 700 46px Georgia, serif'; c.fillStyle = 'rgba(240,232,210,.8)'; c.textAlign = 'center';
    [['ATLANTIC  OCEAN', -30, 25], ['ATLANTIC  OCEAN', -15, -25], ['INDIAN  OCEAN', 78, -22], ['PACIFIC  OCEAN', 165, 20], ['PACIFIC  OCEAN', -120, -5], ['ARCTIC  OCEAN', 60, 80]].forEach(([s, lo, la]) => { const [x, y] = toPx(lo, la); c.fillText(s, x, y); });
    c.font = 'italic 32px Georgia, serif'; [['Bay of Bengal', 89, 14], ['Arabian Sea', 64, 14], ['South China Sea', 113, 13]].forEach(([s, lo, la]) => { const [x, y] = toPx(lo, la); c.fillText(s, x, y); });
    // compass rose (south Atlantic)
    { const [cx, cy] = toPx(-18, -45); c.save(); c.translate(cx, cy); c.strokeStyle = 'rgba(240,225,190,.8)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 80, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, 62, 0, 7); c.stroke();
      for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.fillStyle = i % 2 ? '#e8d6a8' : '#b33a2a'; c.beginPath(); c.moveTo(0, -(i % 2 ? 60 : 110)); c.lineTo(12, 0); c.lineTo(-12, 0); c.closePath(); c.fill(); }
      c.fillStyle = '#efe2c0'; c.font = '700 34px Georgia, serif'; c.fillText('N', 0, -118); c.restore(); }
    // pencil shipping routes + tiny printed ships and depth numbers
    c.strokeStyle = 'rgba(60,40,25,.55)'; c.lineWidth = 3; c.setLineDash([14, 10]);
    [[[-74, 40], [-30, 30], [-5, 48]], [[-43, -23], [-20, -10], [8, 4]], [[72.8, 19], [60, 5], [40, -10], [18, -34], [-20, -30], [-43, -23]], [[72.8, 19], [62, 14], [45, 12], [33, 30]], [[88, 22], [96, 14], [103, 1.3], [114, 22], [121, 14]], [[103, 1.3], [118, -10], [151, -34]]].forEach(r => {
      c.beginPath(); r.forEach(([lo, la], i) => { const [x, y] = toPx(lo, la); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); }); c.setLineDash([]);
    c.fillStyle = 'rgba(40,30,20,.6)'; c.font = '15px Georgia, serif';
    for (let i = 0; i < 110; i++) { const [x, y] = toPx(-150 + R(i * 3.3) * 350, -60 + R(i * 5.9) * 130); c.fillText(String(100 + Math.floor(R(i) * 4800)), x, y); }
    for (let i = 0; i < 22; i++) { const [x, y] = toPx(-140 + R(i * 7.1) * 330, -50 + R(i * 2.9) * 110); c.save(); c.translate(x, y); c.fillStyle = 'rgba(50,35,20,.7)'; c.beginPath(); c.moveTo(-18, 0); c.lineTo(18, 0); c.lineTo(12, 7); c.lineTo(-14, 7); c.fill(); c.fillRect(-2, -16, 3, 16); c.beginPath(); c.moveTo(1, -16); c.lineTo(12, -4); c.lineTo(1, -4); c.fill(); c.restore(); }
    // cartouche
    { const [cx, cy] = toPx(-120, 55); c.fillStyle = 'rgba(239,226,192,.92)'; c.fillRect(cx - 200, cy - 70, 400, 140); c.strokeStyle = '#5a3a1e'; c.lineWidth = 5; c.strokeRect(cx - 188, cy - 58, 376, 116);
      c.fillStyle = '#3a2412'; c.font = '700 46px Georgia, serif'; c.fillText('THE WORLD', cx, cy - 4); c.font = 'italic 28px Georgia, serif'; c.fillText('Political  ·  1950', cx, cy + 38); }
    const sea = new T.Mesh(new T.PlaneGeometry(MW, MD), std({map: tex(cv), roughness: .75})); sea.rotation.x = -Math.PI / 2; sea.position.set(0, MAP_Y, 0); sea.receiveShadow = true; table.add(sea);
    mesh(new T.BoxGeometry(MW, MAP_Y - TY, MD), std({color: 0x3a5a6a}), 0, (MAP_Y + TY) / 2 - .002, 0, table); }
  // land pieces: paper-on-wood, raised
  // land print: ONE canvas over the whole map (cap UVs = map metres), so borders, rivers, cities and names sit in place
  const landTex = (() => { const PX = 4096, PY = Math.round(PX * MD / MW), cv = mk(PX, PY), c = cv.getContext('2d'), k = PX / MW, P = (lon, lat) => [(lx(lon) + MW / 2) * k, (lz(lat) + MD / 2) * k];
    c.fillStyle = '#f2e6cc'; c.fillRect(0, 0, PX, PY);
    for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(${R(i) > .5 ? '255,255,250' : '120,90,50'},${.04 + R(i * 3) * .08})`; c.beginPath(); c.arc(R(i * 5) * PX, R(i * 7) * PY, 3 + R(i * 9) * 22, 0, 7); c.fill(); }
    for (let i = 0; i < 40000; i++) { c.strokeStyle = `rgba(${R(i * 1.3) > .5 ? '255,250,240' : '90,60,30'},${.1 + R(i * 2.1) * .14})`; c.lineWidth = 1.2; const x = R(i * 4.1) * PX, y = R(i * 6.7) * PY; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (R(i) - .5) * 16, y + (R(i * 8.3) - .5) * 16); c.stroke(); }
    const line = (pts, col, w, dash) => { c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash || []); c.beginPath(); pts.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); c.setLineDash([]); };
    // mountains (little inked peaks)
    const peaks = (lo0, la0, lo1, la1, n) => { for (let i = 0; i < n; i++) { const t = i / n, [x, y] = P(lo0 + (lo1 - lo0) * t + (R(i * 3 + lo0) - .5) * 3, la0 + (la1 - la0) * t + (R(i * 5 + la0) - .5) * 3);
      c.fillStyle = 'rgba(110,75,40,.55)'; c.beginPath(); c.moveTo(x - 12, y + 8); c.lineTo(x, y - 12); c.lineTo(x + 12, y + 8); c.fill(); c.fillStyle = 'rgba(255,250,235,.8)'; c.beginPath(); c.moveTo(x - 4, y - 6); c.lineTo(x, y - 12); c.lineTo(x + 4, y - 6); c.fill(); } };
    peaks(72, 35, 96, 28, 34); peaks(-78, 8, -70, -45, 46); peaks(-122, 55, -106, 34, 30); peaks(6, 46, 15, 47, 8); peaks(60, 38, 75, 40, 12); peaks(42, 42, 50, 40, 8); peaks(100, 30, 103, 22, 8); peaks(30, -2, 38, -12, 8); peaks(-6, 32, 8, 34, 8); peaks(148, -20, 150, -36, 10);
    // forests (little inked trees) and Brazil detail
    const trees = (lo0, la0, lo1, la1, n, sd) => { for (let i = 0; i < n; i++) { const [x, y] = P(lo0 + R(i * 3.7 + sd) * (lo1 - lo0), la0 + R(i * 5.3 + sd) * (la1 - la0));
      c.fillStyle = 'rgba(40,80,35,.6)'; c.beginPath(); c.arc(x, y - 6, 8, 0, 7); c.fill(); c.fillRect(x - 1.5, y, 3, 8); } };
    trees(-72, -12, -50, 2, 90, 1); trees(-55, -22, -42, -12, 30, 2); trees(10, -6, 28, 4, 50, 3); trees(93, 16, 99, 26, 18, 4); trees(100, -4, 118, 4, 30, 5); trees(76, 9, 80, 20, 14, 6); trees(80, 20, 86, 25, 10, 7); trees(-95, 40, -75, 50, 30, 8); trees(30, 55, 100, 64, 60, 9);
    [[[-60, -2], [-62, -6], [-63, -9], [-65, -11]], [[-55, -2.5], [-56, -7], [-57, -12]], [[-52, -1.5], [-52.5, -6], [-53, -12]], [[-60, -3], [-63, -1], [-67, 0]], [[-36.5, -10.5], [-40, -9.5], [-43, -14], [-44.5, -19]], [[-58.4, -34], [-58, -28], [-55, -24], [-51, -20]], [[-48, -1], [-49, -6], [-48, -12]]]
      .forEach(r => line(r, 'rgba(50,110,160,.75)', 3.5));
    [[[-60, -9], [-56, -9], [-50, -12], [-46, -10]], [[-46, -10], [-44, -3]], [[-50, -12], [-51, -18], [-47, -22], [-44, -23]], [[-53, -22], [-48, -22]], [[-41, -15], [-46, -15], [-50, -16]], [[-57, -9], [-58, -2], [-60, 2]], [[-50, -26], [-54, -27]], [[-38, -7], [-42, -9]]]
      .forEach(r => line(r, 'rgba(120,40,30,.5)', 2.5, [8, 6]));
    // rivers
    [[[88, 22], [84, 25.5], [80, 26.5], [78, 29]], [[-50, -1], [-58, -3], [-65, -3.5], [-73, -4]], [[31, 31], [32, 25], [33, 15], [32, 6]], [[-90, 29], [-91, 35], [-91, 42], [-94, 46]], [[121, 31], [112, 30], [104, 29], [96, 33]], [[96, 16.5], [96, 20], [96.5, 24]], [[105.5, 10], [105, 15], [102, 20]], [[67.5, 24], [70, 29], [72, 33]]]
      .forEach(r => line(r, 'rgba(50,110,160,.75)', 4));
    // borders (approximate, dashed)
    const B = 'rgba(120,40,30,.6)';
    [[[-123, 49], [-95, 49], [-83, 46], [-75, 45], [-67, 45]], [[-117, 32.5], [-108, 31.5], [-104, 29.5], [-97, 26]], [[-48, -26], [-53, -33]], [[-58, -20], [-62, -22], [-68, -22], [-70, -18]], [[-73, -9], [-70, -4], [-75, 0], [-79, 1]], [[-67, 1], [-60, 5], [-61, 8]],
     [[61, 25], [66, 30], [70, 34], [71.9, 36.4]], [[80.2, 30.6], [82, 30], [86, 28.2], [88.2, 27.9]], [[92, 27.8], [94, 29.2], [96.2, 29.3]], [[87, 49], [96, 50], [107, 50], [116, 50], [120, 53], [135, 48]], [[48, 41], [53, 37], [61, 36], [66, 37], [75, 39], [80, 43], [87, 49]], [[48, 30], [44, 37], [42, 38], [36, 37]],
     [[100, 20], [102, 22], [107, 22]], [[98, 24], [101, 22]], [[11, 33], [10, 24], [12, 23], [25, 20], [25, 30]], [[25, 22], [37, 22]], [[-17, 21], [-8, 26], [-3, 30], [9, 30]], [[12, -5], [24, -12], [30, -9], [35, -11]], [[20, -17], [25, -25], [32, -26]], [[9, 4], [16, 4], [24, 5], [34, 4]], [[-5, 36], [-2, 43]], [[3, 43], [7, 47], [8, 50], [6, 51]], [[14, 54], [15, 50], [17, 48], [14, 46]], [[24, 55], [28, 52], [32, 46]]]
      .forEach(r => line(r, B, 3.5, [12, 7]));
    // cities + names
    c.textAlign = 'left'; c.textBaseline = 'middle';
    const city = (n, lo, la, big, left) => { const [x, y] = P(lo, la); c.textAlign = left ? 'right' : 'left'; c.fillStyle = '#2a1a0e'; c.beginPath(); c.arc(x, y, big ? 9 : 6, 0, 7); c.fill(); if (big) { c.strokeStyle = '#2a1a0e'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 15, 0, 7); c.stroke(); }
      c.font = `${big ? 700 : 500} ${big ? 30 : 24}px Georgia, serif`; c.fillText(n, x + (left ? -18 : 18), y + 2); };
    [['Bombay', 72.8, 19, 1], ['Calcutta', 88.4, 22.6, 1], ['Delhi', 77.2, 28.6, 1], ['Madras', 80.3, 13.1], ['Karachi', 67, 24.9, 0, 1], ['Rangoon', 96.2, 16.8, 1], ['Manila', 121, 14.6, 1], ['Jakarta', 106.8, -6.2, 1], ['Rio de Janeiro', -43.2, -22.9, 1], ['São Paulo', -46.6, -23.5], ['Belo Horizonte', -43.9, -19.9], ['Recife', -34.9, -8.1], ['Porto Alegre', -51.2, -30],
     ['Montevideo', -56.2, -34.9], ['Buenos Aires', -58.4, -34.6], ['Lima', -77, -12], ['Bogotá', -74, 4.6], ['Mexico City', -99.1, 19.4], ['New York', -74, 40.7], ['Chicago', -87.6, 41.9], ['London', -.1, 51.5], ['Paris', 2.3, 48.9], ['Madrid', -3.7, 40.4], ['Rome', 12.5, 41.9], ['Berlin', 13.4, 52.5],
     ['Moscow', 37.6, 55.7], ['Cairo', 31.2, 30], ['Istanbul', 29, 41], ['Tehran', 51.4, 35.7], ['Baghdad', 44.4, 33.3], ['Peking', 116.4, 39.9], ['Shanghai', 121.5, 31.2], ['Tokyo', 139.7, 35.7], ['Bangkok', 100.5, 13.7], ['Singapore', 103.8, 1.3], ['Colombo', 79.9, 6.9], ['Lahore', 74.3, 31.5, 0, 1], ['Kabul', 69.2, 34.5, 0, 1],
     ['Nairobi', 36.8, -1.3], ['Lagos', 3.4, 6.5], ['Cape Town', 18.4, -33.9], ['Sydney', 151.2, -33.9], ['Perth', 115.9, -32], ['Saigon', 106.7, 10.8], ['Hong Kong', 114.2, 22.3], ['Dacca', 90.4, 23.8], ['Manaus', -60, -3.1], ['Belém', -48.5, -1.4], ['Salvador', -38.5, -13], ['Brasília (planned)', -47.9, -15.8], ['Fortaleza', -38.5, -3.7], ['Curitiba', -49.3, -25.4], ['Mandalay', 96.1, 22], ['Surabaya', 112.7, -7.3], ['Cebu', 123.9, 10.3], ['Hyderabad', 78.5, 17.4], ['Bangalore', 77.6, 13], ['Nagpur', 79.1, 21.1]].forEach(a => city(...a));
    c.textAlign = 'center'; c.fillStyle = 'rgba(70,40,20,.75)';
    [['U. S. S. R.', 80, 60, 90], ['CHINA', 103, 35, 70], ['MONGOLIA', 103, 46, 44], ['TIBET', 87, 32, 34], ['IRAN', 54, 32, 40], ['ARABIA', 45, 23, 44], ['TURKEY', 34, 39, 34], ['EGYPT', 29, 26, 34], ['SAHARA', 5, 23, 64], ['AFRICA', 22, 5, 70], ['CONGO', 23, -3, 34], ['ETHIOPIA', 40, 9, 30],
     ['EUROPE', 18, 53, 44], ['FRANCE', 2, 46.5, 28], ['SPAIN', -4, 40, 28], ['U. S. A.', -99, 39, 70], ['CANADA', -105, 58, 64], ['MEXICO', -103, 24, 36], ['ARGENTINA', -65, -36, 40], ['PERU', -75, -10, 30], ['BOLIVIA', -64.5, -17, 28], ['COLOMBIA', -73, 5, 28], ['AUSTRALIA', 134, -25, 60],
     ['PAKISTAN', 66.2, 28.2, 24], ['SIAM', 101, 16, 28], ['INDO-CHINA', 106, 15, 26], ['JAPAN', 138, 38, 26], ['GREENLAND', -42, 73, 40], ['ANTARCTICA', 20, -78, 60], ['MADAGASCAR', 46.5, -19, 20], ['KOREA', 127.5, 37, 22], ['AFGHANISTAN', 66, 34, 26], ['SWEDEN', 16, 62, 26], ['ITALY', 13, 43, 24], ['AMAZONAS', -63, -5, 30], ['MATO GROSSO', -55, -13, 24], ['BAHIA', -41.5, -12, 22], ['E. PAKISTAN', 90.2, 23.0, 11], ['NEPAL', 84, 28.4, 14], ['DECCAN', 77, 17, 26], ['BORNEO', 114, 0, 26], ['VENEZUELA', -66, 7, 24], ['CHILE', -71.5, -30, 20]].forEach(([n, lo, la, sz]) => {
      const [x, y] = P(lo, la); c.font = `700 ${sz}px Georgia, serif`; c.fillText(n, x, y); });
    const t = tex(cv); t.repeat.set(1 / MW, 1 / MD); t.offset.set(.5, .5); return t; })();
  const sideM = std({color: 0x6b4426, roughness: .7});
  const piece = (pts, col, h = .022, name) => { const sh = new T.Shape(pts.map(([lo, la]) => new T.Vector2(Math.max(-MW / 2 + .03, Math.min(MW / 2 - .03, lx(lo))), Math.max(-MD / 2 + .03, Math.min(MD / 2 - .03, -lz(la))))));
    const geo = new T.ExtrudeGeometry(sh, {depth: h, bevelEnabled: true, bevelThickness: .003, bevelSize: .004, bevelSegments: 1, curveSegments: 1});
    const m = new T.Mesh(geo, [std({color: col, map: landTex, roughness: .85}), sideM]); m.rotation.x = -Math.PI / 2; m.position.y = MAP_Y; m.castShadow = m.receiveShadow = true; m.name = name || ''; table.add(m); return m; };
  const LAND = {
    namerica: [[-168, 66], [-140, 70], [-110, 72], [-85, 70], [-78, 62], [-64, 58], [-56, 50], [-66, 44], [-71, 41], [-76, 35], [-80, 31], [-80, 25], [-82, 27], [-85, 30], [-90, 29], [-97, 27], [-97, 20], [-91, 19], [-87, 21], [-88, 16], [-83, 10], [-78, 8], [-80, 7], [-86, 11], [-92, 14], [-105, 20], [-110, 24], [-112, 29], [-117, 32], [-120, 34], [-124, 40], [-124, 48], [-132, 55], [-140, 59], [-152, 60], [-165, 60]],
    greenland: [[-55, 60], [-42, 60], [-22, 70], [-20, 80], [-40, 83], [-62, 82], [-70, 77], [-56, 70]],
    samerica: [[-80, 10], [-72, 12], [-62, 10], [-52, 5], [-50, 0], [-35, -5], [-39, -13], [-41, -22], [-48, -26], [-53, -33], [-58, -35], [-65, -41], [-68, -52], [-74, -50], [-73, -40], [-71, -30], [-70, -18], [-76, -14], [-81, -5], [-80, 0], [-78, 7]],
    eurasia: [[-9, 37], [-9, 43], [-2, 44], [-4, 48], [2, 51], [8, 54], [10, 58], [5, 62], [14, 68], [25, 71], [45, 68], [70, 73], [100, 77], [140, 72], [178, 68], [178, 63], [160, 60], [156, 51], [142, 54], [140, 47], [131, 43], [129, 35], [126, 37], [122, 31], [120, 24], [110, 20], [108, 12], [105, 9], [100, 13], [100, 6], [103, 1], [98, 8], [98, 16], [94, 19], [92, 22], [88, 22], [80, 15], [77, 8], [73, 18], [70, 22], [66, 25], [57, 26], [59, 22], [52, 16], [44, 12], [42, 16], [35, 28], [34, 32], [36, 36], [27, 37], [24, 38], [22, 37], [19, 42], [13, 45], [16, 40], [16, 38], [12, 42], [8, 44], [3, 43], [0, 39], [-5, 36]],
    africa: [[-17, 15], [-17, 21], [-13, 28], [-6, 36], [10, 37], [11, 33], [20, 31], [32, 31], [34, 28], [39, 16], [43, 12], [51, 12], [47, 5], [40, -3], [40, -15], [35, -24], [33, -28], [27, -34], [20, -35], [18, -30], [12, -17], [13, -8], [9, -1], [9, 4], [4, 6], [-8, 4], [-13, 8]],
    australia: [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -26], [150, -37], [141, -38], [135, -35], [130, -32], [116, -35], [115, -30]],
    uk: [[-5, 50], [1, 51], [0, 53], [-2, 56], [-5, 58], [-6, 56], [-3, 54], [-5, 52]], japan: [[130, 31], [135, 34], [140, 36], [142, 40], [141, 45], [139, 40], [136, 36], [131, 34]],
    madagascar: [[44, -25], [47, -25], [50, -15], [49, -12], [44, -16]], srilanka: [[79.8, 9.8], [82, 7], [81, 5.8], [79.8, 7]], newguinea: [[131, -1], [141, -2], [150, -10], [143, -9], [138, -8]],
    antarctica: [[-180, -66], [-120, -70], [-60, -64], [-20, -72], [30, -68], [90, -66], [150, -68], [210, -70], [210, -90], [-180, -90]] };
  const COL = {namerica: 0xc9a46a, greenland: 0xdcd3bc, samerica: 0xb98d55, eurasia: 0xcfb07a, africa: 0xc49558, australia: 0xc99350, uk: 0xc98f62, japan: 0xd49a66, madagascar: 0xc8a26c, srilanka: 0xc8a26c, newguinea: 0xc7a46e, antarctica: 0xf1ece0};
  for (const k in LAND) piece(LAND[k], COL[k], .022, k);
  // the five story countries: raised higher, stronger colours. India = full official outline (Survey of India: all of J&K and Ladakh incl. Gilgit-Baltistan and Aksai Chin), user 7 Dec 2026
  const CTRY = {
    india: {pts: [[68.5, 23.4], [70, 21], [72.8, 20.5], [73, 17], [74.5, 13], [76.5, 8.5], [77.5, 8], [79.5, 10.5], [80.2, 13.5], [80.5, 16], [82.5, 17], [85, 19.5], [87, 21.5], [88.8, 22], [88.2, 24.5], [88.2, 26.3], [89.8, 26.2], [92, 25], [92.3, 24], [92.7, 22.2], [93.4, 22.6], [94.2, 23.5], [95, 26], [97, 27.5], [96.2, 29.3], [94, 29.2], [92, 27.8], [92.1, 26.9], [89.8, 26.8], [88.9, 27.3], [88.8, 28.1], [88.2, 27.9], [86, 27.4], [84, 27.4], [81, 29.8], [80.2, 30.6], [79.3, 31.0], [78.8, 31.5], [78.9, 32.4], [79.5, 32.7], [79.6, 33.3], [80.1, 33.7], [80.3, 34.6], [80.0, 35.4], [79.0, 35.9], [78.0, 35.6], [77.2, 35.9], [76.6, 36.4], [75.8, 36.8], [75.0, 37.05], [74.4, 37.05], [73.6, 36.9], [72.6, 36.8], [71.9, 36.4], [72.6, 35.7], [73.2, 35.0], [73.6, 34.5], [73.5, 33.8], [73.7, 33.1], [74.3, 32.8], [74.6, 32.5], [74.6, 31], [73.5, 29.8], [72.2, 28], [70.5, 27.5], [69.6, 26.4], [70.5, 25.2], [71, 24.3]], col: 0xd9692c, c: [78.5, 21.5]},
    brazil: {pts: [[-60, 5], [-52, 4], [-50, 0], [-35, -5], [-39, -13], [-41, -22], [-48, -26], [-53, -33], [-57, -30], [-58, -20], [-60, -16], [-65, -10], [-73, -9], [-70, -4], [-67, 1]], col: 0x76a04a, c: [-50, -10]},
    burma: {pts: [[92.5, 21], [94, 18.5], [95, 16], [98, 15.5], [98.5, 10], [99.5, 13], [100.5, 20], [98, 24], [97, 28], [94, 25]], col: 0xcf7d4f, c: [96.5, 21]},
    philippines: {pts: [[120, 18.5], [122.5, 18.5], [122.5, 14], [124.5, 12.5], [125.5, 10], [126.5, 9], [126.5, 6], [123, 6.5], [121.5, 9], [122, 11.5], [121, 14]], col: 0xd0884e, c: [122.5, 12.5]},
    indonesia: {pts: null, col: 0xcf8a52, c: [112, -1.5]} };
  const ctryMesh = {};
  for (const k in CTRY) if (CTRY[k].pts) ctryMesh[k] = piece(CTRY[k].pts, CTRY[k].col, .036, k);
  ctryMesh.indonesia = [[[95, 5.5], [98, 4], [106, -6], [104, -6], [100, -2]], [[106, -6], [115, -7], [114.5, -8.7], [106, -7.5]], [[109, 2], [112, 3], [117, 7], [119, 5], [118, 1], [116, -4], [110, -3]], [[119, 1], [125, 1.5], [121, -1], [123, -5], [120, -5.5]], [[131, -1], [135, -2.5], [140.9, -2.5], [140.9, -8], [138, -8]]]
    .map(p => piece(p, CTRY.indonesia.col, .036, 'indonesia'));
  // little printed paper name tags on the map
  const tag = (txt, lon, lat, w = .2, ry = 0, sz = 64) => { const cv = mk(512, 128), c = cv.getContext('2d'); c.fillStyle = '#f4ead2'; c.fillRect(0, 0, 512, 128); c.strokeStyle = '#6a4a2a'; c.lineWidth = 6; c.strokeRect(8, 8, 496, 112);
    c.fillStyle = '#2a1a0e'; c.font = `700 ${sz}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 256, 68);
    const m = new T.Mesh(new T.PlaneGeometry(w, w / 4), std({map: tex(cv), roughness: 1})); m.rotation.set(-Math.PI / 2, 0, ry); m.position.set(lx(lon), MAP_Y + .04, lz(lat)); m.receiveShadow = true; table.add(m); return m; };
  tag('INDIA', 76, 12.5, .15, .05); tag('BRAZIL', -48, -19, .18, -.05); tag('BURMA', 104, 24.5, .12, .1, 70); tag('PHILIPPINES', 131, 16.5, .17, -.08, 56); tag('INDONESIA', 110, -11, .17, .04, 60);
  // tokens: turned wooden discs with a printed top
  const disc = new T.CylinderGeometry(.034, .038, .02, 40), sideTok = std({color: 0x7a4a24, roughness: .45, map: tm(oak, 1, 1, .2).map});
  const mkTok = (k, code, ring) => { const cv = mk(256, 256), c = cv.getContext('2d'); const gr = c.createRadialGradient(128, 110, 10, 128, 128, 128); gr.addColorStop(0, '#f6e6c2'); gr.addColorStop(1, '#c79a5e'); c.fillStyle = gr; c.fillRect(0, 0, 256, 256);
    c.strokeStyle = '#5a3418'; c.lineWidth = 12; c.beginPath(); c.arc(128, 128, 110, 0, 7); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(128, 128, 92, 0, 7); c.stroke();
    c.fillStyle = '#3a200e'; c.font = '700 74px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(code, 128, 134);
    const top = std({map: tex(cv), roughness: .5, emissive: 0xffc070, emissiveIntensity: 0});
    const grp = new T.Group(), d = new T.Mesh(disc, [sideTok, top, sideTok]); d.position.y = .01; d.rotation.y = Math.PI / 2; d.castShadow = d.receiveShadow = true; grp.add(d);
    const [lo, la] = CTRY[k].c, base = MAP_Y + .036 + .004; grp.position.set(lx(lo), base, lz(la)); grp.userData = {top, base, disc: d, home: grp.position.clone()};
    if (ring) { const rg = new T.Group(); rg.position.y = .012; [[0x1f9a3a, 0], [0xf2c418, Math.PI]].forEach(([col, a]) => { const t = new T.Mesh(new T.TorusGeometry(.046, .007, 8, 40, Math.PI), std({color: col, roughness: .4, emissive: col, emissiveIntensity: .15}));
      t.rotation.set(-Math.PI / 2, 0, a); t.castShadow = true; rg.add(t); }); grp.add(rg); grp.userData.ring = rg; }
    table.add(grp); return grp; };
  const tokens = {india: mkTok('india', 'IND'), brazil: mkTok('brazil', 'BRA', true), burma: mkTok('burma', 'BUR'), philippines: mkTok('philippines', 'PHI'), indonesia: mkTok('indonesia', 'INA')};
  // spare tokens / pins elsewhere on the map (lived-in war-room feel)
  const pinM = std({color: 0xb3342a, roughness: .4}), pinG = new T.SphereGeometry(.011, 10, 8), stickG = new T.CylinderGeometry(.0025, .0025, .05, 6), stickM = std({color: 0xcccccc, roughness: .3, metalness: .5});
  [[-74, 40], [-0.1, 51.5], [2.3, 48.9], [12.5, 41.9], [37.6, 55.7], [139.7, 35.7], [116.4, 39.9], [31.2, 30], [-58.4, -34.6], [-43.2, -22.9], [-99, 19.4], [151.2, -33.9], [18.4, -33.9], [103.8, 1.3]].forEach(([lo, la], i) => {
    const p = new T.Group(); p.position.set(lx(lo), MAP_Y + .022, lz(la)); const s = new T.Mesh(stickG, stickM); s.position.y = .025; p.add(s); const h = new T.Mesh(pinG, i % 3 ? pinM : std({color: [0x2d5f9a, 0xe0b030][i % 2], roughness: .4})); h.position.y = .052; h.castShadow = true; p.add(h); table.add(p); });
  // little wooden ship markers on the sea lanes
  [[-35, 28, .6], [-18, -12, 2.2], [58, 6, -.5], [88, 4, .3], [62, 12, 1.4], [112, 13, -1], [-28, 48, .9], [20, -40, 2.6], [150, 15, .2], [-140, 25, 1.1]].forEach(([lo, la, ry], i) => {
    const sh = new T.Group(); sh.position.set(lx(lo), MAP_Y, lz(la)); sh.rotation.y = ry; const col = [0x8a2a1f, 0x2a3a5a, 0x5a3a1a][i % 3];
    mesh(new T.BoxGeometry(.05, .014, .018), std({color: col, roughness: .5}), 0, .007, 0, sh); mesh(new T.BoxGeometry(.02, .014, .012), std({color: 0xe8dcc0}), -.004, .021, 0, sh);
    mesh(new T.CylinderGeometry(.003, .003, .018, 6), std({color: 0x2a1a0e}), .008, .033, 0, sh); table.add(sh); });
  // red string route on the map (Bombay → Rio, dashed) is left to the animators' plane arc; a few pencil lines drawn on sea are enough
  // map-room desk clutter on the table rim (outside the map)
  const paper = (w, d, x, z, ry, txt, y = TY + .072) => { const cv = mk(256, Math.round(256 * d / w)), c = cv.getContext('2d'); c.fillStyle = '#f1e8d4'; c.fillRect(0, 0, cv.width, cv.height);
    c.fillStyle = 'rgba(40,30,20,.55)'; for (let i = 0; i < 14; i++) c.fillRect(22, 40 + i * (cv.height - 60) / 14, 120 + R(i * 3 + x) * 100, 4);
    if (txt) { c.fillStyle = '#2a1a0e'; c.font = '700 26px Georgia, serif'; c.fillText(txt, 22, 30); }
    const m = new T.Mesh(new T.PlaneGeometry(w, d), std({map: tex(cv), roughness: 1, side: T.DoubleSide})); m.rotation.set(-Math.PI / 2, 0, ry); m.position.set(x, y, z); m.receiveShadow = true; m.castShadow = true; M.add(m); return m; };
  // papers on the chairs side / over the map border
  paper(.21, .29, -2.35, 1.38, .3, 'MEMO'); paper(.21, .29, -2.2, 1.42, -.2, 'A.I.F.F.'); paper(.21, .29, 2.25, -1.38, .15, 'FIXTURES'); paper(.21, .29, 2.38, 1.36, -.4, 'CABLE');
  // brass magnifier, ruler, pencils, dividers, tea cup
  const brass = std({color: 0xc9953a, roughness: .3, metalness: .8});
  { const mg = new T.Group(); const rim = new T.Mesh(new T.TorusGeometry(.06, .007, 8, 32), brass); rim.rotation.x = -Math.PI / 2; mg.add(rim);
    const gl = new T.Mesh(new T.CircleGeometry(.058, 32), new T.MeshStandardMaterial({color: 0xdfeff5, roughness: .05, metalness: .1, transparent: true, opacity: .35})); gl.rotation.x = -Math.PI / 2; mg.add(gl);
    const hd = new T.Mesh(new T.CylinderGeometry(.011, .013, .13, 10), std({color: 0x3a1f0e, roughness: .4})); hd.rotation.z = Math.PI / 2; hd.position.x = .12; mg.add(hd);
    mg.position.set(lx(40), MAP_Y + .05, lz(-38)); mg.rotation.y = .6; mg.traverse(m => m.castShadow = true); table.add(mg); }
  { const cv = mk(512, 48), c = cv.getContext('2d'); c.fillStyle = '#e8cf8e'; c.fillRect(0, 0, 512, 48); c.fillStyle = '#2a1a0e'; for (let i = 0; i <= 60; i++) c.fillRect(i * 8.4, 0, 2, i % 10 ? (i % 5 ? 12 : 20) : 28);
    const r = mesh(new T.BoxGeometry(.5, .006, .045), std({map: tex(cv), roughness: .6}), lx(-25), MAP_Y + .03, lz(-55)); r.rotation.y = -.15; table.add(r); }
  [[0xd8b22a, -2.2, -1.32, .4], [0x2f6a3a, -2.12, -1.3, .9], [0xb03a2a, 2.3, 1.25, -.3]].forEach(([col, x, z, ry]) => { const p = mesh(new T.CylinderGeometry(.005, .005, .17, 6), std({color: col, roughness: .5}), x, TY + .08, z); p.rotation.set(0, ry, Math.PI / 2); });
  { const cup = new T.Group(); mesh(new T.CylinderGeometry(.045, .035, .07, 20), std({color: 0xf3eee2, roughness: .3}), 0, .035, 0, cup); mesh(new T.CylinderGeometry(.08, .08, .008, 24), std({color: 0xf3eee2, roughness: .3}), 0, .004, 0, cup);
    const tea = mesh(new T.CircleGeometry(.04, 20), std({color: 0x7a3e12, roughness: .2}), 0, .066, 0, cup); tea.rotation.x = -Math.PI / 2; const hd = mesh(new T.TorusGeometry(.02, .006, 6, 12), std({color: 0xf3eee2}), .05, .04, 0, cup);
    cup.position.set(2.2, TY + .07, -1.3); M.add(cup); }
  { const ash = mesh(new T.CylinderGeometry(.07, .06, .03, 18), std({color: 0x5a4a3a, roughness: .3, metalness: .4}), -2.25, TY + .085, -1.32); }

  /* ---------- props in WD.P.map: paper plane + printed ticket (hidden-ready) ---------- */
  const planeG = new T.BufferGeometry(); { const n = [0, 0, .09], L = [-.05, .004, -.05], Rr = [.05, .004, -.05], c0 = [0, 0, -.05], k = [0, -.022, -.05], c1 = [0, -.003, .03];
    planeG.setAttribute('position', new T.Float32BufferAttribute([...n, ...c0, ...L, ...n, ...Rr, ...c0, ...n, ...c0, ...k, ...c1, ...k, ...c0].flat(), 3)); planeG.computeVertexNormals(); }
  const pPlane = new T.Group(); { const pm = new T.Mesh(planeG, new T.MeshStandardMaterial({color: 0xf6f1e4, roughness: .9, side: T.DoubleSide})); pm.castShadow = true; pPlane.add(pm); pPlane.visible = false; pPlane.position.set(lx(73), MAP_Y + .15, lz(19)); M.add(pPlane); }
  const ticket = new T.Group(); { const cv = mk(768, 352), c = cv.getContext('2d'); c.fillStyle = '#efe3c4'; c.fillRect(0, 0, 768, 352);
    for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(120,80,40,${R(i) * .06})`; c.fillRect(R(i * 3) * 768, R(i * 5) * 352, 4, 4); }
    c.strokeStyle = '#1f6a3a'; c.lineWidth = 10; c.strokeRect(14, 14, 740, 324); c.strokeStyle = '#c99a1e'; c.lineWidth = 4; c.strokeRect(30, 30, 708, 292);
    c.setLineDash([10, 8]); c.strokeStyle = '#6a4a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(560, 30); c.lineTo(560, 322); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#1d3a24'; c.textAlign = 'center'; c.font = '700 30px Georgia, serif'; c.fillText('IV  WORLD  CUP', 295, 82); c.font = '700 64px Georgia, serif'; c.fillText('BRAZIL  1950', 295, 158);
    c.fillStyle = '#7a2a1a'; c.font = '700 36px Georgia, serif'; c.fillText('ENTRY:  INDIA', 295, 220); c.fillStyle = '#3a2a1a'; c.font = 'italic 24px Georgia, serif'; c.fillText('Group 3  ·  qualified', 295, 270);
    c.save(); c.translate(660, 176); c.rotate(-Math.PI / 2); c.fillStyle = '#3a2a1a'; c.font = '700 28px Georgia, serif'; c.fillText('No. 0003', 0, 0); c.restore();
    c.fillStyle = '#1f9a3a'; c.beginPath(); c.arc(660, 260, 30, 0, 7); c.fill(); c.fillStyle = '#f2c418'; c.beginPath(); c.arc(660, 260, 18, 0, 7); c.fill();
    const tk = new T.Mesh(new T.PlaneGeometry(.26, .12), std({map: tex(cv), roughness: .9, side: T.DoubleSide})); tk.rotation.x = -Math.PI / 2; tk.castShadow = tk.receiveShadow = true; ticket.add(tk);
    ticket.visible = false; ticket.position.set(lx(-50), MAP_Y + .06, lz(-30)); M.add(ticket); }

  /* ---------- lamp over the table: warm pool of light ---------- */
  const lamp = new T.Group(); lamp.position.set(0, 2.6, 0); M.add(lamp);
  { const shade = new T.Mesh(new T.CylinderGeometry(.12, .55, .32, 28, 1, true), std({color: 0x24502e, roughness: .45, side: T.DoubleSide})); shade.castShadow = false; lamp.add(shade);
    const inner = new T.Mesh(new T.CylinderGeometry(.115, .54, .31, 28, 1, true), new T.MeshBasicMaterial({color: 0xffe6b0, side: T.BackSide})); lamp.add(inner);
    const bulb = new T.Mesh(new T.SphereGeometry(.07, 16, 12), new T.MeshBasicMaterial({color: 0xfff2d0})); bulb.position.y = -.08; bulb.material.toneMapped = false; bulb.material.color.multiplyScalar(4); lamp.add(bulb);
    const rod = new T.Mesh(new T.CylinderGeometry(.008, .008, 2.0, 6), std({color: 0x1a1a1a})); rod.position.y = 1.15; lamp.add(rod);
    const sp = new T.SpotLight(0xffc98a, 10, 9, .9, .6, 1.6); sp.position.set(0, -.05, 0); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -.0006; sp.shadow.radius = 4; lamp.add(sp);
    const tgt = new T.Object3D(); tgt.position.set(0, -2.6, 0); lamp.add(tgt); sp.target = tgt; lamp.userData.light = sp;
    const fill = new T.PointLight(0xffb070, 2.2, 7, 1.8); fill.position.set(0, -.2, 0); lamp.add(fill); }
  // wall sconces: warm glow on the back and right walls (fills the wide shot)
  [[-1.9, 2.9, Z0 + .2, 0], [3.0, 2.9, Z0 + .2, 0], [RW / 2 - .2, 2.9, 1.0, -Math.PI / 2]].forEach(([x, y, z, ry]) => { const sc = new T.Group(); sc.position.set(x, y, z); sc.rotation.y = ry; M.add(sc);
    mesh(new T.BoxGeometry(.1, .18, .04), brass, 0, -.05, 0, sc); const sh = mesh(new T.CylinderGeometry(.07, .12, .16, 16, 1, true), new T.MeshBasicMaterial({color: 0xffd9a0, side: T.DoubleSide}), 0, .06, .12, sc); sh.material.color.multiplyScalar(1.6);
    const l = new T.PointLight(0xffb870, 3.6, 5, 1.6); l.position.set(0, .05, .3); sc.add(l); });
  /* ---------- walls: shelves with books, wall maps, clock, window, cabinets ---------- */
  const bookCv = mk(64, 256); { const c = bookCv.getContext('2d'); c.fillStyle = '#ffffff'; c.fillRect(0, 0, 64, 256); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(0, 30, 64, 10); c.fillRect(0, 210, 64, 10);
    c.fillStyle = 'rgba(255,220,140,.7)'; c.fillRect(0, 44, 64, 4); c.fillRect(0, 204, 64, 4); c.fillRect(14, 90, 36, 40); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(0, 0, 6, 256); }
  const bookTex = tex(bookCv), bookCols = [0x7a2a22, 0x2a4a6a, 0x3a5a2a, 0x8a6a2a, 0x5a2a4a, 0x2a2a2a, 0xa0522d, 0x6a5a3a, 0x9a3a2a, 0x2f5f5a];
  const shelfRow = (x0, w, y, z, ry, seed, par = M) => { const sg = new T.Group(); sg.position.set(x0, y, z); sg.rotation.y = ry; par.add(sg);
    mesh(new T.BoxGeometry(w, .04, .3), tm(oak, w, .3, .8), 0, 0, 0, sg); [-w / 2 + .05, w / 2 - .05].forEach(x => mesh(new T.BoxGeometry(.03, .12, .25), std({color: 0x2a1a0e}), x, -.07, -.02, sg));
    let x = -w / 2 + .04; let i = 0; while (x < w / 2 - .08) { const r1 = R(seed * 97 + i), bw = .035 + r1 * .045, bh = .2 + R(seed * 31 + i * 3) * .14;
      if (R(seed * 13 + i * 7) < .09) { x += .1; i++; continue; }                                                                   // gaps
      const lean = R(seed + i * 11) < .08 ? .25 : 0; const b = mesh(new T.BoxGeometry(bw, bh, .2 + R(i) * .05), std({color: bookCols[Math.floor(R(seed * 7 + i * 5) * bookCols.length)], map: bookTex, roughness: .8}), x + bw / 2, .02 + bh / 2, 0, sg); b.rotation.z = -lean;
      x += bw + .004 + lean * .1; i++; } return sg; };
  // back wall: two shelf units (left) + big framed wall map (centre) + window (right)
  for (let k = 0; k < 4; k++) { shelfRow(-3.3, 2.0, 1.45 + k * .52, Z0 + .26, 0, 10 + k); }
  for (let k = 0; k < 3; k++) { shelfRow(-RW / 2 + .26, 2.6, 1.6 + k * .55, -1.9, Math.PI / 2, 40 + k); }                     // left wall shelves
  [[-3.3, Z0 + .34]].forEach(([x, z]) => { for (let k = 0; k < 6; k++) mesh(new T.BoxGeometry(.24, .16, .2), std({color: [0x8a6a3a, 0xc9b48a, 0x5a4a3a][k % 3], roughness: .9}), x - .8 + k * .32, 1.25, z - .05); });   // archive boxes on the wainscot ledge
  const frame = (w, h, x, y, z, ry, draw) => { const fg = new T.Group(); fg.position.set(x, y, z); fg.rotation.y = ry; M.add(fg);
    mesh(new T.BoxGeometry(w + .12, h + .12, .05), std({color: 0x3a2412, roughness: .5}), 0, 0, 0, fg);
    const cv = mk(Math.round(512 * w / h), 512), c = cv.getContext('2d'); draw(c, cv.width, cv.height); const p = new T.Mesh(new T.PlaneGeometry(w, h), std({map: tex(cv), roughness: .9})); p.position.z = .03; fg.add(p); return fg; };
  frame(2.0, 1.25, .5, 2.55, Z0 + .13, 0, (c, w, h) => { c.fillStyle = '#e8d6a8'; c.fillRect(0, 0, w, h); c.fillStyle = '#7fa3b0'; c.fillRect(20, 50, w - 40, h - 70);
    c.fillStyle = '#d6b47a'; [[.1, .2, .22, .35], [.2, .55, .1, .3], [.45, .2, .3, .3], [.47, .45, .1, .35], [.75, .62, .1, .12]].forEach(([a, b, cw, ch]) => { c.beginPath(); c.ellipse(20 + (w - 40) * (a + cw / 2), 50 + (h - 70) * (b + ch / 2), (w - 40) * cw / 2, (h - 70) * ch / 2, .3, 0, 7); c.fill(); });
    c.strokeStyle = '#a3342a'; c.lineWidth = 4; c.setLineDash([12, 8]); c.beginPath(); c.moveTo(w * .62, h * .48); c.quadraticCurveTo(w * .45, h * .25, w * .3, h * .7); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#3a2412'; c.font = '700 36px Georgia, serif'; c.textAlign = 'center'; c.fillText('SHIPPING  &  AIR  ROUTES  —  1950', w / 2, 38); });
  frame(.62, .85, 2.0, 1.9, Z0 + .13, 0, (c, w, h) => { c.fillStyle = '#efe4c8'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f3a5a'; c.fillRect(0, 0, w, 110); c.fillStyle = '#f2e6c8'; c.font = '700 54px Georgia, serif'; c.textAlign = 'center'; c.fillText('JUNE', w / 2, 70);
    c.fillStyle = '#2a1a0e'; c.font = '700 40px Georgia, serif'; c.fillText('1950', w / 2, 160); c.font = '24px Georgia, serif'; for (let i = 0; i < 30; i++) c.fillText(String(i + 1), 40 + (i % 7) * ((w - 60) / 7), 210 + Math.floor(i / 7) * 52); });
  frame(.55, .75, -1.25, 2.65, Z0 + .13, 0, (c, w, h) => { c.fillStyle = '#d9c39a'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a1a0e'; c.font = '700 34px Georgia, serif'; c.textAlign = 'center'; c.fillText('NOTICE', w / 2, 60);
    for (let i = 0; i < 12; i++) c.fillRect(40, 100 + i * 32, w - 80 - R(i) * 120, 6); });
  // pinned board on the right wall with cards and string
  frame(2.0, 1.1, RW / 2 - .13, 2.35, -.9, -Math.PI / 2, (c, w, h) => { c.fillStyle = '#a77a4a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2000; i++) { c.fillStyle = `rgba(${R(i) > .5 ? '200,160,110' : '80,50,25'},.3)`; c.fillRect(R(i * 3) * w, R(i * 5) * h, 3, 3); }
    const cards = []; for (let i = 0; i < 9; i++) { const x = 40 + (i % 5) * (w - 120) / 4.4 + R(i) * 30, y = 40 + Math.floor(i / 5) * 230 + R(i * 3) * 40; cards.push([x + 70, y + 10]); c.save(); c.translate(x, y); c.rotate((R(i * 7) - .5) * .15);
      c.fillStyle = i % 3 ? '#f2e8d2' : '#efe0a0'; c.fillRect(0, 0, 150, 190); c.fillStyle = '#2a1a0e'; c.font = '700 22px Georgia, serif'; c.fillText(['INDIA', 'BRAZIL', 'BURMA', 'ITALY', 'URUGUAY', 'SWEDEN', 'PARAGUAY', 'MEXICO', 'U.S.A.'][i], 12, 34);
      for (let j = 0; j < 7; j++) c.fillRect(12, 56 + j * 18, 90 + R(i + j) * 30, 4); c.restore(); }
    c.strokeStyle = '#b3241a'; c.lineWidth = 3; c.beginPath(); cards.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); cards.forEach(([x, y]) => { c.fillStyle = '#c0302a'; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); }); });
  // window on the left wall, warm daylight outside + a faint light shaft
  { const wx = -RW / 2 + .02, wz = 1.6; put(M, 'window_1', {h: 2.0, at: [wx + .06, 1.1, wz], ry: Math.PI / 2});
    const cv = mk(256, 384), c = cv.getContext('2d'); const gr = c.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#9cc6ea'); gr.addColorStop(.6, '#f3e2b8'); gr.addColorStop(1, '#e9c98a'); c.fillStyle = gr; c.fillRect(0, 0, 256, 384);
    c.fillStyle = '#c9a77a'; for (let i = 0; i < 5; i++) c.fillRect(i * 55, 230 - R(i) * 60, 48, 200); c.fillStyle = '#6f8a4a'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(R(i * 9) * 256, 300, 40, 0, 7); c.fill(); }
    const sky = new T.Mesh(new T.PlaneGeometry(1.6, 2.4), new T.MeshBasicMaterial({map: tex(cv), toneMapped: false, fog: false})); sky.position.set(wx - .25, 2.1, wz); sky.rotation.y = Math.PI / 2; sky.material.color.setScalar(1.15); M.add(sky);
    const shaft = new T.Mesh(new T.BoxGeometry(3.6, 1.6, 1.1), new T.MeshBasicMaterial({color: 0xffd9a0, transparent: true, opacity: .045, depthWrite: false, blending: T.AdditiveBlending, fog: false}));
    shaft.position.set(wx + 1.7, 1.4, wz); shaft.rotation.z = -.55; M.add(shaft);
    const wl = new T.PointLight(0xffd9a8, 4, 5, 1.6); wl.position.set(wx + .6, 2.0, wz); M.add(wl); }
  put(M, 'pendulum_clock_1', {h: .85, at: [-RW / 2 + .14, 2.1, -.3], ry: Math.PI / 2});
  put(M, 'wall_clock_1', {h: .45, at: [2.0, 2.65, Z0 + .14]});
  put(M, 'door_2', {h: 2.3, at: [RW / 2 - .06, 0, 2.6], ry: -Math.PI / 2});
  // filing cabinets, crates, side desk with typewriter + globe, chairs
  for (let i = 0; i < 3; i++) put(M, 'filing_cabinet_1', {h: 1.3, at: [RW / 2 - .35, 0, -3.5 + i * .5], ry: -Math.PI / 2});
  for (let i = 0; i < 3; i++) put(M, 'filing_cabinet_1', {h: 1.3, at: [1.3 + i * .5, 0, Z0 + .35]});
  [[1.3, 1.36], [1.8, 1.4]].forEach(([x, y], i) => { paper(.3, .22, x, Z0 + .35, R(i) * .4, i ? 'FILES' : 'CABLES', y); });
  put(M, 'crate_1', {h: .6, at: [-3.7, 0, 3.6], ry: .3}); put(M, 'crate_1', {h: .55, at: [-3.0, 0, 4.1], ry: -.2}); put(M, 'crate_1', {h: .45, at: [-3.55, .6, 3.65], ry: .9});
  put(M, 'crates_1', {h: .7, at: [3.8, 0, -1.9], ry: .1});
  const sideDesk = put(M, 'table_1', {w: 1.8, at: [-3.6, 0, -.2], ry: Math.PI / 2});
  { const sdb = new T.Box3().setFromObject(sideDesk), dy = sdb.max.y; put(M, 'typewriter_2', {h: .22, at: [-3.55, dy, -.5], ry: Math.PI / 2 + .2}); put(M, 'globe_1', {h: .5, at: [-3.6, dy, .45]});
    put(M, 'desk_lamp_2', {h: .5, at: [-3.75, dy, -.95], ry: 1.2}); paper(.21, .29, -3.4, .05, .5, 'TELEGRAM', dy + .005); paper(.21, .29, -3.45, .1, .2, '', dy + .01); }
  put(M, 'globe_1', {h: 1.1, at: [3.4, 0, 1.3], ry: .5});                                                                // big floor globe
  // chairs around the table
  [[-1.5, -1.95, 0], [0, -1.95, 0], [1.5, -1.95, 0], [-1.3, 1.95, Math.PI], [1.3, 1.95, Math.PI], [-2.95, 0, Math.PI / 2], [2.95, .2, -Math.PI / 2]].forEach(([x, z, ry], i) => put(M, 'chair_2', {h: .98, at: [x, 0, z], ry: ry + (R(i) - .5) * .3}));
  // stacks of files / books on the floor near walls
  for (let i = 0; i < 4; i++) { const sx = [-1.9, 3.9, -4.1, 2.6][i], sz = [Z0 + .45, .9, -3.2, Z0 + .5][i]; for (let j = 0; j < 4 + (i % 3); j++) mesh(new T.BoxGeometry(.34 - R(i * 9 + j) * .06, .06, .26), std({color: bookCols[(i * 3 + j) % bookCols.length], map: bookTex}), sx + (R(i + j) - .5) * .04, .03 + j * .062, sz).rotation.y = (R(i * 5 + j) - .5) * .4; }

  const at = (lon, lat, up = 0) => new T.Vector3(lx(lon), MAP_Y + .04 + up, 300 + lz(lat));
  WD.P.map = {table, tokens, ticket, plane: pPlane, lamp, at, Y: MAP_Y, lx, lz, ctry: ctryMesh};
}};
