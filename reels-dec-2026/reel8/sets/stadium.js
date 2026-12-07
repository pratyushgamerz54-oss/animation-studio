/* reel 8 set file: stadium (owned by its set agent)
   SETS.london   [600,0,0]  London 1948 Olympic football, rain, overcast (shots 9-11)
   SETS.helsinki [900,0,0]  Helsinki 1952, bright summer, pines, white tower (shot 16)
   SETS.locker   [1200,0,0] 1950s changing room, box of boots (shot 17)
   All positions below (and of the exposed puppets/props) are LOCAL to the set group: world = SETS.x.at + local.
   Pitch (london/helsinki): length along X (-35..35), width along Z (-23..23); main stand behind z=-27, camera side +z.
   APIs:
     WD.P.london   = {ind[5], fra[4], ball, scoreboard, setScore(a,na,b,nb), tick(t), banner, puddles}
     WD.P.helsinki = {ind[5], yug[4], ball, scoreboard, setScore(a,na,b,nb), tick(t), tower}
     WD.P.locker   = {box:{root,lid}, boots[], players[2], bench} */
(() => {
  const T = THREE;
  const std = (col, o = {}) => new T.MeshStandardMaterial(Object.assign({color: col, roughness: .9}, o));
  const mesh = (par, geo, mat, x, y, z, o = {}) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = o.cast ?? true; m.receiveShadow = true;
    if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; par.add(m); return m; };
  const flatPlane = (par, w, d, mat, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; par.add(m); return m; };
  const ctex = cv => { const t = G3.canvasTex(cv); t.anisotropy = 8; return t; };
  const rep = (t, rx, ry) => { const c = t.clone(); c.wrapS = c.wrapT = T.RepeatWrapping; c.repeat.set(rx, ry); c.needsUpdate = true; return c; };
  const FONT = '"Arial Black", "DejaVu Sans", "Helvetica", sans-serif', SERIF = '"DejaVu Serif", Georgia, serif';

  /* ---------- painted textures ---------- */
  function concreteTex(c1 = '#9c9a92', c2 = '#7b7a74', n = 512) { const cv = mk(n, n), g = cv.getContext('2d'); g.fillStyle = c1; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 260; i++) { g.globalAlpha = .05 + hash(i) * .12; g.fillStyle = hash(i * 3) > .5 ? c2 : '#ffffff'; g.beginPath(); g.arc(hash(i * 5) * n, hash(i * 7) * n, 4 + hash(i * 9) * 34, 0, 7); g.fill(); }
    g.globalAlpha = .35; g.strokeStyle = '#4d4b46'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(0, k * n / 4 + 1); g.lineTo(n, k * n / 4 + 1); g.stroke(); g.beginPath(); g.moveTo(k * n / 4 + 1, 0); g.lineTo(k * n / 4 + 1, n); g.stroke(); }
    g.globalAlpha = .18; g.fillStyle = '#3b3630'; for (let i = 0; i < 26; i++) { const x = hash(i * 13) * n; g.fillRect(x, hash(i * 17) * n * .5, 2 + hash(i) * 5, 30 + hash(i * 2) * n * .5); }   // damp streaks
    g.globalAlpha = 1; const t = ctex(cv); t.wrapS = t.wrapT = T.RepeatWrapping; return t; }
  function stripesTex(c1, c2, o = {}) { const n = 1024, cv = mk(n, n / 2), g = cv.getContext('2d'), k = o.k ?? 14;
    for (let i = 0; i < k; i++) { g.fillStyle = i % 2 ? c1 : c2; g.fillRect(i * n / k, 0, n / k + 1, n / 2); }
    for (let i = 0; i < 2600; i++) { g.globalAlpha = .06 + hash(i) * .1; g.fillStyle = hash(i * 3) > .5 ? '#ffffff' : '#000000'; g.beginPath(); g.arc(hash(i * 5) * n, hash(i * 7) * n / 2, 1 + hash(i * 9) * 7, 0, 7); g.fill(); }
    if (o.mud) { for (let i = 0; i < 70; i++) { const cx = (o.mud === 'centre' ? .5 + (hash(i * 3) - .5) * .5 : hash(i * 3)) * n, cy = (.5 + (hash(i * 5) - .5) * .8) * n / 2, r = 8 + hash(i * 7) * 50;
        const rg = g.createRadialGradient(cx, cy, 0, cx, cy, r); rg.addColorStop(0, 'rgba(70,52,34,.75)'); rg.addColorStop(1, 'rgba(70,52,34,0)'); g.globalAlpha = 1; g.fillStyle = rg; g.fillRect(cx - r, cy - r, 2 * r, 2 * r); }
      [[.03, .5], [.97, .5], [.5, .5]].forEach(([u, v]) => { const cx = u * n, cy = v * n / 2, rg = g.createRadialGradient(cx, cy, 0, cx, cy, 90); rg.addColorStop(0, 'rgba(78,58,38,.9)'); rg.addColorStop(1, 'rgba(78,58,38,0)'); g.fillStyle = rg; g.fillRect(cx - 90, cy - 90, 180, 180); }); }
    g.globalAlpha = 1; return ctex(cv); }
  function trackTex() { const n = 512, cv = mk(n, n), g = cv.getContext('2d'); g.fillStyle = '#a0553a'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 6000; i++) { g.fillStyle = hash(i) > .5 ? 'rgba(255,220,190,.16)' : 'rgba(60,20,10,.2)'; g.fillRect(hash(i * 3) * n, hash(i * 7) * n, 2, 2); }
    const t = ctex(cv); t.wrapS = t.wrapT = T.RepeatWrapping; return t; }
  function boardTex(text, bg, fg, w = 1024, h = 160, o = {}) { const cv = mk(w, h), g = cv.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
    for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, i * h / 6, w, 2); }
    g.fillStyle = fg; g.font = `${o.weight || 900} ${o.size || Math.round(h * .5)}px ${o.font || FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4, w * .92);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(40,30,20,${.05 + hash(i * 3) * .12})`; g.beginPath(); g.arc(hash(i * 5) * w, hash(i * 7) * h, 3 + hash(i) * 16, 0, 7); g.fill(); }
    return ctex(cv); }
  function skyEquirect(top, bot, n = 512) { const cv = mk(n * 2, n), g = cv.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, n); gr.addColorStop(0, top); gr.addColorStop(.5, bot); gr.addColorStop(1, '#3a3c40'); g.fillStyle = gr; g.fillRect(0, 0, n * 2, n);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${.06 + hash(i) * .1})`; g.beginPath(); g.ellipse(hash(i * 3) * n * 2, n * (.1 + hash(i * 5) * .35), 40 + hash(i * 7) * 120, 12 + hash(i * 9) * 30, 0, 0, 7); g.fill(); }
    const t = G3.canvasTex(cv); t.mapping = T.EquirectangularReflectionMapping; return t; }

  /* ---------- instanced helper: list of {p:[x,y,z], s:[sx,sy,sz] | k, c:'#hex', ry} ---------- */
  function instanced(par, geo, mat, L, o = {}) { if (!L.length) return null; const m = new T.InstancedMesh(geo, mat, L.length), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3(), v = new T.Vector3(), c = new T.Color();
    L.forEach((it, i) => { e.set(it.rx || 0, it.ry || 0, it.rz || 0); q.setFromEuler(e); const k = it.s || [it.k ?? 1, it.k ?? 1, it.k ?? 1]; s.set(k[0], k[1], k[2]); v.set(...it.p); M.compose(v, q, s); m.setMatrixAt(i, M); if (it.c) m.setColorAt(i, c.set(it.c)); });
    m.castShadow = o.cast ?? false; m.receiveShadow = true; par.add(m); return m; }
  /* steel members: list of [[x0,y0,z0],[x1,y1,z1], thickness] -> one instanced mesh of boxes */
  function beams(par, segs, mat) { const m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mat, segs.length), M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(), s = new T.Vector3();
    segs.forEach(([p0, p1, r], i) => { a.set(...p0); b.set(...p1); d.subVectors(b, a); const len = d.length(); q.setFromUnitVectors(up, d.normalize()); s.set(r, len, r); M.compose(a.clone().add(b).multiplyScalar(.5), q, s); m.setMatrixAt(i, M); });
    m.castShadow = true; m.receiveShadow = true; par.add(m); return m; }
  /* a flat truss girder from p0 to p1 (top chord), depth dy below, n bays: top+bottom chords, verticals and diagonals */
  function truss(segs, p0, p1, dy, n, r = .08) { const L_ = (t, y) => [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t - y, p0[2] + (p1[2] - p0[2]) * t];
    segs.push([L_(0, 0), L_(1, 0), r * 1.4], [L_(0, dy), L_(1, dy), r * 1.4]);
    for (let i = 0; i <= n; i++) { segs.push([L_(i / n, 0), L_(i / n, dy), r]); if (i < n) segs.push([L_(i / n, i % 2 ? 0 : dy), L_((i + 1) / n, i % 2 ? dy : 0), r]); } }
  const pick = (arr, i) => arr[Math.floor(hash(i) * arr.length) % arr.length];

  /* ---------- crowd: people seated/standing at points; London adds umbrellas ---------- */
  const G = {body: new T.CylinderGeometry(.17, .25, .78, 8), head: new T.SphereGeometry(.17, 10, 8), crown: new T.CylinderGeometry(.13, .15, .13, 10), brim: new T.CylinderGeometry(.27, .27, .025, 14),
    canopy: (() => { const c = new T.ConeGeometry(.66, .34, 8, 1, true); return c; })(), stick: new T.CylinderGeometry(.014, .014, .7, 5), cap: new T.CylinderGeometry(.16, .17, .07, 10)};
  function crowd(par, seats, o) { const B = [], H = [], C = [], R = [], U = [], S = [], seed = o.seed || 0;
    seats.forEach(([x, y, z], i) => { const j = i * 1.37 + seed, h = .9 + hash(j * 3) * .2, lean = (hash(j * 5) - .5) * .12;
      B.push({p: [x, y + .39 * h, z], s: [1, h, 1], rz: lean, c: pick(o.coats, j * 7)});
      H.push({p: [x + lean * -.4, y + .92 * h, z], c: pick(o.skins, j * 11)});
      const um = hash(j * 13) < (o.umb || 0), hat = !um && hash(j * 17) < (o.hats || 0);
      if (hat) { const hc = pick(o.hatCols, j * 19); C.push({p: [x, y + 1.08 * h, z], c: hc}); R.push({p: [x, y + 1.02 * h, z], c: hc}); }
      if (um) { const ry = hash(j * 23) * 6, tilt = (hash(j * 29) - .5) * .35; U.push({p: [x + tilt * -.6, y + 1.62 * h, z + .05], rz: tilt, ry, c: pick(o.umbCols, j * 31)}); S.push({p: [x, y + 1.25 * h, z + .05], rz: tilt * .8}); } });
    const out = {};
    out.body = instanced(par, G.body, std(0xffffff, {roughness: .95}), B);
    out.head = instanced(par, G.head, std(0xffffff, {roughness: .8}), H);
    out.crown = instanced(par, G.crown, std(0xffffff), C); instanced(par, G.brim, std(0xffffff), R);
    out.umb = instanced(par, G.canopy, std(0xffffff, {roughness: .3, side: T.DoubleSide, flatShading: true}), U, {cast: true});
    instanced(par, G.stick, std('#2a2420', {roughness: .5}), S);
    return out; }

  /* ---------- a terraced stand along local X, front at z=0, rising toward -z ---------- */
  function stand(par, o) { const S = new T.Group(); S.position.set(o.at[0], 0, o.at[1]); S.rotation.y = o.ry || 0; par.add(S);
    const L = o.L, rows = o.rows ?? 12, d = o.d ?? .9, h = o.h ?? .45, base = o.base ?? 1.3, X = CINE.TEX, tm = CINE.texMat;
    const conc = concreteTex(o.c1, o.c2), brick = X.brick(o.b1 || '#8a4a38', o.b2 || '#9d5a45', o.mortar || '#c9bba4', 512, 8, 4);
    mesh(S, new T.BoxGeometry(L, base, .35), tm(o.frontTex === 'brick' ? brick : conc, L, base, 2.5), 0, base / 2, -.17);   // front wall
    const nose = std(o.nose || '#5f5a52', {roughness: .7}), seatsCol = o.bench ? std(o.bench, {roughness: .8}) : null, plank = X.planks(o.p1 || '#6b4a2e', o.p2 || '#7d5838');
    const seats = [];
    for (let i = 0; i < rows; i++) { const top = base + (i + 1) * h, z0 = -.35 - i * d;
      mesh(S, new T.BoxGeometry(L, top, d), tm(conc, L, top, 2.2), 0, top / 2, z0 - d / 2, {cast: i === rows - 1});
      mesh(S, new T.BoxGeometry(L, .06, .1), nose, 0, top - .02, z0 - .05, {cast: false});
      if (seatsCol) mesh(S, new T.BoxGeometry(L, .1, .34), tm(plank, L, .34, 1.2), 0, top + .3, z0 - d * .62, {cast: false});
      if (i % 4 === 3) mesh(S, new T.BoxGeometry(.06, .9, .06), nose, -L / 2 + 1, top + .45, z0 - .1);
      for (let x = -L / 2 + .45; x < L / 2 - .3; x += o.sp ?? .62) { const k = i * 731 + Math.round(x * 10) + (o.seed || 0); if (hash(k * .37) < (o.empty ?? .1)) continue;
        if (o.aisle && Math.abs(((x + L / 2) % o.aisle) - o.aisle / 2) < .5) continue;
        seats.push([x + (hash(k) - .5) * .18, top + (seatsCol ? .2 : 0), z0 - d * .5 + (hash(k * 3) - .5) * .12]); } }
    if (o.aisle) { const stepM = tm(conc, 1, 1, 1, {col: 0xd8d4cc}), hr = [];
      for (let x = -L / 2 + o.aisle / 2; x < L / 2; x += o.aisle) { for (let i = 0; i < rows; i++) { const top = base + (i + 1) * h, z0 = -.35 - i * d; mesh(S, new T.BoxGeometry(1.0, h / 2, d / 2), stepM, x, top + h / 4 - .001, z0 - d * .25 - .001, {cast: false});
          mesh(S, new T.BoxGeometry(1.02, .03, .06), nose, x, top + h / 2, z0 - .03, {cast: false}); }
        const y0 = base + h + .9, y1 = base + rows * h + .9; hr.push([[x + .55, y0, -.5], [x + .55, y1, -.35 - (rows - 1) * d], .045]); for (let i = 0; i < rows; i += 2) hr.push([[x + .55, base + (i + 1) * h, -.5 - i * d], [x + .55, base + (i + 1) * h + .9, -.5 - i * d], .04]); }
      beams(S, hr, std(o.rail || '#2f3a33', {roughness: .5, metalness: .4})); }
    // entrances (vomitories) at the back of the terrace: dark doorways with concrete frames
    if (o.vom) for (let x = -L / 2 + o.aisle / 2; x < L / 2; x += o.aisle) { const top = base + rows * h, zb = -.35 - rows * d;
      mesh(S, new T.BoxGeometry(2.2, 2.3, .1), std('#141210', {roughness: 1}), x, top + 1.15, zb + .02, {cast: false});
      mesh(S, new T.BoxGeometry(2.7, .35, .3), std(o.cap || '#d8d2c4'), x, top + 2.45, zb + .1); [-1.22, 1.22].forEach(dx => mesh(S, new T.BoxGeometry(.25, 2.3, .3), std(o.cap || '#d8d2c4'), x + dx, top + 1.15, zb + .1)); }

    // railings on the front wall
    const rail = std(o.rail || '#2f3a33', {roughness: .5, metalness: .4}); mesh(S, new T.BoxGeometry(L, .05, .05), rail, 0, base + .95, -.2, {cast: false});
    for (let x = -L / 2; x <= L / 2; x += 2) mesh(S, new T.BoxGeometry(.05, .95, .05), rail, x, base + .47, -.2, {cast: false});
    const backZ = -.35 - rows * d, topY = base + rows * h;
    mesh(S, new T.BoxGeometry(L + .6, o.backH ?? 3.4, .5), tm(brick, L, o.backH ?? 3.4, 2.2), 0, topY + (o.backH ?? 3.4) / 2, backZ - .25);
    mesh(S, new T.BoxGeometry(L + .8, .25, .7), std(o.cap || '#d8d2c4'), 0, topY + (o.backH ?? 3.4) + .1, backZ - .25);
    [-1, 1].forEach(s => mesh(S, new T.BoxGeometry(.5, topY + 3.4, rows * d + .8), tm(brick, rows * d, topY + 3.4, 2.2), s * (L / 2 + .25), (topY + 3.4) / 2, backZ / 2 - .1));   // end walls
    if (o.roof) { const rh = topY + 4.6, deep = rows * d + 2.6, z0r = backZ - .3, z1r = z0r + deep, slope = .07;   // roof rises a little toward the pitch
      const roofTex = (() => { const cv = mk(256, 256), g2 = cv.getContext('2d'); g2.fillStyle = o.r1 || '#5a5853'; g2.fillRect(0, 0, 256, 256); for (let i = 0; i < 16; i++) { g2.fillStyle = i % 2 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.16)'; g2.fillRect(i * 16, 0, 8, 256); }
        for (let i = 0; i < 30; i++) { g2.fillStyle = `rgba(${hash(i) > .5 ? '120,70,40' : '30,30,30'},${.05 + hash(i * 3) * .12})`; g2.fillRect(hash(i * 5) * 256, hash(i * 7) * 256, 4 + hash(i) * 30, 10 + hash(i * 2) * 80); }
        const t = ctex(cv); t.wrapS = t.wrapT = T.RepeatWrapping; return t; })();
      const rm = new T.MeshStandardMaterial({map: rep(roofTex, L / 4, deep / 4), roughness: .6, metalness: .3, color: o.roofCol ?? 0xdedede, side: T.DoubleSide});
      const yF = rh + deep * Math.tan(slope);   // front edge higher (roof tilts up toward the pitch)
      const roof = new T.Mesh(new T.PlaneGeometry(L + 1.5, deep / Math.cos(slope)), rm); roof.rotation.x = -Math.PI / 2 - slope; roof.position.set(0, (rh + yF) / 2 + .05, (z0r + z1r) / 2); roof.castShadow = true; roof.receiveShadow = true; S.add(roof);
      mesh(S, new T.BoxGeometry(L + 1.6, .7, .14), std(o.fascia || '#e8e2d2', {roughness: .7}), 0, yF - .2, z1r + .05, {cast: false});   // fascia board
      const segs = [], stl = std(o.pillar || '#2d3a34', {roughness: .45, metalness: .5});
      truss(segs, [-L / 2 - .7, yF - .55, z1r - .1], [L / 2 + .7, yF - .55, z1r - .1], 1.1, Math.round(L / 1.6), .07);   // front girder
      const colZ = z1r - 2.4 * d - .3;
      for (let x = -L / 2 + 1; x <= L / 2 - .5; x += 7.5) { segs.push([[x, 0, colZ], [x, rh + (colZ - z0r) / deep * (yF - rh) - .1, colZ], .26]);   // column
        truss(segs, [x, rh + .0, z0r + .2], [x, yF - .02, z1r - .1], .9, 10, .06);                     // rafter truss back -> front
        segs.push([[x, rh - 1.2, z0r + .2], [x, rh, z0r + .2], .18]);
        segs.push([[x, rh + (colZ - z0r) / deep * (yF - rh) - 1.3, colZ], [x - 1.2, rh + (colZ - z0r) / deep * (yF - rh) - .2, colZ], .08], [[x, rh + (colZ - z0r) / deep * (yF - rh) - 1.3, colZ], [x + 1.2, rh + (colZ - z0r) / deep * (yF - rh) - .2, colZ], .08]); }   // knee braces
      for (let k = 1; k < 4; k++) { const zz = z0r + deep * k / 4, yy = rh + (yF - rh) * k / 4 - .05; segs.push([[-L / 2, yy, zz], [L / 2, yy, zz], .1]); }   // purlins
      beams(S, segs, stl); S.userData.roofY = yF; }
    S.userData.topY = topY; S.userData.backZ = backZ;
    if (o.crowd) S.userData.crowd = crowd(S, seats, o.crowd);
    return S; }

  /* ---------- players' tunnel in a stand front (local to par): dark mouth, concrete frame, canopy, sign ---------- */
  function tunnel(par, x, z, label, o = {}) { const G_ = new T.Group(); G_.position.set(x, 0, z); par.add(G_); const conc = CINE.texMat(concreteTex(o.c1 || '#a9a69e', o.c2 || '#8a877f'), 5, 3, 2);
    mesh(G_, new T.BoxGeometry(3.4, 2.6, .2), std('#0d0c0b', {roughness: 1}), 0, 1.3, -.05, {cast: false});
    [-1.95, 1.95].forEach(dx => mesh(G_, new T.BoxGeometry(.5, 3.0, 2.2), conc, dx, 1.5, 1.05));                   // side walls (walk-out)
    mesh(G_, new T.BoxGeometry(4.4, .3, 2.4), conc, 0, 3.15, 1.05);                                              // canopy roof
        const cv = mk(512, 96), g2 = cv.getContext('2d'); g2.fillStyle = '#efe6cf'; g2.fillRect(0, 0, 512, 96); g2.fillStyle = '#1d2a4a'; g2.font = `900 54px ${FONT}`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(label, 256, 52, 480);
    mesh(G_, new T.PlaneGeometry(2.6, .48), new T.MeshStandardMaterial({map: ctex(cv), roughness: .7}), 0, 2.72, 2.27, {cast: false});
    mesh(G_, new T.BoxGeometry(3.4, .06, 2.2), std('#4a4640', {roughness: .5}), 0, .03, 1.05, {cast: false});    // wet concrete floor
    return G_; }

  /* ---------- pitch: striped grass, lines, goals, corner flags ---------- */
  function pitch(par, o) { const P = new T.Group(); par.add(P);
    const sur = new T.Mesh(new T.PlaneGeometry(320, 320), new T.MeshStandardMaterial({map: rep(o.surround, 60, 60), roughness: 1, color: o.surCol || 0xffffff})); sur.rotation.x = -Math.PI / 2; sur.position.y = -.02; sur.receiveShadow = true; P.add(sur);
    const pm = new T.MeshStandardMaterial({map: o.grass, roughness: o.wet ? .55 : .95, color: o.tint || 0xffffff}); flatPlane(P, 76, 52, pm, 0, 0, 0);
    const lm = new T.MeshStandardMaterial({color: o.line || 0xf1eee4, roughness: .8}), Y = .015;
    const ln = (w, d, x, z) => flatPlane(P, w, d, lm, x, Y, z);
    ln(70, .12, 0, -23); ln(70, .12, 0, 23); ln(.12, 46, -35, 0); ln(.12, 46, 35, 0); ln(.12, 46, 0, 0);
    [-1, 1].forEach(s => { ln(.12, 20, s * 18.5, 0); ln(16.5, .12, s * 26.75, -10); ln(16.5, .12, s * 26.75, 10); ln(.12, 9, s * 29.5, 0); ln(5.5, .12, s * 32.25, -4.5); ln(5.5, .12, s * 32.25, 4.5);
      const sp = new T.Mesh(new T.CircleGeometry(.18, 12), lm); sp.rotation.x = -Math.PI / 2; sp.position.set(s * 24, Y, 0); P.add(sp); });
    const cc = new T.Mesh(new T.RingGeometry(9.1, 9.22, 64), lm); cc.rotation.x = -Math.PI / 2; cc.position.y = Y; P.add(cc);
    const cs = new T.Mesh(new T.CircleGeometry(.2, 12), lm); cs.rotation.x = -Math.PI / 2; cs.position.y = Y; P.add(cs);
    put(P, 'goal_1', {h: 2.44, at: [-35.6, 0, 0], ry: Math.PI / 2}); put(P, 'goal_1', {h: 2.44, at: [35.6, 0, 0], ry: -Math.PI / 2});
    [[-35, -23], [35, -23], [-35, 23], [35, 23]].forEach(([x, z]) => put(P, 'corner_flag_1', {h: 1.5, at: [x, 0, z]}));
    if (o.grassBlades) { const gb = CINE.grass(o.grassBlades, 68, 44, {col: o.bladeCol, tip: o.bladeTip}); gb.scale.set(.5, o.bladeH ?? .3, .5); gb.position.set(0, 0, 4); P.add(gb); }
    return P; }

  /* ---------- advertising boards round the pitch ---------- */
  function boards(par, list, z, x0, x1, ry = 0, gap = null) { const n = list.length; for (let i = 0, x = x0; x < x1; i++, x += 6) { const [tx, bg, fg] = list[i % n]; if (gap != null && x < gap + 2.5 && x + 6 > gap - 2.5) continue;
    const m = mesh(par, new T.BoxGeometry(5.8, .9, .08), [std('#5a4630'), std('#5a4630'), std('#5a4630'), std('#5a4630'), new T.MeshStandardMaterial({map: boardTex(tx, bg, fg, 1024, 160), roughness: .7}), std('#5a4630')], x + 2.9, .55, z, {ry});
    [-2.5, 2.5].forEach(dx => mesh(par, new T.BoxGeometry(.08, .55, .08), std('#3d2e1f'), x + 2.9 + dx, .27, z - .06)); } }

  /* ---------- painted scoreboard (canvas face). draw(g,w,h,a,na,b,nb) ---------- */
  function scoreboard(par, o) { const S = new T.Group(); S.position.set(...o.at); S.rotation.y = o.ry || 0; par.add(S);
    const W_ = o.w, H_ = o.h, cv = mk(1024, Math.round(1024 * H_ / W_)), g = cv.getContext('2d'), tex = ctex(cv);
    const frame = o.wood ? CINE.texMat(CINE.TEX.planks('#5e3d22', '#6e4a2b'), W_ + .6, H_ + .6, 1.2) : std(o.frameCol || '#20262a', {roughness: .6});
    mesh(S, new T.BoxGeometry(W_ + .6, H_ + .6, .35), frame, 0, o.y + H_ / 2, -.05);
    const face = mesh(S, new T.PlaneGeometry(W_, H_), new T.MeshStandardMaterial({map: tex, roughness: .8, emissive: o.glow ? 0xffffff : 0x000000, emissiveMap: o.glow ? tex : null, emissiveIntensity: o.glow || 0}), 0, o.y + H_ / 2, .13, {cast: false});
    [-W_ / 2 + .4, W_ / 2 - .4].forEach(x => mesh(S, new T.BoxGeometry(.3, o.y + .1, .3), frame, x, (o.y + .1) / 2, -.1));
    if (o.wood) { mesh(S, new T.BoxGeometry(W_ + 1.2, .18, .7), frame, 0, o.y + H_ + .38, 0); mesh(S, new T.BoxGeometry(W_ * .9, .1, .5), std('#4a3a2a'), 0, o.y - .2, .3);   // roof + walk plank
      [[-1.2, 'crates_1']].forEach(([dx, n]) => put(S, n, {h: .7, at: [dx, 0, .6]})); }
    const api = {root: S, face, set(a, na, b, nb) { g.clearRect(0, 0, cv.width, cv.height); o.draw(g, cv.width, cv.height, a, na, b, nb); tex.needsUpdate = true; }};
    return api; }
  const drawWoodBoard = (g, w, h, a, na, b, nb) => { g.fillStyle = '#1f2a22'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.12)'; g.fillRect(0, i * h / 9, w, h / 9); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, i * h / 9, w, 3); }
    g.fillStyle = '#e9dfc6'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = `700 ${h * .12}px ${SERIF}`; g.fillText('OLYMPIC GAMES  ·  LONDON 1948', w / 2, h * .13);
    g.fillRect(w * .05, h * .23, w * .9, 4);
    [[a, na, .45], [b, nb, .76]].forEach(([nm, sc, y]) => { g.textAlign = 'left'; g.fillStyle = '#f1e8d2'; g.font = `900 ${h * .2}px ${FONT}`; g.fillText(nm, w * .07, h * y, w * .6);
      g.fillStyle = '#e8e0cc'; g.fillRect(w * .76, h * (y - .13), w * .17, h * .26); g.fillStyle = '#16130f'; g.textAlign = 'center'; g.font = `900 ${h * .22}px ${FONT}`; g.fillText(String(sc), w * .845, h * y + 4); });
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(90,70,50,${.05 + hash(i * 3) * .1})`; g.beginPath(); g.arc(hash(i * 5) * w, hash(i * 7) * h, 3 + hash(i) * 20, 0, 7); g.fill(); }   // weathering
    g.fillStyle = 'rgba(200,210,220,.10)'; for (let i = 0; i < 30; i++) g.fillRect(hash(i * 11) * w, 0, 2, h * (.3 + hash(i) * .7));   // wet streaks
  };
  const drawModernBoard = (g, w, h, a, na, b, nb) => { g.fillStyle = '#123247'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e8e2cf'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = '#f3ecd6'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = `700 ${h * .1}px ${SERIF}`; g.fillText('XV OLYMPIA  ·  HELSINKI 1952', w / 2, h * .14);
    [[a, na, .42], [b, nb, .72]].forEach(([nm, sc, y]) => { g.textAlign = 'left'; g.fillStyle = '#f6f0dc'; g.font = `900 ${h * .17}px ${FONT}`; g.fillText(nm, w * .06, h * y, w * .62);
      g.fillStyle = '#ffd34a'; g.textAlign = 'right'; g.font = `900 ${h * .24}px ${FONT}`; g.fillText(String(sc), w * .93, h * y + 4); });
    g.fillStyle = 'rgba(255,255,255,.05)'; for (let x = 0; x < w; x += 12) g.fillRect(x, 0, 1, h); };

  /* ---------- flags (plain colours) ---------- */
  function flag(par, x, z, y0, col, h = 6, ry = 0) { mesh(par, new T.CylinderGeometry(.05, .07, h, 6), std('#e9e6dd', {roughness: .5}), x, y0 + h / 2, z);
    const geo = new T.PlaneGeometry(1.8, 1.1, 8, 1); geo.translate(.9, 0, 0); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 2.4) * .14 * p.getX(i) / 1.8);
    geo.computeVertexNormals(); const f = mesh(par, geo, std(col, {side: T.DoubleSide, roughness: .8}), x + .05, y0 + h - .6, z, {ry}); return f; }

  /* ---------- puppets ---------- */
  const indKit = (i, o = {}) => PUPPET.make(Object.assign({skin: ['#a8714c', '#8d5a3b', '#b98157', '#9a6644', '#87563a'][i % 5], top: '#f3f0e8', style: 'jersey', number: [5, 9, 7, 11, 4][i % 5], collar: '#1e2a52', numCol: '#1e2a52', shorts: '#1f2b55', sleeve: '#f3f0e8', shortSleeve: true, feet: 'bare',
    hair: '#16100c', mustache: i === 0 || i === 3, hairStyle: ['short', 'side', 'curly', 'short', 'side'][i % 5], armband: i === 0}, o));

  /* ================= LONDON 1948 ================= */
  SETS.london = {at: [600, 0, 0], assets: ['bleachers_1', 'goal_1', 'corner_flag_1', 'ball_vintage_1', 'crates_1', 'bench_1', 'town_house_1', 'town_house_2', 'tree_poplar_1', 'tree_poplar_2', 'tree_round_2', 'tree_fruit_1', 'street_lamp_1', 'turnstile_1', 'fence_iron_1', 'umbrella_1'],
    env: {sun: [-14, 26, 18], int: 1.4, col: 0xc9d6e8, hemi: 1.45, fog: 0x7d8893, near: 30, far: 135, area: 40},
    build(g) { const O = new T.Group(); O.position.set(...SETS.london.at); g.add(O); const X = CINE.TEX, tm = CINE.texMat;
      // own overcast sky (covers the shared blue dome)
      const scv = mk(1024, 512), sg = scv.getContext('2d'), gr = sg.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#5d6570'); gr.addColorStop(.42, '#8d96a0'); gr.addColorStop(.5, '#a3abb2'); gr.addColorStop(1, '#a3abb2'); sg.fillStyle = gr; sg.fillRect(0, 0, 1024, 512);
      for (let i = 0; i < 70; i++) { const x = hash(i * 3) * 1024, y = 40 + hash(i * 5) * 210, r = 30 + hash(i * 7) * 90, rg = sg.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, `rgba(${hash(i) > .5 ? '200,206,212' : '70,76,86'},.35)`); rg.addColorStop(1, 'rgba(0,0,0,0)'); sg.fillStyle = rg; sg.fillRect(x - r, y - r, 2 * r, 2 * r); }
      const sky = new T.Mesh(new T.SphereGeometry(330, 32, 16), new T.MeshBasicMaterial({map: G3.canvasTex(scv), side: T.BackSide, fog: false, depthWrite: false})); sky.renderOrder = -1; O.add(sky);
      // pitch: dark wet grass with mud
      pitch(O, {surround: CINE.noiseTex('#3f4a34', '#4d4a3a'), grass: stripesTex('#4d6e36', '#557a3c', {mud: 'centre'}), wet: true, tint: 0xd8e0d8, line: 0xdedbd0, grassBlades: 130000, bladeCol: 0x405f2c, bladeTip: 0x6f8f48, bladeH: .14});
      // cinder surround ring (dark wet) between pitch and stands
      const cin = new T.MeshStandardMaterial({map: rep(CINE.noiseTex('#4a4440', '#5d5650', 256, 900, .5), 30, 6), roughness: .45}); [[0, -25.5, 90, 4], [0, 25.5, 90, 4]].forEach(([x, z, w, d]) => flatPlane(O, w, d, cin, x, .005, z));
      // puddles: shiny, reflect the grey sky
      const env = skyEquirect('#b9c2cb', '#8f99a3'), pud = new T.MeshStandardMaterial({color: 0x56616c, roughness: .03, metalness: .7, envMap: env, envMapIntensity: .75, transparent: true, opacity: .85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2});
      const puddles = []; for (let i = 0; i < 26; i++) { const r = .35 + hash(i * 3) * 1.1, m = new T.Mesh(new T.CircleGeometry(r, 20), pud); m.rotation.x = -Math.PI / 2; m.scale.set(1, .45 + hash(i * 5) * .4, 1); m.rotation.z = hash(i) * 3;
        m.position.set((hash(i * 7) - .5) * (i < 14 ? 22 : 64), .02, (hash(i * 11) - .5) * (i < 14 ? 16 : 40)); O.add(m); puddles.push(m); }
      // stands: far main stand with roof + near stand + code terraces, wooden bleachers at the ends
      const coats = ['#3b3a3f', '#5a4b3c', '#2e3540', '#6b6156', '#4a4f58', '#7a5a3a', '#8a8172', '#283040', '#b9ad96', '#6e3b32', '#44523f'];
      const cw = {coats, skins: ['#e6bf9c', '#d9a982', '#c99a78', '#efcaa8'], hatCols: ['#2b2622', '#4a3f35', '#3a3f48', '#5d5448'], hats: .5, umb: .5,
        umbCols: ['#1d1d22', '#1d1d22', '#26262c', '#c23a2e', '#2f62b0', '#e8b52b', '#3f8a4a', '#8a3f7e', '#d8d2c4', '#d9692a', '#c23a2e', '#2f62b0']};
      const far = stand(O, {at: [0, -27.4], L: 92, rows: 14, roof: true, vom: true, crowd: Object.assign({seed: 1}, cw), c1: '#8d8b84', c2: '#6e6c66', aisle: 15, fascia: '#ddd6c4'});
      stand(O, {at: [0, 27.4], ry: Math.PI, L: 92, rows: 10, vom: true, crowd: Object.assign({seed: 2}, cw), c1: '#8d8b84', c2: '#6e6c66', aisle: 15});
      [-1, 1].forEach(s => { stand(O, {at: [s * 41, 0], ry: -s * Math.PI / 2, L: 44, rows: 9, crowd: Object.assign({seed: 3 + s}, cw), c1: '#86847d', c2: '#6a6862', base: 1.1}); });
      // wooden bleachers in the corners (temporary seating) with people on them
      [[-38, -24, Math.PI / 4], [38, -24, -Math.PI / 4], [-38, 24, 3 * Math.PI / 4], [38, 24, -3 * Math.PI / 4]].forEach(([x, z, ry], k) => { const b = put(O, 'bleachers_1', {w: 10, at: [x, 0, z], ry});
        const bb = new T.Box3().setFromObject(b), hgt = bb.max.y, seats = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 13; c++) { if (hash(k * 100 + r * 13 + c) < .2) continue;
          const lx = -4.2 + c * .7, lz = 1.5 - r * .62, ly = .55 + r * (hgt - .9) / 6; const v = new T.Vector3(lx, ly, lz).applyAxisAngle(new T.Vector3(0, 1, 0), ry); seats.push([x + v.x, v.y, z + v.z]); }
        crowd(O, seats, Object.assign({seed: 9 + k}, cw)); });
      const tun = tunnel(O, -12, -27.28, 'PLAYERS');
      // banner on the main stand front wall
      const bcv = mk(2048, 220), bg = bcv.getContext('2d'); bg.fillStyle = '#efe6cf'; bg.fillRect(0, 0, 2048, 220); bg.fillStyle = 'rgba(120,100,70,.18)'; for (let i = 0; i < 18; i++) bg.fillRect(i * 2048 / 18, 0, 3, 220);
      bg.fillStyle = '#a32a22'; bg.fillRect(0, 0, 2048, 16); bg.fillRect(0, 204, 2048, 16);
      bg.font = `900 128px ${FONT}`; bg.textAlign = 'center'; bg.textBaseline = 'middle'; bg.fillStyle = '#1d2a4a'; bg.fillText("IT'S FOOTBALL, NOT BOOTBALL", 1024, 114, 1960);
      for (let i = 0; i < 50; i++) { bg.fillStyle = `rgba(90,80,70,${.04 + hash(i * 3) * .1})`; bg.fillRect(hash(i * 5) * 2048, 0, 6 + hash(i) * 30, 220 * hash(i * 7)); }
      const bgeo = new T.PlaneGeometry(15, 1.6, 20, 2), bp = bgeo.attributes.position; for (let i = 0; i < bp.count; i++) bp.setZ(i, Math.sin(bp.getX(i) * .9) * .06 - (Math.abs(bp.getY(i)) < .1 ? .0 : 0));
      const banner = mesh(O, bgeo, new T.MeshStandardMaterial({map: ctex(bcv), roughness: .75, side: T.DoubleSide}), 8, 2.25, -27.15, {cast: false});
      [-7.5, 7.5].forEach(dx => mesh(O, new T.CylinderGeometry(.04, .04, 2.3, 6), std('#3a2c20'), 8 + dx, 2.0, -27.1));
      // advertising boards
      boards(O, [['XIV OLYMPIAD · LONDON 1948', '#e8dcc0', '#7a2420'], ['FOOTBALL TOURNAMENT', '#1f3d2e', '#efe6cf'], ['PROGRAMME 6d', '#a6362a', '#f4ecd8'], ['HOT TEA · 2d', '#efe6cf', '#203050'], ['WEMBLEY · ILFORD · TOOTING', '#203050', '#efe6cf']], -24.2, -34, 34, 0, -12);
      // scoreboard (wooden, hand-painted)
      const sb = scoreboard(O, {at: [-22, 0, -24.9], w: 6.4, h: 3.2, y: 2.4, wood: true, draw: drawWoodBoard}); sb.set('FRANCE', 2, 'INDIA', 1);
      // town beyond the stands (fog)
      for (let i = 0; i < 16; i++) put(O, i % 2 ? 'town_house_1' : 'town_house_2', {h: 14 + hash(i) * 6, at: [-80 + i * 10.5, 0, -78 - hash(i * 3) * 12], ry: (hash(i * 5) - .5) * .4});
      const lt = ['tree_round_2', 'tree_fruit_1', 'tree_poplar_2', 'tree_round_2', 'tree_poplar_1', 'tree_round_2'];
      for (let r = 0; r < 3; r++) for (let i = 0; i < 34; i++) { const k = r * 100 + i; put(O, lt[k % lt.length], {h: 13 + r * 3 + hash(k) * 6, at: [-72 + i * 4.4 + hash(k * 3) * 3, 0, -45 - r * 6 - hash(k * 5) * 4], ry: hash(k * 7) * 6}); }
      [-1, 1].forEach(sd => { for (let r = 0; r < 3; r++) for (let i = 0; i < 16; i++) { const k = 500 + r * 50 + i + (sd > 0 ? 300 : 0); put(O, lt[k % lt.length], {h: 12 + r * 3 + hash(k) * 6, at: [sd * (52 + r * 6 + hash(k * 3) * 3), 0, -34 + i * 4.4 + hash(k * 5) * 2], ry: hash(k * 7) * 6}); } });
      for (let i = 0; i < 6; i++) { mesh(O, new T.CylinderGeometry(.6, .8, 18, 10), tm(X.brick('#6d3f32', '#7d4a3a', '#a89a88', 512, 10, 4), 4, 18, 2), -55 + i * 22, 9, -66 - hash(i) * 6); }   // chimneys / factory stacks
      // corner gate: iron railings + turnstiles (crowd entrance)
      put(O, 'turnstile_1', {h: 1.15, at: [44.5, 0, -30], ry: Math.PI / 2}); put(O, 'turnstile_1', {h: 1.15, at: [44.5, 0, -33], ry: Math.PI / 2});
      [[44.2, -26], [44.2, -36.5]].forEach(([x, z]) => put(O, 'fence_iron_1', {h: 2.2, at: [x, 0, z]}));
      // flags on the roof (plain colours)
      const roofY = far.userData.roofY || 12; ['#a32a22', '#efe6cf', '#2f4f8e', '#3f7a4a', '#e2b33b', '#efe6cf', '#a32a22'].forEach((c, i) => flag(O, -36 + i * 12, -30, roofY, c, 4));
      // touchline clutter: team benches, crates, ball bags, stretcher, buckets, groundsmen
      put(O, 'bench_1', {h: .85, at: [-6, 0, -24.4]}); put(O, 'bench_1', {h: .85, at: [6, 0, -24.4]});
      put(O, 'crates_1', {h: .7, at: [-9.5, 0, -24.6], ry: .3}); put(O, 'crates_1', {h: .7, at: [11, 0, -24.4], ry: -.4});
      [[-3, -24.2], [3.4, -24.4], [13, -24.3]].forEach(([x, z]) => { mesh(O, new T.CylinderGeometry(.22, .18, .4, 12, 1, true), std('#7c8a92', {roughness: .35, metalness: .6, side: T.DoubleSide}), x, .2, z); });
      // reserve players / officials sitting by the benches (puppets in coats)
      const off = [0, 1, 2].map(i => { const p = PUPPET.make({skin: ['#e2b48f', '#a8714c', '#d9a982'][i], style: 'coat', top: ['#3b3a3f', '#5a4b3c', '#2e3540'][i], pants: '#2b2a2e', feet: 'shoes', hair: '#2a1d14', hat: ['trilby', '', 'cap'][i], hatCol: '#2b2622'}); p.root.position.set([-7.5, -5, 7.5][i], 0, -24.9); p.root.scale.setScalar(.95); O.add(p.root); p.pose({face: 'neutral'}); return p; });
      // a few detailed open umbrellas over those officials
      const umbrella = (x, y, z, col, tilt = .15) => { const U = new T.Group(); U.position.set(x, y, z); U.rotation.z = tilt; O.add(U);
        mesh(U, new T.ConeGeometry(.75, .38, 8, 1, true), std(col, {roughness: .3, side: T.DoubleSide, flatShading: true}), 0, .19, 0);
        for (let k = 0; k < 8; k++) mesh(U, new T.CylinderGeometry(.008, .008, .82, 4), std('#222'), Math.cos(k * .785) * .37, .19, Math.sin(k * .785) * .37, {rz: Math.cos(k * .785) * 1.1, rx: -Math.sin(k * .785) * 1.1, cast: false});
        mesh(U, new T.CylinderGeometry(.015, .015, 1.0, 6), std('#2a2420'), 0, -.3, 0); mesh(U, new T.TorusGeometry(.06, .015, 6, 10, Math.PI), std('#5a3a20'), .06, -.8, 0, {rz: Math.PI}); return U; };
      [[-7.5, .2], [7.5, -.15], [-5, .1]].forEach(([x, rz]) => { const u = put(O, 'umbrella_1', {h: 1.15, at: [x + .25, 1.25, -24.95]}); u.rotation.z = rz; });
      // players
      const ind = [0, 1, 2, 3, 4].map(i => { const p = indKit(i); p.root.position.set(-2 + i * 1.3, 0, 4 + (i % 2) * .8); O.add(p.root); p.pose({face: 'determined'}); return p; });
      const fra = [0, 1, 2, 3].map(i => { const p = PUPPET.make({shortSleeve: true, hairStyle: ['side', 'short', 'curly', 'side'][i], skin: ['#f0c8a8', '#e2b48f', '#eac09c', '#d9a982'][i], top: '#2f4f9e', style: 'jersey', number: [10, 4, 8, 2][i], collar: '#f2efe6', numCol: '#f2efe6',
        shorts: '#f2efe6', sleeve: '#2f4f9e', socks: '#c0392b', feet: 'boots', hair: ['#5a3b22', '#2a1d14', '#3d2a1a', '#6b4a2a'][i]}); p.root.position.set(2 + i * 1.3, 0, -1 - (i % 2) * .8); O.add(p.root); p.pose({face: 'smug'}); return p; });
      const ball = put(O, 'ball_vintage_1', {h: .22, at: [1, 0, 2]});
      // rain: instanced thin streaks over the pitch and stands, splashes on the ground
      const N = 9000, RH = 16, drop = new T.InstancedMesh(new T.BoxGeometry(.014, .62, .014), new T.MeshBasicMaterial({color: 0xdfe8f2, transparent: true, opacity: .42, depthWrite: false, fog: true}), N);
      drop.frustumCulled = false; drop.castShadow = false; O.add(drop); const seedP = []; for (let i = 0; i < N; i++) seedP.push([(hash(i * 1.1) - .5) * 96, hash(i * 2.3) * RH, (hash(i * 3.7) - .5) * 66, 12 + hash(i * 4.1) * 4]);
      const NS = 500, spl = new T.InstancedMesh(new T.RingGeometry(.05, .085, 12), new T.MeshBasicMaterial({color: 0xe6eef6, transparent: true, opacity: .5, depthWrite: false}), NS); spl.frustumCulled = false; O.add(spl);
      const M = new T.Matrix4(), q = new T.Quaternion().setFromEuler(new T.Euler(0, 0, .12)), qs = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0)), v = new T.Vector3(), s = new T.Vector3(1, 1, 1);
      const tick = t => { for (let i = 0; i < N; i++) { const [x, y, z, sp] = seedP[i]; let yy = (y - t * sp) % RH; if (yy < 0) yy += RH; v.set(x - yy * .12, yy, z); M.compose(v, q, s); drop.setMatrixAt(i, M); } drop.instanceMatrix.needsUpdate = true;
        for (let i = 0; i < NS; i++) { const ph = (t * 1.6 + hash(i * 5.3)) % 1, k = .3 + ph * 2.2; v.set((hash(i * 7.7 + Math.floor(t * 1.6 + hash(i * 5.3))) - .5) * 30, .03, (hash(i * 9.1 + Math.floor(t * 1.6 + hash(i * 5.3))) - .5) * 20 + 3); s.set(k, k, k); M.compose(v, qs, s); spl.setMatrixAt(i, M); }
        s.set(1, 1, 1); spl.instanceMatrix.needsUpdate = true; spl.material.opacity = .45; };
      tick(0);
      WD.P.london = {root: O, ind, fra, ball, scoreboard: sb, setScore: (a, na, b, nb) => sb.set(a, na, b, nb), tick, banner, puddles, officials: off};
    }};

  /* ================= HELSINKI 1952 ================= */
  SETS.helsinki = {at: [900, 0, 0], assets: ['bleachers_1', 'goal_1', 'corner_flag_1', 'ball_vintage_1', 'tree_pine_1', 'tree_pine_2', 'tree_pine_3', 'tree_round_2', 'grandstand_1', 'crates_1', 'bench_1', 'cloud_1', 'cloud_2', 'bush_1'],
    env: {sun: [18, 30, 16], int: 3.6, col: 0xfff2dc, hemi: 1.1, fog: 0xd6e4ee, near: 70, far: 280, area: 42},
    build(g) { const O = new T.Group(); O.position.set(...SETS.helsinki.at); g.add(O); const X = CINE.TEX, tm = CINE.texMat;
      pitch(O, {surround: CINE.noiseTex('#6f9a45', '#89b353'), grass: stripesTex('#5f9a3a', '#6dab44', {k: 16}), grassBlades: 130000, bladeCol: 0x5d9a34, bladeTip: 0x9cc94e, bladeH: .16});
      // cinder running track round the pitch with lanes
      const tr = trackTex(); [[0, -27.5, 92, 7], [0, 27.5, 92, 7]].forEach(([x, z, w, d]) => flatPlane(O, w, d, new T.MeshStandardMaterial({map: rep(tr, w / 4, d / 4), roughness: 1}), x, .006, z));
      [[-42, 0, 10, 62], [42, 0, 10, 62]].forEach(([x, z, w, d]) => flatPlane(O, w, d, new T.MeshStandardMaterial({map: rep(tr, w / 4, d / 4), roughness: 1}), x, .006, z));
      const lane = std('#f2ece0'); [-1, 1].forEach(s => { for (let k = 0; k <= 6; k++) flatPlane(O, 92, .06, lane, 0, .012, s * (24.2 + k * 1.1)); });
      const coats = ['#f2efe6', '#e6d7a8', '#9bb8d8', '#d8a07a', '#ffffff', '#c9d6a0', '#e8c8c0', '#7d9bb8', '#efe2c4', '#b85a40', '#4a6a9a', '#f0d070'];
      const cw = {coats, skins: ['#f2cfb0', '#e8bf9c', '#f6d8bf', '#dcae8a'], hatCols: ['#f4efe2', '#e8dcb8', '#d8cfa8', '#4a5a6a'], hats: .35, umb: 0, umbCols: ['#fff']};
      const main = stand(O, {at: [0, -31.6], L: 96, rows: 16, roof: true, vom: true, roofCol: 0xf4f2ee, crowd: Object.assign({seed: 21}, cw), c1: '#e9e7e0', c2: '#cfcbc0', frontTex: 'conc', b1: '#e6e2d8', b2: '#d8d3c6', mortar: '#bdb6a6', bench: '#e3c770', aisle: 16, fascia: '#f6f4ee', pillar: '#e9e7e0', cap: '#f6f4ee', r1: '#dad7d0', r2: '#cfcbc2'});
      stand(O, {at: [0, 31.6], ry: Math.PI, L: 96, rows: 12, vom: true, crowd: Object.assign({seed: 22}, cw), c1: '#e9e7e0', c2: '#cfcbc0', b1: '#e6e2d8', b2: '#d8d3c6', mortar: '#bdb6a6', bench: '#e3c770', aisle: 16, cap: '#f6f4ee'});
      tunnel(O, -12, -31.48, 'PELAAJAT · PLAYERS', {c1: '#e6e3da', c2: '#cfcbc0'});
      // the temporary wooden stands at the ends (bleachers) with crowd
      // temporary steel grandstands at both ends (Helsinki 1952 had big temporary stands), crowd placed on the seat rows by ray casts
      const ray = new T.Raycaster(), dn = new T.Vector3(0, -1, 0);
      [-1, 1].forEach(sd => { const gs = put(O, 'grandstand_1', {w: 46, at: [sd * 56, 0, 0], ry: sd < 0 ? Math.PI : 0}); O.updateMatrixWorld(true);
        const bb = new T.Box3().setFromObject(gs), seats = [], wp = new T.Vector3();
        for (let x = bb.min.x + .5; x < bb.max.x - .3; x += .85) for (let z = bb.min.z + 1; z < bb.max.z - 1; z += .66) { const k = Math.round(x * 7 + z * 13); if (hash(k * .31) < .1) continue;
          ray.set(new T.Vector3(x, bb.max.y + 5, z), dn); const hits = ray.intersectObject(gs, true).filter(h => h.point.y > 1.2 && h.point.y < bb.max.y - 1.5);
          if (!hits.length) continue; const y = Math.min(...hits.map(h => h.point.y)); wp.set(x, y, z); O.worldToLocal(wp); seats.push([wp.x, wp.y, wp.z]); }
        crowd(O, seats, Object.assign({seed: 40 + sd}, cw)); });
      // the white tower (72 m in reality; here tall slender shaft with windows and a top lookout)
      const TW = new T.Group(); TW.position.set(-30, 0, -58); O.add(TW); const wall = tm(concreteTex('#f4f2ec', '#dedad0'), 4, 46, 3);
      mesh(TW, new T.BoxGeometry(4.2, 46, 4.2), wall, 0, 23, 0, {cast: true});
      const win = std('#2a3440', {roughness: .2, metalness: .3}); for (let y = 4; y < 42; y += 3) { [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach(a => { mesh(TW, new T.BoxGeometry(.5, 1.6, .1), win, Math.sin(a) * 2.12, y, Math.cos(a) * 2.12, {ry: a, cast: false}); }); }
      mesh(TW, new T.BoxGeometry(5.4, 3.2, 5.4), wall, 0, 47.6, 0); mesh(TW, new T.BoxGeometry(5.0, 1.6, 5.6), win, 0, 47.8, 0, {cast: false}); mesh(TW, new T.BoxGeometry(5.6, 1.6, 5.0), win, 0, 47.8, 0, {cast: false});
      mesh(TW, new T.BoxGeometry(6, .4, 6), std('#f6f4ee'), 0, 49.4, 0); mesh(TW, new T.CylinderGeometry(.06, .06, 6, 6), std('#ddd'), 0, 52.6, 0); flag(TW, 0, 0, 49.6, '#2f6fbe', 6);
      mesh(TW, new T.BoxGeometry(9, 6, 7), tm(concreteTex('#efede6', '#d8d4ca'), 9, 6, 3), 0, 3, 2);   // base building
      // pine forest round the stadium
      const pines = ['tree_pine_1', 'tree_pine_2', 'tree_pine_3'];
      const mix = ['tree_pine_1', 'tree_pine_2', 'tree_pine_3', 'tree_pine_1', 'tree_pine_2', 'tree_round_2'];
      [[58, 66, 120, 18], [68, 78, 140, 20], [82, 96, 150, 23], [100, 120, 150, 26]].forEach(([r0, r1, n, h0], li) => { for (let i = 0; i < n; i++) { const k = li * 1000 + i, a = i / n * 6.283 + hash(k) * .04, r = r0 + hash(k * 3) * (r1 - r0);
        put(O, mix[k % mix.length], {h: h0 + hash(k * 5) * 9, at: [Math.cos(a) * r * 1.2, 0, Math.sin(a) * r], ry: hash(k * 7) * 6}); } });
      for (let i = 0; i < 120; i++) { const a = hash(i * 7) * 6.283, r = 135 + hash(i * 9) * 45; put(O, mix[i % 5], {h: 30 + hash(i) * 12, at: [Math.cos(a) * r, 0, Math.sin(a) * r]}); }   // forest on the hills
      O.add(CINE.hills({layers: [[170, 16, '#5d8a54'], [230, 28, '#7fa08a'], [310, 46, '#a9bfc8']]}));
      for (let i = 0; i < 16; i++) { const c = CINE.cloud({seed: i + 40, s: 2.8 + hash(i) * 3, n: 7 + (i % 4)}); const a = i < 10 ? -2.9 + i * .26 : (i - 10) * 1.05; c.position.set(Math.cos(a) * 170, 40 + hash(i * 3) * 34, Math.sin(a) * 160); c.lookAt(0, c.position.y, 0); O.add(c); }
      // scoreboard (big, end of the ground, high up)
      const sb = scoreboard(O, {at: [26, 0, -27.8], w: 8, h: 3.6, y: 3.2, draw: drawModernBoard, frameCol: '#e9e7e0', glow: .25}); sb.set('YUGOSLAVIA', 10, 'INDIA', 1);
      // flags on poles along the roof and the track (plain colours)
      const fc = ['#c0392b', '#2f6fbe', '#f2c230', '#2e8b57', '#ffffff', '#e67e22', '#8e44ad', '#16a085'];
      for (let i = 0; i < 12; i++) flag(O, -44 + i * 8, -34, (main.userData.roofY || 12), fc[i % fc.length], 5);
      for (let i = 0; i < 10; i++) flag(O, -40 + i * 9, 34.5, 0, fc[(i + 3) % fc.length], 9);
      boards(O, [['XV OLYMPIA · HELSINKI 1952', '#f6f2e6', '#1f4f8e'], ['JALKAPALLO · FOOTBALL', '#1f4f8e', '#f6f2e6'], ['OHJELMA · PROGRAMME', '#e9c43b', '#1f2a3a'], ['HELSINKI 1952', '#c0392b', '#f6f2e6']], -23.9, -34, 34, 0, -12);
      put(O, 'bench_1', {h: .85, at: [-6, 0, -24.3]}); put(O, 'bench_1', {h: .85, at: [6, 0, -24.3]}); put(O, 'crates_1', {h: .7, at: [-9, 0, -24.4]});
      // players
      const ind = [0, 1, 2, 3, 4].map(i => { const p = indKit(i, {feet: 'boots', socks: '#1f2b55'}); p.root.position.set(-2 + i * 1.3, 0, 4 + (i % 2) * .8); O.add(p.root); p.pose({face: 'sad'}); return p; });
      const yug = [0, 1, 2, 3].map(i => { const p = PUPPET.make({shortSleeve: true, hairStyle: ['short', 'side', 'curly', 'short'][i], skin: ['#f0c8a8', '#e2b48f', '#eac09c', '#d9a982'][i], top: '#c0392b', style: 'jersey', number: [9, 10, 7, 11][i], collar: '#f2efe6', numCol: '#f2efe6',
        shorts: '#22346a', sleeve: '#c0392b', socks: '#c0392b', feet: 'boots', hair: ['#3a2a1a', '#2a1d14', '#5a3b22', '#1a1410'][i]}); p.root.position.set(2 + i * 1.3, 0, -1 - (i % 2) * .8); O.add(p.root); p.pose({face: 'smile'}); return p; });
      const ball = put(O, 'ball_vintage_1', {h: .22, at: [1, 0, 2]});
      WD.P.helsinki = {root: O, ind, yug, ball, scoreboard: sb, setScore: (a, na, b, nb) => sb.set(a, na, b, nb), tick: () => {}, tower: TW};
    }};

  /* ================= LOCKER ROOM 1950s ================= */
  SETS.locker = {at: [1200, 0, 0], assets: ['window_1', 'door_2', 'wall_clock_1', 'ball_vintage_1', 'crates_1', 'crate_1', 'chair_2', 'bench_2', 'coat_stand_1'],
    env: {sun: [-9, 4.2, 1.2], int: 5.5, col: 0xffe0b0, hemi: .9, fog: 0x2b2118, near: 14, far: 45, area: 7},
    build(g) { const O = new T.Group(); O.position.set(...SETS.locker.at); g.add(O); const X = CINE.TEX, tm = CINE.texMat;
      const RW = 8, RD = 7, RH = 3.4;
      const fl = new T.Mesh(new T.PlaneGeometry(RW + 4, RD + 4), tm(X.tiles('#e2d6bc', '#7a2e24', 512, 8, true), RW + 4, RD + 4, 1.6)); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; fl.material.roughness = .45; O.add(fl);
      const tilesW = X.tiles('#e9e2cc', '#2f8a78', 512, 8, false), pl = X.plaster('#e2d6b6', '#c8b48c');
      const wall = (w, x, z, ry, y0 = 0, h = RH) => { const g2 = new T.Group(); g2.position.set(x, 0, z); g2.rotation.y = ry; O.add(g2);
        const lo = Math.max(0, Math.min(1.35, y0 + h) - y0); if (lo > 0) mesh(g2, new T.BoxGeometry(w, lo, .2), tm(tilesW, w, lo, 1.2), 0, y0 + lo / 2, 0);
        const hi = h - lo; if (hi > 0) mesh(g2, new T.BoxGeometry(w, hi, .2), tm(pl, w, hi, 2.5), 0, y0 + lo + hi / 2, 0);
        if (y0 < 1.35 && y0 + h > 1.35) mesh(g2, new T.BoxGeometry(w, .08, .06), std('#2d5a4c', {roughness: .5}), 0, 1.36, .1, {cast: false}); return g2; };
      wall(RW, 0, -RD / 2, 0);                       // back wall
      wall(RD, RW / 2, 0, -Math.PI / 2);             // right wall (door)
      // left wall with a window opening (sun comes through): x = -RW/2, opening z -0.8..1.4, y 1.2..2.7
      const L0 = -RW / 2; wall(2.7, L0, -RD / 2 + 1.35, Math.PI / 2); wall(RD / 2 - 1.4, L0, 1.4 + (RD / 2 - 1.4) / 2, Math.PI / 2);
      wall(2.2, L0, .3, Math.PI / 2, 0, 1.2); wall(2.2, L0, .3, Math.PI / 2, 2.7, RH - 2.7);
      put(O, 'window_1', {h: 1.6, at: [L0, 1.15, .3], ry: Math.PI / 2});
      mesh(O, new T.BoxGeometry(.4, .06, 2.4), tm(X.planks('#7a5232', '#8a6040'), .4, 2.4, 1), L0 + .2, 1.18, .3);   // sill
      const out = new T.Mesh(new T.PlaneGeometry(2.4, 1.8), new T.MeshBasicMaterial({color: 0xfff1cc, toneMapped: false})); out.position.set(L0 - .6, 1.95, .3); out.rotation.y = Math.PI / 2; O.add(out);
      // light shaft (dusty beam) from the window
      const shaft = new T.Mesh(new T.BoxGeometry(3.2, 1.2, 1.9), new T.MeshBasicMaterial({color: 0xffe6b8, transparent: true, opacity: .06, depthWrite: false, blending: T.AdditiveBlending}));
      shaft.position.set(L0 + 1.4, 1.3, .3); shaft.rotation.z = -.5; O.add(shaft);
      const dust = []; for (let i = 0; i < 160; i++) { const u = hash(i); dust.push({p: [L0 + .3 + u * 2.5, 2.0 - u * 1.3 + (hash(i * 3) - .5) * .6, -.5 + hash(i * 5) * 1.6], k: .5 + hash(i * 7)}); };
      instanced(O, new T.SphereGeometry(.004, 4, 3), new T.MeshBasicMaterial({color: 0xfff0d0, toneMapped: false}), dust);
      mesh(O, new T.BoxGeometry(RW + .4, .2, RD + .4), tm(pl, RW, RD, 3), 0, RH + .1, 0, {cast: false});   // ceiling
      // pipes along the back wall + radiator
      const pipe = std('#6b6f6a', {roughness: .4, metalness: .6}); [2.9, 3.05].forEach(y => mesh(O, new T.CylinderGeometry(.04, .04, RW, 8), pipe, 0, y, -RD / 2 + .2, {rz: Math.PI / 2, cast: false}));
      const rad = new T.Group(); rad.position.set(L0 + .25, 0, -2.2); O.add(rad); for (let k = 0; k < 10; k++) mesh(rad, new T.BoxGeometry(.12, .7, .08), std('#d9d4c4', {roughness: .5}), 0, .5, -.45 + k * .1);
      // lockers along the back wall
      const lockTex = (n, col) => { const cv = mk(160, 480), g2 = cv.getContext('2d'); g2.fillStyle = col; g2.fillRect(0, 0, 160, 480); g2.strokeStyle = 'rgba(0,0,0,.45)'; g2.lineWidth = 4; g2.strokeRect(6, 6, 148, 468);
        g2.fillStyle = 'rgba(0,0,0,.55)'; for (let k = 0; k < 5; k++) g2.fillRect(40, 30 + k * 14, 80, 6); for (let k = 0; k < 5; k++) g2.fillRect(40, 400 + k * 12, 80, 5);
        g2.fillStyle = '#e8e0c8'; g2.fillRect(56, 110, 48, 28); g2.fillStyle = '#222'; g2.font = `700 22px ${SERIF}`; g2.textAlign = 'center'; g2.fillText(String(n), 80, 132);
        g2.fillStyle = '#b8b2a2'; g2.fillRect(126, 220, 12, 50);
        for (let k = 0; k < 30; k++) { g2.fillStyle = `rgba(${hash(k * n) > .5 ? '255,255,255' : '50,30,20'},${.06 + hash(k * 3 + n) * .15})`; g2.fillRect(hash(k * 5 + n) * 160, hash(k * 7 + n) * 480, 3 + hash(k) * 14, 2 + hash(k * 2) * 10); }
        return ctex(cv); };
      const lockers = []; for (let i = 0; i < 10; i++) { const x = -3.3 + i * .66, col = ['#3f8a74', '#37806b', '#46947c'][i % 3], body = std(col, {roughness: .55, metalness: .25});
        const Lk = new T.Group(); Lk.position.set(x, 0, -RD / 2 + .38); O.add(Lk); mesh(Lk, new T.BoxGeometry(.64, 1.95, .52), body, 0, .975 + .08, 0);
        mesh(Lk, new T.BoxGeometry(.64, .08, .52), std('#3a3a36'), 0, .04, 0);
        const open = i === 3 || i === 7, door = new T.Group(); door.position.set(-.3, 0, .27); Lk.add(door); door.rotation.y = open ? -1.9 : 0;
        mesh(door, new T.BoxGeometry(.6, 1.86, .025), [body, body, body, body, new T.MeshStandardMaterial({map: lockTex(11 + i, col), roughness: .55, metalness: .2}), body], .3, 1.06, 0);
        if (open) { mesh(Lk, new T.BoxGeometry(.56, 1.8, .02), std('#2a2a28'), 0, 1.06, .24, {cast: false}); mesh(Lk, new T.BoxGeometry(.58, .03, .46), body, 0, 1.6, .02);
          const shirt = new T.Mesh(new T.PlaneGeometry(.46, .55), new T.MeshStandardMaterial({map: jerseyTex(i), transparent: true, alphaTest: .5, side: T.DoubleSide})); shirt.position.set(0, 1.25, .1); Lk.add(shirt);
          mesh(Lk, new T.BoxGeometry(.3, .18, .25), std('#7a5232'), 0, 1.71, 0); }
        lockers.push(Lk); }
      // kit on hooks along the right wall + coat rail
      function jerseyTex(i) { const cv = mk(256, 300), g2 = cv.getContext('2d'); g2.fillStyle = '#f3f0e8'; g2.strokeStyle = '#1d1510'; g2.lineWidth = 6;
        g2.beginPath(); g2.moveTo(80, 20); g2.lineTo(20, 60); g2.lineTo(40, 120); g2.lineTo(70, 105); g2.lineTo(70, 285); g2.lineTo(186, 285); g2.lineTo(186, 105); g2.lineTo(216, 120); g2.lineTo(236, 60); g2.lineTo(176, 20); g2.quadraticCurveTo(128, 60, 80, 20); g2.closePath(); g2.fill(); g2.stroke();
        g2.fillStyle = '#1e2a52'; g2.beginPath(); g2.moveTo(80, 20); g2.quadraticCurveTo(128, 70, 176, 20); g2.quadraticCurveTo(128, 50, 80, 20); g2.fill();
        g2.font = `900 90px ${FONT}`; g2.textAlign = 'center'; g2.fillText(String([5, 9, 7, 11, 4, 2, 8, 3, 6, 10][i % 10]), 128, 210);
        g2.strokeStyle = 'rgba(29,21,16,.3)'; g2.lineWidth = 3; g2.beginPath(); g2.moveTo(100, 130); g2.quadraticCurveTo(110, 200, 95, 270); g2.stroke(); return ctex(cv); }
      const rail = std('#3c2a1c'); mesh(O, new T.BoxGeometry(.08, .1, 5.6), tm(X.planks('#6b4426', '#7a5232'), .1, 5.6, 1), RW / 2 - .14, 2.05, -.6);
      for (let i = 0; i < 7; i++) { const z = -3 + i * .82; mesh(O, new T.CylinderGeometry(.015, .015, .14, 5), rail, RW / 2 - .22, 2.0, z, {rz: Math.PI / 2});
        if (i === 2) continue; const sh = new T.Mesh(new T.PlaneGeometry(.55, .65), new T.MeshStandardMaterial({map: jerseyTex(i + 3), transparent: true, alphaTest: .5, side: T.DoubleSide}));
        sh.position.set(RW / 2 - .26, 1.62, z); sh.rotation.y = -Math.PI / 2 + (hash(i) - .5) * .3; sh.castShadow = true; O.add(sh);
        if (i % 2) mesh(O, new T.BoxGeometry(.04, .3, .34), std('#1f2b55'), RW / 2 - .3, 1.15, z); }
      put(O, 'door_2', {h: 2.3, at: [RW / 2 - .1, 0, 2.3], ry: -Math.PI / 2});
      // benches (code-built): long bench in front of lockers + centre bench
      const bench = (x, z, len, ry = 0) => { const B = new T.Group(); B.position.set(x, 0, z); B.rotation.y = ry; O.add(B); const pm = tm(X.planks('#8a5a34', '#9c6a40', 512, 4), len, .4, .8);
        mesh(B, new T.BoxGeometry(len, .07, .42), pm, 0, .46, 0); for (let k = -1; k <= 1; k++) { [-.15, .15].forEach(dz => mesh(B, new T.BoxGeometry(.07, .43, .07), std('#5a3a20'), k * (len / 2 - .2), .215, dz)); mesh(B, new T.BoxGeometry(.06, .06, .36), std('#5a3a20'), k * (len / 2 - .2), .12, 0); } return B; };
      bench(0, -2.6, 6.2); const benchC = bench(-.3, .5, 3.6);
      // towels: folded stacks + draped
      const towelTex = (c1, c2) => { const cv = mk(128, 128), g2 = cv.getContext('2d'); g2.fillStyle = c1; g2.fillRect(0, 0, 128, 128); g2.fillStyle = c2; g2.fillRect(0, 18, 128, 12); g2.fillRect(0, 98, 128, 12);
        for (let k = 0; k < 400; k++) { g2.fillStyle = `rgba(0,0,0,${hash(k) * .08})`; g2.fillRect(hash(k * 3) * 128, hash(k * 5) * 128, 2, 2); } return ctex(cv); };
      [[-2.2, -2.6, '#f2eee4', '#b23a2e'], [-2.2, -2.6, '#ece6d6', '#2f5f9e'], [2.4, -2.6, '#f2eee4', '#3f7a4a']].forEach(([x, z, c1, c2], k) => mesh(O, new T.BoxGeometry(.42, .07, .3), new T.MeshStandardMaterial({map: towelTex(c1, c2)}), x + (k === 1 ? .02 : 0), .53 + (k === 1 ? .07 : 0), z, {ry: k * .2}));
      const drape = new T.PlaneGeometry(.42, .62, 1, 10), dp = drape.attributes.position; for (let i = 0; i < dp.count; i++) { const y = dp.getY(i); if (y > .15) { dp.setZ(i, -(y - .15) * 1.0); dp.setY(i, .15 + (y - .15) * .08); } else dp.setZ(i, Math.sin((y + .31) * 9) * .015); } drape.computeVertexNormals();   // hangs over the seat edge, flap lies on the seat
      [[1.2, .5], [-1.6, .5], [.6, -2.6]].forEach(([x, z], k) => { const m = new T.Mesh(drape, new T.MeshStandardMaterial({map: towelTex(['#f2eee4', '#e9e2cf', '#f4f0e6'][k], ['#b23a2e', '#2f5f9e', '#b23a2e'][k]), side: T.DoubleSide})); m.position.set(x, .36, z + .225); m.castShadow = true; O.add(m); });
      // the box of boots (wooden crate with a hinged lid) on the centre bench
      const BX = new T.Group(); BX.position.set(-.4, .5, .5); O.add(BX); const wood = tm(X.planks('#a67a4a', '#b8895a', 512, 5), .9, .4, .5);
      mesh(BX, new T.BoxGeometry(.9, .04, .5), wood, 0, .02, 0); [[-.25], [.25]].forEach(([z]) => mesh(BX, new T.BoxGeometry(.9, .22, .03), wood, 0, .13, z)); [-.45, .45].forEach(x => mesh(BX, new T.BoxGeometry(.03, .22, .5), wood, x, .13, 0));
      const lblC = mk(256, 64), lg = lblC.getContext('2d'); lg.fillStyle = '#e8dcc0'; lg.fillRect(0, 0, 256, 64); lg.fillStyle = '#5a2a1a'; lg.font = `900 30px ${FONT}`; lg.textAlign = 'center'; lg.fillText('FOOTBALL BOOTS', 128, 42);
      const lbl = new T.Mesh(new T.PlaneGeometry(.44, .11), new T.MeshStandardMaterial({map: ctex(lblC)})); lbl.position.set(0, .13, .267); BX.add(lbl);
      const lid = new T.Group(); lid.position.set(0, .24, -.25); BX.add(lid); mesh(lid, new T.BoxGeometry(.92, .03, .52), wood, 0, 0, .26); lid.rotation.x = -1.95;
      // boots (code-built): sole + studs + leather upper + toe cap + laces
      const leather = [std('#5a341a', {roughness: .45}), std('#4a2a14', {roughness: .4}), std('#6a3e20', {roughness: .45})], soleM = std('#1c140e', {roughness: .7}), laceM = std('#efe8d8'), studM = std('#8a7a68', {roughness: .5});
      function boot(par, k, flip = 1) { const B = new T.Group(); par.add(B); const lm = leather[k % 3];
        mesh(B, new T.BoxGeometry(.3, .025, .1), soleM, 0, .02, 0); for (let s = 0; s < 6; s++) mesh(B, new T.CylinderGeometry(.012, .014, .025, 6), studM, -.11 + (s % 3) * .09, .0, (s < 3 ? -1 : 1) * .03, {cast: false});
        const up = mesh(B, new T.SphereGeometry(.5, 14, 10), lm, .02, .075, 0); up.scale.set(.3, .11, .105);
        const toe = mesh(B, new T.SphereGeometry(.5, 12, 8), lm, .1, .06, 0); toe.scale.set(.13, .085, .1);
        mesh(B, new T.CylinderGeometry(.052, .058, .08, 12), lm, -.09, .12, 0); mesh(B, new T.TorusGeometry(.05, .009, 6, 14), soleM, -.09, .16, 0, {rx: Math.PI / 2}); mesh(B, new T.CircleGeometry(.045, 12), soleM, -.09, .158, 0, {rx: -Math.PI / 2, cast: false});
        for (let l = 0; l < 4; l++) mesh(B, new T.BoxGeometry(.008, .008, .07), laceM, -.04 + l * .03, .128 - l * .01, 0, {cast: false, rz: .3});
        mesh(B, new T.BoxGeometry(.012, .012, .12), laceM, -.05, .15, .05, {rx: .9, cast: false});
        B.scale.x = flip; return B; }
      const boots = []; [[-.2, .06, -.14, 0, 0], [.2, .07, -.14, Math.PI, 0], [-.2, .12, .02, .1, 0], [.2, .13, .02, Math.PI - .1, 0], [-.17, .3, .13, -.08, Math.PI], [.2, .2, .13, Math.PI + .1, 0]].forEach(([x, y, z, ry, rx], k) => { const b = boot(BX, (k >> 1), 1); b.position.set(x, y, z); b.rotation.set(rx + (hash(k) - .5) * .3, ry, .18 + (hash(k * 3) - .5) * .2); boots.push(b); });
      [[.75, .5, .62, .05], [.78, .5, .44, -.05], [-1.0, 0, 1.5, -.6], [-.75, 0, 1.6, -.4]].forEach(([x, y, z, ry], k) => { const b = boot(O, k + 1, k % 2 ? -1 : 1); b.position.set(x, y, z); b.rotation.y = ry; boots.push(b); });
      // clutter: ball, crates, bucket, chalkboard, clock, mirror, photo, chair, kit bag, socks
      put(O, 'ball_vintage_1', {h: .22, at: [1.6, 0, 1.2]}); put(O, 'ball_vintage_1', {h: .22, at: [-3.2, 0, -1.6]});
      put(O, 'crates_1', {h: .7, at: [-3.2, 0, -2.6], ry: .4}); put(O, 'crate_1', {h: .45, at: [3.2, 0, -1.0], ry: -.3}); put(O, 'chair_2', {h: .95, at: [2.7, 0, .6], ry: -.8});
      mesh(O, new T.CylinderGeometry(.17, .14, .32, 14, 1, true), std('#8a949a', {roughness: .35, metalness: .7, side: T.DoubleSide}), 2.2, .16, -1.8); mesh(O, new T.CircleGeometry(.15, 14), std('#5a6a72', {roughness: .1, metalness: .3}), 2.2, .26, -1.8, {rx: -Math.PI / 2, cast: false});
      const cb = mk(512, 340), cg = cb.getContext('2d'); cg.fillStyle = '#1f2a24'; cg.fillRect(0, 0, 512, 340); cg.strokeStyle = 'rgba(240,236,224,.85)'; cg.lineWidth = 4; cg.strokeRect(30, 30, 452, 280); cg.beginPath(); cg.moveTo(256, 30); cg.lineTo(256, 310); cg.stroke(); cg.beginPath(); cg.arc(256, 170, 40, 0, 7); cg.stroke();
      cg.fillStyle = 'rgba(240,236,224,.9)'; [[120, 100], [120, 240], [190, 170], [330, 90], [360, 250], [420, 170]].forEach(([x, y], k) => { cg.beginPath(); if (k < 3) cg.arc(x, y, 12, 0, 7); else { cg.moveTo(x - 12, y - 12); cg.lineTo(x + 12, y + 12); cg.moveTo(x + 12, y - 12); cg.lineTo(x - 12, y + 12); } k < 3 ? cg.fill() : cg.stroke(); });
      cg.beginPath(); cg.moveTo(140, 110); cg.quadraticCurveTo(250, 60, 320, 120); cg.stroke(); cg.font = `700 26px ${SERIF}`; cg.fillText('PASS · MOVE · PASS', 150, 330);
      const board = mesh(O, new T.BoxGeometry(1.5, 1.0, .05), [std('#5a3a20'), std('#5a3a20'), std('#5a3a20'), std('#5a3a20'), new T.MeshStandardMaterial({map: ctex(cb), roughness: .9}), std('#5a3a20')], L0 + .14, 1.9, -2.3, {ry: Math.PI / 2});
      put(O, 'wall_clock_1', {h: .45, at: [1.6, 2.6, -RD / 2 + .12]});
      const ph = mk(256, 180), pg = ph.getContext('2d'); pg.fillStyle = '#d8c9a8'; pg.fillRect(0, 0, 256, 180); pg.fillStyle = '#4a3a2a'; for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) { pg.beginPath(); pg.arc(30 + c * 39, 60 + r * 55, 12, 0, 7); pg.fill(); pg.fillRect(20 + c * 39, 72 + r * 55, 20, 30); }
      pg.font = `700 16px ${SERIF}`; pg.fillText('TEAM 1951', 80, 170); mesh(O, new T.BoxGeometry(.7, .5, .04), [std('#3a2416'), std('#3a2416'), std('#3a2416'), std('#3a2416'), new T.MeshStandardMaterial({map: ctex(ph)}), std('#3a2416')], 3.0, 2.3, -RD / 2 + .13);
      mesh(O, new T.BoxGeometry(.5, .7, .03), std('#cfd8dc', {roughness: .05, metalness: .9}), 2.3, 1.7, -RD / 2 + .12);
      mesh(O, new T.CylinderGeometry(.2, .2, .7, 14), std('#5a5040', {roughness: .8}), 1.9, .2, 2.0, {rz: Math.PI / 2, ry: .4}); mesh(O, new T.TorusGeometry(.12, .02, 6, 12, Math.PI), std('#3a2a1a'), 1.9, .38, 2.0, {ry: .4});   // kit bag
      [[.5, .48, .62], [.8, .48, .48]].forEach(([x, y, z]) => mesh(O, new T.BoxGeometry(.25, .03, .07), std('#1f2b55'), x, y + .02, z, {ry: hash(x) * 2, cast: false}));
      // hanging lamp
      mesh(O, new T.CylinderGeometry(.008, .008, .8, 4), std('#222'), 0, RH - .4, .2, {cast: false}); mesh(O, new T.ConeGeometry(.25, .18, 14, 1, true), std('#2f4a3c', {side: T.DoubleSide, roughness: .4}), 0, RH - .85, .2, {cast: false});
      const bulb = new T.Mesh(new T.SphereGeometry(.06, 8, 6), new T.MeshBasicMaterial({color: 0xfff0c0, toneMapped: false})); bulb.position.set(0, RH - .95, .2); O.add(bulb);
      const pl2 = new T.PointLight(0xffd8a0, 2.2, 7, 1.6); pl2.position.set(0, RH - 1.05, .2); O.add(pl2);
      // more clutter: things on top of the lockers, bunting, fixture sheets, a coat stand, kit bags
      [[-3.0, 'crate_1', .35], [-1.4, 'crates_1', .45], [1.9, 'crate_1', .3]].forEach(([x, n, h], k) => put(O, n, {h, at: [x, 2.13, -RD / 2 + .38], ry: hash(k) * .6 - .3}));
      put(O, 'ball_vintage_1', {h: .22, at: [-.3, 2.13, -RD / 2 + .35]}); put(O, 'ball_vintage_1', {h: .22, at: [.05, 2.13, -RD / 2 + .42]}); put(O, 'ball_vintage_1', {h: .22, at: [-2.3, 2.13, -RD / 2 + .4]});
      [[.6, '#7a2e24'], [1.0, '#2f62b0'], [3.0, '#e8b52b']].forEach(([x, c]) => mesh(O, new T.BoxGeometry(.5, .18, .34), std(c, {roughness: .8}), x, 2.22, -RD / 2 + .38));   // suitcases / kit cases
      { const pts = [], cols = ['#c23a2e', '#f2eee4', '#2f62b0', '#e8b52b', '#3f8a4a']; for (let i = 0; i < 26; i++) { const x = -3.8 + i * .3, sag = Math.sin(((i % 13) / 13) * Math.PI) * .25; pts.push({p: [x, 2.95 - sag, -RD / 2 + .14], rx: 0, c: cols[i % 5], s: [1, 1, 1]}); }
        const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-.11, 0, 0, .11, 0, 0, 0, -.24, 0], 3)); tri.computeVertexNormals();
        instanced(O, tri, std(0xffffff, {side: T.DoubleSide, roughness: .8}), pts); }
      const sheet = (lines, title, bg = '#efe6cf') => { const cv = mk(256, 340), g2 = cv.getContext('2d'); g2.fillStyle = bg; g2.fillRect(0, 0, 256, 340); g2.fillStyle = '#7a2e24'; g2.font = `900 26px ${FONT}`; g2.textAlign = 'center'; g2.fillText(title, 128, 40);
        g2.fillStyle = '#2a241c'; g2.font = `600 17px ${SERIF}`; g2.textAlign = 'left'; lines.forEach((l, i) => g2.fillText(l, 22, 80 + i * 26)); g2.strokeStyle = 'rgba(0,0,0,.25)'; g2.strokeRect(8, 8, 240, 324); return ctex(cv); };
      [[-1.0, 2.55, sheet(['SAT  v  MOHUN B.', 'WED  v  EAST B.', 'SAT  v  MOHAMMEDAN', 'SUN  v  POLICE A.C.', 'TUE  v  ARYAN', 'SAT  v  KALIGHAT'], 'FIXTURES')], [3.3, 1.75, sheet(['1. NO BOOTS ON', '   THE BENCHES', '2. KIT TO BE', '   HUNG UP', '3. TRAINING 6 AM', '4. QUIET PLEASE'], 'RULES', '#e8e0c8')]].forEach(([x, y, t]) =>
        mesh(O, new T.PlaneGeometry(.5, .66), new T.MeshStandardMaterial({map: t, roughness: .9}), x, y, -RD / 2 + .11, {cast: false}));
      const pen = mk(256, 128), pq = pen.getContext('2d'); pq.fillStyle = '#c23a2e'; pq.beginPath(); pq.moveTo(0, 0); pq.lineTo(256, 64); pq.lineTo(0, 128); pq.fill(); pq.fillStyle = '#f2eee4'; pq.font = `900 30px ${FONT}`; pq.fillText('CHAMPIONS', 12, 74);
      mesh(O, new T.PlaneGeometry(1.0, .5), new T.MeshStandardMaterial({map: ctex(pen), transparent: true, alphaTest: .4, side: T.DoubleSide}), 2.4, 2.75, -RD / 2 + .12, {cast: false});
      const stand2 = put(O, 'coat_stand_1', {h: 1.95, at: [3.4, 0, .9]});
      [[0, '#3b3a3f'], [1.6, '#6e5a3a']].forEach(([a, c]) => { const cg = new T.PlaneGeometry(.46, .95, 1, 6), cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) cp.setZ(i, -Math.pow((.47 - cp.getY(i)) / .95, 2) * .12); cg.computeVertexNormals();
        mesh(O, cg, std(c, {roughness: .95, side: T.DoubleSide}), 3.4 + Math.sin(a) * .2, 1.3, .9 + Math.cos(a) * .2, {ry: a}); });
      [[-3.3, .6, '#5a5040'], [3.1, -2.2, '#3a4a5a']].forEach(([x, z, c], k) => { mesh(O, new T.CylinderGeometry(.19, .19, .65, 14), std(c, {roughness: .85}), x, .19, z, {rz: Math.PI / 2, ry: k}); mesh(O, new T.BoxGeometry(.66, .02, .06), std('#2a1d12'), x, .385, z, {ry: k, cast: false}); });
      // players
      const players = [0, 1].map(i => { const p = indKit(i === 0 ? 1 : 0, {feet: i === 0 ? 'bare' : 'boots', socks: i === 0 ? null : '#1f2b55'}); p.root.position.set(i === 0 ? -1.2 : .6, 0, i === 0 ? -.4 : -1.9); O.add(p.root); p.pose({face: i === 0 ? 'thinking' : 'proud'}); return p; });
      WD.P.locker = {root: O, box: {root: BX, lid}, boots, players, bench: benchC, lockers};
    }};
})();
