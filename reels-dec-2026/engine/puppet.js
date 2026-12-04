/* PUPPET: 2D characters for the cinematic 3D world (load after cine.js).
   Each character is a paper cut-out puppet: flat hand-drawn parts (head, torso, arms, legs) with ink lines and painted
   shading, joined at pivots, always turned to face the camera, casting a shadow on the ground. Our own design
   (round skin-toned heads with hair, big ink eyes, era clothes), not a copy of anyone's characters.
   API: const p = PUPPET.make({...}); scene.add(p.root); every frame p.pose({walk, armL, armR, legL, legR, lean, nod, jump, face, mouth, look, sweat, flip}).
   Angles are radians in the picture plane; armL/armR = how far the arm is raised outward (0 = down, 1.57 = sideways, 2.8 = up). */
const PUPPET = (() => {
  const T = THREE, INK = '#1d1510', all = [];
  let TINT = new T.Color(1, 1, 1);
  const shade = (hex, k) => { const c = new T.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
  const light = (hex, k) => { const c = new T.Color(hex); c.lerp(new T.Color('#ffffff'), k); return '#' + c.getHexString(); };
  function part(w, h, px, draw, pivotY = .5) {   // a flat card; pivotY: 0 = pivot at top edge, .5 = centre
    const cv = mk(Math.round(px * w / Math.max(w, h)), Math.round(px * h / Math.max(w, h))), g = cv.getContext('2d');
    const tex = G3.canvasTex(cv); tex.anisotropy = 8;
    const mat = new T.MeshBasicMaterial({map: tex, alphaTest: .5, side: T.DoubleSide, toneMapped: false, color: TINT.clone()});
    const geo = new T.PlaneGeometry(w, h);
    const m = new T.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = false;
    const api = {mesh: m, cv, g, tex, redraw(...a) { g.clearRect(0, 0, cv.width, cv.height); draw(g, cv.width, cv.height, ...a); tex.needsUpdate = true; }};
    api.redraw(); return api; }
  // ink + paint helpers (canvas units)
  function inkPath(g, fill, lw, path) { g.beginPath(); path(); g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
  function paintShade(g, path, col, dx, dy, a = .28) { g.save(); g.beginPath(); path(); g.clip(); g.globalAlpha = a; g.fillStyle = col; g.translate(dx, dy); g.beginPath(); path(); g.rect(-5000, -5000, 10000, 10000); g.fill('evenodd'); g.restore(); }
  function rrect(g, x, y, w, h, r) { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  /* ---------- head: face + hair ---------- */
  const EXPR = {neutral: {b: 0, e: 1, m: 'line'}, smile: {b: -.05, e: .95, m: 'smile'}, laugh: {b: -.15, e: .15, m: 'open'}, angry: {b: .45, e: .75, m: 'frown'},
    shock: {b: -.35, e: 1.4, m: 'o'}, sad: {b: -.4, e: .85, m: 'frown', sad: 1}, smug: {b: .15, e: .5, m: 'smirk'}, worried: {b: -.35, e: 1.05, m: 'wave', sad: 1},
    thinking: {b: .2, e: .85, m: 'side'}, proud: {b: .05, e: .55, m: 'smile'}, sleepy: {b: 0, e: .12, m: 'line'}, determined: {b: .3, e: .8, m: 'line'}};
  function drawHead(g, W_, H_, o, st) {
    const cx = W_ / 2, cy = H_ * .56, R = W_ * .36, E = EXPR[st.face] || EXPR.neutral, lw = W_ * .018, skin = o.skin, sk2 = shade(skin, .78);
    const ears = () => { [-1, 1].forEach(s => inkPath(g, skin, lw, () => g.ellipse(cx + s * R * .98, cy + R * .05, R * .17, R * .22, 0, 0, 7))); };
    ears();
    const headP = () => g.ellipse(cx, cy, R, R * 1.02, 0, 0, 7);
    inkPath(g, skin, lw * 1.15, headP); paintShade(g, headP, sk2, -R * .16, -R * .12, .55);
    // cheek blush
    g.fillStyle = 'rgba(225,95,75,.22)'; [-1, 1].forEach(s => { g.beginPath(); g.ellipse(cx + s * R * .5, cy + R * .3, R * .14, R * .08, 0, 0, 7); g.fill(); });
    // hair
    const hc = o.hair, hs = o.hairStyle || 'short';
    if (o.hat !== 'trilby' && o.hat !== 'cap' && hs !== 'bald') {
      const hairP = () => { if (hs === 'side') { g.moveTo(cx - R * 1.02, cy - R * .05); g.bezierCurveTo(cx - R * 1.1, cy - R * 1.35, cx + R * 1.15, cy - R * 1.3, cx + R * 1.02, cy - R * .1);
          g.quadraticCurveTo(cx + R * .7, cy - R * .62, cx + R * .05, cy - R * .5); g.quadraticCurveTo(cx - R * .5, cy - R * .62, cx - R * 1.02, cy - R * .05); }
        else if (hs === 'curly') { for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; g.moveTo(cx + Math.cos(a) * R * .9 + R * .22, cy + Math.sin(a) * R * .95); g.arc(cx + Math.cos(a) * R * .9, cy + Math.sin(a) * R * .95, R * .22, 0, 7); } }
        else if (hs === 'long') { g.moveTo(cx - R * 1.08, cy + R * .7); g.bezierCurveTo(cx - R * 1.25, cy - R * 1.4, cx + R * 1.25, cy - R * 1.4, cx + R * 1.08, cy + R * .7); g.lineTo(cx + R * .78, cy + R * .7); g.quadraticCurveTo(cx + R * .8, cy - R * .5, cx, cy - R * .55); g.quadraticCurveTo(cx - R * .8, cy - R * .5, cx - R * .78, cy + R * .7); g.closePath(); }
        else { g.moveTo(cx - R * 1.03, cy - R * .02); g.bezierCurveTo(cx - R * 1.08, cy - R * 1.3, cx + R * 1.08, cy - R * 1.3, cx + R * 1.03, cy - R * .02);
          g.quadraticCurveTo(cx + R * .9, cy - R * .5, cx + R * .45, cy - R * .55); g.quadraticCurveTo(cx + R * .1, cy - R * .38, cx - R * .25, cy - R * .58); g.quadraticCurveTo(cx - R * .85, cy - R * .5, cx - R * 1.03, cy - R * .02); } };
      inkPath(g, hc, lw, hairP); paintShade(g, hairP, light(hc, .35), R * .1, R * .12, .35); }
    if (o.hat === 'trilby') { inkPath(g, o.hatCol || '#3b3430', lw, () => { g.ellipse(cx, cy - R * .62, R * 1.35, R * .2, 0, 0, 7); }); inkPath(g, o.hatCol || '#3b3430', lw, () => { rrect(g, cx - R * .72, cy - R * 1.22, R * 1.44, R * .62, R * .2); });
      g.fillStyle = '#1c1916'; g.fillRect(cx - R * .72, cy - R * .78, R * 1.44, R * .14); }
    if (o.hat === 'cap') { inkPath(g, o.hatCol || '#22304a', lw, () => { g.ellipse(cx, cy - R * .55, R * 1.02, R * .62, 0, Math.PI, 0); g.closePath(); }); inkPath(g, o.hatCol || '#22304a', lw, () => g.ellipse(cx + R * .25, cy - R * .52, R * .75, R * .13, 0, 0, 7)); }
    if (o.hat === 'gandhi') inkPath(g, '#f4f1e8', lw, () => { g.moveTo(cx - R * .8, cy - R * .62); g.lineTo(cx - R * .7, cy - R * 1.08); g.lineTo(cx + R * .7, cy - R * 1.08); g.lineTo(cx + R * .8, cy - R * .62); g.closePath(); });
    // eyes
    const ex = R * .36, ey = cy + R * .02, er = R * .1;
    g.fillStyle = INK; [-1, 1].forEach(s => { g.save(); g.translate(cx + s * ex, ey); g.scale(1, Math.max(.1, E.e)); g.beginPath(); g.ellipse(0, 0, er * .82, er * 1.12, 0, 0, 7); g.fill(); g.restore();
      if (E.e > .45) { g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + s * ex + er * .25 + (st.look || 0) * er * .3, ey - er * .4 * E.e, er * .3, 0, 7); g.fill(); g.fillStyle = INK; }
      // brows
      const by = ey - R * .3, t = E.b * (E.sad ? -1 : 1); g.lineWidth = lw * 1.5; g.strokeStyle = INK; g.lineCap = 'round'; g.beginPath();
      g.moveTo(cx + s * (ex - er * 1.2), by + s * 0 + t * R * .12 * (s < 0 ? 1 : 1) * (s < 0 ? 1 : 1) * 1); g.lineTo(cx + s * (ex + er * 1.2), by - t * R * .12); g.stroke(); });
    if (o.glasses) { g.lineWidth = lw * .9; [-1, 1].forEach(s => { g.beginPath(); g.arc(cx + s * ex, ey, er * 2.2, 0, 7); g.stroke(); }); g.beginPath(); g.moveTo(cx - ex + er * 2.2, ey); g.lineTo(cx + ex - er * 2.2, ey); g.stroke(); }
    // nose
    g.lineWidth = lw * 1.1; g.beginPath(); g.moveTo(cx + R * .02, ey + R * .14); g.quadraticCurveTo(cx + R * .14, ey + R * .3, cx - R * .02, ey + R * .32); g.stroke();
    if (o.mustache) inkPath(g, o.hair || INK, lw * .7, () => { g.moveTo(cx, ey + R * .38); g.bezierCurveTo(cx - R * .2, ey + R * .3, cx - R * .42, ey + R * .44, cx - R * .36, ey + R * .52); g.quadraticCurveTo(cx - R * .15, ey + R * .5, cx, ey + R * .44);
      g.quadraticCurveTo(cx + R * .15, ey + R * .5, cx + R * .36, ey + R * .52); g.bezierCurveTo(cx + R * .42, ey + R * .44, cx + R * .2, ey + R * .3, cx, ey + R * .38); });
    // mouth
    const my = ey + R * .58, mo = st.mouth || 0; g.lineWidth = lw * 1.3; g.strokeStyle = INK;
    if (mo > 0 || E.m === 'open' || E.m === 'o') { const hh = (E.m === 'o' ? .2 : E.m === 'open' ? .18 : .07 + mo * .05) * R, ww = (E.m === 'o' ? .14 : .24) * R;
      inkPath(g, '#5b1d17', lw, () => g.ellipse(cx, my + hh * .2, ww, hh, 0, 0, 7)); g.fillStyle = '#e47b69'; g.beginPath(); g.ellipse(cx, my + hh * .75, ww * .55, hh * .3, 0, 0, 7); g.fill(); }
    else { g.beginPath(); const w2 = R * .22;
      if (E.m === 'smile') { g.moveTo(cx - w2, my - R * .04); g.quadraticCurveTo(cx, my + R * .16, cx + w2, my - R * .04); }
      else if (E.m === 'frown') { g.moveTo(cx - w2 * .85, my + R * .07); g.quadraticCurveTo(cx, my - R * .1, cx + w2 * .85, my + R * .07); }
      else if (E.m === 'smirk') { g.moveTo(cx - w2 * .7, my + R * .02); g.quadraticCurveTo(cx + w2 * .2, my + R * .06, cx + w2, my - R * .08); }
      else if (E.m === 'wave') { g.moveTo(cx - w2, my); g.quadraticCurveTo(cx - w2 / 2, my - R * .07, cx, my); g.quadraticCurveTo(cx + w2 / 2, my + R * .07, cx + w2, my); }
      else if (E.m === 'side') { g.moveTo(cx - w2 * .2, my + R * .02); g.lineTo(cx + w2 * .9, my - R * .03); }
      else { g.moveTo(cx - w2 * .75, my); g.lineTo(cx + w2 * .75, my); } g.stroke(); }
    if (st.sweat) inkPath(g, '#9ad6ff', lw * .6, () => { const x = cx + R * .78, y = cy - R * .45; g.moveTo(x, y); g.quadraticCurveTo(x + R * .14, y + R * .25, x, y + R * .3); g.quadraticCurveTo(x - R * .14, y + R * .25, x, y); });
  }
  /* ---------- torso (clothes) ---------- */
  function drawTorso(g, W_, H_, o) {
    const lw = W_ * .03, top = o.top, cx = W_ / 2, sh = shade(top, .8);
    const shirtTop = H_ * .04, hip = H_ * .78, hw = W_ * .36, bw = W_ * .4;
    const body = () => { g.moveTo(cx - hw, shirtTop + W_ * .1); g.quadraticCurveTo(cx - hw, shirtTop, cx - hw + W_ * .12, shirtTop); g.lineTo(cx + hw - W_ * .12, shirtTop); g.quadraticCurveTo(cx + hw, shirtTop, cx + hw, shirtTop + W_ * .1);
      g.lineTo(cx + bw, hip); g.quadraticCurveTo(cx, hip + H_ * .05, cx - bw, hip); g.closePath(); };
    // pants / shorts below the shirt
    const pc = o.shorts || o.pants || '#2d2a33';
    inkPath(g, pc, lw, () => { g.moveTo(cx - bw, hip - H_ * .06); g.lineTo(cx + bw, hip - H_ * .06); g.lineTo(cx + bw * 1.02, H_ * .97); g.lineTo(cx + W_ * .03, H_ * .97); g.lineTo(cx, H_ * .86); g.lineTo(cx - W_ * .03, H_ * .97); g.lineTo(cx - bw * 1.02, H_ * .97); g.closePath(); });
    inkPath(g, top, lw, body); paintShade(g, body, sh, -W_ * .1, 0, .45);
    g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = lw * .7;
    if (o.style === 'suit' || o.style === 'coat') {
      inkPath(g, o.shirt || '#f1ece0', lw * .7, () => { g.moveTo(cx - W_ * .12, shirtTop); g.lineTo(cx, H_ * .42); g.lineTo(cx + W_ * .12, shirtTop); g.closePath(); });
      if (o.tie) inkPath(g, o.tie, lw * .6, () => { g.moveTo(cx - W_ * .03, shirtTop + 4); g.lineTo(cx + W_ * .03, shirtTop + 4); g.lineTo(cx + W_ * .05, H_ * .36); g.lineTo(cx, H_ * .42); g.lineTo(cx - W_ * .05, H_ * .36); g.closePath(); });
      [[-1, 1], [1, -1]].forEach(([s]) => { g.beginPath(); g.moveTo(cx + s * W_ * .12, shirtTop); g.lineTo(cx + s * W_ * .02, H_ * .48); g.stroke(); });
      [.52, .64].forEach(y => { g.beginPath(); g.arc(cx + W_ * .05, H_ * y, W_ * .018, 0, 7); g.fill(); });
      g.beginPath(); g.moveTo(cx - bw * .8, H_ * .6); g.lineTo(cx - bw * .4, H_ * .6); g.stroke(); g.beginPath(); g.moveTo(cx + bw * .4, H_ * .6); g.lineTo(cx + bw * .8, H_ * .6); g.stroke(); }
    else if (o.style === 'kurta') { g.beginPath(); g.moveTo(cx, shirtTop); g.lineTo(cx, H_ * .34); g.stroke(); [.14, .22, .3].forEach(y => { g.beginPath(); g.arc(cx + W_ * .03, H_ * y, W_ * .014, 0, 7); g.fill(); }); }
    else if (o.style === 'jersey') { inkPath(g, o.collar || '#1e2a52', lw * .6, () => { g.moveTo(cx - W_ * .12, shirtTop); g.quadraticCurveTo(cx, H_ * .13, cx + W_ * .12, shirtTop); g.lineTo(cx + W_ * .07, shirtTop); g.quadraticCurveTo(cx, H_ * .08, cx - W_ * .07, shirtTop); g.closePath(); });
      if (o.number != null) { g.font = `800 ${Math.round(W_ * .26)}px "Baloo 2"`; g.textAlign = 'center'; g.fillStyle = o.numCol || '#1e2a52'; g.fillText(String(o.number), cx + W_ * .08, H_ * .48); } }
    else if (o.style === 'tshirt') { g.beginPath(); g.moveTo(cx - W_ * .1, shirtTop); g.quadraticCurveTo(cx, H_ * .1, cx + W_ * .1, shirtTop); g.stroke(); }
    if (o.armband) { /* drawn on the arm */ }
    // fold lines
    g.strokeStyle = 'rgba(29,21,16,.35)'; g.lineWidth = lw * .45; [[-.2, .55], [.22, .66]].forEach(([x, y]) => { g.beginPath(); g.moveTo(cx + W_ * x, H_ * y); g.quadraticCurveTo(cx + W_ * (x + .04), H_ * (y + .06), cx + W_ * (x + .01), H_ * (y + .1)); g.stroke(); });
  }
  function drawArm(g, W_, H_, o, side) {
    const lw = W_ * .09, cx = W_ / 2, sleeve = o.sleeve || o.top, len = o.shortSleeve ? H_ * .36 : H_ * .72;
    if (o.shortSleeve) inkPath(g, o.skin, lw, () => rrect(g, cx - W_ * .16, H_ * .2, W_ * .32, H_ * .62, W_ * .16));
    const sl = () => rrect(g, cx - W_ * .27, H_ * .02, W_ * .54, len, W_ * .25); inkPath(g, sleeve, lw, sl); paintShade(g, sl, shade(sleeve, .78), -W_ * .12 * side, 0, .45);
    if (o.armband && side < 0) inkPath(g, '#e3b347', lw * .6, () => rrect(g, cx - W_ * .28, H_ * .14, W_ * .56, H_ * .09, 3));
    inkPath(g, o.skin, lw, () => g.ellipse(cx, H_ * .86, W_ * .3, W_ * .33, 0, 0, 7)); }
  function drawLeg(g, W_, H_, o) {
    const lw = W_ * .09, cx = W_ / 2, legCol = o.shorts ? o.skin : (o.pants || '#2d2a33');
    inkPath(g, legCol, lw, () => rrect(g, cx - W_ * .17, 0, W_ * .34, H_ * .86, W_ * .14));
    if (o.socks) inkPath(g, o.socks, lw, () => rrect(g, cx - W_ * .16, H_ * .5, W_ * .32, H_ * .36, W_ * .1));
    if (o.feet === 'bare') { inkPath(g, o.skin, lw, () => g.ellipse(cx, H_ * .9, W_ * .32, W_ * .2, 0, 0, 7)); inkPath(g, '#f4f0e6', lw * .6, () => rrect(g, cx - W_ * .15, H_ * .8, W_ * .3, H_ * .05, 3)); }
    else inkPath(g, o.feet === 'boots' ? '#1f1a16' : '#3a2a1e', lw, () => { g.ellipse(cx, H_ * .9, W_ * .38, W_ * .22, 0, 0, 7); }); }

  /* make a puppet. o: skin, top, style('jersey'|'suit'|'coat'|'kurta'|'tshirt'), shirt, tie, collar, number, numCol, sleeve, shortSleeve,
     shorts | pants, socks, feet('bare'|'boots'|'shoes'), hair, hairStyle('short'|'side'|'curly'|'long'|'bald'), hat('trilby'|'cap'|'gandhi'), hatCol,
     mustache, glasses, armband, scale */
  function make(o = {}) {
    o = Object.assign({skin: '#c58b5e', top: '#3d5f98', hair: '#1b1410', feet: 'shoes'}, o);
    const root = new T.Group(), rig = new T.Group(); root.add(rig); root.scale.setScalar(o.scale ?? 1);
    const st = {face: 'neutral', mouth: 0, look: 0, sweat: false}, key = () => st.face + st.mouth + st.look + st.sweat;
    const head = part(.86, .86, 512, (g, w, h) => drawHead(g, w, h, o, st)); head.mesh.position.set(0, 1.6, .006);
    const torso = part(.62, .78, 384, (g, w, h) => drawTorso(g, w, h, o)); torso.mesh.position.set(0, 1.0, 0);
    const mkArm = s => { const a = part(.16, .5, 320, (g, w, h) => drawArm(g, w, h, o, s)); const piv = new T.Group(); piv.position.set(s * .25, 1.33, .02); a.mesh.geometry.translate(0, -.25 + .02, 0); piv.add(a.mesh); rig.add(piv); return {a, piv}; };
    const mkLeg = s => { const l = part(.15, .62, 320, (g, w, h) => drawLeg(g, w, h, o)); const piv = new T.Group(); piv.position.set(s * .1, .64, -.02); l.mesh.geometry.translate(0, -.31, 0); piv.add(l.mesh); rig.add(piv); return {l, piv}; };
    const legs = [mkLeg(-1), mkLeg(1)]; rig.add(torso.mesh); const arms = [mkArm(-1), mkArm(1)];
    const neck = new T.Group(); neck.position.set(0, 1.3, 0); head.mesh.position.set(0, .3, .035); neck.add(head.mesh); rig.add(neck);
    // soft contact shadow under the feet
    const blob = new T.Mesh(new T.CircleGeometry(.34, 24), new T.MeshBasicMaterial({color: 0x000000, transparent: true, opacity: .28, depthWrite: false}));
    blob.rotation.x = -Math.PI / 2; blob.position.y = .012; blob.scale.set(1, .55, 1); root.add(blob);
    const api = {root, rig, head: neck, arms: arms.map(a => a.piv), legs: legs.map(l => l.piv), o, facing: 1,
      pose(p = {}) { const wk = p.walk, sw = p.swing ?? .28;
        let aL = p.armL ?? (wk != null ? .12 + Math.sin(wk) * sw * .6 : .1), aR = p.armR ?? (wk != null ? .12 - Math.sin(wk) * sw * .6 : .1);
        let lL = p.legL ?? (wk != null ? Math.sin(wk) * sw : 0), lR = p.legR ?? (wk != null ? -Math.sin(wk) * sw : 0);
        const tgt = [-aL, aR, lL, lR, p.lean || 0, p.nod || 0];
        // ease (no snaps); state per scene
        const k_ = typeof SCENE_I === 'number' ? SCENE_I : 0, s0 = (this._st || (this._st = {}))[k_]; let v = tgt;
        if (p.snap !== true && s0 && NOW >= s0.now && NOW - s0.now < .12) { const k = NOW === s0.now ? 0 : 1 - Math.exp(-(NOW - s0.now) * 14); v = tgt.map((x, i) => s0.v[i] + (x - s0.v[i]) * k); }
        this._st[k_] = {now: NOW, v};
        arms[0].piv.rotation.z = v[0]; arms[1].piv.rotation.z = v[1]; legs[0].piv.rotation.z = v[2]; legs[1].piv.rotation.z = v[3];
        rig.rotation.z = v[4]; neck.rotation.z = v[5];
        rig.position.y = (wk != null ? Math.abs(Math.cos(wk)) * .05 : 0) + (p.jump || 0); blob.scale.setScalar(1 - (p.jump || 0) * .6); blob.scale.y *= .55;
        this.facing = p.flip ? -1 : 1;
        Object.assign(st, {face: p.face || 'neutral', mouth: p.mouth || 0, look: p.look || 0, sweat: !!p.sweat}); const kk = key(); if (kk !== this._k) { this._k = kk; head.redraw(); } }};
    all.push(api); return api;
  }
  /* turn every puppet to face the camera (yaw only); call before rendering (CINE.draw does it) */
  function face(camera) { const v = new T.Vector3(), c = camera.position; all.forEach(p => { if (!p.root.parent) return; p.root.getWorldPosition(v);
    p.rig.parent.rotation.y = Math.atan2(c.x - v.x, c.z - v.z) - (p.root.parent.getWorldQuaternion ? 0 : 0); p.rig.scale.x = p.facing; }); }
  /* tint all puppets (e.g. darker at night, warm at sunset) */
  function tint(hex) { TINT = new T.Color(hex); all.forEach(p => p.root.traverse(m => { if (m.isMesh && m.material.map) m.material.color.copy(TINT); })); }
  return {make, face, tint, all};
})();
