/* CINE: the "cinematic diorama" look for story reels (needs engine/three.cine.js instead of three.bundle.js).
   Real-time 3D world with sun + soft shadows, ambient occlusion, haze, bloom, true depth of field, a warm film grade,
   wind-blown grass, loaded low-poly assets (GLB, assets/lib), and 2D-looking ink characters that sit in the 3D world.
   Use: CINE.draw(scene, camera, {focus, aperture}) inside a scene's draw(); everything else builds the world in init. */
const CINE = (() => {
  const T = THREE;
  /* ---------- post: one composer for the shared renderer ---------- */
  let C = null;
  const GRADE = {
    uniforms: {tDiffuse: {value: null}, lift: {value: new T.Vector3(.012, .008, 0)}, gain: {value: new T.Vector3(1.02, 1.0, .96)}, sat: {value: 1.14},
      vig: {value: .28}, grain: {value: .012}, time: {value: 0}, res: {value: new T.Vector2(W, H)}},
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec3 lift, gain; uniform float sat, vig, grain, time; uniform vec2 res; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time*7.13) * 43758.5453); }
      void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; c = c * gain + lift * (1.-c);
        float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
        vec2 d = vUv - .5; d.x *= res.x/res.y; c *= 1. - vig * smoothstep(.35, .95, length(d)*1.25);
        c += (h(vUv*res) - .5) * grain; gl_FragColor = vec4(c, 1.); }`
  };
  function composer() {
    if (C) return C;
    const r = G3.renderer(); r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    const comp = new T.EffectComposer(r); comp.setPixelRatio(1); comp.setSize(W, H);
    const dummyS = new T.Scene(), dummyC = new T.PerspectiveCamera();
    const rp = new T.RenderPass(dummyS, dummyC);
    const ao = new T.GTAOPass(dummyS, dummyC, W, H); ao.blendIntensity = .9; ao.updateGtaoMaterial({radius: .6, distanceExponent: 1.4, thickness: 1, scale: 1}); ao.enabled = true;
    const bokeh = new T.BokehPass(dummyS, dummyC, {focus: 5, aperture: .0025, maxblur: .012}); bokeh.materialDepth.side = T.DoubleSide;   // ink shells are back faces: they need depth too, or they get blurred away
    const bloom = new T.UnrealBloomPass(new T.Vector2(W / 2, H / 2), .32, .55, .86);
    const out = new T.OutputPass();
    const grade = new T.ShaderPass(GRADE);
    [rp, ao, bokeh, bloom, out, grade].forEach(p => comp.addPass(p));
    C = {comp, rp, ao, bokeh, bloom, out, grade}; return C;
  }
  /* draw the scene with the full look into the current 2D ctx.
     o.focus = distance (world units) to the sharp plane, or a Vector3/Object3D to focus on; o.aperture (bigger = blurrier bg) */
  function draw(scene, camera, o = {}) {
    const c = composer(), r = G3.renderer(); camera.aspect = W / H; camera.updateProjectionMatrix();
    if (typeof PUPPET !== 'undefined') PUPPET.face(camera); tick();
    r.toneMappingExposure = o.exposure ?? 1.0; r.setClearColor(0x000000, 1);
    c.rp.scene = scene; c.rp.camera = camera; c.ao.scene = scene; c.ao.camera = camera; c.ao.enabled = !!o.ao; c.ao.blendIntensity = o.aoAmt ?? .9;
    if (c.ao.enabled) { c.ao.gtaoMaterial.uniforms && (c.ao.gtaoMaterial.uniforms.cameraNear.value = camera.near, c.ao.gtaoMaterial.uniforms.cameraFar.value = camera.far); c.ao.setSize(W, H); }
    let fd = o.focus ?? 6; if (fd && fd.isVector3) fd = camera.position.distanceTo(fd); else if (fd && fd.isObject3D) { const v = new T.Vector3(); fd.getWorldPosition(v); fd = camera.position.distanceTo(v); }
    c.bokeh.scene = scene; c.bokeh.camera = camera; c.bokeh.enabled = (o.aperture ?? 1) > 0;
    const U = c.bokeh.uniforms; U.focus.value = fd; U.aperture.value = (o.aperture ?? 1) * .0007; U.maxblur.value = o.maxblur ?? .011;
    U.nearClip.value = camera.near; U.farClip.value = camera.far; U.aspect.value = W / H;
    c.bloom.strength = o.bloom ?? .32; c.bloom.threshold = o.bloomTh ?? .86;
    const g = c.grade.uniforms; g.time.value = NOW; g.vig.value = o.vig ?? .2; g.sat.value = o.sat ?? 1.14; g.grain.value = o.grain ?? .003;
    if (o.warm != null) { g.gain.value.set(1 + .04 * o.warm, 1, 1 - .05 * o.warm); g.lift.value.set(.015 * o.warm, .01 * o.warm, 0); }
    c.comp.render();
    ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; ctx.drawImage(r.domElement, 0, 0); ctx.restore();
  }

  /* ---------- light, sky, haze ---------- */
  function skyDome(top = '#8fbbe8', mid = '#d9e6ee', bot = '#efe4cf', clouds = true) {
    const cv = mk(1024, 512), g = cv.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, top); gr.addColorStop(.3, top); gr.addColorStop(.44, mid); gr.addColorStop(.495, bot); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    if (clouds) for (let i = 0; i < 9; i++) { const x = hash(i * 3.1) * 1024, y = 130 + hash(i * 7.7) * 70, s = 16 + hash(i * 1.3) * 30;
      for (let j = 0; j < 7; j++) { const rg = g.createRadialGradient(x + (j - 3) * s * .45, y + Math.sin(j * 2) * s * .18, 0, x + (j - 3) * s * .45, y + Math.sin(j * 2) * s * .18, s * (.6 + hash(i + j) * .5));
        rg.addColorStop(0, 'rgba(255,255,255,.5)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 1024, 512); } }
    const t = G3.canvasTex(cv); const m = new T.Mesh(new T.SphereGeometry(400, 32, 16), new T.MeshBasicMaterial({map: t, side: T.BackSide, fog: false, depthWrite: false}));
    m.renderOrder = -1; return m;
  }
  /* sun + sky light + haze. o: {sun:[x,y,z], col, int, sky, ground, hemi, fog, near, far, area} */
  function lights(scene, o = {}) {
    const hemi = new T.HemisphereLight(o.sky ?? 0xcfe3ff, o.ground ?? 0x8a7350, o.hemi ?? 1.1); scene.add(hemi);
    const sun = new T.DirectionalLight(o.col ?? 0xfff0d6, o.int ?? 3.0); sun.position.set(...(o.sun || [8, 12, 6])); sun.castShadow = true;
    const a = o.area ?? 14; Object.assign(sun.shadow.camera, {left: -a, right: a, top: a, bottom: -a, near: .5, far: 80});
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 5; scene.add(sun, sun.target);
    if (o.fog !== false) scene.fog = new T.Fog(o.fog ?? 0xe6e2d6, o.near ?? 18, o.far ?? 90);
    return {hemi, sun};
  }

  /* ---------- assets (GLB) ---------- */
  const lib = {}, loader = () => new T.GLTFLoader();
  function load(names, base = '../assets/lib/') { return Promise.all(names.map(n => new Promise(res => loader().load(base + n + '.glb', g => { prep(g.scene); lib[n] = g.scene; res(); }, undefined, e => { console.warn('asset', n, e.message || e); res(); })))); }
  function prep(o) { o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; const ms = Array.isArray(m.material) ? m.material : [m.material];
    ms.forEach(mt => { if (mt.map) mt.map.anisotropy = 4; if ('roughness' in mt) mt.roughness = Math.max(mt.roughness ?? 1, .55); if ('metalness' in mt) mt.metalness = Math.min(mt.metalness ?? 0, .3); }); } }); }
  /* a copy of a loaded asset, scaled so its height is h (or width w), sitting on y=0 */
  function inst(name, o = {}) { const src = lib[name]; if (!src) return new T.Group(); const g = T.SkeletonUtils.clone(src), w = new T.Group(); w.add(g);
    const b = new T.Box3().setFromObject(g), sz = b.getSize(new T.Vector3()), k = o.h ? o.h / sz.y : o.w ? o.w / Math.max(sz.x, sz.z) : (o.s ?? 1);
    g.scale.setScalar(k); g.position.set(-(b.min.x + sz.x / 2) * k, -b.min.y * k, -(b.min.z + sz.z / 2) * k); if (o.at) w.position.set(...o.at); if (o.ry) w.rotation.y = o.ry; return w; }
  const has = n => !!lib[n];


  /* ---------- painted surface textures (Segment Zero look: every surface has a pattern) ----------
     TEX.brick(c1,c2,mortar) paving/walls, TEX.planks(c1,c2), TEX.plaster(c1,c2), TEX.tiles(c1,c2), TEX.cobble(c1,c2), TEX.asphalt(c1).
     Each returns a repeating CanvasTexture; set .repeat to the surface size in metres / tile size. */
  const TEX = (() => { const R = (i) => hash(i * 1.618 + .37), vary = (g, c, k, i) => { const col = new T.Color(c); col.offsetHSL((R(i) - .5) * .02, (R(i + 1) - .5) * .06, (R(i + 2) - .5) * k); g.fillStyle = '#' + col.getHexString(); };
    const fin = (cv, rep = 1) => { const t = G3.canvasTex(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; t.repeat.set(rep, rep); return t; };
    const dirt = (g, n, a = .07) => { for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${R(i) > .5 ? '255,250,235' : '40,25,15'},${a * R(i + 5)})`; g.beginPath(); g.arc(R(i * 3) * n, R(i * 7) * n, 6 + R(i * 9) * 40, 0, 7); g.fill(); } };
    return {
      brick(c1 = '#b5523b', c2 = '#c9694c', mortar = '#e3d2b5', n = 512, rows = 8, cols = 4) { const cv = mk(n, n), g = cv.getContext('2d'); g.fillStyle = mortar; g.fillRect(0, 0, n, n); const bh = n / rows, bw = n / cols, m = n / 160;
        for (let r = 0; r < rows; r++) for (let c = -1; c <= cols; c++) { const x = c * bw + (r % 2) * bw / 2; vary(g, R(r * 17 + c) > .5 ? c1 : c2, .09, r * 31 + c * 7); g.fillRect(x + m, r * bh + m, bw - 2 * m, bh - 2 * m);
          g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(x + m, r * bh + m, bw - 2 * m, m * 1.5); g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(x + m, r * bh + bh - m * 2.5, bw - 2 * m, m * 1.5); }
        dirt(g, n, .05); return fin(cv); },
      planks(c1 = '#8a5a34', c2 = '#9c6a40', n = 512, k = 6) { const cv = mk(n, n), g = cv.getContext('2d'), w = n / k;
        for (let i = 0; i < k; i++) { vary(g, i % 2 ? c1 : c2, .08, i * 13); g.fillRect(i * w, 0, w, n); g.strokeStyle = 'rgba(40,20,8,.18)'; g.lineWidth = 1.5;
          for (let j = 0; j < 7; j++) { g.beginPath(); const x0 = i * w + R(i * 9 + j) * w; g.moveTo(x0, 0); g.bezierCurveTo(x0 + 6, n * .3, x0 - 6, n * .6, x0 + 3, n); g.stroke(); }
          g.fillStyle = 'rgba(25,12,5,.55)'; g.fillRect(i * w, 0, 2.5, n); const cut = R(i * 5) * n; g.fillRect(i * w, cut, w, 2.5);
          g.fillStyle = 'rgba(30,15,5,.5)'; [[.2, .1], [.8, .1]].forEach(([a]) => { g.beginPath(); g.arc(i * w + w * a, cut + 8, 2.2, 0, 7); g.fill(); }); }
        return fin(cv); },
      plaster(c1 = '#e8d9b8', c2 = '#d8c49c', n = 512) { const cv = mk(n, n), g = cv.getContext('2d'); g.fillStyle = c1; g.fillRect(0, 0, n, n);
        for (let i = 0; i < 90; i++) { g.fillStyle = c2; g.globalAlpha = .08 + R(i) * .18; g.beginPath(); g.ellipse(R(i * 3) * n, R(i * 5) * n, 10 + R(i * 7) * 60, 8 + R(i * 11) * 40, R(i) * 3, 0, 7); g.fill(); }
        g.globalAlpha = .12; g.fillStyle = '#6b5638'; for (let i = 0; i < 12; i++) { const x = R(i * 19) * n; g.fillRect(x, n * .7, 3 + R(i) * 8, n * .3 * R(i * 2)); }   // rain streaks / damp
        g.globalAlpha = 1; return fin(cv); },
      tiles(c1 = '#f1ece1', c2 = '#2f7f86', n = 512, k = 4, checker = true) { const cv = mk(n, n), g = cv.getContext('2d'), w = n / k; g.fillStyle = '#d8d0c0'; g.fillRect(0, 0, n, n);
        for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) { vary(g, checker && (i + j) % 2 ? c2 : c1, .05, i * 7 + j * 3); g.fillRect(i * w + 2, j * w + 2, w - 4, w - 4); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(i * w + 2, j * w + 2, w - 4, 5); }
        return fin(cv); },
      cobble(c1 = '#a39684', c2 = '#8c7f6e', n = 512) { const cv = mk(n, n), g = cv.getContext('2d'); g.fillStyle = '#6d6254'; g.fillRect(0, 0, n, n);
        for (let r = 0; r < 12; r++) for (let c = 0; c < 11; c++) { const x = (c + (r % 2) * .5) * n / 10.5, y = (r + .5) * n / 12; vary(g, R(r * 11 + c) > .5 ? c1 : c2, .1, r * 23 + c);
          g.beginPath(); g.ellipse(x, y, n / 24, n / 30, R(r + c) * .4, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.ellipse(x - 2, y - 4, n / 40, n / 70, 0, 0, 7); g.fill(); }
        return fin(cv); },
      asphalt(c1 = '#7d776f', n = 512) { const cv = mk(n, n), g = cv.getContext('2d'); g.fillStyle = c1; g.fillRect(0, 0, n, n);
        for (let i = 0; i < 4000; i++) { g.fillStyle = R(i) > .5 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.10)'; g.fillRect(R(i * 3) * n, R(i * 7) * n, 2, 2); }
        g.strokeStyle = 'rgba(30,25,20,.35)'; g.lineWidth = 1.5; for (let i = 0; i < 8; i++) { let x = R(i * 5) * n, y = R(i * 9) * n; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (R(i * 30 + j) - .5) * 50; y += (R(i * 40 + j) - .5) * 50; g.lineTo(x, y); } g.stroke(); }
        dirt(g, n, .06); return fin(cv); },
      grassy(c1 = '#6fa142', c2 = '#8cbc52', n = 512) { const cv = mk(n, n), g = cv.getContext('2d'); g.fillStyle = c1; g.fillRect(0, 0, n, n);
        for (let i = 0; i < 2600; i++) { g.strokeStyle = R(i) > .5 ? c2 : shadeHex(c1, .85); g.lineWidth = 2; const x = R(i * 3) * n, y = R(i * 7) * n; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R(i) - .5) * 4, y - 6 - R(i * 2) * 6); g.stroke(); }
        return fin(cv); },
    }; })();
  function shadeHex(hex, k) { const c = new T.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); }
  /* textured box/plane helpers: rep = metres per texture tile */
  function texMat(tex, w, h, per = 2, o = {}) { const t = tex.clone(); t.needsUpdate = true; t.repeat.set(w / per, h / per); return new T.MeshStandardMaterial({map: t, roughness: o.r ?? .92, color: o.col ?? 0xffffff}); }

  /* ---------- far landscape: layered low-poly hills ring + puffy 3D clouds (Segment Zero backgrounds) ---------- */
  function hills(o = {}) { const g = new T.Group(), layers = o.layers || [[150, 14, '#8aa66a'], [210, 26, '#9fb5a0'], [300, 48, '#b7c6c8']];
    layers.forEach(([r, hgt, col], li) => { const n = 72, geo = new T.BufferGeometry(), pos = [];
      for (let i = 0; i < n; i++) { const a0 = i / n * 6.2832, a1 = (i + 1) / n * 6.2832, h0 = hgt * (.35 + .65 * Math.abs(Math.sin(i * .37 + li) * Math.cos(i * .13 + li * 2))) , h1 = hgt * (.35 + .65 * Math.abs(Math.sin((i + 1) * .37 + li) * Math.cos((i + 1) * .13 + li * 2)));
        const p = (a, rr, y) => [Math.cos(a) * rr, y, Math.sin(a) * rr]; pos.push(...p(a0, r, -2), ...p(a1, r, -2), ...p(a0, r * .97, h0), ...p(a1, r, -2), ...p(a1, r * .97, h1), ...p(a0, r * .97, h0)); }
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
      const m = new T.Mesh(geo, new T.MeshStandardMaterial({color: col, roughness: 1, flatShading: true, side: T.DoubleSide, fog: o.fog ?? false})); g.add(m); });
    return g; }
  function cloud(o = {}) { const g = new T.Group(), mat = new T.MeshStandardMaterial({color: 0xffffff, roughness: 1, emissive: o.emis ?? 0xeef2fa, emissiveIntensity: .92, flatShading: false, fog: false}), n = o.n ?? 9, s = o.s ?? 1;
    for (let i = 0; i < n; i++) { const r = (1.2 + hash(i * 3.3 + (o.seed || 0)) * 1.4) * s, m = new T.Mesh(new T.IcosahedronGeometry(r, 3), mat); m.position.set((i - n / 2) * 1.25 * s + (hash(i * 5.1) - .5) * s, r * .55 + hash(i * 2.2) * s * .8 - (Math.abs(i - n / 2) * .25 * s), (hash(i * 7.3) - .5) * 1.6 * s); m.scale.y = .85; g.add(m); }
    return g; }

  /* ---------- ground + grass ---------- */
  function noiseTex(c1, c2, n = 512, spots = 900, sc = 1) { const cv = mk(n, n), g = cv.getContext('2d'); g.fillStyle = c1; g.fillRect(0, 0, n, n);
    for (let i = 0; i < spots; i++) { g.fillStyle = hash(i) > .5 ? c2 : c1; g.globalAlpha = .12 + hash(i + 3) * .2; g.beginPath(); g.arc(hash(i * 1.7) * n, hash(i * 2.3) * n, (4 + hash(i * 5.1) * 26) * sc, 0, 7); g.fill(); }
    g.globalAlpha = 1; const t = G3.canvasTex(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; }
  function ground(w, d, c1 = '#6f9a45', c2 = '#89b353', rep = 8) { const t = noiseTex(c1, c2); t.repeat.set(rep, rep * d / w);
    const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({map: t, roughness: 1})); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m; }
  /* instanced grass blades in a w x d patch; wind sways them. cols: base and tip colours. skip(x,z) -> true leaves a hole (paths) */
  const grassMats = [];
  function grass(n, w, d, o = {}) {
    const blade = new T.PlaneGeometry(.05, .32, 1, 3); blade.translate(0, .16, 0); const p = blade.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) / .32; p.setX(i, p.getX(i) * (1 - y * .9)); } blade.computeVertexNormals();
    const mat = new T.MeshStandardMaterial({color: 0xffffff, side: T.DoubleSide, roughness: .9, vertexColors: false});
    mat.onBeforeCompile = sh => { sh.uniforms.uT = {value: 0}; mat.userData.sh = sh;
      sh.vertexShader = 'uniform float uT;\nattribute vec3 aCol;\nvarying vec3 vC;\n' + sh.vertexShader.replace('#include <begin_vertex>',
        `#include <begin_vertex>
         float hgt = position.y / .32; vec4 wp = instanceMatrix * vec4(0.,0.,0.,1.);
         float sw = sin(uT*1.7 + wp.x*.6 + wp.z*.4) * .5 + sin(uT*3.1 + wp.x*1.3) * .25;
         transformed.x += sw * .09 * hgt * hgt; transformed.z += sw * .05 * hgt * hgt; vC = mix(aCol * .78, aCol, hgt);`);
      sh.fragmentShader = 'varying vec3 vC;\n' + sh.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( vC, opacity );');
      sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.,1.,0.);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;'); };   // both blade sides lit like the ground (no black backs)
    grassMats.push(mat);
    const mesh = new T.InstancedMesh(blade, mat, n), m4 = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), v = new T.Vector3(), e = new T.Euler();
    const col = new Float32Array(n * 3), base = new T.Color(o.col ?? 0x6f9e3c), tip = new T.Color(o.tip ?? 0xa9c95a), cc = new T.Color(); let k = 0;
    for (let i = 0; i < n * 3 && k < n; i++) { const x = (hash(i * 1.37 + .1) - .5) * w, z = (hash(i * 2.71 + .3) - .5) * d; if (o.skip && o.skip(x, z)) continue;
      e.set((hash(i + 9) - .5) * .5, hash(i + 4) * 6.3, (hash(i + 11) - .5) * .5); q.setFromEuler(e); const sc = .6 + hash(i * 3.3) * .9; s.set(1, sc, 1); v.set(x, 0, z);
      m4.compose(v, q, s); mesh.setMatrixAt(k, m4); cc.copy(base).lerp(tip, hash(i * 5.9)); cc.offsetHSL((hash(i * 7.1) - .5) * .03, 0, (hash(i * 8.3) - .5) * .08); col.set([cc.r, cc.g, cc.b], k * 3); k++; }
    mesh.count = k; blade.setAttribute('aCol', new T.InstancedBufferAttribute(col, 3)); mesh.receiveShadow = true; mesh.castShadow = false; return mesh;
  }
  function tick() { grassMats.forEach(m => { if (m.userData.sh) m.userData.sh.uniforms.uT.value = NOW; }); }

  /* ---------- painterly low-poly tree (fallback when no asset) ---------- */
  function tree(o = {}) { const g = new T.Group(), trunkH = o.h ?? 2.4, cols = o.cols || ['#e3a33b', '#d9822f', '#f0c24e'];
    const tr = new T.Mesh(new T.CylinderGeometry(.09, .14, trunkH, 7), new T.MeshStandardMaterial({color: o.trunk ?? '#ece6da', roughness: 1})); tr.position.y = trunkH / 2; tr.castShadow = true; g.add(tr);
    const n = o.n ?? 9; for (let i = 0; i < n; i++) { const r = (o.r ?? .75) * (.55 + hash(i * 3.3 + (o.seed || 0)) * .6), a = hash(i * 1.9 + (o.seed || 0)) * 6.3, rr = hash(i * 4.1 + (o.seed || 0)) * .7;
      const b = new T.Mesh(new T.IcosahedronGeometry(r, 1), new T.MeshStandardMaterial({color: cols[i % cols.length], roughness: .95, flatShading: true}));
      b.position.set(Math.cos(a) * rr, trunkH * .8 + hash(i * 6.7) * trunkH * .55, Math.sin(a) * rr); b.castShadow = b.receiveShadow = true; g.add(b); }
    return g; }

  /* ---------- 2D-look ink characters ---------- */
  // cel shading: 2 soft steps + ink outline. Faces and clothes are drawn on canvas (ink lines), so they read as 2D drawings.
  const RAMP = (() => { const c = mk(4, 1), g = c.getContext('2d'); ['#b8b2ac', '#dedad6', '#ffffff', '#ffffff'].forEach((v, i) => { g.fillStyle = v; g.fillRect(i, 0, 1, 1); });
    const t = new T.CanvasTexture(c); t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; return t; })();
  const cel = (col, map) => new T.MeshToonMaterial({color: col, map: map || null, gradientMap: RAMP});
  const INK = new T.MeshBasicMaterial({color: 0x1b1410, side: T.BackSide});
  function inked(geo, mat, w = .012) { const g = new T.Group(), m = new T.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; g.add(m);
    if (w > 0) { const o = new T.Mesh(geo, INK); o.userData.ink = w; o.material = inkMat(w); g.add(o); } g.userData.main = m; return g; }
  const inkCache = {};
  function inkMat(w) { if (inkCache[w]) return inkCache[w]; const m = new T.ShaderMaterial({side: T.BackSide, uniforms: {w: {value: w}},
    vertexShader: 'uniform float w; void main(){ vec3 p = position + normal * w; gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.); }',
    fragmentShader: 'void main(){ gl_FragColor = vec4(.035,.025,.02,1.); }'}); return inkCache[w] = m; }
  /* face drawn in ink on the head's skin colour. expr: neutral smile laugh angry shock sad smug worried thinking proud sleepy; mouth 0..2 (talk) */
  const FACE = {neutral: {b: 0, e: 1, m: 'line'}, smile: {b: -.05, e: 1, m: 'smile'}, laugh: {b: -.12, e: .2, m: 'open'}, angry: {b: .38, e: .8, m: 'frown'}, shock: {b: -.25, e: 1.35, m: 'o'},
    sad: {b: -.3, e: .9, m: 'frown', sadb: 1}, smug: {b: .1, e: .55, m: 'smirk'}, worried: {b: -.25, e: 1.05, m: 'wave', sadb: 1}, thinking: {b: .15, e: .9, m: 'side'}, proud: {b: .05, e: .6, m: 'smile'}, sleepy: {b: 0, e: .15, m: 'line'}};
  function drawFace(cv, skin, expr = 'neutral', mouth = 0, o = {}) { const g = cv.getContext('2d'), S = cv.width, E = FACE[expr] || FACE.neutral;
    g.fillStyle = skin; g.fillRect(0, 0, S, S); const cx = S * .25, cy = S * .5, u = S / 512 * 1.75, ink = '#1b1410';   // u=.25 of the sphere's U = front (+z)
    // soft blush + painted shading
    const sh = g.createLinearGradient(0, S * .3, 0, S * .9); sh.addColorStop(0, 'rgba(255,255,255,.10)'); sh.addColorStop(1, 'rgba(60,20,10,.10)'); g.fillStyle = sh; g.fillRect(0, 0, S, S);
    if (o.blush !== false) { g.fillStyle = 'rgba(214,92,70,.22)'; [-1, 1].forEach(s => { g.beginPath(); g.ellipse(cx + s * 30 * u, cy + 14 * u, 10 * u, 5 * u, 0, 0, 7); g.fill(); }); }
    g.strokeStyle = ink; g.fillStyle = ink; g.lineCap = 'round'; g.lineJoin = 'round';
    [-1, 1].forEach(s => { const ex = cx + s * 17 * u, ey = cy - 6 * u;
      // eyes: ink ovals with a highlight; lids squash by E.e
      g.save(); g.translate(ex, ey); g.scale(1, Math.max(.12, E.e)); g.beginPath(); g.ellipse(0, 0, 4.2 * u, 6 * u, 0, 0, 7); g.fill(); g.restore();
      if (E.e > .5) { g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + 1.3 * u + (o.look || 0) * 2 * u, ey - 2 * u * E.e, 1.4 * u, 0, 7); g.fill(); g.fillStyle = ink; }
      // brows
      g.lineWidth = 3.2 * u; g.beginPath(); const by = ey - 13 * u, tilt = E.b * s * (E.sadb ? -1 : 1);
      g.moveTo(ex - 7 * u, by + tilt * 7 * u * -1 * (s < 0 ? -1 : 1)); g.lineTo(ex + 7 * u, by - tilt * 7 * u * -1 * (s < 0 ? -1 : 1)); g.stroke(); });
    if (o.mustache) { g.fillStyle = o.hairCol || ink; g.beginPath(); g.ellipse(cx - 6 * u, cy + 10 * u, 8 * u, 3.2 * u, .25, 0, 7); g.ellipse(cx + 6 * u, cy + 10 * u, 8 * u, 3.2 * u, -.25, 0, 7); g.fill(); g.fillStyle = ink; }
    if (o.glasses) { g.lineWidth = 1.8 * u; [-1, 1].forEach(s => { g.beginPath(); g.arc(cx + s * 17 * u, cy - 6 * u, 9 * u, 0, 7); g.stroke(); }); g.beginPath(); g.moveTo(cx - 8 * u, cy - 7 * u); g.lineTo(cx + 8 * u, cy - 7 * u); g.stroke(); }
    // nose: a small ink tick
    g.lineWidth = 2.2 * u; g.beginPath(); g.moveTo(cx + 1 * u, cy + 1 * u); g.quadraticCurveTo(cx + 4 * u, cy + 5 * u, cx, cy + 6 * u); g.stroke();
    // mouth
    const my = cy + 18 * u, mo = mouth > 0 ? mouth : 0; g.lineWidth = 2.6 * u;
    if (mo > 0 || E.m === 'open' || E.m === 'o') { const hgt = (E.m === 'o' ? 8 : 5 + mo * 3) * u, wd = (E.m === 'o' ? 6 : 10) * u;
      g.fillStyle = '#5a1f18'; g.beginPath(); g.ellipse(cx, my + hgt * .3, wd, hgt, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e07a6a'; g.beginPath(); g.ellipse(cx, my + hgt * .8, wd * .55, hgt * .35, 0, 0, 7); g.fill(); }
    else { g.beginPath(); if (E.m === 'smile') { g.moveTo(cx - 9 * u, my - 2 * u); g.quadraticCurveTo(cx, my + 7 * u, cx + 9 * u, my - 2 * u); }
      else if (E.m === 'frown') { g.moveTo(cx - 8 * u, my + 3 * u); g.quadraticCurveTo(cx, my - 5 * u, cx + 8 * u, my + 3 * u); }
      else if (E.m === 'smirk') { g.moveTo(cx - 7 * u, my + 1 * u); g.quadraticCurveTo(cx + 2 * u, my + 3 * u, cx + 9 * u, my - 4 * u); }
      else if (E.m === 'wave') { g.moveTo(cx - 8 * u, my); g.quadraticCurveTo(cx - 4 * u, my - 3 * u, cx, my); g.quadraticCurveTo(cx + 4 * u, my + 3 * u, cx + 8 * u, my); }
      else if (E.m === 'side') { g.moveTo(cx - 2 * u, my + 1 * u); g.lineTo(cx + 8 * u, my - 1 * u); }
      else { g.moveTo(cx - 7 * u, my + 1 * u); g.lineTo(cx + 7 * u, my + 1 * u); } g.stroke(); }
    if (o.sweat) { g.fillStyle = '#8fd0ff'; g.strokeStyle = ink; g.lineWidth = 1.5 * u; g.beginPath(); g.moveTo(cx + 34 * u, cy - 22 * u); g.quadraticCurveTo(cx + 40 * u, cy - 10 * u, cx + 34 * u, cy - 6 * u); g.quadraticCurveTo(cx + 28 * u, cy - 10 * u, cx + 34 * u, cy - 22 * u); g.fill(); g.stroke(); }
  }
  /* clothes texture: flat colour + ink seams, buttons, pockets, number */
  function clothTex(top, o = {}) { const cv = mk(512, 256), g = cv.getContext('2d'); g.fillStyle = top; g.fillRect(0, 0, 512, 256); const ink = 'rgba(27,20,16,.75)';
    g.strokeStyle = ink; g.lineWidth = 3; const fx = 128;   // front centre at u=.25
    if (o.style === 'suit' || o.style === 'coat') { g.beginPath(); g.moveTo(fx - 30, 0); g.lineTo(fx, 120); g.lineTo(fx + 30, 0); g.stroke(); g.fillStyle = o.shirt || '#f1ece0'; g.beginPath(); g.moveTo(fx - 26, 0); g.lineTo(fx, 105); g.lineTo(fx + 26, 0); g.fill();
      if (o.tie) { g.fillStyle = o.tie; g.beginPath(); g.moveTo(fx - 6, 4); g.lineTo(fx + 6, 4); g.lineTo(fx + 9, 80); g.lineTo(fx, 96); g.lineTo(fx - 9, 80); g.fill(); g.stroke(); }
      g.fillStyle = ink; [130, 170].forEach(y => { g.beginPath(); g.arc(fx + 4, y, 4, 0, 7); g.fill(); }); g.strokeRect(fx - 60, 150, 30, 6); g.strokeRect(fx + 30, 150, 30, 6); }
    else if (o.style === 'kurta') { g.beginPath(); g.moveTo(fx, 0); g.lineTo(fx, 90); g.stroke(); g.fillStyle = ink; [30, 55, 80].forEach(y => { g.beginPath(); g.arc(fx + 6, y, 3, 0, 7); g.fill(); }); }
    else if (o.style === 'jersey') { g.fillStyle = o.collar || '#1e2a52'; g.fillRect(fx - 26, 0, 52, 10); if (o.number != null) { g.font = '800 80px "Baloo 2"'; g.textAlign = 'center'; g.fillStyle = o.numCol || '#1e2a52'; g.fillText(String(o.number), fx + 256, 150); } }
    // soft cloth folds
    g.strokeStyle = 'rgba(27,20,16,.18)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { const x = 40 + i * 80; g.beginPath(); g.moveTo(x, 200); g.quadraticCurveTo(x + 12, 225, x + 4, 256); g.stroke(); }
    const t = G3.canvasTex(cv); return t; }
  /* person(o): o.skin, top, style('suit'|'kurta'|'coat'|'jersey'), pants, shorts, hair, hairStyle('short'|'side'|'cap'), hat('trilby'|'cap'|'gandhi'), mustache, glasses, number, socks, feet('bare'|'boots'|'shoes'), scale */
  function person(o = {}) { const root = new T.Group(), body = new T.Group(); root.add(body); const sc = o.scale ?? 1; root.scale.setScalar(sc);
    const skin = o.skin ?? '#c98d62', ink = .014;
    // torso: soft rounded capsule, a bit pear-shaped (our design: wider than a bean, era clothes)
    const tg = new T.CapsuleGeometry(.24, .26, 6, 18); const tp = tg.attributes.position; for (let i = 0; i < tp.count; i++) { const y = tp.getY(i); const k = 1 + Math.max(0, -y) * .18; tp.setX(i, tp.getX(i) * k); tp.setZ(i, tp.getZ(i) * k * .82); } tg.computeVertexNormals();
    const torso = inked(tg, cel('#ffffff', clothTex(o.top ?? '#3b5f9a', o)), .02); torso.position.y = 1.03; body.add(torso);
    // legs: stick legs (thin) with shorts/pants on top
    const legs = [-1, 1].map(s => { const L = new T.Group(); L.position.set(s * .1, .72, 0); body.add(L);
      const legCol = o.shorts ? skin : (o.pants ?? '#2d2a33'); const leg = inked(new T.CylinderGeometry(.045, .04, .62, 10), cel(legCol), .016); leg.position.y = -.31; L.add(leg);
      if (o.shorts) { const sh = inked(new T.CylinderGeometry(.11, .1, .2, 12), cel(o.shorts), .01); sh.position.y = -.04; L.add(sh); }
      if (o.socks) { const so = inked(new T.CylinderGeometry(.05, .046, .24, 10), cel(o.socks), .008); so.position.y = -.5; L.add(so); }
      const fcol = o.feet === 'bare' ? skin : (o.feet === 'boots' ? '#1e1a17' : '#2b211a');
      const ft = inked(new T.SphereGeometry(.075, 14, 10), cel(fcol), .01); ft.scale.set(1, .6, 1.6); ft.position.set(0, -.665, .05); L.add(ft);
      if (o.feet === 'bare') { const bd = inked(new T.CylinderGeometry(.05, .05, .05, 10), cel('#f3efe6'), .006); bd.position.set(0, -.58, .02); L.add(bd); }
      return L; });
    // arms: thin, with mitten hands
    const arms = [-1, 1].map(s => { const A = new T.Group(); A.position.set(s * .27, 1.3, 0); body.add(A);
      const sl = inked(new T.CylinderGeometry(.055, .045, .4, 10), cel(o.sleeve ?? o.top ?? '#3b5f9a'), .016); sl.position.y = -.2; A.add(sl);
      const hd = inked(new T.SphereGeometry(.06, 12, 10), cel(skin), .01); hd.position.y = -.43; A.add(hd); A.rotation.z = s * .12; return A; });
    // head: big round, painted ink face; hair
    const head = new T.Group(); head.position.y = 1.62; body.add(head);
    const fcv = mk(512, 512); const fmap = G3.canvasTex(fcv); const hm = cel('#ffffff', fmap);
    const skull = inked(new T.SphereGeometry(.36, 40, 28), hm, .02); skull.scale.set(1, 1.02, .96); head.add(skull);
    [-1, 1].forEach(s => { const ear = inked(new T.SphereGeometry(.07, 12, 10), cel(skin), .01); ear.scale.set(.5, 1, .8); ear.position.set(s * .35, -.02, 0); head.add(ear); });
    const hairCol = o.hair ?? '#1c1410';
    if (o.hat === 'trilby') { const br = inked(new T.CylinderGeometry(.5, .5, .03, 28), cel(o.hatCol ?? '#3a3330'), .01); br.position.y = .24; head.add(br); const cr = inked(new T.CylinderGeometry(.27, .32, .26, 24), cel(o.hatCol ?? '#3a3330'), .01); cr.position.y = .37; head.add(cr); }
    else if (o.hat === 'gandhi') { const c = inked(new T.BoxGeometry(.5, .16, .3), cel('#f4f1e8'), .01); c.position.set(0, .3, -.02); head.add(c); }
    else if (o.hat === 'cap') { const c = inked(new T.SphereGeometry(.37, 24, 12, 0, 6.3, 0, 1.4), cel(o.hatCol ?? '#22304a'), .012); c.position.y = .05; head.add(c); const v = inked(new T.CylinderGeometry(.2, .2, .02, 18, 1, false, 0, 3.2), cel(o.hatCol ?? '#22304a'), .008); v.position.set(0, .14, .28); v.rotation.y = -Math.PI / 2; head.add(v); }
    else if (o.hairStyle !== 'bald') { const hg = new T.SphereGeometry(.375, 30, 16, 0, Math.PI * 2, 0, o.hairStyle === 'long' ? 1.9 : 1.32); const hair = inked(hg, cel(hairCol), .012); hair.rotation.x = -.28; hair.position.set(0, .02, -.02); head.add(hair);
      const fr = inked(new T.SphereGeometry(.13, 12, 8), cel(hairCol), .01); fr.scale.set(1.5, .55, .8); fr.position.set(o.hairStyle === 'side' ? .1 : 0, .26, .22); head.add(fr); }
    const sweat = new T.Group(); head.add(sweat);
    let last = '';
    const api = {root, body, head, arms, legs, torso,
      setFace(expr = 'neutral', mouth = 0, look = 0, sw = false) { const k = expr + mouth + look + sw; if (k === last) return; last = k; drawFace(fcv, skin, expr, mouth, {mustache: o.mustache, glasses: o.glasses, look, sweat: sw, hairCol}); fmap.needsUpdate = true; },
      pose(p = {}) { const wk = p.walk, swg = p.swing ?? .5;
        legs[0].rotation.x = wk != null ? Math.sin(wk) * swg : (p.legL || 0); legs[1].rotation.x = wk != null ? -Math.sin(wk) * swg : (p.legR || 0);
        body.position.y = (wk != null ? Math.abs(Math.cos(wk)) * .04 : 0) + (p.jump || 0);
        const aL = p.armL || [wk != null ? -Math.sin(wk) * swg * .9 : 0, .12], aR = p.armR || [wk != null ? Math.sin(wk) * swg * .9 : 0, -.12];
        arms[0].rotation.set(aL[0], aL[2] || 0, -Math.abs(aL[1])); arms[1].rotation.set(aR[0], aR[2] || 0, Math.abs(aR[1]));
        body.rotation.x = p.lean || 0; body.rotation.z = p.tilt || 0; head.rotation.set(p.nod || 0, p.yaw || 0, p.headTilt || 0);
        // ease every rotation (no one-frame snaps); state per scene
        if (p.snap !== true) { const R = [legs[0].rotation, legs[1].rotation, arms[0].rotation, arms[1].rotation, body.rotation, head.rotation], v = []; R.forEach(r => v.push(r.x, r.y, r.z));
          const key = typeof SCENE_I === 'number' ? SCENE_I : 0, st = (this._st || (this._st = {}))[key];
          if (st && NOW >= st.now && NOW - st.now < .12) { const k = NOW === st.now ? 0 : 1 - Math.exp(-(NOW - st.now) * 14); for (let i = 0; i < v.length; i++) v[i] = st.v[i] + (v[i] - st.v[i]) * k; }
          R.forEach((r, i) => r.set(v[i * 3], v[i * 3 + 1], v[i * 3 + 2])); this._st[key] = {now: NOW, v}; }
        this.setFace(p.face || 'neutral', p.mouth || 0, p.look || 0, !!p.sweat); }};
    head.rotation.y = 0; api.setFace('neutral'); return api; }
  const CROSS = {armL: [-1.25, -.95, .9], armR: [-1.25, .95, -.9]};
  const talk = (t, a, b) => (t > a && t < b) ? Math.round((Math.sin(t * 23) * .5 + .5) * 2) : 0;

  return {TEX, texMat, hills, cloud, draw, composer, skyDome, lights, load, inst, has, lib, ground, grass, tick, tree, person, cel, inked, CROSS, talk, noiseTex};
})();
