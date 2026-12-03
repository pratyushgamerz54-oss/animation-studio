/* ARCHIVE TOONS — our own stylised 3D character kit + toon-world helpers for story reels (three.js).
   Look: round head with ears + nose, oval eyes with lids, thick brows, tapered era clothes, mitten hands,
   3-step toon shading, dark-brown inverted-hull outline. Not a copy of any channel's characters.
   Also: layered depth-of-field draw (BG / subject / FG with separate blur) for focus pulls. */
'use strict';
const TOON = (() => {
  let GRAD = null;
  function grad() {
    if (GRAD) return GRAD;
    const d = new Uint8Array([96, 96, 96, 255, 178, 178, 178, 255, 255, 255, 255, 255]);
    GRAD = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); GRAD.minFilter = GRAD.magFilter = THREE.NearestFilter; GRAD.needsUpdate = true; return GRAD;
  }
  const MC = {};
  function mat(color, o = {}) {
    const key = color + JSON.stringify(o); if (!o.map && MC[key]) return MC[key];
    const m = new THREE.MeshToonMaterial({color, gradientMap: grad(), ...o}); if (!o.map) MC[key] = m; return m;
  }
  const OC = {};
  function outlineMat(w, col = 0x2b1b12) {
    const key = w + ':' + col; if (OC[key]) return OC[key];
    const m = new THREE.MeshBasicMaterial({color: col, side: THREE.BackSide});
    m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normal * ${w.toFixed(4)};`); };
    m.customProgramCacheKey = () => 'toonout' + key; OC[key] = m; return m;
  }
  /* mesh with toon material + outline child */
  function M(geo, color, o) { o = o || {};
    const m = new THREE.Mesh(geo, o.material || mat(color, o.mo || {})); m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true;
    if ((o.out ?? .018) > 0) { const ol = new THREE.Mesh(geo, outlineMat(o.out ?? .018, o.oc)); ol.castShadow = false; ol.receiveShadow = false; m.add(ol); }
    return m;
  }
  function at(obj, x, y, z, rx = 0, ry = 0, rz = 0) { obj.position.set(x, y, z); obj.rotation.set(rx, ry, rz); return obj; }
  const box = (w, h, d, c, o) => M(new THREE.BoxGeometry(w, h, d), c, o);
  const cyl = (rt, rb, h, c, o, seg = 24) => M(new THREE.CylinderGeometry(rt, rb, h, seg), c, o);
  const sph = (r, c, o, ws = 28, hs = 20) => M(new THREE.SphereGeometry(r, ws, hs), c, o);

  /* ---------- canvas textures for props (signs, papers, scoreboards) ---------- */
  function canvasPlane(w, h, px, drawFn, o = {}) {
    const c = mk(px, Math.round(px * h / w)), g = c.getContext('2d'); drawFn(g, c.width, c.height);
    const t = G3.canvasTex(c); t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.toon ? mat(0xffffff, {map: t}) : new THREE.MeshBasicMaterial({map: t, transparent: !!o.transparent, side: o.double ? THREE.DoubleSide : THREE.FrontSide}));
    m.receiveShadow = !!o.toon; m.userData.canvas = c; m.userData.tex = t; return m;
  }
  function gtext(g, s, x, y, size, col, o = {}) { g.save(); g.font = `${o.w || 800} ${size}px ${o.f || F.bold}`; g.textAlign = o.a || 'center'; g.textBaseline = 'middle'; if (o.ls) g.letterSpacing = o.ls + 'px';
    if (o.stroke) { g.lineWidth = o.sw || 8; g.strokeStyle = o.stroke; g.lineJoin = 'round'; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); g.restore(); }

  /* ---------- faces ---------- */
  const FACE = {};
  function faceCanvas(skin, expr, mouth, o = {}) {
    const key = [skin, expr, mouth, o.look || 0, o.blush || 0].join('|'); if (FACE[key]) return FACE[key];
    const c = mk(1024, 512), g = c.getContext('2d'); g.fillStyle = skin; g.fillRect(0, 0, 1024, 512);
    const cx = 256, ey = 232, ex = 58, ink = '#2b1b12', lk = (o.look || 0) * 6;
    const E = {neutral: {lid: 0, brow: 0, by: 0}, smile: {lid: .1, brow: -.1, by: -4}, laugh: {lid: .55, brow: -.15, by: -8, squint: true}, angry: {lid: .35, brow: .5, by: 8},
      shock: {lid: 0, brow: -.25, by: -18, big: true}, sad: {lid: .3, brow: -.45, by: -6}, smug: {lid: .5, brow: .15, by: 0, half: true}, worried: {lid: .15, brow: -.4, by: -10},
      sleepy: {lid: .75, brow: 0, by: 4}, thinking: {lid: .25, brow: .25, by: -6, look: 1}, proud: {lid: .3, brow: -.05, by: -4}}[expr] || {lid: 0, brow: 0, by: 0};
    for (const s of [-1, 1]) {
      const x = cx + s * ex, rx = E.big ? 34 : 28, ry = E.big ? 42 : 36;
      if (E.squint) { g.lineWidth = 10; g.strokeStyle = ink; g.lineCap = 'round'; g.beginPath(); g.arc(x, ey + 10, 24, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      else {
        g.fillStyle = '#fbf7ef'; g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.fill();
        g.fillStyle = '#2a1a10'; g.beginPath(); g.ellipse(x + lk + (E.look ? 10 : 0), ey + 4 - (E.look ? 8 : 0), E.big ? 12 : 16, E.big ? 14 : 19, 0, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(x + lk - 5, ey - 6, 5, 0, 7); g.fill();
        if (E.lid > 0) { g.save(); g.beginPath(); g.ellipse(x, ey, rx + 2, ry + 2, 0, 0, 7); g.clip(); g.fillStyle = shade(skin, -.12);
          const tilt = s * (expr === 'angry' ? -.35 : expr === 'sad' || expr === 'worried' ? .3 : 0); g.translate(x, ey - ry + ry * 2 * E.lid); g.rotate(tilt); g.fillRect(-80, -120, 160, 120); g.restore(); }
        g.lineWidth = 6; g.strokeStyle = ink; g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.stroke();
      }
      // brows
      g.save(); g.translate(x, ey - 62 + E.by); g.rotate(-s * E.brow); g.fillStyle = o.browCol || '#22160f'; g.beginPath(); g.roundRect(-34, -9, 68, 18, 9); g.fill(); g.restore();
    }
    if (o.blush || expr === 'laugh' || expr === 'proud') { g.fillStyle = 'rgba(230,90,80,.35)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 92, ey + 64, 26, 14, 0, 0, 7); g.fill(); } }
    // mouth
    const my = 352; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = ink; g.lineWidth = 9;
    const open = mouth > 0;
    if (open || expr === 'shock' || expr === 'laugh') {
      const w = expr === 'shock' ? 30 : expr === 'laugh' ? 54 : 26 + mouth * 14, h = expr === 'shock' ? 34 : expr === 'laugh' ? 34 : 10 + mouth * 22;
      g.fillStyle = '#5a1a18'; g.beginPath();
      if (expr === 'laugh') { g.moveTo(cx - w, my - 8); g.quadraticCurveTo(cx, my - 4, cx + w, my - 8); g.quadraticCurveTo(cx, my + h * 2, cx - w, my - 8); }
      else g.ellipse(cx, my, w, h, 0, 0, 7);
      g.fill(); g.stroke(); g.fillStyle = '#d4605a'; g.beginPath(); g.ellipse(cx, my + h * .45, w * .55, h * .35, 0, 0, 7); g.fill();
    } else if (expr === 'angry' || expr === 'sad' || expr === 'worried') { g.beginPath(); g.moveTo(cx - 34, my + 10); g.quadraticCurveTo(cx, my - 14, cx + 34, my + 10); g.stroke(); }
    else if (expr === 'smug') { g.beginPath(); g.moveTo(cx - 30, my + 4); g.quadraticCurveTo(cx + 10, my + 14, cx + 38, my - 10); g.stroke(); }
    else if (expr === 'thinking' || expr === 'sleepy') { g.beginPath(); g.moveTo(cx - 20, my + 2); g.lineTo(cx + 22, my); g.stroke(); }
    else { g.beginPath(); g.moveTo(cx - 36, my - 6); g.quadraticCurveTo(cx, my + 24, cx + 36, my - 6); g.stroke(); }
    if (o.mustache) { g.fillStyle = o.browCol || '#22160f'; g.beginPath(); g.ellipse(cx - 30, my - 34, 34, 13, -.15, 0, 7); g.ellipse(cx + 30, my - 34, 34, 13, .15, 0, 7); g.fill(); }
    const t = G3.canvasTex(c); t.anisotropy = 8; FACE[key] = t; return t;
  }
  function shade(hex, k) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
    const f = v => Math.round(clamp(k < 0 ? v * (1 + k) : v + (255 - v) * k, 0, 255)); return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join(''); }

  /* ---------- characters ---------- */
  function person(o = {}) {
    const skin = o.skin || '#c98d62', top = o.top || '#e8e1d2', pants = o.pants || '#3c3a44', hairC = o.hair || '#1e140e';
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    // legs (pivot at hip)
    const legs = [];
    for (const s of [-1, 1]) {
      const hip = new THREE.Group(); hip.position.set(s * .13, .56, 0); body.add(hip);
      const leg = M(new THREE.CapsuleGeometry(.085, .3, 4, 12), o.shorts ? skin : pants); leg.position.y = -.24; hip.add(leg);
      if (o.shorts) { const sh = M(new THREE.CylinderGeometry(.12, .115, .2, 16), o.shorts); sh.position.y = -.05; hip.add(sh); }
      let foot;
      if (o.feet === 'bare') { foot = M(new THREE.SphereGeometry(.1, 16, 12), skin); foot.scale.set(1, .6, 1.5);
        const band = M(new THREE.TorusGeometry(.085, .028, 8, 18), '#f2eee4', {out: .008}); band.rotation.x = Math.PI / 2; band.position.y = .05; band.scale.set(1, 1.4, 1); foot.add(band); }
      else { foot = M(new THREE.SphereGeometry(.105, 16, 12), o.feet === 'boots' ? '#1d1a17' : '#3a2618'); foot.scale.set(1, .62, 1.55); }
      foot.position.set(0, -.5, .05); hip.add(foot);
      if (o.socks) { const sk = M(new THREE.CylinderGeometry(.092, .092, .16, 14), o.socks, {out: .01}); sk.position.y = -.36; hip.add(sk); }
      legs.push(hip);
    }
    // torso
    const kurta = o.style === 'kurta' || o.style === 'coat';
    const torso = M(new THREE.CylinderGeometry(.27, kurta ? .4 : .32, kurta ? .95 : .64, 28), top); torso.position.y = kurta ? .95 : 1.06; body.add(torso);
    const chest = M(new THREE.SphereGeometry(.275, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), top); chest.position.y = kurta ? 1.42 : 1.38; body.add(chest);
    if (o.style === 'suit' || o.style === 'coat') { const tie = M(new THREE.BoxGeometry(.07, .34, .02), o.tie || '#7a2a22', {out: .006}); tie.position.set(0, 1.24, .305); tie.rotation.x = -.12; body.add(tie);
      for (const s of [-1, 1]) { const lap = M(new THREE.BoxGeometry(.12, .38, .02), shade(top, -.18), {out: .006}); lap.position.set(s * .1, 1.26, .29); lap.rotation.set(-.1, 0, s * .35); body.add(lap); } }
    if (o.belt) { const b = M(new THREE.CylinderGeometry(.325, .325, .07, 28), o.belt, {out: .008}); b.position.y = .78; body.add(b); }
    if (o.number) { const n = canvasPlane(.32, .32, 256, (g, w, h) => gtext(g, String(o.number), w / 2, h / 2 + 6, 200, o.numCol || '#fff', {stroke: 'rgba(0,0,0,.25)', sw: 6})); n.material.transparent = true; n.position.set(0, 1.1, .33); body.add(n); }
    // arms (pivot at shoulder)
    const arms = [];
    for (const s of [-1, 1]) {
      const sh = new THREE.Group(); sh.position.set(s * .33, 1.38, 0); body.add(sh);
      const arm = M(new THREE.CapsuleGeometry(.072, .34, 4, 12), o.sleeve || top); arm.position.y = -.22; sh.add(arm);
      const hand = M(new THREE.SphereGeometry(.085, 16, 12), skin); hand.position.y = -.46; sh.add(hand);
      arms.push(sh);
    }
    // head
    const head = new THREE.Group(); head.position.y = 1.86; body.add(head);
    const faceMat = new THREE.MeshToonMaterial({color: 0xffffff, gradientMap: grad(), map: faceCanvas(skin, 'neutral', 0, o)});
    const skull = M(new THREE.SphereGeometry(.4, 40, 28), null, {material: faceMat, out: .02}); head.add(skull);
    for (const s of [-1, 1]) { const ear = M(new THREE.SphereGeometry(.085, 14, 10), skin, {out: .012}); ear.scale.set(.6, 1, .9); ear.position.set(s * .39, -.02, -.02); head.add(ear); }
    const nose = M(new THREE.SphereGeometry(.06, 14, 10), shade(skin, -.06), {out: .01}); nose.position.set(0, -.06, .385); nose.scale.set(1, .9, 1.1); head.add(nose);
    if (o.hairStyle !== 'none') { const hair = M(new THREE.SphereGeometry(.415, 36, 16, 0, Math.PI * 2, 0, o.hairStyle === 'long' ? 1.7 : 1.15), hairC, {out: .018}); hair.rotation.x = -.38; hair.position.set(0, .03, -.03); head.add(hair);
      if (o.hairStyle !== 'bald') { const fr = M(new THREE.SphereGeometry(.16, 14, 10), hairC, {out: .012}); fr.scale.set(1.5, .55, .8); fr.position.set(.1, .3, .27); fr.rotation.z = -.4; head.add(fr); } }
    if (o.hat === 'cap') { const c = M(new THREE.SphereGeometry(.43, 32, 12, 0, Math.PI * 2, 0, 1.05), o.hatCol || '#2d3a52'); c.position.y = .04; c.rotation.x = -.2; head.add(c);
      const v = M(new THREE.CylinderGeometry(.26, .26, .03, 24, 1, false, 0, Math.PI), o.hatCol || '#2d3a52', {out: .01}); v.position.set(0, .2, .3); v.rotation.set(.15, Math.PI / 2, 0); v.scale.z = .9; head.add(v); }
    if (o.hat === 'gandhi') { const c = M(new THREE.BoxGeometry(.62, .16, .36), '#f4f1e8'); c.position.set(0, .4, -.02); c.rotation.x = -.2; head.add(c); }
    if (o.hat === 'trilby') { const br = M(new THREE.CylinderGeometry(.56, .56, .04, 30), o.hatCol || '#4a3d30'); br.position.y = .3; br.rotation.x = -.12; head.add(br);
      const cr = M(new THREE.CylinderGeometry(.3, .36, .3, 30), o.hatCol || '#4a3d30'); cr.position.y = .45; cr.rotation.x = -.12; head.add(cr);
      const bd = M(new THREE.CylinderGeometry(.365, .365, .07, 30), '#1f1a15', {out: .006}); bd.position.y = .35; bd.rotation.x = -.12; head.add(bd); }
    if (o.glasses) { for (const s of [-1, 1]) { const gl = M(new THREE.TorusGeometry(.085, .014, 8, 20), '#1b1410', {out: 0}); gl.position.set(s * .115, .04, .37); head.add(gl); }
      const br2 = M(new THREE.BoxGeometry(.06, .015, .015), '#1b1410', {out: 0}); br2.position.set(0, .05, .39); head.add(br2); }
    // little sweat drop (hidden)
    const sweat = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 10), new THREE.MeshBasicMaterial({color: 0x8fd3ff})); sweat.scale.set(1, 1.5, .6); sweat.position.set(.34, .22, .2); sweat.visible = false; head.add(sweat);
    root.scale.setScalar(o.scale || 1);
    root.traverse(m => { if (m.isMesh) m.castShadow = m.castShadow; });
    const P = {skin, o, expr: 'neutral', mouth: 0};
    const api = {root, body, head, arms, legs, torso, sweat, faceMat, P,
      setFace(expr, mouth = 0, look = 0) { if (expr === P.expr && mouth === P.mouth && look === P.look) return; P.expr = expr; P.mouth = mouth; P.look = look; faceMat.map = faceCanvas(skin, expr, mouth, {...o, look}); faceMat.needsUpdate = true; },
      /* pose: all optional. walk = phase (radians) */
      pose(p = {}) {
        const wk = p.walk, sw = p.swing ?? .55;
        legs[0].rotation.x = wk != null ? Math.sin(wk) * sw : (p.legL || 0); legs[1].rotation.x = wk != null ? -Math.sin(wk) * sw : (p.legR || 0);
        body.position.y = (wk != null ? Math.abs(Math.cos(wk)) * .05 : 0) + (p.jump || 0);
        const aL = p.armL || [wk != null ? -Math.sin(wk) * sw * .8 : 0, .12], aR = p.armR || [wk != null ? Math.sin(wk) * sw * .8 : 0, -.12];
        arms[0].rotation.set(aL[0], aL[2] || 0, -Math.abs(aL[1]) * 1 - (aL[1] < 0 ? 0 : 0)); arms[1].rotation.set(aR[0], aR[2] || 0, Math.abs(aR[1]));
        if (p.armLz != null) arms[0].rotation.z = p.armLz; if (p.armRz != null) arms[1].rotation.z = p.armRz;
        body.rotation.x = p.lean || 0; body.rotation.z = p.tilt || 0;
        head.rotation.set(p.nod || 0, p.yaw || 0, p.headTilt || 0);
        sweat.visible = !!p.sweat; if (p.sweat) sweat.position.y = .22 - ((NOW * .6) % 1) * .18;
        /* smoothing: no limb or head may jump in one frame (a pose switch eases in over ~0.15 s).
           State is kept per scene, so two scenes drawn in one transition frame don't fight; a seek or a new scene snaps. */
        if (p.snap !== true) {
          const R = [legs[0].rotation, legs[1].rotation, arms[0].rotation, arms[1].rotation, body.rotation, head.rotation], v = [];
          R.forEach(r => v.push(r.x, r.y, r.z));
          const key = typeof SCENE_I === 'number' ? SCENE_I : 0, st = (this._st || (this._st = {}))[key];
          if (st && NOW >= st.now && NOW - st.now < .12) { const k = NOW === st.now ? 0 : 1 - Math.exp(-(NOW - st.now) * 14); for (let i = 0; i < v.length; i++) v[i] = st.v[i] + (v[i] - st.v[i]) * k; }
          R.forEach((r, i) => r.set(v[i * 3], v[i * 3 + 1], v[i * 3 + 2])); this._st[key] = {now: NOW, v};
        }
        if (p.face) this.setFace(p.face, p.mouth || 0, p.look || 0);
      }};
    return api;
  }
  /* arms-crossed pose helper */
  const CROSS = {armL: [-1.25, 0, -.9], armR: [-1.25, 0, .9], armLz: .5, armRz: -.5};
  /* mouth flap for a character speaking between t0..t1 (scene time) */
  const talk = (t, t0, t1) => (t > t0 && t < t1) ? (Math.sin(t * 22) > -.2 ? (Math.sin(t * 13) > .3 ? 2 : 1) : 0) : 0;

  /* ---------- layered depth of field ---------- */
  const BG = 1, FG = 2;
  function layer(obj, L) { obj.traverse(o => o.layers.set(L)); return obj; }
  function lightsAll(scene) { scene.traverse(o => { if (o.isLight) { o.layers.enableAll(); if (o.shadow) o.shadow.camera.layers.enableAll(); } }); }
  /* draws BG blurred, subject sharp, FG blurred into the current 2D ctx. blur values in px */
  function drawDOF(scene, camera, o = {}) {
    const r = G3.renderer(); r.toneMappingExposure = o.exposure ?? 1.05; r.setClearColor(0x000000, 0); camera.aspect = W / H; camera.updateProjectionMatrix();
    const pass = (L, blur) => { camera.layers.set(L); r.render(scene, camera); ctx.save(); if (blur > .3) ctx.filter = `blur(${blur.toFixed(1)}px)`; ctx.drawImage(r.domElement, 0, 0); ctx.restore(); };
    pass(BG, o.bg ?? 6); pass(0, o.mid ?? 0); if (o.fgOn !== false) pass(FG, o.fg ?? 10); camera.layers.set(0);
  }
  /* rain streaks (LineSegments) inside a box */
  function rain(n, sx, sy, sz, col = 0xbfd4ff) {
    const g = new THREE.BufferGeometry(), p = new Float32Array(n * 6); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({color: col, transparent: true, opacity: .45}));
    m.userData = {n, sx, sy, sz, update(t) { for (let i = 0; i < n; i++) { const x = (hash(i) - .5) * sx, z = (hash(i + 7) - .5) * sz, y = sy - ((t * 9 + hash(i + 3) * sy) % sy);
      p.set([x, y, z, x - .03, y - .35, z], i * 6); } g.attributes.position.needsUpdate = true; }}; m.frustumCulled = false; return m;
  }
  return {mat, M, at, box, cyl, sph, canvasPlane, gtext, person, CROSS, talk, layer, lightsAll, drawDOF, rain, shade, BG, FG, outlineMat};
})();
